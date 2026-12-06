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

TFTRAITS_BASE = "https://www.tftraits.com"
CDRAGON_PBE_JSON = "https://raw.communitydragon.org/pbe/cdragon/tft/en_us.json"
CDRAGON_GAME_BASE = "https://raw.communitydragon.org/pbe/game/"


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
        for k in {tid.lower(), name.lower(), _safe_slug(name), _safe_slug(tid)}:
            if k:
                manifest["traits"][k] = rel_path

    # 2. Augments (and fallback items) from CommunityDragon PBE TFT JSON
    # Only download augments referenced in scraped_tftacademy.json + Set 19 augments to keep it lean & fast
    needed_augments = set()
    if SCRAPED_ACADEMY_PATH.exists():
        academy = json.loads(SCRAPED_ACADEMY_PATH.read_text(encoding="utf-8"))
        for comp in academy.get("comps", []):
            for aug in comp.get("augments", []):
                needed_augments.add(_safe_slug(aug))

    try:
        cdragon = _fetch_json(CDRAGON_PBE_JSON, timeout=35)
        for it in cdragon.get("items", []):
            api = (it.get("apiName") or "").strip()
            name = (it.get("name") or "").strip()
            icon = (it.get("icon") or "").strip()
            if not icon:
                continue
            icon_png = re.sub(r"\.(tex|dds)$", ".png", icon.lower()).lstrip("/")
            api_slug = _safe_slug(api)
            name_slug = _safe_slug(name)
            is_aug = "augment" in icon_png or "augments" in api.lower() or api_slug in needed_augments or any(
                a in api_slug for a in needed_augments if len(a) >= 6
            )
            if is_aug:
                fname = f"{api_slug or name_slug}.png"
                rel_path = f"augments/{fname}"
                jobs.append((f"{CDRAGON_GAME_BASE}{icon_png}", ASSETS_DIR / rel_path))
                for k in {
                    api.lower(),
                    name.lower(),
                    api_slug,
                    name_slug,
                    api_slug.replace("tft_augment_", "").replace("tft19_augment_", ""),
                }:
                    if k:
                        manifest["augments"][k] = rel_path
    except Exception as exc:
        print(f"[warn] CDragon augment sync partial/skipped: {exc}")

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
