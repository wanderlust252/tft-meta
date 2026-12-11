"""
Zero-Missing-Icon Gate: Audit ALL image references across Web Lite (web/dist).

Checks:
1. `web/dist/comps.json`: Every champion, board token/summon (Infernal Idol, Maracas, Ukelele, etc.),
   early/upgrade/alt-build unit, item, trait, and augment MUST have a non-null icon AND a valid image file.
2. `web/dist/positioning.json`: Every pattern icon, non-empty board token, and live/general tip label
   MUST have a non-null icon AND a valid image file.
3. `web/dist/index.html`: Every inline `/assets/...` reference (including interactive Experiment articles)
   MUST exist in `web/dist/assets/` and be a valid image binary (PNG/WEBP/SVG/JPG, never HTML 404).
4. `data/live_catalog.json` vs `assets/manifest.json`: Every Set 19 shop champion MUST be registered.
"""

from __future__ import annotations

import argparse
from collections import defaultdict
import json
from pathlib import Path
import re
import sys
from typing import Any, Dict, List, Set, Tuple

BASE_DIR = Path(__file__).resolve().parent.parent
WEB_DIST_DIR = BASE_DIR / "web" / "dist"
COMPS_JSON = WEB_DIST_DIR / "comps.json"
POS_JSON = WEB_DIST_DIR / "positioning.json"
INDEX_HTML = WEB_DIST_DIR / "index.html"
ASSETS_DIR = BASE_DIR / "assets"
MANIFEST_JSON = ASSETS_DIR / "manifest.json"
CATALOG_JSON = BASE_DIR / "data" / "live_catalog.json"

VALID_IMAGE_MAGICS = (
    b"\x89PNG\r\n\x1a\n",
    b"RIFF",
    b"\xff\xd8\xff",
    b"GIF8",
    b"<svg",
)


def _load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def _is_valid_image_file(fpath: Path) -> bool:
    if not fpath.exists() or fpath.stat().st_size < 60:
        return False
    head = fpath.read_bytes()[:16].lstrip()
    return any(head.startswith(m) for m in VALID_IMAGE_MAGICS)


def check_web_assets(show_all: bool = False) -> int:
    if not COMPS_JSON.exists():
        print(f"[ERROR] Missing {COMPS_JSON}. Run web export first.", file=sys.stderr)
        return 2

    comps_data = _load_json(COMPS_JSON)
    manifest = _load_json(MANIFEST_JSON) if MANIFEST_JSON.exists() else {}
    catalog = _load_json(CATALOG_JSON) if CATALOG_JSON.exists() else {}
    manifest_champs: Dict[str, str] = manifest.get("champions", {})

    # Track ALL unit/board-token issues (zero exemptions for board summons/props!)
    missing_unit_icons: Dict[Tuple[str, str], List[Tuple[str, str]]] = defaultdict(list)
    broken_unit_files: Dict[Tuple[str, str, str], List[Tuple[str, str]]] = defaultdict(list)
    seen_units: Set[str] = set()

    missing_items: Set[str] = set()
    missing_traits: Set[str] = set()
    missing_augments: Set[str] = set()
    missing_tip_labels: Set[str] = set()
    broken_other_files: List[Tuple[str, str, str]] = []

    def _verify_file(kind: str, label: str, icon: Any) -> None:
        if not icon:
            return
        fpath = WEB_DIST_DIR / str(icon).lstrip("/")
        if not _is_valid_image_file(fpath):
            broken_other_files.append((kind, label, str(icon)))

    def _check_unit_ref(raw_unit: str, disp: str, icon: Any, slug: str, section: str) -> None:
        seen_units.add(disp or raw_unit)
        if not icon:
            missing_unit_icons[(raw_unit, disp or raw_unit)].append((slug, section))
        else:
            fpath = WEB_DIST_DIR / str(icon).lstrip("/")
            if not _is_valid_image_file(fpath):
                broken_unit_files[(raw_unit, disp or raw_unit, str(icon))].append((slug, section))

    for comp in comps_data.get("comps", []):
        slug = comp.get("slug") or comp.get("id") or "<unknown>"

        for u in comp.get("final_comp", []):
            raw_unit = u.get("unit") or ""
            disp = u.get("display_name") or raw_unit
            _check_unit_ref(raw_unit, disp, u.get("icon"), slug, "final_comp")
            for it in u.get("items", []):
                if not it.get("icon"):
                    missing_items.add(it.get("name") or "")
                else:
                    _verify_file("item", it.get("name") or "", it.get("icon"))

        for eu in comp.get("early_comp", []):
            name = eu.get("name") or ""
            _check_unit_ref(name, name, eu.get("icon"), slug, "early_comp")

        for section_key in ("level_up_units", "max_cap"):
            for lu in comp.get(section_key, []):
                u_name = lu.get("display_name") or lu.get("unit") or ""
                _check_unit_ref(lu.get("unit") or u_name, u_name, lu.get("icon"), slug, section_key)
                for pred in lu.get("predecessors", []):
                    p_name = pred.get("name") or ""
                    _check_unit_ref(p_name, p_name, pred.get("icon"), slug, f"{section_key}.predecessor")
                for it in lu.get("items", []):
                    if not it.get("icon"):
                        missing_items.add(it.get("name") or "")
                    else:
                        _verify_file("item", it.get("name") or "", it.get("icon"))

        for ab in comp.get("alt_builds", []):
            unit = ab.get("unit") or ""
            _check_unit_ref(unit, unit, ab.get("icon"), slug, "alt_builds")
            for it in ab.get("items", []):
                if not it.get("icon"):
                    missing_items.add(it.get("name") or "")
                else:
                    _verify_file("item", it.get("name") or "", it.get("icon"))

        for tr in comp.get("traits", []):
            if not tr.get("icon"):
                missing_traits.add(tr.get("name") or "")
            else:
                _verify_file("trait", tr.get("name") or "", tr.get("icon"))

        for aug in comp.get("augments", []):
            if not aug.get("icon"):
                missing_augments.add(aug.get("name") or "")
            else:
                _verify_file("augment", aug.get("name") or "", aug.get("icon"))

    # Check catalog champions against manifest
    catalog_missing_manifest: List[Tuple[str, str]] = []
    for c in catalog.get("champions", []):
        cid = (c.get("id") or "").strip()
        cname = (c.get("name") or "").strip()
        rel = manifest_champs.get(cid.lower()) or manifest_champs.get(cname.lower())
        if not rel or not _is_valid_image_file(ASSETS_DIR / rel):
            catalog_missing_manifest.append((cid, cname))

    # Check positioning.json icons
    pos_broken_files: List[Tuple[str, str]] = []
    if POS_JSON.exists():
        pos_data = _load_json(POS_JSON)
        for name, icon in pos_data.get("mechanics_addon", {}).get("icons", {}).items():
            _verify_file("addon", name, icon)
        for pat in pos_data.get("patterns", []):
            pid = pat.get("id") or "<pattern>"
            p_icon = pat.get("icon")
            if not p_icon:
                pos_broken_files.append((pid, "icon=null"))
            else:
                fpath = WEB_DIST_DIR / p_icon.lstrip("/")
                if not _is_valid_image_file(fpath):
                    pos_broken_files.append((pid, p_icon))
            for tk in pat.get("tokens", []):
                t_unit = tk.get("unit") or ""
                t_icon = tk.get("icon")
                if t_icon:
                    fpath = WEB_DIST_DIR / t_icon.lstrip("/")
                    if not _is_valid_image_file(fpath):
                        pos_broken_files.append((f"{pid}:{t_unit}", t_icon))
                elif t_unit:
                    missing_unit_icons[(t_unit, tk.get("display_name") or t_unit)].append((pid, "positioning"))
        for lt in pos_data.get("general_tips", []):
            for lb in lt.get("labels", []):
                lb_name = lb.get("name") or ""
                lb_icon = lb.get("icon")
                if not lb_icon:
                    missing_tip_labels.add(f"{lb.get('kind', '?')}:{lb_name}")
                else:
                    _verify_file(f"tip_label:{lb.get('kind', '?')}", lb_name, lb_icon)

    # Check inline /assets/... references inside web/dist/index.html
    html_broken_refs: List[str] = []
    html_checked = 0
    if INDEX_HTML.exists():
        html_txt = INDEX_HTML.read_text(encoding="utf-8")
        inline_refs = sorted(set(re.findall(r"/assets/[a-zA-Z0-9_./-]+\.[a-zA-Z0-9]+", html_txt)))
        html_checked = len(inline_refs)
        for ref in inline_refs:
            fpath = WEB_DIST_DIR / ref.lstrip("/")
            if not _is_valid_image_file(fpath):
                html_broken_refs.append(ref)

    total_broken = len(broken_unit_files) + len(broken_other_files) + len(pos_broken_files) + len(html_broken_refs)
    print(f"=== Web Lite Zero-Missing-Icon Check ({COMPS_JSON.relative_to(BASE_DIR)}) ===")
    print(f"Comps checked : {len(comps_data.get('comps', []))}")
    print(f"Unique units  : {len(seen_units)} (including board tokens & summons)")
    print(f"HTML /assets/ : {html_checked} inline refs checked")
    print(
        f"Missing icons : {len(missing_unit_icons)} unique units "
        f"({sum(len(v) for v in missing_unit_icons.values())} occurrences), "
        f"{len(missing_items)} items, {len(missing_traits)} traits, "
        f"{len(missing_augments)} augments, {len(missing_tip_labels)} tip labels"
    )
    print(f"Broken files  : {total_broken}")

    if missing_unit_icons:
        print("\n[MISSING UNIT / BOARD TOKEN ICONS (icon=null)]")
        for (raw_unit, disp), refs in sorted(missing_unit_icons.items()):
            slugs = sorted({s for s, _ in refs})
            sample = ", ".join(slugs[:4]) + (f" (+{len(slugs) - 4} more)" if len(slugs) > 4 else "")
            print(f"  - unit={raw_unit!r} (display={disp!r}) | {len(refs)}x in: {sample}")

    if broken_unit_files:
        print("\n[BROKEN UNIT FILES]")
        for (raw_unit, disp, icon), refs in sorted(broken_unit_files.items()):
            print(f"  - unit={raw_unit!r} (display={disp!r}) -> {icon} ({len(refs)}x)")

    if broken_other_files:
        print("\n[BROKEN ITEM / TRAIT / AUGMENT FILES]")
        for kind, label, icon in sorted(set(broken_other_files)):
            print(f"  - [{kind}] {label!r} -> {icon}")

    if html_broken_refs:
        print("\n[BROKEN INLINE /assets/ REFS IN index.html]")
        for ref in html_broken_refs:
            print(f"  - {ref}")

    if catalog_missing_manifest:
        print(f"\n[CATALOG CHAMPIONS MISSING IN assets/manifest.json]: {len(catalog_missing_manifest)}")
        for cid, cname in catalog_missing_manifest:
            print(f"  - {cid} ({cname})")

    if show_all or missing_items or missing_traits or missing_augments or missing_tip_labels:
        print("\n[OTHER MISSING ICONS]")
        print(f"  Items ({len(missing_items)}): {sorted(missing_items)}")
        print(f"  Traits ({len(missing_traits)}): {sorted(missing_traits)}")
        print(f"  Augments ({len(missing_augments)}): {sorted(missing_augments)}")
        if missing_tip_labels:
            print(f"  Tip labels ({len(missing_tip_labels)}): {sorted(missing_tip_labels)}")

    if pos_broken_files:
        print("\n[BROKEN POSITIONING FILES]")
        for ref, icon in pos_broken_files:
            print(f"  - {ref} -> {icon}")

    has_any_issue = bool(
        missing_unit_icons
        or broken_unit_files
        or broken_other_files
        or catalog_missing_manifest
        or pos_broken_files
        or html_broken_refs
        or missing_items
        or missing_traits
        or missing_augments
        or missing_tip_labels
    )
    return 1 if has_any_issue else 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Zero-Missing-Icon Gate for Web Lite (web/dist)")
    parser.add_argument("--all", action="store_true", help="Always print detail blocks")
    args = parser.parse_args()
    return check_web_assets(show_all=args.all)


if __name__ == "__main__":
    raise SystemExit(main())
