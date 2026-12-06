"""Sync live TFT Set 19 catalog (champions, traits, items, augments) from TFTraits API."""

from __future__ import annotations

import datetime
from hashlib import sha256
import json
from pathlib import Path
import re
from typing import Any, Dict, List, Tuple
import urllib.request

BASE_DIR = Path(__file__).resolve().parent.parent
LIVE_CATALOG_PATH = BASE_DIR / "data" / "live_catalog.json"
I18N_ENTITIES_VI_PATH = BASE_DIR / "data" / "i18n_entities_vi.json"
SCHEMA_PATH = BASE_DIR / "data" / "set19_schema.json"

BASE_URL = "https://www.tftraits.com"
LANDING_URL = f"{BASE_URL}/set19/"
FEEDS = {
    name: f"{BASE_URL}/api/display/{name}?lang=en&set=19"
    for name in ("champions", "items", "traits")
}


def _http_get_bytes(url: str, timeout: int = 20) -> bytes:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
            "Accept": "application/json,text/html,*/*",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def _detect_version() -> str:
    try:
        html = _http_get_bytes(LANDING_URL, timeout=15).decode("utf-8", errors="ignore")
        m = re.search(r"Game data version\s+([0-9.a-zA-Z_-]+)", html)
        if m:
            return m.group(1).rstrip(".")
    except Exception:
        pass
    return "live"


def _extract_breakpoints(trait_row: Dict[str, Any]) -> List[int]:
    bps = {
        int(e["minUnits"])
        for e in trait_row.get("effects", [])
        if isinstance(e, dict) and e.get("minUnits") is not None
    }
    if not bps:
        bps = {
            int(c["min_units"])
            for c in trait_row.get("conditionalSets", [])
            if isinstance(c, dict) and c.get("min_units") is not None
        }
    return sorted(bps)


def fetch_live_catalog(timeout: int = 20) -> Dict[str, Any]:
    """Fetch Set 19 live catalog and normalize it for tactical_engine & riot_match_fetcher."""
    raw_bytes: Dict[str, bytes] = {
        name: _http_get_bytes(url, timeout=timeout) for name, url in FEEDS.items()
    }
    parsed = {name: json.loads(data.decode("utf-8")) for name, data in raw_bytes.items()}

    champions = [
        {
            "id": row.get("characterId") or row.get("apiName", ""),
            "name": row.get("displayName", ""),
            "cost": row.get("cost"),
            "team_planner_code": row.get("teamPlannerCode"),
            "role": row.get("role"),
            "traits": [
                {"id": t.get("id"), "amount": t.get("amount", 1)}
                for t in row.get("traits", [])
                if t.get("id")
            ],
            "stats": row.get("stats", {}),
            "unlock": (row.get("unlock") or {}).get("text"),
        }
        for row in parsed["champions"]
    ]

    traits = [
        {
            "id": row.get("traitId") or row.get("apiName", ""),
            "name": row.get("displayName", ""),
            "is_unique": bool(row.get("isUniqueDisplayOnly")),
            "breakpoints": _extract_breakpoints(row),
            "effects": row.get("effects", []),
            "description": row.get("descriptionTemplate") or row.get("tooltipTemplate") or "",
        }
        for row in parsed["traits"]
    ]

    items = [
        {
            "id": row.get("apiName") or row.get("id", ""),
            "name": row.get("displayName", ""),
            "composition": row.get("composition", []),
            "effects": row.get("effects", {}),
            "tags": row.get("tags", []),
            "unique": bool(row.get("unique")),
            "description": row.get("descriptionTemplate") or "",
        }
        for row in parsed["items"]
    ]

    augments: List[Dict[str, Any]] = []
    try:
        aug_bytes = _http_get_bytes(f"{BASE_URL}/api/display/augments?lang=en&set=19", timeout=timeout)
        aug_parsed = json.loads(aug_bytes.decode("utf-8"))
        augments = [
            {
                "id": row.get("apiName") or row.get("id", ""),
                "name": row.get("displayName", ""),
                "effects": row.get("effects", {}),
                "tags": row.get("tags", []),
                "description": row.get("descriptionTemplate") or "",
            }
            for row in aug_parsed
        ]
    except Exception:
        pass

    return {
        "set": 19,
        "channel": "Live",
        "source_build": _detect_version(),
        "synced_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "source_landing": LANDING_URL,
        "sources": {
            name: {"url": url, "sha256": sha256(raw_bytes[name]).hexdigest()}
            for name, url in FEEDS.items()
        },
        "champions": champions,
        "traits": traits,
        "items": items,
        "augments": augments,
    }


def sync_schema_breakpoints(
    catalog: Dict[str, Any], schema_path: Path = SCHEMA_PATH
) -> List[Tuple[str, List[int], List[int]]]:
    """Update trait breakpoints in set19_schema.json from live catalog. Returns changed entries."""
    with open(schema_path, "r", encoding="utf-8") as f:
        schema = json.load(f)

    live_bps: Dict[str, List[int]] = {
        t["name"].strip().lower(): t["breakpoints"]
        for t in catalog.get("traits", [])
        if t.get("name") and t.get("breakpoints")
    }

    changes: List[Tuple[str, List[int], List[int]]] = []
    traits_section = schema.get("traits", {})
    for group in ("bands", "classes"):
        for entry in traits_section.get(group, []):
            name = entry.get("name", "")
            key = name.strip().lower()
            if key in live_bps:
                old_bp = entry.get("breakpoints", [])
                new_bp = live_bps[key]
                if old_bp != new_bp:
                    entry["breakpoints"] = new_bp
                    changes.append((name, old_bp, new_bp))

    schema.setdefault("schema_meta", {})["last_verified"] = datetime.date.today().isoformat()
    with open(schema_path, "w", encoding="utf-8") as f:
        json.dump(schema, f, indent=2, ensure_ascii=False)
        f.write("\n")

    return changes


def _norm_i18n_key(s: str) -> str:
    s = s.lower()
    s = s.replace("[artifact]", "").replace("item_", "").replace("radiant", "").replace("plus", "+")
    return re.sub(r"[^a-z0-9+]", "", s)


def _fetch_ddragon_vi_map(version: str, fname: str, timeout: int = 20) -> Dict[str, str]:
    """Build normalized-EN -> VI name map from Riot Data Dragon."""
    en_url = f"https://ddragon.leagueoflegends.com/cdn/{version}/data/en_US/{fname}"
    vi_url = f"https://ddragon.leagueoflegends.com/cdn/{version}/data/vi_VN/{fname}"
    en_data = json.loads(_http_get_bytes(en_url, timeout=timeout).decode("utf-8")).get("data", {})
    vi_data = json.loads(_http_get_bytes(vi_url, timeout=timeout).decode("utf-8")).get("data", {})

    out: Dict[str, str] = {}
    for key, en_row in en_data.items():
        vi_name = (vi_data.get(key) or {}).get("name")
        if not vi_name:
            continue
        en_name = en_row.get("name") or ""
        is_rad = "radiant" in key.lower()
        for cand in (en_name, key, key.replace("DA_", ""), re.sub(r"^DA_(?:Artifact_)?", "", key)):
            if not cand:
                continue
            nk = _norm_i18n_key(cand)
            if is_rad and not nk.endswith("radiant"):
                out.setdefault(f"{nk}__radiant", vi_name)
            elif nk:
                out.setdefault(nk, vi_name)
        if en_name:
            out.setdefault(en_name, vi_name)
    return out


def sync_ddragon_vi_entities(timeout: int = 20) -> Dict[str, Any]:
    """Fetch official Riot vi_VN names from Data Dragon and write data/i18n_entities_vi.json."""
    versions = json.loads(
        _http_get_bytes("https://ddragon.leagueoflegends.com/api/versions.json", timeout=timeout).decode("utf-8")
    )
    version = versions[0]

    champions = _fetch_ddragon_vi_map(version, "tft-champion.json", timeout=timeout)
    items = _fetch_ddragon_vi_map(version, "tft-item.json", timeout=timeout)
    traits = _fetch_ddragon_vi_map(version, "tft-trait.json", timeout=timeout)
    augments = _fetch_ddragon_vi_map(version, "tft-augments.json", timeout=timeout)

    # Explicit aliases for TFTAcademy / scraped variant names
    champions.update({
        "Akali KDA": "Akali K/DA",
        "Akali_True Damage": "Akali True Damage",
        "Nunu": champions.get("DA_Nunu19", "Nunu & Willump"),
        "Seraphine19_Indie": "Seraphine (Indie)",
        "Demonvision_Infernal Idol": "Thần Tượng Địa Ngục",
        "Maracas": "Maracas",
        "Ukelele": "Đàn Ukulele",
    })
    items.update({
        "[Artifact] Navori Flickerblade": items.get(_norm_i18n_key("NavoriFlickerblade"), "Đao Chớp"),
    })
    augments.update({
        "Bundle OShrooms Gold": "Bó Nấm II",
        "Bundle OShrooms Silver": "Bó Nấm I",
        "Demon Vision Crown": augments.get(_norm_i18n_key("DA_19_DemonVisionCrown"), "Vương Miện Rock"),
        "Ocean Song Circlet": augments.get(_norm_i18n_key("DA_19_OceanSongCirclet"), "Vòng Tròn Beach Pop"),
        "Ocean Song Crown": augments.get(_norm_i18n_key("DA_19_OceanSongCrown"), "Vương Miện Beach Pop"),
        "Virtuosos Circlet": augments.get(_norm_i18n_key("DA_19_VirtuososCirclet"), "Vòng Tròn Cổ Điển"),
    })

    payload = {
        "ddragon_version": version,
        "synced_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "champions": champions,
        "items": items,
        "traits": traits,
        "augments": augments,
    }
    I18N_ENTITIES_VI_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(I18N_ENTITIES_VI_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
        f.write("\n")
    return {
        "i18n_path": str(I18N_ENTITIES_VI_PATH),
        "ddragon_version": version,
        "champions": len(champions),
        "items": len(items),
        "traits": len(traits),
        "augments": len(augments),
    }


def run_sync(timeout: int = 20) -> Dict[str, Any]:
    """Fetch live catalog, write data/live_catalog.json, sync breakpoints, and sync DDragon vi_VN."""
    catalog = fetch_live_catalog(timeout=timeout)
    LIVE_CATALOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(LIVE_CATALOG_PATH, "w", encoding="utf-8") as f:
        json.dump(catalog, f, indent=2, ensure_ascii=False)
        f.write("\n")
    changes = sync_schema_breakpoints(catalog, SCHEMA_PATH)
    i18n_summary = {}
    try:
        i18n_summary = sync_ddragon_vi_entities(timeout=timeout)
    except Exception as e:
        i18n_summary = {"error": str(e)}
    return {
        "catalog_path": str(LIVE_CATALOG_PATH),
        "champions": len(catalog["champions"]),
        "traits": len(catalog["traits"]),
        "items": len(catalog["items"]),
        "augments": len(catalog["augments"]),
        "schema_changes": changes,
        "i18n_vi": i18n_summary,
    }


if __name__ == "__main__":
    summary = run_sync()
    print(json.dumps(summary, indent=2, ensure_ascii=False))
