"""Zero-miss patch diff engine for TFT Set 19 MetaTFT lookup feeds (Live/Base vs PBE/Target).

Compares ALL numerical and structural layers so no buff/nerf is ever missed:
- Champions (`units`): `stats`, `traits`, `ability.attributeValues`, `ability.variables`, `curveValues`, `ability.desc`
- Traits (`traits`): `effects`, `curveValues`, `desc`
- Items (`items`): `effects`, `curveValues`, `composition`, `statLine`, `desc`
- Augments (`augments`): `effects`, `curveValues`, `rounds`, `associatedTraits`, `incompatibleTraits`, `desc`
- Encounters (`encounters`): `odds`, `desc`
"""

from __future__ import annotations

import json
from pathlib import Path
import re
from typing import Any, Dict, Iterable, List, Optional, Sequence, Tuple

from scrapers.sync_live_catalog import (
    BASE_DIR,
    HOTFIX_OVERRIDES_PATH,
    METATFT_EN_URL,
    METATFT_PBE_EN_URL,
    SCHEMA_PATH,
    _http_get_bytes,
)

_TAG_RE = re.compile(r"<[^>]+>")
_WS_RE = re.compile(r"\s+")


def _strip_tags(text: Optional[str]) -> str:
    if not text:
        return ""
    return _WS_RE.sub(" ", _TAG_RE.sub(" ", text)).strip()


def _load_feed(source: str, timeout: int = 20) -> Dict[str, Any]:
    if source.startswith(("http://", "https://")):
        return json.loads(_http_get_bytes(source, timeout=timeout).decode("utf-8"))
    path = Path(source)
    if not path.is_absolute():
        path = BASE_DIR / path
    return json.loads(path.read_text(encoding="utf-8"))


def _fmt_pct_delta(old_val: Any, new_val: Any) -> str:
    if isinstance(old_val, (int, float)) and isinstance(new_val, (int, float)) and old_val != 0:
        pct = (new_val - old_val) / abs(old_val) * 100.0
        sign = "+" if pct > 0 else ""
        return f" ({sign}{pct:.1f}%)"
    return ""


def _fmt_array_diff(old_arr: Any, new_arr: Any) -> str:
    if isinstance(old_arr, list) and isinstance(new_arr, list) and len(old_arr) == len(new_arr):
        parts: List[str] = []
        for idx, (a, b) in enumerate(zip(old_arr, new_arr)):
            if a != b and idx < 3:
                parts.append(f"{idx + 1}★: {a}→{b}{_fmt_pct_delta(a, b)}")
        if not parts:
            # Only 4★ or higher index differed
            for idx, (a, b) in enumerate(zip(old_arr, new_arr)):
                if a != b:
                    parts.append(f"{idx + 1}★: {a}→{b}{_fmt_pct_delta(a, b)}")
        if parts:
            return ", ".join(parts)
    return f"{old_arr} → {new_arr}"


def _diff_curve_values(old_cv: Dict[str, Any], new_cv: Dict[str, Any]) -> List[Dict[str, Any]]:
    diffs: List[Dict[str, Any]] = []
    for key in sorted(set(old_cv) | set(new_cv)):
        ov = old_cv.get(key)
        nv = new_cv.get(key)
        if ov != nv:
            diffs.append({"field": f"curve.{key}", "old": ov, "new": nv})
    return diffs


def _diff_unit(old_u: Dict[str, Any], new_u: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    changes: List[Dict[str, Any]] = []

    stat_keys = [
        ("hp", "HP"),
        ("damage", "AD"),
        ("attackSpeed", "AS"),
        ("armor", "Armor"),
        ("magicResist", "MR"),
        ("mana", "Mana"),
        ("initialMana", "InitialMana"),
        ("range", "Range"),
        ("critChance", "CritChance"),
        ("critMultiplier", "CritMult"),
    ]
    old_s = old_u.get("stats") or {}
    new_s = new_u.get("stats") or {}
    for raw_k, label in stat_keys:
        ov, nv = old_s.get(raw_k), new_s.get(raw_k)
        if ov != nv:
            changes.append({
                "field": f"stat.{label}",
                "old": ov,
                "new": nv,
                "summary": f"{label}: {ov} → {nv}{_fmt_pct_delta(ov, nv)}",
            })

    old_traits = sorted(old_u.get("traits") or [])
    new_traits = sorted(new_u.get("traits") or [])
    if old_traits != new_traits:
        changes.append({
            "field": "traits",
            "old": old_traits,
            "new": new_traits,
            "summary": f"Traits: {old_traits} → {new_traits}",
        })

    # Ability footer row labels for readable attributeValues keys
    new_ab = new_u.get("ability") or {}
    old_ab = old_u.get("ability") or {}
    attr_labels: Dict[str, str] = {}
    for f in (new_ab.get("footer") or []) + (old_ab.get("footer") or []):
        desc = _strip_tags(f.get("en_desc") or f.get("desc") or "")
        row = f.get("row") or ""
        for val_ref in re.findall(r"TFTCalculationAttributes\.[A-Za-z0-9_]+", f.get("desc") or ""):
            short_ref = val_ref.replace("TFTCalculationAttributes.", "")
            if row:
                attr_labels[short_ref] = row
            elif desc:
                attr_labels[short_ref] = desc[:40]

    old_av = old_ab.get("attributeValues") or {}
    new_av = new_ab.get("attributeValues") or {}
    for k in sorted(set(old_av) | set(new_av)):
        ov, nv = old_av.get(k), new_av.get(k)
        if ov != nv:
            short_k = k.replace("TFTCalculationAttributes.", "")
            label = attr_labels.get(short_k, short_k)
            changes.append({
                "field": f"ability.{short_k}",
                "label": label,
                "old": ov,
                "new": nv,
                "summary": f"{label} ({short_k}): {_fmt_array_diff(ov, nv)}",
            })

    old_vars = {v.get("name"): v.get("value") for v in (old_ab.get("variables") or []) if v.get("name")}
    new_vars = {v.get("name"): v.get("value") for v in (new_ab.get("variables") or []) if v.get("name")}
    for k in sorted(set(old_vars) | set(new_vars)):
        if old_vars.get(k) != new_vars.get(k):
            changes.append({
                "field": f"var.{k}",
                "old": old_vars.get(k),
                "new": new_vars.get(k),
                "summary": f"var.{k}: {old_vars.get(k)} → {new_vars.get(k)}",
            })

    for cv_diff in _diff_curve_values(old_u.get("curveValues") or {}, new_u.get("curveValues") or {}):
        cv_diff["summary"] = f"{cv_diff['field']}: {cv_diff['old']} → {cv_diff['new']}"
        changes.append(cv_diff)

    old_desc = _strip_tags(old_ab.get("desc"))
    new_desc = _strip_tags(new_ab.get("desc"))
    if old_desc != new_desc and not any(c["field"].startswith(("ability.", "var.", "curve.")) for c in changes):
        changes.append({
            "field": "ability.desc",
            "old": old_desc,
            "new": new_desc,
            "summary": f"Desc changed: {old_desc[:120]} → {new_desc[:120]}",
        })

    if not changes:
        return None
    return {
        "name": new_u.get("name") or old_u.get("name"),
        "apiName": new_u.get("apiName") or old_u.get("apiName"),
        "cost": new_u.get("cost") if new_u.get("cost") is not None else old_u.get("cost"),
        "changes": changes,
    }


def _diff_generic_entity(
    old_e: Dict[str, Any],
    new_e: Dict[str, Any],
    extra_keys: Sequence[str],
) -> Optional[Dict[str, Any]]:
    changes: List[Dict[str, Any]] = []
    for k in extra_keys:
        ov, nv = old_e.get(k), new_e.get(k)
        if ov != nv:
            if k == "effects" and isinstance(ov, dict) and isinstance(nv, dict):
                for ek in sorted(set(ov) | set(nv)):
                    if ov.get(ek) != nv.get(ek):
                        changes.append({
                            "field": f"effects.{ek}",
                            "old": ov.get(ek),
                            "new": nv.get(ek),
                            "summary": f"effects.{ek}: {ov.get(ek)} → {nv.get(ek)}{_fmt_pct_delta(ov.get(ek), nv.get(ek))}",
                        })
            elif k == "desc":
                od, nd = _strip_tags(ov), _strip_tags(nv)
                if od != nd:
                    changes.append({"field": "desc", "old": od, "new": nd, "summary": f"Desc: {od[:110]} → {nd[:110]}"})
            else:
                changes.append({"field": k, "old": ov, "new": nv, "summary": f"{k}: {ov} → {nv}"})

    for cv_diff in _diff_curve_values(old_e.get("curveValues") or {}, new_e.get("curveValues") or {}):
        cv_diff["summary"] = f"{cv_diff['field']}: {cv_diff['old']} → {cv_diff['new']}"
        changes.append(cv_diff)

    if not changes:
        return None
    return {
        "name": new_e.get("name") or old_e.get("name"),
        "apiName": new_e.get("apiName") or old_e.get("apiName"),
        "changes": changes,
    }


def _index_by_key(items: Iterable[Dict[str, Any]]) -> Dict[str, Dict[str, Any]]:
    out: Dict[str, Dict[str, Any]] = {}
    for row in items:
        key = row.get("apiName") or row.get("name")
        if key:
            out[str(key)] = row
    return out


def compute_patch_diff(
    base_source: str = METATFT_EN_URL,
    target_source: str = METATFT_PBE_EN_URL,
    query: str = "",
    category: str = "all",
    timeout: int = 20,
) -> Dict[str, Any]:
    """Compute a complete diff across champions, traits, items, augments, and encounters."""
    base = _load_feed(base_source, timeout=timeout)
    target = _load_feed(target_source, timeout=timeout)

    schema_meta: Dict[str, Any] = {}
    if SCHEMA_PATH.exists():
        raw_schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
        schema_meta = raw_schema.get("schema_meta") or raw_schema.get("_metadata") or {}
    hotfix_meta: Dict[str, Any] = {}
    if HOTFIX_OVERRIDES_PATH.exists():
        hf = json.loads(HOTFIX_OVERRIDES_PATH.read_text(encoding="utf-8"))
        hotfix_meta = {"patch_version": hf.get("patch_version"), "verified_date": hf.get("verified_date")}

    terms = [t.strip().lower() for t in query.split(",") if t.strip()]

    def _matches(entry: Dict[str, Any]) -> bool:
        if not terms:
            return True
        hay = f"{entry.get('name', '')} {entry.get('apiName', '')}".lower()
        return any(t in hay for t in terms)

    result: Dict[str, Any] = {
        "base_metadata": base.get("_metadata", {}),
        "target_metadata": target.get("_metadata", {}),
        "local_schema": schema_meta,
        "local_hotfix": hotfix_meta,
        "champions": [],
        "traits": [],
        "items": [],
        "augments": [],
        "encounters": [],
    }

    if category in ("all", "champions"):
        old_u = _index_by_key(base.get("units") or [])
        new_u = _index_by_key(target.get("units") or [])
        for k in sorted(set(old_u) | set(new_u)):
            if k not in old_u:
                entry = {"name": new_u[k].get("name"), "apiName": k, "cost": new_u[k].get("cost"), "changes": [{"field": "added", "summary": "New unit in target"}]}
            elif k not in new_u:
                entry = {"name": old_u[k].get("name"), "apiName": k, "cost": old_u[k].get("cost"), "changes": [{"field": "removed", "summary": "Removed in target"}]}
            else:
                entry = _diff_unit(old_u[k], new_u[k])
            if entry and _matches(entry):
                result["champions"].append(entry)

    cat_specs = [
        ("traits", ("effects", "desc")),
        ("items", ("effects", "composition", "associatedTraits", "statLine", "desc")),
        ("augments", ("effects", "rounds", "associatedTraits", "incompatibleTraits", "desc")),
        ("encounters", ("odds", "desc")),
    ]
    for cat_name, keys in cat_specs:
        if category not in ("all", cat_name):
            continue
        old_m = _index_by_key(base.get(cat_name) or [])
        new_m = _index_by_key(target.get(cat_name) or [])
        for k in sorted(set(old_m) | set(new_m)):
            if k not in old_m:
                entry = {"name": new_m[k].get("name"), "apiName": k, "changes": [{"field": "added", "summary": f"New {cat_name[:-1]} in target"}]}
            elif k not in new_m:
                entry = {"name": old_m[k].get("name"), "apiName": k, "changes": [{"field": "removed", "summary": f"Removed {cat_name[:-1]} in target"}]}
            else:
                entry = _diff_generic_entity(old_m[k], new_m[k], keys)
            if entry and _matches(entry):
                result[cat_name].append(entry)

    return result


def format_patch_diff(diff: Dict[str, Any]) -> str:
    """Format patch diff report cleanly for CLI output."""
    bm = diff.get("base_metadata") or {}
    tm = diff.get("target_metadata") or {}
    sm = diff.get("local_schema") or {}
    hm = diff.get("local_hotfix") or {}

    lines = [
        "",
        "=" * 88,
        "🧬 PATCH DIFF TOÀN DIỆN (Stats + attributeValues + curveValues + Traits + Items + Augments)",
        "=" * 88,
        f"• Base   : {bm.get('release', '?')} (generated: {bm.get('generated', '?')})",
        f"• Target : {tm.get('release', '?')} (generated: {tm.get('generated', '?')})",
    ]
    if sm or hm:
        lines.append(
            f"• Local  : schema={sm.get('patch_version', '?')} ({sm.get('last_verified', sm.get('verified_date', '?'))}) | "
            f"hotfix={hm.get('patch_version', '?')} ({hm.get('verified_date', '?')})"
        )
    if bm.get("release", "").startswith("rls-19.1.0") and sm.get("patch_version", "") not in ("", "19.1", "19.1.0"):
        lines.append(
            f"⚠️  LƯU Ý BASELINE: Feed Base đang ở {bm.get('release')}, cũ hơn bản Live cục bộ ({sm.get('patch_version')}). "
            "Cần loại trừ các thay đổi đã lên ở micropatch trung gian!"
        )

    # Champions grouped by cost
    champs = diff.get("champions") or []
    lines.append(f"\n📌 TƯỚNG THAY ĐỔI ({len(champs)}):")
    if not champs:
        lines.append("   Không đổi.")
    else:
        buckets: Dict[str, List[Dict[str, Any]]] = {"1G": [], "2G": [], "3G": [], "4G": [], "5G & 7G": [], "Khác": []}
        for c in champs:
            cost = c.get("cost")
            if cost in (1, 2, 3, 4):
                buckets[f"{cost}G"].append(c)
            elif cost in (5, 7):
                buckets["5G & 7G"].append(c)
            else:
                buckets["Khác"].append(c)
        for bname in ("1G", "2G", "3G", "4G", "5G & 7G", "Khác"):
            rows = buckets[bname]
            if not rows:
                continue
            lines.append(f"   [{bname}]")
            for c in sorted(rows, key=lambda x: str(x.get("name") or "")):
                lines.append(f"   • {c.get('name')} ({c.get('apiName')}):")
                for ch in c.get("changes") or []:
                    lines.append(f"       - {ch.get('summary')}")

    for cat_key, label in [
        ("traits", "TỘC / HỆ"),
        ("items", "TRANG BỊ / TẠO TÁC / ÁNH SÁNG"),
        ("augments", "LÕI NÂNG CẤP"),
        ("encounters", "KỲ NGỘ"),
    ]:
        rows = diff.get(cat_key) or []
        lines.append(f"\n📌 {label} THAY ĐỔI ({len(rows)}):")
        if not rows:
            lines.append("   Không đổi.")
        else:
            for r in sorted(rows, key=lambda x: str(x.get("name") or "")):
                lines.append(f"   • {r.get('name')} ({r.get('apiName')}):")
                for ch in r.get("changes") or []:
                    lines.append(f"       - {ch.get('summary')}")

    lines.append("")
    return "\n".join(lines)
