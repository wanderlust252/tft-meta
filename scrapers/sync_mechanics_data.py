"""
TFT Set 19: Prismatic Tour — Multi-Source Augment, Loot & Game Mechanics Sync Pipeline
======================================================================================
Tự động cào, giải mã và hợp nhất dữ liệu cơ chế game & lõi nâng cấp Set 19 từ 4 nguồn:
1. TFTFlow Live Client Bin (`https://tftflow.com` `<script id="set19-...">` JSON bundles):
   - 50 Loot & Minigame Tables (`DT_*` từ client Riot: Cheat Code I/II/III kèm toàn bộ chuỗi
     mật mã Stage 2 -> Stage 6+, Booster Box/Pack, Call To Chaos, Golden Egg, True Damage,
     Hyperpop, 8-Bit, Tango, Indie, Ionic Spark, Gu Feng, Beach Pop, Collab, Prismatic Tour...)
   - 5 Prismatic Trait Quests & 9 Prismatic Tour / Tour+ augments
   - Trait Tables (Illbeats 4-channel Decibel Mixer theo bản Live mới nhất)
   - Special Slots / Champion Armory & Selectors (Mundo Contract, Heartsteel Bias, Instruments...)
   - Augment Tactical Archetype Groups & Opener Formulas & Champion Default Builds
   - Bản Live mới nhất của Champions, Traits, Items, Augments, Encounters (dùng để overlay
     trực tiếp lên `live_catalog.json` khi MetaTFT Lookup bị trễ sau patch/hotfix).
2. TFTAcademy Official Tierlist APIs (`/api/tierlist/augments?set=19`, `/api/tierlist/items?set=19`):
   - Xếp hạng S/A/B/C/D cho Lõi theo từng bậc (Silver/Gold/Prismatic) & từng vòng (All, 2-1, 3-2, 4-2).
   - Xếp hạng Trang bị Thường, Tạo Tác (Artifacts), Ánh Sáng (Radiants), Ấn (Emblems), Hỗ Trợ.
3. CoachingTFT Public APIs (`/api/public/tft/augment-tier-list`, `/api/public/tft/items?set=19`):
   - Đối chiếu chéo Tier List Lõi & Trang bị tiếng Việt.
4. MetaTFT Set 19 Lookup (`roleData` & `armory_items`):
   - Quy tắc hệ thống của 30 Vai trò Tướng (Mana/đòn đánh, Manaless, Ammo, giảm sát thương...)
   - 24 Vật phẩm Tiêu thụ / Armory Items.
"""

from __future__ import annotations

import datetime
import html as html_lib
import json
from pathlib import Path
import re
from typing import Any, Dict, List, Optional, Tuple
import urllib.request

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
LIVE_MECHANICS_PATH = DATA_DIR / "live_mechanics.json"
REWARD_MILESTONES_PATH = DATA_DIR / "reward_milestones.json"

TFTFLOW_HOME_URL = "https://tftflow.com"
TFTACADEMY_AUGMENTS_URL = "https://tftacademy.com/api/tierlist/augments?set=19"
TFTACADEMY_ITEMS_URL = "https://tftacademy.com/api/tierlist/items?set=19"
COACHINGTFT_AUGMENTS_URL = "https://api.coachingtft.vn/api/public/tft/augment-tier-list"
COACHINGTFT_ITEMS_URL = "https://api.coachingtft.vn/api/public/tft/items?set=19"
METATFT_EN_URL = "https://data.metatft.com/lookups/TFTSet19_latest_en_us.json"

DEFAULT_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "application/json, text/html;q=0.9, */*;q=0.8",
}

ICON_ALT_MAP = {
    "icon_ap": "AP",
    "icon_ad": "AD",
    "icon_health": "HP",
    "icon_armor": "Armor",
    "icon_mr": "MR",
    "icon_magicresist": "MR",
    "icon_as": "AS",
    "icon_attackspeed": "AS",
    "icon_mana": "Mana",
    "icon_crit": "Crit",
    "icon_critdamage": "CritDmg",
    "icon_durability": "Durability",
    "icon_omnivamp": "Omnivamp",
    "icon_damageamp": "DmgAmp",
    "icon_coin": "Gold",
}


def _http_get_text(url: str, timeout: int = 25) -> str:
    req = urllib.request.Request(url, headers=DEFAULT_HEADERS, method="GET")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="replace")


def _http_get_json(url: str, timeout: int = 25) -> Any:
    return json.loads(_http_get_text(url, timeout=timeout))


def clean_tftflow_html(raw_html: Optional[str], strip_runtime_counters: bool = True) -> str:
    """Convert TFTFlow parsed tooltip HTML into clean, exact plain text with [AP]/[AD] tags."""
    if not raw_html:
        return ""
    text = raw_html
    # Remove <span class="Rules">...</span> footnotes if they are pure flavor/counters, or keep concise rules
    def _replace_icon(m: re.Match[str]) -> str:
        alt = (m.group(1) or "").strip().lower().replace(" icon", "")
        label = ICON_ALT_MAP.get(alt, alt.replace("icon_", "").upper())
        return f" [{label}]" if label else ""

    text = re.sub(r'<img[^>]*alt="([^"]*)"[^>]*>', _replace_icon, text, flags=re.IGNORECASE)
    text = re.sub(r"<br\s*/?>", " ", text, flags=re.IGNORECASE)
    # Remove tournament flavor lines e.g. <span class="flavor">TFT Macao Open, 2024</span>
    text = re.sub(
        r'<span[^>]*class="[^"]*(?:flavor|commemorative)[^"]*"[^>]*>.*?</span>',
        "",
        text,
        flags=re.IGNORECASE | re.DOTALL,
    )
    text = re.sub(r"<[^>]+>", " ", text)
    text = html_lib.unescape(text)
    text = re.sub(r"\s+", " ", text).strip()
    # Fix duplicated percent artifacts like "30%30%" -> "30%"
    text = re.sub(r"\b(\d+(?:\.\d+)?%)\1\b", r"\1", text)
    if strip_runtime_counters:
        # Remove trailing tournament commemorative signatures & zeroed live counters
        text = re.sub(
            r"\s+(?:TFT [A-Z][A-Za-z .&'-]+ Open|Gizmos & Gadgets Championship|Runeterra Reforged Championship|"
            r"Inkborn Fables Tactician's Crown|Magic n' Mayhem Tactician's Crown|Into the Arcane Tactician's Crown|"
            r"Cyber City Tactician's Crown|K\.O\. Coliseum Tactician's Crown|Lore & Legends Tactician's Crown|"
            r"Space Gods Tactician's Crown),\s*20\d\d\.?$",
            "",
            text,
        )
        text = re.sub(
            r"\s+(?:Rounds [Rr]emaining:\s*0|Incoming gold:\s*0|Next airdrop:\s*0 rounds\.?|"
            r"Gold earned:\s*0|Gold collected:\s*0(?:\s*\[GOLD\])?|Attacks Left:\s*\d+|Result:\s*)$",
            "",
            text,
        )
    return text.strip()


def parse_tftflow_js_bundle(body: str) -> Any:
    """Deterministically decode `window.X["TFTSet19"] = {...}` or `Object.assign(window.X, {...})`."""
    dec = json.JSONDecoder()
    m_set = re.search(r'window\.[a-zA-Z0-9_]+\[[\'"]TFTSet19[\'"]\]\s*=\s*\{', body)
    if m_set:
        obj, _ = dec.raw_decode(body, m_set.end() - 1)
        return obj

    merged: Dict[str, Any] = {}
    for m in re.finditer(r"Object\.assign\(window\.[a-zA-Z0-9_]+,\s*\{", body):
        obj, _ = dec.raw_decode(body, m.end() - 1)
        if isinstance(obj, dict):
            if "TFTSet19" in obj and len(obj) == 1 and isinstance(obj["TFTSet19"], dict):
                merged.update(obj["TFTSet19"])
            else:
                merged.update(obj)
    return merged


def discover_tftflow_bundle_urls(timeout: int = 25) -> Dict[str, str]:
    """Auto-discover current autoptimize JS URLs by fixed `<script id="set19-...">` tags."""
    home_html = _http_get_text(TFTFLOW_HOME_URL, timeout=timeout)
    urls: Dict[str, str] = {}
    for m in re.finditer(r'<script[^>]+id=[\'"]([^\'"]*set19[^\'"]*)[\'"][^>]*>', home_html):
        sid = m.group(1)
        src_m = re.search(r'src=[\'"]([^\'"]+)[\'"]', m.group(0))
        if src_m:
            src = src_m.group(1)
            if src.startswith("/"):
                src = TFTFLOW_HOME_URL + src
            urls[sid] = src
    return urls


def fetch_tftflow_bundles(
    bundle_keys: Optional[List[str]] = None, timeout: int = 25
) -> Tuple[Dict[str, str], Dict[str, Any]]:
    """Fetch and parse requested (or all) Set 19 structured data bundles from TFTFlow."""
    urls = discover_tftflow_bundle_urls(timeout=timeout)
    targets = bundle_keys or list(urls.keys())
    parsed: Dict[str, Any] = {}
    for key in targets:
        url = urls.get(key)
        if not url:
            continue
        body = _http_get_text(url, timeout=timeout)
        parsed[key] = parse_tftflow_js_bundle(body)
    return urls, parsed


def _summarize_loot_table(tb: Dict[str, Any]) -> Dict[str, Any]:
    outcomes = []
    for oc in tb.get("outcomes") or []:
        prob = oc.get("probability")
        items = []
        for it in oc.get("items") or []:
            qty = it.get("quantity", 1)
            nm = it.get("name") or it.get("apiName") or "Reward"
            stars = it.get("stars")
            star_str = f" ({stars}★)" if stars and stars > 1 else ""
            items.append({
                "kind": it.get("kind"),
                "api_name": it.get("apiName"),
                "name": f"{nm}{star_str}",
                "quantity": qty,
                "cost": it.get("cost"),
                "stars": stars,
            })
        summary_str = " + ".join(
            f"{it['quantity']}x {it['name']}" if (it["quantity"] or 1) != 1 or "Gold" in it["name"] else it["name"]
            for it in items
        )
        if isinstance(prob, (int, float)):
            pct_val = float(prob) * 100.0 if 0.0 < float(prob) <= 1.0 else float(prob)
            prob_norm = round(pct_val / 100.0, 4)
            prob_pct_str = f"{round(pct_val, 1)}%"
        else:
            prob_norm = None
            prob_pct_str = "100%"
        outcomes.append({
            "probability": prob_norm,
            "probability_pct": prob_pct_str,
            "summary": summary_str,
            "items": items,
        })
    return {
        "api_name": tb.get("apiName"),
        "label": tb.get("label"),
        "level": tb.get("level"),
        "facts": tb.get("facts") or [],
        "outcomes": outcomes,
    }


def _extract_cheat_code_family(owners: Dict[str, Any]) -> Dict[str, Any]:
    base = owners.get("augment:DA_CheatCode") or {}
    ac = base.get("actionCodes") or {}
    stages = []
    for grp in ac.get("groups") or []:
        codes = []
        for c in grp.get("codes") or []:
            steps = c.get("steps") or []
            share = c.get("share")
            codes.append({
                "asset": c.get("asset"),
                "steps": steps,
                "sequence_en": " -> ".join(steps),
                "sequence_vi": " -> ".join(
                    {"Buy": "Mua tướng", "XP": "Mua XP", "Roll": "Roll", "Sell": "Bán tướng"}.get(s, s)
                    for s in steps
                ),
                "share": round(float(share), 4) if isinstance(share, (int, float)) else 1.0,
                "odds_pct": f"{round(float(share) * 100, 1)}%" if isinstance(share, (int, float)) else "100%",
            })
        stages.append({
            "stage": grp.get("label"),
            "draws": grp.get("draws"),
            "note": grp.get("note"),
            "codes": codes,
        })

    tiers: Dict[str, Any] = {}
    for tier_key, owner_id, tier_label in (
        ("silver", "augment:DA_CheatCode", "Cheat Code (Silver / Bạc)"),
        ("gold", "augment:DA_CheatCodeGold", "Cheat Code II (Gold / Vàng)"),
        ("prismatic", "augment:DA_CheatCodePrismatic", "Cheat Code III (Prismatic / Kim Cương)"),
    ):
        ow = owners.get(owner_id) or {}
        stage_rewards = []
        for idx, tb in enumerate(ow.get("tables") or []):
            st_sum = _summarize_loot_table(tb)
            stage_label = stages[idx]["stage"] if idx < len(stages) else (tb.get("label") or f"Stage {idx + 2}")
            payout = " | ".join(o["summary"] for o in st_sum["outcomes"])
            stage_rewards.append({
                "stage": stage_label,
                "table_id": st_sum["api_name"],
                "reward": payout,
                "outcomes": st_sum["outcomes"],
            })
        tiers[tier_key] = {
            "api_name": ow.get("apiName"),
            "name": ow.get("name"),
            "label": tier_label,
            "stage_rewards": stage_rewards,
        }

    return {
        "actions": ac.get("actions") or [],
        "rules": [r.get("text") for r in (ac.get("rules") or []) if r.get("text")],
        "stages": stages,
        "tiers": tiers,
    }


def _fetch_tftacademy_tierlists(timeout: int = 20) -> Dict[str, Any]:
    aug_raw = _http_get_json(TFTACADEMY_AUGMENTS_URL, timeout=timeout)
    itm_raw = _http_get_json(TFTACADEMY_ITEMS_URL, timeout=timeout)

    tier_name_map = {1: "Silver", 2: "Gold", 3: "Prismatic"}
    augment_tiers: Dict[str, Dict[str, Dict[str, List[str]]]] = {}
    aug_index: Dict[str, Dict[str, str]] = {}
    aug_updated = ""

    for row in aug_raw.get("augments_tierlists") or []:
        if row.get("set") != 19:
            continue
        rarity = tier_name_map.get(row.get("augmenttier"), str(row.get("augmenttier")))
        stage = str(row.get("stage") or "All")
        tmap = row.get("tier") or {}
        augment_tiers.setdefault(rarity, {})[stage] = tmap
        if row.get("updated", "") > aug_updated:
            aug_updated = row["updated"]
        for grade, api_list in tmap.items():
            for api in api_list or []:
                rec = aug_index.setdefault(api, {"rarity": rarity})
                rec[stage] = grade

    item_tiers: Dict[str, Dict[str, List[str]]] = {}
    item_index: Dict[str, Dict[str, str]] = {}
    itm_updated = ""
    for row in itm_raw.get("items_tierlists") or []:
        if row.get("set") != 19:
            continue
        itype = str(row.get("type") or "other")
        tmap = row.get("tier") or {}
        # Keep the latest updated entry per type
        item_tiers[itype] = tmap
        if row.get("updated", "") > itm_updated:
            itm_updated = row["updated"]
        for grade, api_list in tmap.items():
            for api in api_list or []:
                item_index[api] = {"type": itype, "tier": grade}

    return {
        "augments_updated_at": aug_updated,
        "items_updated_at": itm_updated,
        "augment_tierlists": augment_tiers,
        "augment_rank_by_id": aug_index,
        "item_tierlists": item_tiers,
        "item_rank_by_id": item_index,
    }


def _fetch_coachingtft_tierlists(timeout: int = 20) -> Dict[str, Any]:
    out: Dict[str, Any] = {"augment_tiers_vi": {}, "items_count": 0}
    try:
        raw_aug = _http_get_json(COACHINGTFT_AUGMENTS_URL, timeout=timeout)
        tiers_map: Dict[str, List[str]] = {}
        for row in raw_aug.get("tiers") or []:
            t = row.get("tier")
            if t:
                tiers_map[t] = row.get("augments") or []
        out["augment_tiers_vi"] = tiers_map
        if raw_aug.get("set19"):
            out["set19_raw"] = raw_aug["set19"]
    except Exception as exc:
        out["augment_error"] = str(exc)

    try:
        raw_items = _http_get_json(COACHINGTFT_ITEMS_URL, timeout=timeout)
        if isinstance(raw_items, list):
            out["items_count"] = len(raw_items)
    except Exception as exc:
        out["items_error"] = str(exc)
    return out


def _fetch_metatft_system_mechanics(timeout: int = 20) -> Dict[str, Any]:
    en_data = _http_get_json(METATFT_EN_URL, timeout=timeout)
    roles: Dict[str, Any] = {}
    for r_id, r_info in (en_data.get("roleData") or {}).items():
        if not isinstance(r_info, dict):
            continue
        desc = re.sub(r"<[^>]+>", "", (r_info.get("desc") or "")).replace("\r", " ").replace("\n", " ")
        desc = re.sub(r"\s+", " ", desc).strip()
        roles[r_id] = {
            "name": r_info.get("name") or r_id,
            "resource_type": r_info.get("resourceType"),
            "tags": r_info.get("roleTags") or [],
            "description": desc,
        }

    armory_items: List[Dict[str, Any]] = []
    for it in en_data.get("armory_items") or []:
        if not isinstance(it, dict):
            continue
        desc = re.sub(r"<[^>]+>", "", (it.get("desc") or "")).replace("\r", " ").replace("\n", " ")
        desc = re.sub(r"\s+", " ", desc).strip()
        armory_items.append({
            "id": it.get("apiName"),
            "name": it.get("name"),
            "tags": it.get("tags") or [],
            "curve_values": it.get("curveValues") or {},
            "description": desc,
        })

    return {
        "roles": roles,
        "armory_items": armory_items,
    }


def _sync_cheat_code_into_reward_milestones(cheat_family: Dict[str, Any]) -> bool:
    """Keep data/reward_milestones.json synchronized with exact client-bin Cheat Code I/II/III tables."""
    if not REWARD_MILESTONES_PATH.exists() or not cheat_family.get("stages"):
        return False
    rm = json.loads(REWARD_MILESTONES_PATH.read_text(encoding="utf-8"))
    stage_augs = (rm.get("augment_reward_milestones") or {}).get("stage_milestone_augments") or []
    updated = False

    def _fmt_reward_vi(en_reward: str) -> str:
        s = en_reward
        s = re.sub(r"(\d+)x Gold Coin", r"\1 Vàng", s)
        s = s.replace("Random Component", "1x Mảnh Trang Bị")
        s = re.sub(r"(\d+)x Random (\d)-cost", r"\1x Tướng \2 Vàng", s)
        return s

    for entry in stage_augs:
        if "Cheat Code" not in (entry.get("name") or ""):
            continue
        entry["stages_sequences"] = [
            {
                "stage": st["stage"],
                "draws": st["draws"],
                "note": st.get("note"),
                "codes": [
                    {
                        "id": c["asset"],
                        "odds": c["odds_pct"],
                        "sequence_vi": c["sequence_vi"],
                        "sequence_en": c["sequence_en"],
                    }
                    for c in st["codes"]
                ],
            }
            for st in cheat_family["stages"]
        ]
        for tkey, field_name in (
            ("silver", "milestones_cheat_code_i_silver"),
            ("gold", "milestones_cheat_code_ii_gold"),
            ("prismatic", "milestones_cheat_code_iii"),
        ):
            t_obj = (cheat_family.get("tiers") or {}).get(tkey) or {}
            rows = []
            for idx, sr in enumerate(t_obj.get("stage_rewards") or []):
                st_info = cheat_family["stages"][idx] if idx < len(cheat_family["stages"]) else {"codes": []}
                codes_desc = " | ".join(
                    f"[{c['odds_pct']}] {c['sequence_vi']}" if len(st_info["codes"]) > 1 else c["sequence_vi"]
                    for c in st_info["codes"]
                )
                rows.append({
                    "stage": sr["stage"],
                    "sequence": codes_desc,
                    "reward": _fmt_reward_vi(sr["reward"]),
                    "reward_en": sr["reward"],
                })
            entry[field_name] = rows
        updated = True

    if updated:
        REWARD_MILESTONES_PATH.write_text(
            json.dumps(rm, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
        )
    return updated


def sync_all_mechanics(timeout: int = 25) -> Dict[str, Any]:
    """Fetch, normalize, cross-check, and persist full Set 19 mechanics & augment data."""
    target_bundles = [
        "set19-loot-table-data-js-js",
        "set19-special-slot-data-js-js",
        "set19-augment-group-data-js-js",
        "set19-opener-formula-data-js-js",
        "set19-champion-build-data-js-js",
    ]
    urls, bundles = fetch_tftflow_bundles(target_bundles, timeout=timeout)

    loot_bundle = bundles.get("set19-loot-table-data-js-js") or {}
    raw_owners = loot_bundle.get("owners") or {}

    loot_owners: Dict[str, Any] = {}
    for owner_key, ow in raw_owners.items():
        loot_owners[owner_key] = {
            "kind": ow.get("kind"),
            "api_name": ow.get("apiName"),
            "name": ow.get("name"),
            "tables": [_summarize_loot_table(tb) for tb in (ow.get("tables") or [])],
        }

    cheat_code_family = _extract_cheat_code_family(raw_owners)

    # Prismatic quests
    prismatic_quests: Dict[str, Any] = {}
    for q_id, q in (loot_bundle.get("quests") or {}).items():
        prismatic_quests[q_id] = {
            "name": q.get("name"),
            "trait": (q.get("trait") or {}).get("name"),
            "emblem": (q.get("emblem") or {}).get("name"),
            "gate": q.get("gate"),
            "augments": [
                {
                    "api_name": a.get("apiName"),
                    "name": a.get("name"),
                    "stages": a.get("stages") or [],
                    "requires": a.get("requires"),
                    "starting_items": [
                        {"kind": it.get("kind"), "name": it.get("name"), "quantity": it.get("quantity", 1)}
                        for it in (a.get("items") or [])
                    ],
                }
                for a in (q.get("augments") or [])
            ],
        }

    # Special slots (Record Contract, Heartsteel Bias, Instruments, Indie/TrueDamage selectors...)
    raw_slots = bundles.get("set19-special-slot-data-js-js") or {}
    special_choices: Dict[str, Any] = {}
    for cid, ch in (raw_slots.get("choices") or {}).items():
        special_choices[cid] = {
            "kind": ch.get("kind"),
            "name": ch.get("name"),
            "group_label": ch.get("groupLabel"),
            "champion_api_name": ch.get("championApiName"),
            "champion_name": ch.get("championName"),
            "max_choices": ch.get("maxChoices"),
            "granted_trait": ch.get("grantedTrait"),
            "description": clean_tftflow_html(ch.get("desc_parsed")),
        }

    # Augment archetype groups
    raw_agroups = bundles.get("set19-augment-group-data-js-js") or {}
    augment_groups: List[Dict[str, Any]] = []
    for gid, grp in raw_agroups.items():
        if not isinstance(grp, dict):
            continue
        augment_groups.append({
            "group_id": str(gid),
            "name": grp.get("name"),
            "augments": [a.get("apiName") for a in (grp.get("augments") or []) if a.get("apiName")],
        })

    # Opener formulas
    raw_openers = bundles.get("set19-opener-formula-data-js-js") or {}
    opener_formulas = list(raw_openers.values()) if isinstance(raw_openers, dict) else []

    # TFTAcademy + CoachingTFT + MetaTFT system mechanics
    tfa_tiers = _fetch_tftacademy_tierlists(timeout=timeout)
    ctft_tiers = _fetch_coachingtft_tierlists(timeout=timeout)
    mtft_sys = _fetch_metatft_system_mechanics(timeout=timeout)

    rm_updated = _sync_cheat_code_into_reward_milestones(cheat_code_family)

    payload = {
        "set": "TFTSet19",
        "synced_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "sources": {
            "tftflow_home": TFTFLOW_HOME_URL,
            "tftflow_bundles": {k: urls.get(k) for k in target_bundles if urls.get(k)},
            "tftacademy_augments": TFTACADEMY_AUGMENTS_URL,
            "tftacademy_items": TFTACADEMY_ITEMS_URL,
            "coachingtft_augments": COACHINGTFT_AUGMENTS_URL,
            "metatft_lookup": METATFT_EN_URL,
        },
        "summary": {
            "loot_owners_count": len(loot_owners),
            "prismatic_quests_count": len(prismatic_quests),
            "special_slot_choices_count": len(special_choices),
            "augment_groups_count": len(augment_groups),
            "tftacademy_ranked_augments": len(tfa_tiers["augment_rank_by_id"]),
            "tftacademy_ranked_items": len(tfa_tiers["item_rank_by_id"]),
            "system_roles_count": len(mtft_sys["roles"]),
            "armory_consumables_count": len(mtft_sys["armory_items"]),
            "reward_milestones_cheat_code_synced": rm_updated,
        },
        "cheat_code_family": cheat_code_family,
        "prismatic_quests": prismatic_quests,
        "trait_tables": loot_bundle.get("traitTables") or {},
        "loot_owners": loot_owners,
        "special_slot_choices": special_choices,
        "augment_archetype_groups": augment_groups,
        "opener_formulas": opener_formulas,
        "tierlists": {
            "tftacademy": tfa_tiers,
            "coachingtft": ctft_tiers,
        },
        "system_mechanics": mtft_sys,
    }

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    LIVE_MECHANICS_PATH.write_text(
        json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    return payload["summary"]


if __name__ == "__main__":
    res = sync_all_mechanics()
    print(json.dumps(res, indent=2, ensure_ascii=False))
