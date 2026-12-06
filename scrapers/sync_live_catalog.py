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


def run_sync(timeout: int = 20) -> Dict[str, Any]:
    """Fetch live catalog, write data/live_catalog.json, and sync set19_schema.json breakpoints."""
    catalog = fetch_live_catalog(timeout=timeout)
    LIVE_CATALOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(LIVE_CATALOG_PATH, "w", encoding="utf-8") as f:
        json.dump(catalog, f, indent=2, ensure_ascii=False)
        f.write("\n")
    changes = sync_schema_breakpoints(catalog, SCHEMA_PATH)
    return {
        "catalog_path": str(LIVE_CATALOG_PATH),
        "champions": len(catalog["champions"]),
        "traits": len(catalog["traits"]),
        "items": len(catalog["items"]),
        "augments": len(catalog["augments"]),
        "schema_changes": changes,
    }


if __name__ == "__main__":
    summary = run_sync()
    print(json.dumps(summary, indent=2, ensure_ascii=False))
