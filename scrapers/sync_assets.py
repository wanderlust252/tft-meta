"""
Sync shared TFT Set 19 image assets (champions, board tokens/summons, items, traits, augments) to assets/.

Multi-Source Priority Order (Live-First Quality Gate):
1. Riot Official Data Dragon (`ddragon.leagueoflegends.com/cdn/<latest>/...`):
   - Official Live icons for all 94 Set 19 champions, 171 items, 50 traits, and 345 augments
     (distinct Silver/Gold/Prismatic artwork; automatically upgrades stale PBE neon placeholders).
2. TFTAcademy Official Asset CDN (`assets.tftacademy.com/...`):
   - Official icons for non-shop board tokens / trait summons (`TFT19_Demonvision_InfernalIdol`,
     `TFT19_Maracas`, `TFT19_Ukelele`, Beach Pop & Composer instruments, etc.) converted cleanly to PNG,
     plus fallback for Set 19 augments/items.
3. TFTraits Set 19 Display API (`www.tftraits.com/api/display/...`):
   - Square champion portraits, items, and traits fallback.
4. MetaTFT Set 19 Lookup & CDN (`data.metatft.com` / `cdn.metatft.com`):
   - Secondary fallback for Set 19 variants.
5. CommunityDragon (`raw.communitydragon.org/pbe` & `latest`):
   - Cross-set / legacy augments & items referenced in DataTFT live tips.
"""

from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor, as_completed
import json
from pathlib import Path
import re
import subprocess
import tempfile
from typing import Any, Dict, List, Optional, Set, Tuple
import urllib.request

BASE_DIR = Path(__file__).resolve().parent.parent
ASSETS_DIR = BASE_DIR / "assets"
MANIFEST_PATH = ASSETS_DIR / "manifest.json"
SOURCES_STATE_PATH = ASSETS_DIR / ".sources.json"
LIVE_CATALOG_PATH = BASE_DIR / "data" / "live_catalog.json"
SCRAPED_ACADEMY_PATH = BASE_DIR / "data" / "scraped_tftacademy.json"
SCRAPED_DATATFT_PATH = BASE_DIR / "data" / "scraped_datatft.json"

DDRAGON_VERSIONS_URL = "https://ddragon.leagueoflegends.com/api/versions.json"
DDRAGON_CDN_BASE = "https://ddragon.leagueoflegends.com/cdn"
TFTACADEMY_ASSETS_BASE = "https://assets.tftacademy.com"
TFTRAITS_BASE = "https://www.tftraits.com"
METATFT_EN_LOOKUP = "https://data.metatft.com/lookups/TFTSet19_latest_en_us.json"
METATFT_CDN_BASE = "https://cdn.metatft.com/file/metatft"
CDRAGON_LATEST_JSON = "https://raw.communitydragon.org/latest/cdragon/tft/en_us.json"
CDRAGON_LATEST_GAME_BASE = "https://raw.communitydragon.org/latest/game/"
CDRAGON_PBE_JSON = "https://raw.communitydragon.org/pbe/cdragon/tft/en_us.json"
CDRAGON_GAME_BASE = "https://raw.communitydragon.org/pbe/game/"

SIPS_BIN = Path("/usr/bin/sips")


def _strip_set_prefixes(api_name: str) -> str:
    s = api_name.strip()
    for prefix in (
        "TFT19_Augment_",
        "TFT_Augment_",
        "TFT19_Item_",
        "TFT_Item_",
        "DA_19_",
        "TFT19_",
        "DA_",
    ):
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


def _convert_webp_bytes_to_png(data: bytes) -> bytes:
    """Convert WEBP image bytes to PNG using macOS sips (if available) or return raw bytes."""
    if data[:4] == b"\x89PNG":
        return data
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP" and SIPS_BIN.exists():
        with tempfile.TemporaryDirectory() as td:
            src = Path(td) / "in.webp"
            dst = Path(td) / "out.png"
            src.write_bytes(data)
            proc = subprocess.run(
                [str(SIPS_BIN), "-s", "format", "png", str(src), "--out", str(dst)],
                capture_output=True,
                timeout=10,
            )
            if proc.returncode == 0 and dst.exists() and dst.stat().st_size > 80:
                return dst.read_bytes()
    return data


def _download_with_fallbacks(
    urls_and_tags: List[Tuple[str, str]],
    dest: Path,
    rel_key: str,
    prev_sources: Dict[str, str],
) -> Tuple[str, Optional[str], str]:
    """Download `dest` from ordered `(url, source_tag)` list, upgrading stale non-official files when needed."""
    top_tag = urls_and_tags[0][1] if urls_and_tags else ""
    prev_tag = prev_sources.get(rel_key, "")

    # Reuse cached file only if it already came from an equal-or-official source
    is_official_upgrade_needed = (
        top_tag.startswith("ddragon_") and not prev_tag.startswith("ddragon_")
    ) or (
        top_tag.startswith("tftacademy_") and not prev_tag.startswith(("ddragon_", "tftacademy_"))
    )
    if dest.exists() and dest.stat().st_size > 100 and not is_official_upgrade_needed:
        return rel_key, prev_tag or top_tag, "cached"

    dest.parent.mkdir(parents=True, exist_ok=True)
    last_err = "no_urls"
    for url, tag in urls_and_tags:
        try:
            raw = _fetch_bytes(url, timeout=15)
            if len(raw) < 60:
                last_err = "empty"
                continue
            png_bytes = _convert_webp_bytes_to_png(raw)
            dest.write_bytes(png_bytes)
            return rel_key, tag, "upgraded" if is_official_upgrade_needed and prev_tag else "downloaded"
        except Exception as exc:
            last_err = str(exc)
            continue

    if dest.exists() and dest.stat().st_size > 100:
        return rel_key, prev_tag or "fallback_cached", "cached"
    return rel_key, None, last_err


def _register_keys(target: Dict[str, str], keys: Set[str], rel_path: str, overwrite: bool = False) -> None:
    for k in keys:
        if not k:
            continue
        if overwrite or k not in target:
            target[k] = rel_path


def sync_all_assets() -> Dict[str, Any]:
    ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    prev_sources: Dict[str, str] = {}
    if SOURCES_STATE_PATH.exists():
        try:
            prev_sources = json.loads(SOURCES_STATE_PATH.read_text(encoding="utf-8"))
        except Exception:
            prev_sources = {}

    manifest: Dict[str, Dict[str, str]] = {
        "champions": {},
        "items": {},
        "traits": {},
        "augments": {},
    }
    # rel_path -> ordered list of (url, source_tag)
    job_map: Dict[str, List[Tuple[str, str]]] = {}

    def _add_job(rel_path: str, url: str, source_tag: str, prepend: bool = False) -> None:
        lst = job_map.setdefault(rel_path, [])
        pair = (url, source_tag)
        if pair in lst:
            return
        if prepend:
            lst.insert(0, pair)
        else:
            lst.append(pair)

    catalog: Dict[str, Any] = {}
    if LIVE_CATALOG_PATH.exists():
        catalog = json.loads(LIVE_CATALOG_PATH.read_text(encoding="utf-8"))
    cat_aug_rarity = {
        (a.get("id") or ""): (a.get("rarity") or "").strip().lower()
        for a in catalog.get("augments", [])
    }

    # -----------------------------------------------------------------------
    # 1. Riot Official Data Dragon (latest version — highest priority for Live art)
    # -----------------------------------------------------------------------
    dd_ver = ""
    try:
        versions = _fetch_json(DDRAGON_VERSIONS_URL, timeout=15)
        dd_ver = versions[0] if versions else ""
    except Exception as exc:
        print(f"[warn] DDragon version check failed: {exc}")

    if dd_ver:
        dd_tag = f"ddragon_{dd_ver}"
        try:
            dd_augs = _fetch_json(f"{DDRAGON_CDN_BASE}/{dd_ver}/data/en_US/tft-augments.json").get("data", {})
            for api, row in dd_augs.items():
                name = (row.get("name") or "").strip()
                img_full = ((row.get("image") or {}).get("full") or "").strip()
                if not img_full:
                    continue
                api_slug = _safe_slug(api)
                stripped = _strip_set_prefixes(api)
                stripped_no19 = re.sub(r"19$", "", stripped)
                rel_path = f"augments/{api_slug}.png"
                _add_job(rel_path, f"{DDRAGON_CDN_BASE}/{dd_ver}/img/tft-augment/{img_full}", dd_tag, prepend=True)

                rar = cat_aug_rarity.get(api, "")
                keys = {
                    api.lower(),
                    stripped.lower(),
                    stripped_no19.lower(),
                    name.lower(),
                    api_slug,
                    _safe_slug(name),
                    _safe_slug(stripped),
                    _safe_slug(stripped_no19),
                }
                if rar and stripped:
                    keys.update({
                        f"{stripped.lower()}_{rar}",
                        f"{stripped.lower()}{rar}",
                        f"{_safe_slug(stripped)}_{rar}",
                        f"{_safe_slug(stripped)}{rar}",
                    })
                _register_keys(manifest["augments"], keys, rel_path, overwrite=True)
        except Exception as exc:
            print(f"[warn] DDragon augments sync partial: {exc}")

        try:
            dd_items = _fetch_json(f"{DDRAGON_CDN_BASE}/{dd_ver}/data/en_US/tft-item.json").get("data", {})
            for api_key, row in dd_items.items():
                api = api_key.split("/")[-1].strip()
                name = (row.get("name") or "").strip()
                img_full = ((row.get("image") or {}).get("full") or "").strip()
                if not img_full:
                    continue
                api_slug = _safe_slug(api)
                stripped = _strip_set_prefixes(api)
                stripped_no19 = re.sub(r"19$", "", stripped)
                rel_path = f"items/{api_slug}.png"
                _add_job(rel_path, f"{DDRAGON_CDN_BASE}/{dd_ver}/img/tft-item/{img_full}", dd_tag, prepend=True)
                keys = {
                    api.lower(),
                    stripped.lower(),
                    stripped_no19.lower(),
                    name.lower(),
                    api_slug,
                    _safe_slug(name),
                    _safe_slug(stripped),
                    _safe_slug(stripped_no19),
                }
                _register_keys(manifest["items"], keys, rel_path, overwrite=True)
        except Exception as exc:
            print(f"[warn] DDragon items sync partial: {exc}")

        try:
            dd_traits = _fetch_json(f"{DDRAGON_CDN_BASE}/{dd_ver}/data/en_US/tft-trait.json").get("data", {})
            for tid, row in dd_traits.items():
                name = (row.get("name") or "").strip()
                img_full = ((row.get("image") or {}).get("full") or "").strip()
                if not img_full:
                    continue
                rel_path = f"traits/{_safe_slug(tid or name)}.png"
                _add_job(rel_path, f"{DDRAGON_CDN_BASE}/{dd_ver}/img/tft-trait/{img_full}", dd_tag, prepend=False)
                stripped = _strip_set_prefixes(tid)
                no19 = re.sub(r"19(?=_|$)", "", stripped)
                keys = {
                    tid.lower(),
                    stripped.lower(),
                    no19.lower(),
                    name.lower(),
                    _safe_slug(name),
                    _safe_slug(tid),
                    _safe_slug(stripped),
                    _safe_slug(no19),
                }
                _register_keys(manifest["traits"], keys, rel_path, overwrite=False)
        except Exception as exc:
            print(f"[warn] DDragon traits sync partial: {exc}")

    # -----------------------------------------------------------------------
    # 2. TFTraits Set 19 Display API (square champion portraits, items, traits)
    # -----------------------------------------------------------------------
    try:
        champs = _fetch_json(f"{TFTRAITS_BASE}/api/display/champions?lang=en&set=19")
        for c in champs:
            cid = (c.get("characterId") or "").strip()
            name = (c.get("displayName") or "").strip()
            icon_rel = ((c.get("icons") or {}).get("square") or "").lstrip("/")
            if not icon_rel:
                continue
            fname = f"{_safe_slug(cid or name)}.png"
            rel_path = f"champions/{fname}"
            _add_job(rel_path, f"{TFTRAITS_BASE}/{icon_rel}", "tftraits_set19", prepend=True)
            _register_keys(
                manifest["champions"],
                {cid.lower(), name.lower(), _safe_slug(name), _safe_slug(cid)},
                rel_path,
                overwrite=True,
            )

        items = _fetch_json(f"{TFTRAITS_BASE}/api/display/items?lang=en&set=19")
        for it in items:
            api_name = (it.get("apiName") or "").strip()
            name = (it.get("name") or "").strip()
            icon_rel = (it.get("iconPath") or "").lstrip("/")
            if not icon_rel:
                continue
            rel_path = f"items/{_safe_slug(api_name or name)}.png"
            _add_job(rel_path, f"{TFTRAITS_BASE}/{icon_rel}", "tftraits_set19", prepend=False)
            stripped = _strip_set_prefixes(api_name)
            _register_keys(
                manifest["items"],
                {
                    api_name.lower(),
                    stripped.lower(),
                    name.lower(),
                    _safe_slug(name),
                    _safe_slug(stripped),
                    _safe_slug(api_name),
                },
                rel_path,
                overwrite=False,
            )

        traits = _fetch_json(f"{TFTRAITS_BASE}/api/display/traits?lang=en&set=19")
        for tr in traits:
            tid = (tr.get("traitId") or tr.get("apiName") or "").strip()
            name = (tr.get("displayName") or "").strip()
            icon_rel = (tr.get("iconPath") or "").lstrip("/")
            if not icon_rel:
                continue
            rel_path = f"traits/{_safe_slug(tid or name)}.png"
            _add_job(rel_path, f"{TFTRAITS_BASE}/{icon_rel}", "tftraits_set19", prepend=True)
            stripped = _strip_set_prefixes(tid)
            no19 = re.sub(r"19(?=_|$)", "", stripped)
            _register_keys(
                manifest["traits"],
                {
                    tid.lower(),
                    stripped.lower(),
                    no19.lower(),
                    name.lower(),
                    _safe_slug(name),
                    _safe_slug(tid),
                    _safe_slug(stripped),
                    _safe_slug(no19),
                },
                rel_path,
                overwrite=True,
            )
    except Exception as exc:
        print(f"[warn] TFTraits sync partial/skipped: {exc}")

    # -----------------------------------------------------------------------
    # 3. TFTAcademy Official Asset CDN for Non-Shop Board Tokens / Summons & Fallback Champions
    # -----------------------------------------------------------------------
    for c in catalog.get("champions", []):
        cid = (c.get("id") or "").strip()
        cname = (c.get("name") or "").strip()
        if not cid:
            continue
        rel_path = manifest["champions"].get(cid.lower()) or f"champions/{_safe_slug(cid)}.png"
        _add_job(rel_path, f"{TFTACADEMY_ASSETS_BASE}/champions/champion_icons/{cid}.webp", "tftacademy_cdn")
        _register_keys(
            manifest["champions"],
            {cid.lower(), cname.lower(), _safe_slug(cname), _safe_slug(cid)},
            rel_path,
            overwrite=False,
        )

    for u in catalog.get("non_shop_units", []):
        uid = (u.get("id") or "").strip()
        uname = (u.get("name") or "").strip()
        if not uid:
            continue
        # Skip units whose id/name collides with an actual shop champion (e.g. TFT19_Elise, TFT19_Seraphine, TFT_Shyvana19)
        stripped = _strip_set_prefixes(uid)
        stripped_no19 = re.sub(r"19$", "", stripped)
        if uname.lower() in manifest["champions"] or stripped_no19.lower() in manifest["champions"]:
            continue
        rel_path = f"champions/{_safe_slug(uid)}.png"
        # Priority 1: TFTAcademy CDN (has authentic Infernal Idol art, not Pyke placeholder!)
        _add_job(rel_path, f"{TFTACADEMY_ASSETS_BASE}/champions/champion_icons/{uid}.webp", "tftacademy_cdn", prepend=True)
        # Priority 2: MetaTFT CDN fallback
        _add_job(rel_path, f"{METATFT_CDN_BASE}/champions/{uid.lower()}.png", "metatft_cdn", prepend=False)
        keys = {
            uid.lower(),
            stripped.lower(),
            stripped_no19.lower(),
            _safe_slug(uid),
            _safe_slug(stripped),
            _safe_slug(stripped_no19),
        }
        if uname and uname.lower() not in manifest["champions"]:
            keys.add(uname.lower())
            keys.add(_safe_slug(uname))
        if "ukelele" in uid.lower():
            keys.update({"ukulele", "tft19_ukulele"})
        if "infernalidol" in uid.lower():
            keys.update({"demonvision_infernal idol", "infernal idol", "infernalidol"})
        _register_keys(manifest["champions"], keys, rel_path, overwrite=True)

    # -----------------------------------------------------------------------
    # 4. MetaTFT Set 19 Lookup & CDN (+ TFTAcademy CDN fallback for Set 19 augments/items)
    # -----------------------------------------------------------------------
    deferred_tier_aliases: List[Tuple[str, str]] = []
    try:
        mtft = _fetch_json(METATFT_EN_LOOKUP, timeout=30)
        for aug in mtft.get("augments") or []:
            api = (aug.get("apiName") or "").strip()
            name = (aug.get("name") or "").strip()
            icon = (aug.get("icon") or "").strip()
            rar = (aug.get("rarity") or "").strip().lower()
            if not icon and not api:
                continue
            icon_key = (icon or api).lower()
            api_slug = _safe_slug(api)
            name_slug = _safe_slug(name)
            stripped = _strip_set_prefixes(api)
            stripped_no19 = re.sub(r"19$", "", stripped)
            rel_path = manifest["augments"].get(api.lower()) or f"augments/{api_slug or _safe_slug(icon_key) or name_slug}.png"
            if api:
                _add_job(rel_path, f"{TFTACADEMY_ASSETS_BASE}/augments/{api}.webp", "tftacademy_cdn", prepend=False)
            _add_job(rel_path, f"{METATFT_CDN_BASE}/augments/{icon_key}.png", "metatft_cdn", prepend=False)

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
            if rar and stripped:
                alias_keys.update({
                    f"{stripped.lower()}_{rar}",
                    f"{stripped.lower()}{rar}",
                    f"{_safe_slug(stripped)}_{rar}",
                    f"{_safe_slug(stripped)}{rar}",
                })
            _register_keys(manifest["augments"], alias_keys, rel_path, overwrite=False)
            if stripped:
                for sfx in ("gold", "silver", "prismatic", "_gold", "_silver", "_prismatic"):
                    deferred_tier_aliases.append((f"{_safe_slug(stripped)}{sfx}", rel_path))
                    deferred_tier_aliases.append((f"{stripped.lower()}{sfx}", rel_path))

        # Register generic tier-suffixed aliases ONLY when no exact rarity-specific augment claimed them
        for dkey, dpath in deferred_tier_aliases:
            manifest["augments"].setdefault(dkey, dpath)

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
            existing = next((manifest["items"][ck] for ck in candidate_keys if ck and ck in manifest["items"]), None)
            rel_path = existing or f"items/{_safe_slug(api or name)}.png"
            if api:
                _add_job(rel_path, f"{TFTACADEMY_ASSETS_BASE}/items/{api}.webp", "tftacademy_cdn", prepend=False)
            _add_job(rel_path, f"{METATFT_CDN_BASE}/items/{icon_key}.png", "metatft_cdn", prepend=False)
            _register_keys(manifest["items"], candidate_keys, rel_path, overwrite=False)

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
            existing = next((manifest["traits"][ck] for ck in candidate_keys if ck and ck in manifest["traits"]), None)
            rel_path = existing or f"traits/{_safe_slug(tid or name)}.png"
            _add_job(rel_path, f"{METATFT_CDN_BASE}/traits/{icon_key}.png", "metatft_cdn", prepend=False)
            _register_keys(manifest["traits"], candidate_keys, rel_path, overwrite=False)
    except Exception as exc:
        print(f"[warn] MetaTFT lookup asset sync partial/skipped: {exc}")

    # -----------------------------------------------------------------------
    # 5. Legacy / Cross-Set Augments & Items from CommunityDragon (for DataTFT tips)
    # -----------------------------------------------------------------------
    needed_tokens: Set[str] = set()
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

    for cd_json_url, cd_game_base, cd_tag in (
        (CDRAGON_PBE_JSON, CDRAGON_GAME_BASE, "cdragon_pbe"),
        (CDRAGON_LATEST_JSON, CDRAGON_LATEST_GAME_BASE, "cdragon_latest"),
    ):
        missing_needed = {
            t for t in needed_tokens if t and t not in manifest["augments"] and t not in manifest["items"]
        }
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
                    rel_path = manifest["augments"].get(api.lower()) or f"augments/{api_slug or name_slug}.png"
                    _add_job(rel_path, f"{cd_game_base}{icon_png}", cd_tag, prepend=False)
                    _register_keys(
                        manifest["augments"],
                        {
                            api.lower(),
                            name.lower(),
                            api_slug,
                            name_slug,
                            stripped_slug,
                            api_slug.replace("tft_augment_", "").replace("tft19_augment_", ""),
                        },
                        rel_path,
                        overwrite=False,
                    )
                elif is_needed and stripped_slug not in manifest["items"]:
                    rel_path = f"items/{api_slug or name_slug}.png"
                    _add_job(rel_path, f"{cd_game_base}{icon_png}", cd_tag, prepend=False)
                    _register_keys(
                        manifest["items"],
                        {api.lower(), name.lower(), api_slug, name_slug, stripped_slug},
                        rel_path,
                        overwrite=False,
                    )
        except Exception as exc:
            print(f"[warn] CDragon sync ({cd_json_url}) partial/skipped: {exc}")

    # -----------------------------------------------------------------------
    # 6. Execute downloads & upgrades in parallel
    # -----------------------------------------------------------------------
    downloaded = 0
    upgraded = 0
    cached = 0
    failed = 0
    new_sources: Dict[str, str] = dict(prev_sources)

    with ThreadPoolExecutor(max_workers=20) as pool:
        futs = [
            pool.submit(_download_with_fallbacks, urls, ASSETS_DIR / rel, rel, prev_sources)
            for rel, urls in job_map.items()
        ]
        for fut in as_completed(futs):
            rel_key, used_tag, status = fut.result()
            if used_tag:
                new_sources[rel_key] = used_tag
                if status == "cached":
                    cached += 1
                elif status == "upgraded":
                    upgraded += 1
                else:
                    downloaded += 1
            else:
                failed += 1

    # Prune manifest entries whose file didn't download
    for cat_key in list(manifest.keys()):
        manifest[cat_key] = {
            k: v for k, v in manifest[cat_key].items() if (ASSETS_DIR / v).exists()
        }

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    SOURCES_STATE_PATH.write_text(json.dumps(new_sources, indent=2, ensure_ascii=False), encoding="utf-8")
    return {
        "ddragon_version": dd_ver,
        "total_jobs": len(job_map),
        "downloaded": downloaded,
        "upgraded_to_official": upgraded,
        "cached": cached,
        "failed": failed,
        "manifest_counts": {k: len(set(v.values())) for k, v in manifest.items()},
    }


if __name__ == "__main__":
    res = sync_all_assets()
    print(json.dumps(res, indent=2))
