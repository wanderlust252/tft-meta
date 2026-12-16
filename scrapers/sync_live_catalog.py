"""Sync live TFT Set 19 catalog (champions, abilities, utility tags, traits, items, augments, encounters).

Primary feed: MetaTFT Set 19 Lookup JSON (EN + VI), which mirrors Riot's full client data
including exact `initialMana`, ability templates/calculations, `<keyword>` mechanics,
augment round restrictions (`2-1`, `3-2`, `4-2`), and all 25 opening encounters.
Fallback feed: TFTraits display API (`https://www.tftraits.com`).
"""

from __future__ import annotations

import datetime
from hashlib import sha256
import json
from pathlib import Path
import re
import sys
from typing import Any, Dict, List, Optional, Tuple
import urllib.request

BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))
LIVE_CATALOG_PATH = BASE_DIR / "data" / "live_catalog.json"
HOTFIX_OVERRIDES_PATH = BASE_DIR / "data" / "hotfix_overrides.json"
I18N_ENTITIES_VI_PATH = BASE_DIR / "data" / "i18n_entities_vi.json"
SCHEMA_PATH = BASE_DIR / "data" / "set19_schema.json"

METATFT_LOOKUP_BASE = "https://data.metatft.com/lookups"
METATFT_EN_URL = f"{METATFT_LOOKUP_BASE}/TFTSet19_latest_en_us.json"
METATFT_VI_URL = f"{METATFT_LOOKUP_BASE}/TFTSet19_latest_vi_vn.json"
METATFT_PBE_EN_URL = f"{METATFT_LOOKUP_BASE}/TFTSet19_pbe_en_us.json"

TFTRAITS_BASE_URL = "https://www.tftraits.com"
TFTRAITS_LANDING_URL = f"{TFTRAITS_BASE_URL}/set19/"
TFTRAITS_FEEDS = {
    name: f"{TFTRAITS_BASE_URL}/api/display/{name}?lang=en&set=19"
    for name in ("champions", "items", "traits")
}

ROLE_MAP: Dict[str, str] = {
    "DA_Role_AttackAssassin": "ADReaper",
    "DA_Role_AttackCaster": "ADCaster",
    "DA_Role_AttackFighter": "ADFighter",
    "DA_Role_AttackMarksman": "ADCarry",
    "DA_Role_AttackSpecialist": "ADSpecialist",
    "DA_Role_AttackSpecialist_Ammo": "ADSpecialist",
    "DA_Role_AttackSpecialist_Time": "ADSpecialist",
    "DA_Role_AttackTank": "ADTank",
    "DA_Role_AttackTank_Manaless": "ADTank",
    "DA_Role_HybridSpecialist": "HSpecialist",
    "DA_Role_HybridSpecialist_Ammo": "HSpecialist",
    "DA_Role_MagicAssassin": "APReaper",
    "DA_Role_MagicCaster": "APCaster",
    "DA_Role_MagicFighter": "APFighter",
    "DA_Role_MagicMarksman": "APCarry",
    "DA_Role_MagicSpecialist": "APSpecialist",
    "DA_Role_MagicTank": "APTank",
    "DA_Role_MagicTank_Manaless": "APTank",
}

ICON_SCALE_LABELS: Dict[str, str] = {
    "icon.ap": "AP",
    "icon.ad": "AD",
    "icon.health": "HP",
    "icon.armor": "Armor",
    "icon.mr": "MR",
    "icon.magicresist": "MR",
    "icon.as": "AS",
    "icon.attackspeed": "AS",
    "icon.mana": "Mana",
    "icon.crit": "Crit",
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


def _normalize_role(raw_role: Optional[str]) -> str:
    if not raw_role:
        return "Flexible"
    if raw_role in ROLE_MAP:
        return ROLE_MAP[raw_role]
    r = raw_role.replace("DA_Role_", "")
    prefix = "AP" if "Magic" in r else ("AD" if "Attack" in r else ("H" if "Hybrid" in r else ""))
    for cls, mapped in (
        ("Marksman", "Carry"),
        ("Assassin", "Reaper"),
        ("Caster", "Caster"),
        ("Fighter", "Fighter"),
        ("Tank", "Tank"),
        ("Specialist", "Specialist"),
    ):
        if cls in r:
            return f"{prefix}{mapped}"
    return raw_role


def _fmt_num(v: Any, fmt: str = "") -> str:
    if not isinstance(v, (int, float)):
        return str(v)
    val = float(v)
    if fmt == "percent":
        val = val * 100.0
    elif fmt == "percentMinusOne":
        val = (val - 1.0) * 100.0
    if abs(val - round(val)) < 1e-6:
        s = str(int(round(val)))
    else:
        s = f"{val:.2f}".rstrip("0").rstrip(".")
    if fmt in ("percent", "percentMinusOne"):
        return f"{s}%"
    return s


def _format_tier_list(vals: List[Any], fmt: str = "", max_stars: int = 3) -> str:
    if not vals:
        return "?"
    trimmed = vals[:max_stars] if len(vals) > max_stars else list(vals)
    formatted = [_fmt_num(x, fmt=fmt) for x in trimmed]
    if len(set(formatted)) == 1:
        return formatted[0]
    return "/".join(formatted)


def _lookup_curve_row(
    row_name: str,
    curve_values: Optional[Dict[str, Any]],
    curve_table: Optional[Dict[str, Any]],
    effects: Optional[Dict[str, Any]] = None,
) -> Optional[List[Any]]:
    for source in (curve_values or {}, curve_table or {}):
        for k, pairs in source.items():
            if k.lower() == row_name.lower() and isinstance(pairs, list) and pairs:
                if isinstance(pairs[0], list) and len(pairs[0]) >= 2:
                    return [p[1] for p in pairs]
                return pairs
    if effects:
        for k, v in effects.items():
            if k.lower() == row_name.lower():
                return [v] if not isinstance(v, list) else v
    return None


def render_tft_description(
    raw_desc: Optional[str],
    attribute_values: Optional[Dict[str, Any]] = None,
    curve_values: Optional[Dict[str, Any]] = None,
    curve_table: Optional[Dict[str, Any]] = None,
    effects: Optional[Dict[str, Any]] = None,
    max_stars: int = 3,
) -> str:
    """Resolve Riot `<TFTAttribute/>` and `<TFTCurveTable/>` tags into clean human-readable text."""
    if not raw_desc:
        return ""
    text = raw_desc

    # Strip <Rules>...</> glossary footnotes to keep descriptions concise and avoid false keyword hits
    text = re.sub(r"<Rules>.*?</>", "", text, flags=re.IGNORECASE | re.DOTALL)

    attr_map = attribute_values or {}

    def _replace_attr(m: re.Match[str]) -> str:
        attrs = m.group(1)
        aid_m = re.search(r'attributeID="([^"]+)"', attrs)
        icon_m = re.search(r'icon="([^"]+)"', attrs)
        fmt_m = re.search(r'format="([^"]+)"', attrs)
        fmt = fmt_m.group(1) if fmt_m else ""
        scale = ICON_SCALE_LABELS.get((icon_m.group(1) if icon_m else "").lower(), "")
        vals = attr_map.get(aid_m.group(1)) if aid_m else None
        val_str = _format_tier_list(vals, fmt=fmt, max_stars=max_stars) if isinstance(vals, list) else ""
        if val_str and scale:
            return f"{val_str} [{scale}]"
        if val_str:
            return val_str
        return f"[{scale}]" if scale else ""

    text = re.sub(r"<TFTAttribute\b([^>]*)/?>", _replace_attr, text, flags=re.IGNORECASE)

    def _replace_curve(m: re.Match[str]) -> str:
        attrs = m.group(1)
        row_m = re.search(r'row="([^"]+)"', attrs)
        fmt_m = re.search(r'format="([^"]+)"', attrs)
        fmt = fmt_m.group(1) if fmt_m else ""
        if not row_m:
            return ""
        vals = _lookup_curve_row(row_m.group(1), curve_values, curve_table, effects)
        if vals:
            return _format_tier_list(vals, fmt=fmt, max_stars=max_stars)
        return f"{{{row_m.group(1)}}}"

    text = re.sub(r"<TFTCurveTable\b([^>]*)/?>", _replace_curve, text, flags=re.IGNORECASE)

    # Replace line breaks and clean XML/HTML tags
    text = re.sub(r"<br\s*/?>", " ", text, flags=re.IGNORECASE)
    text = re.sub(r"<[^>]+>", "", text)
    text = text.replace("\r", " ").replace("\n", " ")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def extract_utility_tags(raw_desc: Optional[str], clean_desc: Optional[str] = None) -> List[str]:
    """Deterministically extract mechanical utility tags from English description (excluding <Rules> glossaries)."""
    if not raw_desc and not clean_desc:
        return []
    raw_no_rules = re.sub(r"<Rules>.*?</>", "", raw_desc or "", flags=re.IGNORECASE | re.DOTALL)
    kws = {m.strip().lower() for m in re.findall(r"<keyword>([^<]+)</", raw_no_rules, flags=re.IGNORECASE)}
    body = (clean_desc or render_tft_description(raw_no_rules)).lower()

    tags: List[str] = []

    def _add(tag: str) -> None:
        if tag not in tags:
            tags.append(tag)

    # 1. Anti-Heal (Burn / Wound)
    if "burn" in kws or re.search(r"\bburn(?:s|ed|ing)?\b", body):
        _add("burn")
        _add("anti_heal")
    if "wound" in kws or re.search(r"\bwound(?:s|ed|ing)?\b|reduc(?:e|es|ed|ing)\s+healing", body):
        _add("wound")
        _add("anti_heal")

    # 2. Armor Reduction (Team Sunder vs Flat Sunder vs Self Armor Pen)
    if any(k.startswith("sunder") for k in kws) or re.search(r"\bsunder(?:s|ed|ing)?\b", body):
        _add("sunder")
    if re.search(
        r"(?:reduc(?:e|es|ed|ing)|steal(?:s|ing)?)\s+[^\n.;]{0,35}\barmor\b",
        body,
    ):
        _add("sunder")
        if not re.search(r"\d+%\s*(?:sunder|armor)", body):
            _add("flat_sunder")
    if re.search(r"ignor(?:e|es|ed|ing)\s+[^\n.;]{0,25}\barmor\b|armor\s+penetration", body):
        _add("self_armor_pen")

    # 3. Magic Resist Reduction (Team Shred vs Flat Shred vs Self Magic Pen)
    if any(k.startswith("shred") for k in kws) or re.search(r"\bshred(?:s|ded|ding)?\b", body):
        _add("shred")
    if re.search(
        r"(?:reduc(?:e|es|ed|ing)|steal(?:s|ing)?)\s+[^\n.;]{0,45}magic\s+resist",
        body,
    ):
        _add("shred")
        if not re.search(r"\d+%\s*(?:shred|magic\s+resist)", body):
            _add("flat_shred")
    if re.search(r"ignor(?:e|es|ed|ing)\s+[^\n.;]{0,25}magic\s+resist|magic\s+penetration", body):
        _add("self_magic_pen")

    # 4. Hard Crowd Control (Stun / Knockup / Captivate / Taunt / Root / Pull)
    if (
        any(k.startswith("captivat") or k.startswith("stun") for k in kws)
        or re.search(
            r"\b(?:stunn?(?:s|ed|ing)?|knock(?:s|ed|ing)?\s+up|knockup|airborne|captivat(?:e|es|ed|ing)|taunt(?:s|ed|ing)?|root(?:s|ed|ing)?|pull(?:s|ed|ing)?)\b",
            body,
        )
    ):
        _add("hard_cc")

    # 5. Chill / Attack Speed Slow / Movement Slow
    if any(k.startswith("chill") or k.startswith("slow") for k in kws) or re.search(
        r"\bchill(?:s|ed|ing)?\b|attack\s+speed\s+slow|\bslow(?:s|ed|ing)?\b", body
    ):
        _add("chill_slow")

    # 6. Mana Reave
    if "mana reave" in kws or re.search(r"mana\s+reave|increas(?:e|es|ed|ing)\s+[^\n.;]{0,25}max\s+mana", body):
        _add("mana_reave")

    # 7. Shielding & Sustain & Durability
    if re.search(r"\bshield(?:s|ed|ing)?\b", body):
        _add("shield")
    if re.search(r"\b(?:heal(?:s|ed|ing)?|omnivamp|restor(?:e|es|ed|ing)\s+[^\n.;]{0,25}health)\b", body):
        _add("heal_sustain")
    if re.search(r"\bdurability\b|damage\s+reduction|take[s]?\s+[0-9/%]+\s+less\s+damage", body):
        _add("durability")
    if re.search(r"\bdamage\s+amp\b", body):
        _add("damage_amp")

    # 8. Special Combat / Economy States
    if re.search(r"immune\s+to\s+crowd\s+control|remov(?:e|es|ed|ing)\s+negative\s+effects|\bcleanse[s]?\b", body):
        _add("cc_immunity_cleanse")
    if re.search(r"\buntargetable\b", body):
        _add("untargetable")
    if re.search(r"\bexecut(?:e|es|ed|ing)\b", body):
        _add("execute")
    if re.search(r"\btrue\s+damage\b", body):
        _add("true_damage")
    if re.search(r"\bsummon(?:s|ed|ing)?\b", body):
        _add("summon")
    if re.search(
        r"\b(?:drop(?:s|ping)?\s+[^\n.;]{0,25}(?:gold|loot|orb)|gain(?:s|ing)?\s+(?:[0-9/%]+\s+gold|loot)|print(?:s|ing)?\s+gold|free\s+[^\n.;]{0,15}reroll|generat(?:e|es|ing)\s+xp)\b",
        body,
    ):
        _add("econ_loot")

    return tags


def _classify_item(row: Dict[str, Any]) -> str:
    api = (row.get("apiName") or "").lower()
    tags = [str(t).lower() for t in (row.get("tags") or [])]
    comp = row.get("composition") or []
    if "emblem" in api or any("emblem" in t for t in tags) or row.get("associatedTraits"):
        return "emblem"
    if "radiant" in api or any("radiant" in t for t in tags):
        return "radiant"
    if "artifact" in api or any("artifact" in t for t in tags):
        return "artifact"
    if "support" in api or any("support" in t for t in tags):
        return "support"
    if len(comp) == 2:
        return "standard"
    if not comp and any("component" in t for t in tags):
        return "component"
    return "other"


def _extract_scalings(ability: Dict[str, Any]) -> List[str]:
    calcs = ability.get("attributeCalcs") or {}
    scalings: List[str] = []
    for calc in calcs.values():
        if not isinstance(calc, dict):
            continue
        for term in calc.get("terms", []) or []:
            sc = term.get("scaling")
            if sc and sc not in scalings:
                scalings.append(sc)
    return scalings


def fetch_metatft_lookup_catalog(channel: str = "live", timeout: int = 20) -> Dict[str, Any]:
    """Fetch complete Set 19 catalog (EN + VI) from MetaTFT Lookup feeds."""
    en_url = METATFT_PBE_EN_URL if channel.lower() == "pbe" else METATFT_EN_URL
    en_bytes = _http_get_bytes(en_url, timeout=timeout)
    en_data = json.loads(en_bytes.decode("utf-8"))

    vi_data: Dict[str, Any] = {}
    vi_bytes = b""
    try:
        vi_bytes = _http_get_bytes(METATFT_VI_URL, timeout=timeout)
        vi_data = json.loads(vi_bytes.decode("utf-8"))
    except Exception:
        vi_data = {}

    vi_units = {u.get("apiName"): u for u in vi_data.get("units", []) if u.get("apiName")}
    vi_traits = {t.get("apiName"): t for t in vi_data.get("traits", []) if t.get("apiName")}
    vi_items = {i.get("apiName"): i for i in vi_data.get("items", []) if i.get("apiName")}
    vi_augs = {a.get("apiName"): a for a in vi_data.get("augments", []) if a.get("apiName")}
    vi_encs = {e.get("apiName"): e for e in vi_data.get("encounters", []) if e.get("apiName")}

    champions: List[Dict[str, Any]] = []
    non_shop_units: List[Dict[str, Any]] = []

    for row in en_data.get("units", []):
        api_id = row.get("apiName") or row.get("characterName") or ""
        v_row = vi_units.get(api_id, {})
        cost = int(row.get("cost") or 1)
        max_stars = 2 if cost >= 5 else 3

        ab = row.get("ability") or {}
        v_ab = v_row.get("ability") or {}
        ab_raw_desc = ab.get("desc") or ""
        ab_clean_en = render_tft_description(
            ab_raw_desc,
            attribute_values=ab.get("attributeValues") or row.get("attributeValues"),
            curve_values=ab.get("curveValues") or row.get("curveValues"),
            curve_table=row.get("curveTable"),
            max_stars=max_stars,
        )
        ab_clean_vi = render_tft_description(
            v_ab.get("desc") or "",
            attribute_values=v_ab.get("attributeValues") or ab.get("attributeValues") or row.get("attributeValues"),
            curve_values=v_ab.get("curveValues") or ab.get("curveValues") or row.get("curveValues"),
            curve_table=v_row.get("curveTable") or row.get("curveTable"),
            max_stars=max_stars,
        )
        raw_no_rules = re.sub(r"<Rules>.*?</>", "", ab_raw_desc, flags=re.IGNORECASE | re.DOTALL)
        keywords = sorted({m.strip() for m in re.findall(r"<keyword>([^<]+)</", raw_no_rules, flags=re.IGNORECASE)})
        util_tags = extract_utility_tags(ab_raw_desc, ab_clean_en)

        # Also check extraAbilities (e.g., Hero Augment override abilities or multi-form spells)
        extra_abilities = []
        for ex in row.get("extraAbilities") or []:
            if not isinstance(ex, dict):
                continue
            ex_desc_raw = ex.get("desc") or ""
            ex_clean = render_tft_description(
                ex_desc_raw,
                attribute_values=ex.get("attributeValues") or row.get("attributeValues"),
                curve_values=ex.get("curveValues") or row.get("curveValues"),
                curve_table=row.get("curveTable"),
                max_stars=max_stars,
            )
            extra_abilities.append({
                "name": ex.get("name", ""),
                "desc": ex_clean,
                "utility_tags": extract_utility_tags(ex_desc_raw, ex_clean),
            })

        unlock_obj = row.get("unlock") or {}
        v_unlock_obj = v_row.get("unlock") or {}
        unlock_text: Optional[str] = None
        unlock_detail: Optional[Dict[str, Any]] = None
        if unlock_obj:
            conds = unlock_obj.get("conditions") or []
            v_conds = v_unlock_obj.get("conditions") or []
            c0 = conds[0] if conds else {}
            vc0 = v_conds[0] if v_conds else {}
            unlock_text = (
                unlock_obj.get("manual_conditions")
                or c0.get("text")
                or render_tft_description(c0.get("description"), curve_values=c0.get("curveValues"))
            )
            unlock_text_vi = (
                v_unlock_obj.get("manual_conditions")
                or vc0.get("text")
                or render_tft_description(vc0.get("description"), curve_values=vc0.get("curveValues") or c0.get("curveValues"))
            )
            unlock_detail = {
                "min_level": int(unlock_obj.get("levelRequired") or 1),
                "text": unlock_text,
                "text_vi": unlock_text_vi or unlock_text,
                "required_value": c0.get("RequiredValue"),
            }

        raw_role = row.get("role") or ""
        stats_raw = row.get("stats") or {}
        disp_en = row.get("name") or row.get("en_name") or api_id
        disp_vi = v_row.get("name") or disp_en
        if api_id == "DA_AkaliKDA19":
            disp_en = "K/DA Akali"
            disp_vi = "Akali K/DA"
        elif api_id == "DA_Akali_TrueDamage19":
            disp_en = "True Damage Akali"
            disp_vi = "Akali True Damage"
        entry = {
            "id": api_id,
            "name": disp_en,
            "name_vi": disp_vi,
            "cost": cost,
            "team_planner_code": row.get("codeValue"),
            "team_planner_hex": row.get("code"),
            "pool_count": row.get("poolCount"),
            "role": _normalize_role(raw_role),
            "role_raw": raw_role,
            "is_manaless": "manaless" in raw_role.lower() or (stats_raw.get("mana") in (0, None)),
            "uses_ammo": "ammo" in raw_role.lower(),
            "traits": [
                {"id": tid, "amount": 1}
                for tid in (row.get("traitApiNames") or [])
                if tid
            ],
            "trait_names": list(row.get("traits") or []),
            "stats": {
                "hp": stats_raw.get("hp"),
                "mana": stats_raw.get("mana"),
                "initialMana": stats_raw.get("initialMana", 0),
                "damage": stats_raw.get("damage"),
                "armor": stats_raw.get("armor"),
                "magicResist": stats_raw.get("magicResist"),
                "attackSpeed": round(float(stats_raw.get("attackSpeed", 0.0) or 0.0), 3),
                "range": stats_raw.get("range"),
                "critChance": stats_raw.get("critChance", 0.25),
                "critMultiplier": stats_raw.get("critMultiplier", 1.4),
            },
            "unlock": unlock_text,
            "unlock_detail": unlock_detail,
            "ability": {
                "name": ab.get("name", ""),
                "name_vi": v_ab.get("name") or ab.get("name", ""),
                "desc": ab_clean_en,
                "desc_vi": ab_clean_vi or ab_clean_en,
                "scalings": _extract_scalings(ab),
                "keywords": keywords,
                "utility_tags": util_tags,
            },
            "extra_abilities": extra_abilities,
        }

        if row.get("shopUnit"):
            champions.append(entry)
        else:
            non_shop_units.append(entry)

    traits: List[Dict[str, Any]] = []
    for row in en_data.get("traits", []):
        tid = row.get("apiName") or ""
        v_row = vi_traits.get(tid, {})
        is_unique = (row.get("type") or "").lower() == "unique"
        bps = sorted({
            int(e["minUnits"])
            for e in (row.get("effects") or [])
            if isinstance(e, dict) and (e.get("minUnits") or 0) > 0 and (is_unique or e.get("style") != 6)
        })
        if not bps:
            bps = sorted({
                int(e["minUnits"])
                for e in (row.get("effects") or [])
                if isinstance(e, dict) and (e.get("minUnits") or 0) > 0
            })
        if not bps and row.get("desc"):
            bps = sorted({int(m) for m in re.findall(r"\((\d+)\)", row.get("desc") or "") if 1 <= int(m) <= 25})
        quest_bps = sorted({
            int(e["minUnits"])
            for e in (row.get("effects") or [])
            if isinstance(e, dict) and (e.get("minUnits") or 0) > 0 and not is_unique and e.get("style") == 6
        })
        clean_en = render_tft_description(
            row.get("desc"),
            curve_values=row.get("curveValues"),
            curve_table=row.get("curveTable"),
        )
        clean_vi = render_tft_description(
            v_row.get("desc"),
            curve_values=v_row.get("curveValues") or row.get("curveValues"),
            curve_table=v_row.get("curveTable") or row.get("curveTable"),
        )
        traits.append({
            "id": tid,
            "name": row.get("name") or row.get("en_name") or tid,
            "name_vi": v_row.get("name") or row.get("name") or tid,
            "is_unique": is_unique,
            "breakpoints": bps,
            "quest_breakpoints": quest_bps,
            "effects": row.get("effects") or [],
            "description": clean_en,
            "description_vi": clean_vi or clean_en,
            "utility_tags": extract_utility_tags(row.get("desc"), clean_en),
        })

    items: List[Dict[str, Any]] = []
    for row in en_data.get("items", []):
        iid = row.get("apiName") or row.get("id") or ""
        v_row = vi_items.get(iid, {})
        clean_en = render_tft_description(
            row.get("desc"),
            curve_values=row.get("curveValues"),
            curve_table=row.get("curveTable"),
            effects=row.get("effects"),
        )
        clean_vi = render_tft_description(
            v_row.get("desc"),
            curve_values=v_row.get("curveValues") or row.get("curveValues"),
            curve_table=v_row.get("curveTable") or row.get("curveTable"),
            effects=v_row.get("effects") or row.get("effects"),
        )
        items.append({
            "id": iid,
            "name": row.get("name") or row.get("en_name") or iid,
            "name_vi": v_row.get("name") or row.get("name") or iid,
            "category": _classify_item(row),
            "composition": row.get("composition") or [],
            "associated_traits": row.get("associatedTraits") or [],
            "effects": row.get("effects") or {},
            "curve_values": row.get("curveValues") or {},
            "tags": row.get("tags") or [],
            "unique": bool(row.get("unique")),
            "description": clean_en,
            "description_vi": clean_vi or clean_en,
            "utility_tags": extract_utility_tags(row.get("desc"), clean_en),
        })

    augments: List[Dict[str, Any]] = []
    for row in en_data.get("augments", []):
        aid = row.get("apiName") or row.get("id") or ""
        v_row = vi_augs.get(aid, {})
        clean_en = render_tft_description(
            row.get("desc"),
            curve_values=row.get("curveValues"),
            curve_table=row.get("curveTable"),
            effects=row.get("effects"),
        )
        clean_vi = render_tft_description(
            v_row.get("desc"),
            curve_values=v_row.get("curveValues") or row.get("curveValues"),
            curve_table=v_row.get("curveTable") or row.get("curveTable"),
            effects=v_row.get("effects") or row.get("effects"),
        )
        tags = row.get("tags") or []
        augments.append({
            "id": aid,
            "name": row.get("name") or row.get("en_name") or aid,
            "name_vi": v_row.get("name") or row.get("name") or aid,
            "rarity": row.get("rarity"),
            "rounds": row.get("rounds") or [],
            "associated_traits": row.get("associatedTraits") or [],
            "incompatible_traits": row.get("incompatibleTraits") or [],
            "excluded_from_catalog": "Augment.ExcludeFromCatalog" in tags,
            "effects": row.get("effects") or {},
            "curve_values": row.get("curveValues") or {},
            "tags": tags,
            "description": clean_en,
            "description_vi": clean_vi or clean_en,
            "utility_tags": extract_utility_tags(row.get("desc"), clean_en),
        })

    encounters: List[Dict[str, Any]] = []
    for row in en_data.get("encounters", []):
        eid = row.get("apiName") or ""
        v_row = vi_encs.get(eid, {})
        clean_en = render_tft_description(
            row.get("desc"),
            curve_values=row.get("curveValues"),
            curve_table=row.get("curveTable"),
        )
        clean_vi = render_tft_description(
            v_row.get("desc"),
            curve_values=v_row.get("curveValues") or row.get("curveValues"),
            curve_table=v_row.get("curveTable") or row.get("curveTable"),
        )
        encounters.append({
            "id": eid,
            "name": row.get("name") or row.get("en_name") or eid,
            "name_vi": v_row.get("name") or row.get("name") or eid,
            "description": clean_en,
            "description_vi": clean_vi or clean_en,
            "tags": row.get("tags") or [],
        })

    roles: Dict[str, Any] = {}
    for rid, rinfo in (en_data.get("roleData") or {}).items():
        if not isinstance(rinfo, dict):
            continue
        roles[rid] = {
            "name": rinfo.get("name") or rid,
            "resource_type": rinfo.get("resourceType"),
            "tags": rinfo.get("roleTags") or [],
            "description": render_tft_description(rinfo.get("desc")),
        }

    armory_items: List[Dict[str, Any]] = []
    for row in en_data.get("armory_items") or []:
        if not isinstance(row, dict):
            continue
        ai_id = row.get("apiName") or ""
        armory_items.append({
            "id": ai_id,
            "name": row.get("name") or ai_id,
            "tags": row.get("tags") or [],
            "curve_values": row.get("curveValues") or {},
            "description": render_tft_description(
                row.get("desc"),
                curve_values=row.get("curveValues"),
                curve_table=row.get("curveTable"),
                effects=row.get("effects"),
            ),
        })

    sources: Dict[str, Any] = {
        "en_us": {"url": en_url, "sha256": sha256(en_bytes).hexdigest()},
    }
    if vi_bytes:
        sources["vi_vn"] = {"url": METATFT_VI_URL, "sha256": sha256(vi_bytes).hexdigest()}

    return {
        "set": 19,
        "channel": "PBE" if channel.lower() == "pbe" else "Live",
        "source_build": f"metatft_lookup_{channel.lower()}",
        "synced_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "source_landing": en_url,
        "sources": sources,
        "champions": champions,
        "non_shop_units": non_shop_units,
        "traits": traits,
        "items": items,
        "augments": augments,
        "encounters": encounters,
        "roles": roles,
        "armory_items": armory_items,
    }


def _fetch_tftraits_fallback(timeout: int = 20) -> Dict[str, Any]:
    """Fallback fetcher using TFTraits display API if MetaTFT lookup is unreachable."""
    raw_bytes: Dict[str, bytes] = {
        name: _http_get_bytes(url, timeout=timeout) for name, url in TFTRAITS_FEEDS.items()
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
            "breakpoints": sorted({
                int(e["minUnits"])
                for e in row.get("effects", [])
                if isinstance(e, dict) and e.get("minUnits") is not None
            }),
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
    return {
        "set": 19,
        "channel": "Live",
        "source_build": "tftraits_fallback",
        "synced_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "source_landing": TFTRAITS_LANDING_URL,
        "sources": {
            name: {"url": url, "sha256": sha256(raw_bytes[name]).hexdigest()}
            for name, url in TFTRAITS_FEEDS.items()
        },
        "champions": champions,
        "traits": traits,
        "items": items,
        "augments": [],
        "encounters": [],
    }


def fetch_live_catalog(timeout: int = 20, channel: str = "live") -> Dict[str, Any]:
    """Fetch Set 19 live catalog with full abilities, utility tags, rounds, and encounters."""
    try:
        return fetch_metatft_lookup_catalog(channel=channel, timeout=timeout)
    except Exception:
        if channel.lower() == "pbe":
            raise
        return _fetch_tftraits_fallback(timeout=timeout)


def sync_schema_breakpoints(
    catalog: Dict[str, Any], schema_path: Path = SCHEMA_PATH, patch_version: str = ""
) -> List[Tuple[str, List[int], List[int]]]:
    """Update non-quest trait breakpoints & verified patch meta in set19_schema.json from live catalog."""
    with open(schema_path, "r", encoding="utf-8") as f:
        schema = json.load(f)

    live_bps: Dict[str, List[int]] = {}
    for t in catalog.get("traits", []):
        if t.get("name") and t.get("breakpoints"):
            # Include quest breakpoints (e.g. K/DA 21, Ionic Spark 10) if schema tracks full ladder
            combined = sorted(set(t["breakpoints"]) | set(t.get("quest_breakpoints") or []))
            live_bps[t["name"].strip().lower()] = combined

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

    meta = schema.setdefault("schema_meta", {})
    meta["last_verified"] = datetime.date.today().isoformat()
    if patch_version:
        meta["patch_version"] = patch_version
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


def _apply_text_replacements(text: str, pairs: List[List[str]]) -> Tuple[str, bool]:
    """Apply exact [old, new] string replacements and report whether any changed."""
    changed = False
    for pair in pairs or []:
        if len(pair) != 2:
            continue
        old, new = pair[0], pair[1]
        if old and old in text:
            text = text.replace(old, new)
            changed = True
    return text, changed


def _apply_hotfix_overrides(catalog: Dict[str, Any]) -> Tuple[str, List[str]]:
    """Overlay verified micropatch/hotfix adjustments from data/hotfix_overrides.json."""
    if not HOTFIX_OVERRIDES_PATH.exists():
        return "", []
    overrides = json.loads(HOTFIX_OVERRIDES_PATH.read_text(encoding="utf-8"))
    patch_ver = str(overrides.get("patch_version") or "").strip()
    applied: List[str] = []

    champ_ov = {k.strip().lower(): v for k, v in (overrides.get("champions") or {}).items()}
    for c in catalog.get("champions", []):
        cname = (c.get("name") or "").strip()
        ov = champ_ov.get(cname.lower())
        if not ov:
            continue
        touched = False
        if ov.get("stats") and isinstance(c.get("stats"), dict):
            for sk, sv in ov["stats"].items():
                if c["stats"].get(sk) != sv:
                    c["stats"][sk] = sv
                    touched = True
        ab = c.get("ability") or {}
        if ov.get("ability_replacements_en") and ab.get("desc"):
            new_desc, ch = _apply_text_replacements(ab["desc"], ov["ability_replacements_en"])
            if ch:
                ab["desc"] = new_desc
                touched = True
        if ov.get("ability_replacements_vi") and ab.get("desc_vi"):
            new_desc_vi, ch = _apply_text_replacements(ab["desc_vi"], ov["ability_replacements_vi"])
            if ch:
                ab["desc_vi"] = new_desc_vi
                touched = True
        if touched:
            c["hotfix_patch"] = patch_ver or "hotfix"
            if ov.get("note"):
                c["hotfix_note"] = ov["note"]
            applied.append(f"Champion {cname}: {ov.get('note') or patch_ver}")

    for section in ("traits", "items", "augments"):
        sec_ov = {k.strip().lower(): v for k, v in (overrides.get(section) or {}).items()}
        if not sec_ov:
            continue
        for entry in catalog.get(section, []):
            ename = (entry.get("name") or "").strip()
            ov = sec_ov.get(ename.lower())
            if not ov:
                continue
            touched = False
            for field in ("description", "description_vi"):
                rep_key = f"{field}_replacements"
                if ov.get(rep_key) and entry.get(field):
                    new_val, ch = _apply_text_replacements(entry[field], ov[rep_key])
                    if ch:
                        entry[field] = new_val
                        touched = True
            if touched:
                entry["hotfix_patch"] = patch_ver or "hotfix"
                if ov.get("note"):
                    entry["hotfix_note"] = ov["note"]
                applied.append(f"{section[:-1].title()} {ename}: {ov.get('note') or patch_ver}")

    if applied and patch_ver:
        catalog["hotfix_patch"] = patch_ver
        catalog["hotfix_applied"] = applied
    return patch_ver, applied


def _overlay_tftflow_live_client_data(catalog: Dict[str, Any], timeout: int = 25) -> Dict[str, int]:
    """Overlay latest Riot Live client-bin numbers & parsed tooltips from TFTFlow onto MetaTFT lookup."""
    from scrapers.sync_mechanics_data import clean_tftflow_html, fetch_tftflow_bundles

    bundle_keys = [
        "set19-champion-data-js-js",
        "set19-trait-data-js-js",
        "set19-item-data-js-js",
        "set19-augment-data-js-js",
        "set19-encounter-data-js-js",
    ]
    urls, bundles = fetch_tftflow_bundles(bundle_keys, timeout=timeout)
    champs_f = bundles.get("set19-champion-data-js-js") or {}
    traits_f = bundles.get("set19-trait-data-js-js") or {}
    items_f = bundles.get("set19-item-data-js-js") or {}
    augs_f = bundles.get("set19-augment-data-js-js") or {}
    encs_f = bundles.get("set19-encounter-data-js-js") or {}

    counts = {"champions_stats": 0, "champions_abilities": 0, "traits": 0, "items": 0, "augments": 0, "encounters": 0}

    # Detect if TFTFlow client-bin is lagging behind MetaTFT (e.g. MetaTFT jumped to 19.2 while TFTFlow is still 19.1c)
    cat_by_id = {c["id"]: c for c in catalog.get("champions", []) if c.get("id")}
    tftflow_behind = False
    for sid, skey, new_val, old_val in (
        ("DA_Varus19", "mana", 65, 70),
        ("DA_DrMundo19", "armor", 65, 60),
        ("DA_Aphelios19", "damage", 65, 60),
    ):
        cs = (cat_by_id.get(sid) or {}).get("stats") or {}
        fs = champs_f.get(sid) or {}
        try:
            f_val = int(round(float(fs.get(skey)))) if fs.get(skey) not in (None, "") else None
        except (TypeError, ValueError):
            f_val = None
        if cs.get(skey) == new_val and f_val == old_val:
            tftflow_behind = True
            break

    for c in catalog.get("champions", []):
        fc = champs_f.get(c["id"])
        if not isinstance(fc, dict):
            continue
        st = c.get("stats") or {}
        stat_changed = False
        if not tftflow_behind:
            for int_key in ("hp", "mana", "initialMana", "damage", "armor", "magicResist", "range"):
                raw_v = fc.get(int_key)
                if raw_v is None or raw_v == "":
                    continue
                iv = int(round(float(raw_v)))
                if int_key == "hp" and iv <= 0 and (st.get("hp") or 0) > 0:
                    continue
                if st.get(int_key) != iv:
                    st[int_key] = iv
                    stat_changed = True
            raw_as = fc.get("attackSpeed")
            if raw_as is not None and raw_as != "":
                fas = round(float(raw_as), 3)
                if fas > 0 and st.get("attackSpeed") != fas:
                    st["attackSpeed"] = fas
                    stat_changed = True
            if stat_changed:
                c["is_manaless"] = "manaless" in (c.get("role_raw") or "").lower() or (st.get("mana") in (0, None))
                counts["champions_stats"] += 1

        f_abs = fc.get("abilities") or []
        if f_abs and isinstance(f_abs[0], dict):
            live_desc = clean_tftflow_html(f_abs[0].get("desc_parsed"))
            ab = c.get("ability") or {}
            if live_desc and (not tftflow_behind or not ab.get("desc")) and ab.get("desc") != live_desc:
                ab["desc"] = live_desc
                ab["utility_tags"] = extract_utility_tags(f_abs[0].get("desc_parsed"), live_desc)
                counts["champions_abilities"] += 1
            if len(f_abs) > 1:
                new_extras = []
                for ex in f_abs[1:]:
                    if not isinstance(ex, dict):
                        continue
                    ex_d = clean_tftflow_html(ex.get("desc_parsed"))
                    if ex_d:
                        new_extras.append({
                            "name": ex.get("name") or "",
                            "desc": ex_d,
                            "utility_tags": extract_utility_tags(ex.get("desc_parsed"), ex_d),
                        })
                if new_extras:
                    c["extra_abilities"] = new_extras

    for t in catalog.get("traits", []):
        ft = traits_f.get(t["id"])
        if not isinstance(ft, dict):
            continue
        live_desc = clean_tftflow_html(ft.get("desc_parsed") or ft.get("desc"))
        if live_desc and (not tftflow_behind or not t.get("description")) and t.get("description") != live_desc:
            t["description"] = live_desc
            t["utility_tags"] = extract_utility_tags(ft.get("desc_parsed"), live_desc)
            counts["traits"] += 1

    for it in catalog.get("items", []):
        fi = items_f.get(it["id"])
        if not isinstance(fi, dict):
            continue
        live_desc = clean_tftflow_html(fi.get("desc_parsed") or fi.get("desc"))
        stat_line = clean_tftflow_html(fi.get("stat_line") or fi.get("statLine"))
        if stat_line and (not tftflow_behind or not it.get("stat_line")):
            it["stat_line"] = stat_line
        if live_desc and (not tftflow_behind or not it.get("description")) and it.get("description") != live_desc:
            it["description"] = live_desc
            it["utility_tags"] = extract_utility_tags(fi.get("desc_parsed"), live_desc)
            counts["items"] += 1

    for aug in catalog.get("augments", []):
        fa = augs_f.get(aug["id"])
        if not isinstance(fa, dict):
            continue
        f_name = (fa.get("name") or "").strip()
        if f_name and not tftflow_behind and aug.get("name") != f_name:
            aug["name"] = f_name
        live_desc = clean_tftflow_html(fa.get("desc_parsed") or fa.get("desc"))
        if live_desc and (not tftflow_behind or not aug.get("description")) and aug.get("description") != live_desc:
            aug["description"] = live_desc
            aug["utility_tags"] = extract_utility_tags(fa.get("desc_parsed"), live_desc)
            counts["augments"] += 1

    for enc in catalog.get("encounters", []):
        fe = encs_f.get(enc["id"])
        if not isinstance(fe, dict):
            continue
        live_desc = clean_tftflow_html(fe.get("desc_parsed") or fe.get("desc"))
        if live_desc and (not tftflow_behind or not enc.get("description")) and enc.get("description") != live_desc:
            enc["description"] = live_desc
            counts["encounters"] += 1

    catalog.setdefault("sources", {})["tftflow_live_client_bin"] = {
        "url": "https://tftflow.com",
        "mode": "supplement_only (tftflow behind metatft)" if tftflow_behind else "full_overlay",
        "bundles": {k: urls.get(k) for k in bundle_keys if urls.get(k)},
        "overlaid_counts": counts,
    }
    catalog["source_build"] = "multi_source_live (tftflow_client_bin + metatft_en_vi + ddragon_vi)"
    return counts


def _overlay_ddragon_vi_names(catalog: Dict[str, Any], i18n_payload: Dict[str, Any]) -> int:
    """Ensure official Riot Data Dragon vi_VN names are reflected in live_catalog.json."""
    updated = 0
    for cat_key, i18n_key in (
        ("champions", "champions"),
        ("items", "items"),
        ("traits", "traits"),
        ("augments", "augments"),
    ):
        vmap = i18n_payload.get(i18n_key) or {}
        for row in catalog.get(cat_key, []):
            if row.get("id") in ("DA_AkaliKDA19", "DA_Akali_TrueDamage19"):
                continue
            en_name = row.get("name") or ""
            nk = _norm_i18n_key(en_name)
            vi = vmap.get(en_name) or (vmap.get(f"{nk}__radiant") if "radiant" in en_name.lower() else vmap.get(nk))
            if vi and row.get("name_vi") == en_name and vi != en_name:
                row["name_vi"] = vi
                updated += 1
    return updated


def _cross_fill_missing_stats_from_tftraits(catalog: Dict[str, Any], timeout: int = 20) -> int:
    """Fill missing/zero champion base HP from TFTraits Set 19 feed (e.g. Locke, Shyvana, Sona, Tibbers)."""
    raw = json.loads(_http_get_bytes(TFTRAITS_FEEDS["champions"], timeout=timeout).decode("utf-8"))
    by_id = {r.get("characterId"): (r.get("stats") or {}) for r in raw if r.get("characterId")}
    by_name = {(r.get("displayName") or "").strip().lower(): (r.get("stats") or {}) for r in raw}
    filled = 0
    for c in catalog.get("champions", []):
        st = c.get("stats") or {}
        t_st = by_id.get(c["id"]) or by_name.get((c.get("name") or "").strip().lower()) or {}
        if not st.get("hp") and (t_st.get("hp") or 0) > 0:
            st["hp"] = int(t_st["hp"])
            filled += 1
    return filled


def run_sync(timeout: int = 25) -> Dict[str, Any]:
    """Fetch live catalog, overlay TFTFlow Live client-bin + TFTraits stats + DDragon vi_VN + hotfixes."""
    catalog = fetch_live_catalog(timeout=timeout)
    tftflow_overlay = {}
    try:
        tftflow_overlay = _overlay_tftflow_live_client_data(catalog, timeout=timeout)
    except Exception as exc:
        tftflow_overlay = {"error": str(exc)}

    try:
        tftflow_overlay["tftraits_hp_filled"] = _cross_fill_missing_stats_from_tftraits(catalog, timeout=timeout)
    except Exception as exc:
        tftflow_overlay["tftraits_hp_error"] = str(exc)

    i18n_summary: Dict[str, Any] = {}
    try:
        i18n_summary = sync_ddragon_vi_entities(timeout=timeout)
        if I18N_ENTITIES_VI_PATH.exists():
            i18n_payload = json.loads(I18N_ENTITIES_VI_PATH.read_text(encoding="utf-8"))
            i18n_summary["catalog_vi_names_enriched"] = _overlay_ddragon_vi_names(catalog, i18n_payload)
    except Exception as e:
        i18n_summary = {"error": str(e)}

    hotfix_patch, hotfix_applied = _apply_hotfix_overrides(catalog)
    if hotfix_patch:
        catalog["hotfix_patch"] = hotfix_patch

    LIVE_CATALOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(LIVE_CATALOG_PATH, "w", encoding="utf-8") as f:
        json.dump(catalog, f, indent=2, ensure_ascii=False)
        f.write("\n")
    changes = sync_schema_breakpoints(catalog, SCHEMA_PATH, patch_version=hotfix_patch)
    return {
        "catalog_path": str(LIVE_CATALOG_PATH),
        "champions": len(catalog["champions"]),
        "non_shop_units": len(catalog.get("non_shop_units", [])),
        "traits": len(catalog["traits"]),
        "items": len(catalog["items"]),
        "augments": len(catalog["augments"]),
        "encounters": len(catalog.get("encounters", [])),
        "roles": len(catalog.get("roles", {})),
        "armory_items": len(catalog.get("armory_items", [])),
        "tftflow_live_overlay": tftflow_overlay,
        "hotfix_patch": hotfix_patch,
        "hotfix_applied": hotfix_applied,
        "schema_changes": changes,
        "i18n_vi": i18n_summary,
    }


if __name__ == "__main__":
    summary = run_sync()
    print(json.dumps(summary, indent=2, ensure_ascii=False))
