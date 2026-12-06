"""Check for missing or broken champion (and item/trait/augment) images in Web Lite (web/dist)."""

from __future__ import annotations

import argparse
from collections import defaultdict
import json
from pathlib import Path
import sys
from typing import Any, Dict, List, Set, Tuple

BASE_DIR = Path(__file__).resolve().parent.parent
WEB_DIST_DIR = BASE_DIR / "web" / "dist"
COMPS_JSON = WEB_DIST_DIR / "comps.json"
POS_JSON = WEB_DIST_DIR / "positioning.json"
ASSETS_DIR = BASE_DIR / "assets"
MANIFEST_JSON = ASSETS_DIR / "manifest.json"
CATALOG_JSON = BASE_DIR / "data" / "live_catalog.json"

# Trait summons / board props that appear in TFTAcademy board slots but are not Set 19 champions
NON_CHAMPION_TOKENS = {
    "Demonvision_InfernalIdol",
    "Maracas",
    "Ukelele",
}


def _load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def check_web_assets(show_all: bool = False) -> int:
    if not COMPS_JSON.exists():
        print(f"[ERROR] Missing {COMPS_JSON}. Run web export first.", file=sys.stderr)
        return 2

    comps_data = _load_json(COMPS_JSON)
    manifest = _load_json(MANIFEST_JSON) if MANIFEST_JSON.exists() else {}
    catalog = _load_json(CATALOG_JSON) if CATALOG_JSON.exists() else {}

    catalog_names: Set[str] = set()
    for c in catalog.get("champions", []):
        if c.get("name"):
            catalog_names.add(c["name"].lower())
        if c.get("id"):
            catalog_names.add(c["id"].lower())

    manifest_champs: Dict[str, str] = manifest.get("champions", {})

    # Track per-unit issues: (unit_raw, display_name) -> list of (slug, section)
    missing_champ_icons: Dict[Tuple[str, str], List[Tuple[str, str]]] = defaultdict(list)
    broken_champ_files: Dict[Tuple[str, str, str], List[Tuple[str, str]]] = defaultdict(list)
    seen_units: Set[str] = set()

    missing_items: Set[str] = set()
    missing_traits: Set[str] = set()
    missing_augments: Set[str] = set()

    for comp in comps_data.get("comps", []):
        slug = comp.get("slug") or comp.get("id") or "<unknown>"

        for u in comp.get("final_comp", []):
            raw_unit = u.get("unit") or ""
            disp = u.get("display_name") or raw_unit
            seen_units.add(disp)
            icon = u.get("icon")
            if not icon:
                missing_champ_icons[(raw_unit, disp)].append((slug, "final_comp"))
            else:
                fpath = WEB_DIST_DIR / icon.lstrip("/")
                if not fpath.exists() or fpath.stat().st_size == 0:
                    broken_champ_files[(raw_unit, disp, icon)].append((slug, "final_comp"))

            for it in u.get("items", []):
                if not it.get("icon"):
                    missing_items.add(it.get("name") or "")

        for eu in comp.get("early_comp", []):
            name = eu.get("name") or ""
            seen_units.add(name)
            icon = eu.get("icon")
            if not icon:
                missing_champ_icons[(name, name)].append((slug, "early_comp"))
            else:
                fpath = WEB_DIST_DIR / icon.lstrip("/")
                if not fpath.exists() or fpath.stat().st_size == 0:
                    broken_champ_files[(name, name, icon)].append((slug, "early_comp"))

        for ab in comp.get("alt_builds", []):
            unit = ab.get("unit") or ""
            seen_units.add(unit)
            icon = ab.get("icon")
            if not icon:
                missing_champ_icons[(unit, unit)].append((slug, "alt_builds"))
            else:
                fpath = WEB_DIST_DIR / icon.lstrip("/")
                if not fpath.exists() or fpath.stat().st_size == 0:
                    broken_champ_files[(unit, unit, icon)].append((slug, "alt_builds"))

            for it in ab.get("items", []):
                if not it.get("icon"):
                    missing_items.add(it.get("name") or "")

        for tr in comp.get("traits", []):
            if not tr.get("icon"):
                missing_traits.add(tr.get("name") or "")

        for aug in comp.get("augments", []):
            if not aug.get("icon"):
                missing_augments.add(aug.get("name") or "")

    # Also check catalog champions against manifest
    catalog_missing_manifest: List[Tuple[str, str]] = []
    for c in catalog.get("champions", []):
        cid = (c.get("id") or "").strip()
        cname = (c.get("name") or "").strip()
        rel = manifest_champs.get(cid.lower()) or manifest_champs.get(cname.lower())
        if not rel or not (ASSETS_DIR / rel).exists():
            catalog_missing_manifest.append((cid, cname))

    # Check positioning.json icons if present
    pos_broken_files: List[Tuple[str, str]] = []
    if POS_JSON.exists():
        pos_data = _load_json(POS_JSON)
        for pat in pos_data.get("patterns", []):
            pid = pat.get("id") or "<pattern>"
            p_icon = pat.get("icon")
            if p_icon:
                fpath = WEB_DIST_DIR / p_icon.lstrip("/")
                if not fpath.exists() or fpath.stat().st_size == 0:
                    pos_broken_files.append((pid, p_icon))
            for tk in pat.get("tokens", []):
                t_unit = tk.get("unit") or ""
                t_icon = tk.get("icon")
                if t_icon:
                    fpath = WEB_DIST_DIR / t_icon.lstrip("/")
                    if not fpath.exists() or fpath.stat().st_size == 0:
                        pos_broken_files.append((f"{pid}:{t_unit}", t_icon))
                elif t_unit and t_unit not in NON_CHAMPION_TOKENS:
                    missing_champ_icons[(t_unit, tk.get("display_name") or t_unit)].append((pid, "positioning"))

    missing_champs = {
        k: v for k, v in missing_champ_icons.items() if k[0] not in NON_CHAMPION_TOKENS
    }
    missing_tokens = {
        k: v for k, v in missing_champ_icons.items() if k[0] in NON_CHAMPION_TOKENS
    }

    print(f"=== Web Lite Asset Check ({COMPS_JSON.relative_to(BASE_DIR)}) ===")
    print(f"Comps checked : {len(comps_data.get('comps', []))}")
    print(f"Unique units  : {len(seen_units)}")
    print(
        f"Missing icons : {len(missing_champs)} unique champions "
        f"({sum(len(v) for v in missing_champs.values())} occurrences)"
    )
    print(f"Broken files  : {len(broken_champ_files)}")

    if missing_champs:
        print("\n[MISSING CHAMPION ICONS (icon=null in comps.json)]")
        for (raw_unit, disp), refs in sorted(missing_champs.items()):
            slugs = sorted({s for s, _ in refs})
            sample = ", ".join(slugs[:4]) + (f" (+{len(slugs) - 4} more)" if len(slugs) > 4 else "")
            print(f"  - unit={raw_unit!r} (display={disp!r}) | {len(refs)}x in: {sample}")

    if missing_tokens:
        print(f"\n[NON-CHAMPION BOARD TOKENS / SUMMONS WITHOUT ICON]: {len(missing_tokens)}")
        for (raw_unit, disp), refs in sorted(missing_tokens.items()):
            print(f"  - {raw_unit} ({len(refs)}x)")

    if broken_champ_files:
        print("\n[BROKEN CHAMPION FILES (missing/empty in web/dist/assets)]")
        for (raw_unit, disp, icon), refs in sorted(broken_champ_files.items()):
            print(f"  - unit={raw_unit!r} (display={disp!r}) -> {icon} ({len(refs)}x)")

    if catalog_missing_manifest:
        print(f"\n[CATALOG CHAMPIONS MISSING IN assets/manifest.json]: {len(catalog_missing_manifest)}")
        for cid, cname in catalog_missing_manifest:
            print(f"  - {cid} ({cname})")

    if show_all:
        print(f"\n[OTHER MISSING ICONS]")
        print(f"  Items ({len(missing_items)}): {sorted(missing_items)}")
        print(f"  Traits ({len(missing_traits)}): {sorted(missing_traits)}")
        print(f"  Augments ({len(missing_augments)}): {sorted(missing_augments)[:15]}...")
    else:
        print(
            f"\nOther missing icons: {len(missing_items)} items, "
            f"{len(missing_traits)} traits, {len(missing_augments)} augments (use --all for details)"
        )

    if pos_broken_files:
        print("\n[BROKEN POSITIONING FILES]")
        for ref, icon in pos_broken_files:
            print(f"  - {ref} -> {icon}")

    has_champ_issue = bool(missing_champs or broken_champ_files or catalog_missing_manifest or pos_broken_files)
    return 1 if has_champ_issue else 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit missing/broken images in Web Lite (web/dist)")
    parser.add_argument("--all", action="store_true", help="Also list missing items, traits, and augments")
    args = parser.parse_args()
    return check_web_assets(show_all=args.all)


if __name__ == "__main__":
    raise SystemExit(main())
