"""Sync shared TFT Set 19 image assets (champions, items, traits, augments) to assets/."""

from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor, as_completed
import json
from pathlib import Path
import re
from typing import Any, Dict, List, Optional, Tuple
import urllib.request

BASE_DIR = Path(__file__).resolve().parent.parent
ASSETS_DIR = BASE_DIR / "assets"
MANIFEST_PATH = ASSETS_DIR / "manifest.json"
SCRAPED_ACADEMY_PATH = BASE_DIR / "data" / "scraped_tftacademy.json"
SCRAPED_DATATFT_PATH = BASE_DIR / "data" / "scraped_datatft.json"

TFTRAITS_BASE = "https://www.tftraits.com"
METATFT_EN_LOOKUP = "https://data.metatft.com/lookups/TFTSet19_latest_en_us.json"
METATFT_CDN_BASE = "https://cdn.metatft.com/file/metatft"
CDRAGON_LATEST_JSON = "https://raw.communitydragon.org/latest/cdragon/tft/en_us.json"
CDRAGON_LATEST_GAME_BASE = "https://raw.communitydragon.org/latest/game/"
CDRAGON_PBE_JSON = "https://raw.communitydragon.org/pbe/cdragon/tft/en_us.json"
CDRAGON_GAME_BASE = "https://raw.communitydragon.org/pbe/game/"


def _strip_set_prefixes(api_name: str) -> str:
    s = api_name.strip()
    for prefix in ("TFT19_", "DA_19_", "DA_", "TFT_Item_", "TFT19_Item_", "TFT_Augment_", "TFT19_Augment_"):
        if s.startswith(prefix):
            s = s[len(prefix):]
            break
    return s


def _fetch_bytes(url: str, timeout: int = 15) -> bytes:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
            "Accept": "application/json,image/png,image/webp,*/*",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def _fetch_json(url: str, timeout: int = 25) -> Any:
    return json.loads(_fetch_bytes(url, timeout=timeout).decode("utf-8"))


def _safe_slug(s: str) -> str:
    return re.sub(r"[^a-z0-9_]+", "", s.lower())


def _download_one(url: str, dest: Path) -> Tuple[Path, bool, str]:
    if dest.exists() and dest.stat().st_size > 100:
        return dest, True, "cached"
    dest.parent.mkdir(parents=True, exist_ok=True)
    try:
        data = _fetch_bytes(url, timeout=15)
        if len(data) < 50:
            return dest, False, "empty"
        dest.write_bytes(data)
        return dest, True, "downloaded"
    except Exception as exc:
        return dest, False, str(exc)


def sync_all_assets() -> Dict[str, Any]:
    ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    manifest: Dict[str, Dict[str, str]] = {
        "champions": {},
        "items": {},
        "traits": {},
        "augments": {},
    }

    jobs: List[Tuple[str, Path]] = []

    # 1. Champions, Items, Traits from TFTraits Set 19 API
    champs = _fetch_json(f"{TFTRAITS_BASE}/api/display/champions?lang=en&set=19")
    for c in champs:
        cid = (c.get("characterId") or "").strip()
        name = (c.get("displayName") or "").strip()
        icon_rel = ((c.get("icons") or {}).get("square") or "").lstrip("/")
        if not icon_rel:
            continue
        fname = f"{_safe_slug(cid or name)}.png"
        rel_path = f"champions/{fname}"
        jobs.append((f"{TFTRAITS_BASE}/{icon_rel}", ASSETS_DIR / rel_path))
        for k in {cid.lower(), name.lower(), _safe_slug(name), _safe_slug(cid)}:
            if k:
                manifest["champions"][k] = rel_path

    items = _fetch_json(f"{TFTRAITS_BASE}/api/display/items?lang=en&set=19")
    for it in items:
        api_name = (it.get("apiName") or "").strip()
        name = (it.get("name") or "").strip()
        icon_rel = (it.get("iconPath") or "").lstrip("/")
        if not icon_rel:
            continue
        fname = f"{_safe_slug(api_name or name)}.png"
        rel_path = f"items/{fname}"
        jobs.append((f"{TFTRAITS_BASE}/{icon_rel}", ASSETS_DIR / rel_path))
        stripped = api_name.replace("DA_", "").replace("TFT19_", "").replace("TFT_Item_", "")
        for k in {
            api_name.lower(),
            stripped.lower(),
            name.lower(),
            _safe_slug(name),
            _safe_slug(stripped),
            _safe_slug(api_name),
        }:
            if k:
                manifest["items"][k] = rel_path

    traits = _fetch_json(f"{TFTRAITS_BASE}/api/display/traits?lang=en&set=19")
    for tr in traits:
        tid = (tr.get("traitId") or tr.get("apiName") or "").strip()
        name = (tr.get("displayName") or "").strip()
        icon_rel = (tr.get("iconPath") or "").lstrip("/")
        if not icon_rel:
            continue
        fname = f"{_safe_slug(tid or name)}.png"
        rel_path = f"traits/{fname}"
        jobs.append((f"{TFTRAITS_BASE}/{icon_rel}", ASSETS_DIR / rel_path))
        stripped = _strip_set_prefixes(tid)
        no19 = re.sub(r"19(?=_|$)", "", stripped)
        for k in {
            tid.lower(),
            stripped.lower(),
            no19.lower(),
            name.lower(),
            _safe_slug(name),
            _safe_slug(tid),
            _safe_slug(stripped),
            _safe_slug(no19),
        }:
            if k:
                manifest["traits"][k] = rel_path

    # 2. Set 19 Augments (+ fallback Items & Unique Traits) from MetaTFT Set 19 Lookup & CDN
    try:
        mtft = _fetch_json(METATFT_EN_LOOKUP, timeout=30)
        for aug in mtft.get("augments") or []:
            api = (aug.get("apiName") or "").strip()
            name = (aug.get("name") or "").strip()
            icon = (aug.get("icon") or "").strip()
            if not icon and not api:
                continue
            icon_key = (icon or api).lower()
            api_slug = _safe_slug(api)
            name_slug = _safe_slug(name)
            stripped = _strip_set_prefixes(api)
            stripped_no19 = re.sub(r"19$", "", stripped)
            fname = f"{api_slug or _safe_slug(icon_key) or name_slug}.png"
            rel_path = f"augments/{fname}"
            jobs.append((f"{METATFT_CDN_BASE}/augments/{icon_key}.png", ASSETS_DIR / rel_path))
            alias_keys = {
                api.lower(),
                stripped.lower(),
                stripped_no19.lower(),
                name.lower(),
                api_slug,
                name_slug,
                _safe_slug(stripped),
                _safe_slug(stripped_no19),
            }
            # Also register tier-suffixed aliases used by TFTAcademy (e.g. BundleOShroomsGold/Silver, GlassCannon_Gold)
            for sfx in ("gold", "silver", "prismatic", "_gold", "_silver", "_prismatic"):
                if stripped:
                    alias_keys.add(f"{_safe_slug(stripped)}{sfx}")
                    alias_keys.add(f"{stripped.lower()}{sfx}")
            for k in alias_keys:
                if k:
                    manifest["augments"].setdefault(k, rel_path)

        for it in mtft.get("items") or []:
            api = (it.get("apiName") or "").strip()
            name = (it.get("name") or "").strip()
            icon = (it.get("icon") or "").strip()
            if not icon and not api:
                continue
            icon_key = (icon or api).lower()
            stripped = _strip_set_prefixes(api)
            stripped_no19 = re.sub(r"19$", "", stripped)
            candidate_keys = {
                api.lower(),
                stripped.lower(),
                stripped_no19.lower(),
                name.lower(),
                _safe_slug(name),
                _safe_slug(stripped),
                _safe_slug(stripped_no19),
                _safe_slug(api),
            }
            if any(k in manifest["items"] for k in candidate_keys if k):
                for k in candidate_keys:
                    if k and k not in manifest["items"]:
                        existing = next(manifest["items"][ck] for ck in candidate_keys if ck in manifest["items"])
                        manifest["items"][k] = existing
                continue
            fname = f"{_safe_slug(api or name)}.png"
            rel_path = f"items/{fname}"
            jobs.append((f"{METATFT_CDN_BASE}/items/{icon_key}.png", ASSETS_DIR / rel_path))
            for k in candidate_keys:
                if k:
                    manifest["items"][k] = rel_path

        for tr in mtft.get("traits") or []:
            tid = (tr.get("apiName") or "").strip()
            name = (tr.get("name") or "").strip()
            icon = (tr.get("icon") or "").strip()
            if not icon and not tid:
                continue
            icon_key = (icon or tid).lower()
            stripped = _strip_set_prefixes(tid)
            no19 = re.sub(r"19$", "", stripped)
            candidate_keys = {
                tid.lower(),
                stripped.lower(),
                no19.lower(),
                name.lower(),
                _safe_slug(name),
                _safe_slug(tid),
                _safe_slug(stripped),
                _safe_slug(no19),
            }
            if any(k in manifest["traits"] for k in candidate_keys if k):
                for k in candidate_keys:
                    if k and k not in manifest["traits"]:
                        existing = next(manifest["traits"][ck] for ck in candidate_keys if ck in manifest["traits"])
                        manifest["traits"][k] = existing
                continue
            fname = f"{_safe_slug(tid or name)}.png"
            rel_path = f"traits/{fname}"
            jobs.append((f"{METATFT_CDN_BASE}/traits/{icon_key}.png", ASSETS_DIR / rel_path))
            for k in candidate_keys:
                if k:
                    manifest["traits"][k] = rel_path
    except Exception as exc:
        print(f"[warn] MetaTFT lookup asset sync partial/skipped: {exc}")

    # 3. Legacy / Cross-Set Augments & Items from CommunityDragon (for DataTFT tips & generic augments)
    needed_tokens = set()
    if SCRAPED_ACADEMY_PATH.exists():
        academy = json.loads(SCRAPED_ACADEMY_PATH.read_text(encoding="utf-8"))
        for comp in academy.get("comps", []):
            for aug in comp.get("augments", []):
                needed_tokens.add(_safe_slug(aug))
    if SCRAPED_DATATFT_PATH.exists():
        dtft = json.loads(SCRAPED_DATATFT_PATH.read_text(encoding="utf-8"))
        for tip in dtft.get("tips", []):
            for lbl in tip.get("labels", []):
                for field in ("key", "name"):
                    val = (lbl.get(field) or "").strip()
                    if val:
                        needed_tokens.add(_safe_slug(val))
                        needed_tokens.add(_safe_slug(_strip_set_prefixes(val)))

    for cd_json_url, cd_game_base in (
        (CDRAGON_PBE_JSON, CDRAGON_GAME_BASE),
        (CDRAGON_LATEST_JSON, CDRAGON_LATEST_GAME_BASE),
    ):
        missing_needed = {t for t in needed_tokens if t and t not in manifest["augments"] and t not in manifest["items"]}
        if not missing_needed and cd_json_url == CDRAGON_LATEST_JSON:
            break
        try:
            cdragon = _fetch_json(cd_json_url, timeout=35)
            for it in cdragon.get("items", []):
                api = (it.get("apiName") or "").strip()
                name = (it.get("name") or "").strip()
                icon = (it.get("icon") or "").strip()
                if not icon:
                    continue
                icon_png = re.sub(r"\.(tex|dds)$", ".png", icon.lower()).lstrip("/")
                api_slug = _safe_slug(api)
                name_slug = _safe_slug(name)
                stripped_slug = _safe_slug(_strip_set_prefixes(api))
                is_needed = (
                    api_slug in needed_tokens
                    or name_slug in needed_tokens
                    or stripped_slug in needed_tokens
                    or any(a in api_slug for a in missing_needed if len(a) >= 6)
                )
                is_aug = "augment" in icon_png or "augments" in api.lower()
                if is_aug and (is_needed or cd_json_url == CDRAGON_PBE_JSON):
                    fname = f"{api_slug or name_slug}.png"
                    rel_path = f"augments/{fname}"
                    if not (ASSETS_DIR / rel_path).exists():
                        jobs.append((f"{cd_game_base}{icon_png}", ASSETS_DIR / rel_path))
                    for k in {
                        api.lower(),
                        name.lower(),
                        api_slug,
                        name_slug,
                        stripped_slug,
                        api_slug.replace("tft_augment_", "").replace("tft19_augment_", ""),
                    }:
                        if k:
                            manifest["augments"].setdefault(k, rel_path)
                elif is_needed and stripped_slug not in manifest["items"]:
                    fname = f"{api_slug or name_slug}.png"
                    rel_path = f"items/{fname}"
                    if not (ASSETS_DIR / rel_path).exists():
                        jobs.append((f"{cd_game_base}{icon_png}", ASSETS_DIR / rel_path))
                    for k in {api.lower(), name.lower(), api_slug, name_slug, stripped_slug}:
                        if k:
                            manifest["items"].setdefault(k, rel_path)
        except Exception as exc:
            print(f"[warn] CDragon sync ({cd_json_url}) partial/skipped: {exc}")

    # Deduplicate download jobs by destination path
    unique_jobs: Dict[Path, str] = {}
    for url, dest in jobs:
        if dest not in unique_jobs:
            unique_jobs[dest] = url

    downloaded = 0
    cached = 0
    failed = 0
    with ThreadPoolExecutor(max_workers=20) as pool:
        futs = [pool.submit(_download_one, url, dest) for dest, url in unique_jobs.items()]
        for fut in as_completed(futs):
            _, ok, status = fut.result()
            if ok:
                if status == "cached":
                    cached += 1
                else:
                    downloaded += 1
            else:
                failed += 1

    # Prune manifest entries whose file didn't download
    for cat in list(manifest.keys()):
        manifest[cat] = {
            k: v for k, v in manifest[cat].items() if (ASSETS_DIR / v).exists()
        }

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    summary = {
        "total_jobs": len(unique_jobs),
        "downloaded": downloaded,
        "cached": cached,
        "failed": failed,
        "manifest_counts": {k: len(set(v.values())) for k, v in manifest.items()},
    }
    return summary


if __name__ == "__main__":
    res = sync_all_assets()
    print(json.dumps(res, indent=2))
