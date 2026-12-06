"""
TFT Set 19: Prismatic Tour — Core Tactical AI Engine
====================================================
Bao gồm 3 bộ giải thuật đặc thù của Mùa 19:
1. PersonalShopPoolAnalyzer: Tính toán lợi thế xác suất roll (Shop Pool Hygiene) khi giữ Khóa (Locked) các tướng không dùng.
2. UnlockPathfinder: Lập kế hoạch mở khóa chính xác các tướng trong đội hình mục tiêu theo từng Stage & Level + cảnh báo các tướng "CẤM MỞ KHÓA" để không làm bẩn bể tướng.
3. TacticalAdvisorEngine: Chấm điểm và gợi ý Form Def đầu trận + Đội hình Meta dựa trên Lõi (Augment 2-1), Mảnh trang bị (Items) và Tướng khởi đầu.
"""

from __future__ import annotations
import json
import re
from pathlib import Path
from typing import Any, Dict, List, Optional

BASE_DIR = Path(__file__).resolve().parent.parent
SCHEMA_PATH = BASE_DIR / "data" / "set19_schema.json"
PLAYBOOK_PATH = BASE_DIR / "data" / "meta_playbooks.json"
LIVE_CATALOG_PATH = BASE_DIR / "data" / "live_catalog.json"
CATALOG_PATH = BASE_DIR / "data" / "pbe_19.1.0.json"
ENCOUNTERS_PATH = BASE_DIR / "data" / "encounters.json"

# Bag sizes chuẩn của TFT theo bậc giá (1G -> 7G)
BAG_SIZES = {
    1: 30,
    2: 25,
    3: 18,
    4: 10,
    5: 9,
    7: 9,
}

# Tỉ lệ xuất hiện bậc giá theo Level Linh thú (Level 4 -> Level 10)
SHOP_ODDS_BY_LEVEL = {
    4:  {1: 0.55, 2: 0.30, 3: 0.15, 4: 0.00, 5: 0.00, 7: 0.00},
    5:  {1: 0.45, 2: 0.33, 3: 0.20, 4: 0.02, 5: 0.00, 7: 0.00},
    6:  {1: 0.30, 2: 0.40, 3: 0.25, 4: 0.05, 5: 0.00, 7: 0.00},
    7:  {1: 0.19, 2: 0.30, 3: 0.40, 4: 0.10, 5: 0.01, 7: 0.00},
    8:  {1: 0.17, 2: 0.24, 3: 0.32, 4: 0.24, 5: 0.03, 7: 0.002},
    9:  {1: 0.15, 2: 0.18, 3: 0.25, 4: 0.30, 5: 0.11, 7: 0.01},
    10: {1: 0.05, 2: 0.10, 3: 0.20, 4: 0.40, 5: 0.22, 7: 0.03},
}


class TFTSet19Engine:
    def __init__(self) -> None:
        with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
            self.schema: Dict[str, Any] = json.load(f)
        with open(PLAYBOOK_PATH, "r", encoding="utf-8") as f:
            self.playbooks: Dict[str, Any] = json.load(f)
        if ENCOUNTERS_PATH.exists():
            with open(ENCOUNTERS_PATH, "r", encoding="utf-8") as f:
                self.encounters: List[Dict[str, Any]] = json.load(f).get("encounters", [])
        else:
            self.encounters = []
        self.scraped_comps: List[Dict[str, Any]] = self._load_scraped_comps()

    def _get_unlock_condition(self, champion: str) -> str:
        """Return the live unlock condition string for a champion from set19_schema.json."""
        for q in self.schema.get("unlock_quests", []):
            if q.get("champion", "").lower() == champion.lower():
                return q.get("condition", "")
        return ""

    def _load_scraped_comps(self) -> List[Dict[str, Any]]:
        """Load normalized comp entries from scraped live sources if present."""
        results: List[Dict[str, Any]] = []
        data_dir = BASE_DIR / "data"

        tfta_path = data_dir / "scraped_tftacademy.json"
        if tfta_path.exists():
            with open(tfta_path, "r", encoding="utf-8") as f:
                for c in json.load(f).get("comps", []):
                    units = [
                        (u.get("unit") or u.get("name", ""))
                        for u in c.get("final_comp", [])
                        if (u.get("unit") or u.get("name"))
                    ]
                    results.append({
                        "source": "tftacademy",
                        "id": c.get("slug") or str(c.get("id", "")),
                        "name": c.get("name", ""),
                        "tier": c.get("tier", ""),
                        "style": c.get("style", ""),
                        "units": units,
                        "guide": c.get("augments_tip", ""),
                    })

        coach_path = data_dir / "scraped_coachingtft.json"
        if coach_path.exists():
            with open(coach_path, "r", encoding="utf-8") as f:
                for c in json.load(f).get("comps", []):
                    units = [
                        (ch.get("name", "") if isinstance(ch, dict) else str(ch))
                        for ch in c.get("champions", [])
                        if (ch.get("name") if isinstance(ch, dict) else ch)
                    ]
                    results.append({
                        "source": "coachingtft",
                        "id": str(c.get("id", "")),
                        "name": c.get("name", ""),
                        "tier": c.get("tier", ""),
                        "style": c.get("style", ""),
                        "units": units,
                        "guide": c.get("guide", ""),
                    })

        meta_path = data_dir / "scraped_metatft.json"
        if meta_path.exists():
            with open(meta_path, "r", encoding="utf-8") as f:
                for c in json.load(f).get("comps", []):
                    results.append({
                        "source": "metatft",
                        "id": str(c.get("cluster_id", "")),
                        "name": c.get("name", ""),
                        "tier": f"Avg {c.get('avg_placement')}",
                        "style": c.get("levelling", ""),
                        "units": list(c.get("units", [])),
                        "guide": f"Avg {c.get('avg_placement')} | Top4 {c.get('top4_rate_pct')}% | Win {c.get('win_rate_pct')}%",
                    })
        return results

    def lookup_encounter(self, query: str) -> Dict[str, Any]:
        """Đối soát Kỳ Ngộ/Map đầu trận với data/encounters.json; cấm suy diễn nếu chưa xác minh."""
        q = query.lower().strip()
        for enc in self.encounters:
            if q in enc["name"].lower() or any(alias in q or q in alias for alias in enc.get("aliases", [])):
                return {**enc, "matched": True}
        return {
            "matched": False,
            "verified": False,
            "query": query,
            "warning": (
                f"CHƯA CÓ DỮ LIỆU XÁC MINH cho Kỳ Ngộ/Map '{query}' trong data/encounters.json. "
                "Tuyệt đối không tự suy diễn thời điểm hay phần thưởng — hãy hỏi lại người chơi!"
            ),
        }

    # -------------------------------------------------------------------------
    # 1. PERSONAL SHOP POOL ANALYZER (Phân tích xác suất Bể tướng cá nhân)
    # -------------------------------------------------------------------------
    def calculate_shop_pool_advantage(
        self,
        cost: int,
        player_level: int,
        active_unlocks_at_cost: int = 1,
    ) -> Dict[str, Any]:
        """
        Tính toán lợi thế xác suất roll ra 1 tướng chủ lực ở bậc `cost` khi bạn chỉ mở khóa
        `active_unlocks_at_cost` tướng (so với trường hợp mở khóa bừa bãi toàn bộ tướng ở bậc đó).
        """
        cost_str = str(cost)
        roster_info = self.schema["roster_summary"]["by_cost"].get(cost_str)
        if not roster_info:
            raise ValueError(f"Bậc giá {cost} không hợp lệ trong TFT Mùa 19 (1, 2, 3, 4, 5, 7).")

        base_count = roster_info["base"]
        max_locked = roster_info["locked"]
        total_possible = roster_info["total"]

        # Số lượng tướng thực tế nằm trong bể cửa hàng cá nhân của bạn
        disciplined_pool_size = base_count + min(active_unlocks_at_cost, max_locked)
        polluted_pool_size = total_possible

        tier_odd = SHOP_ODDS_BY_LEVEL.get(player_level, SHOP_ODDS_BY_LEVEL[8]).get(cost, 0.0)

        # Xác suất 1 ô shop (1 trong 5 ô) ra đúng tướng mục tiêu
        prob_per_slot_disciplined = (tier_odd / disciplined_pool_size) if disciplined_pool_size > 0 else 0
        prob_per_slot_polluted = (tier_odd / polluted_pool_size) if polluted_pool_size > 0 else 0

        # Xác suất ít nhất 1 ô trong 5 ô cửa hàng ra tướng mục tiêu mỗi lần bấm Roll (2 vàng)
        prob_per_shop_disciplined = 1.0 - (1.0 - prob_per_slot_disciplined) ** 5
        prob_per_shop_polluted = 1.0 - (1.0 - prob_per_slot_polluted) ** 5

        # Số vàng trung bình cần roll để kiếm 1 bản sao (chưa tính Next-Shop Guarantee)
        expected_rolls_disciplined = (1.0 / prob_per_shop_disciplined) if prob_per_shop_disciplined > 0 else 999
        expected_rolls_polluted = (1.0 / prob_per_shop_polluted) if prob_per_shop_polluted > 0 else 999

        relative_boost_pct = (
            ((prob_per_shop_disciplined - prob_per_shop_polluted) / prob_per_shop_polluted) * 100.0
            if prob_per_shop_polluted > 0 else 0.0
        )

        return {
            "cost": cost,
            "player_level": player_level,
            "base_champions_in_pool": base_count,
            "locked_champions_available": max_locked,
            "disciplined_pool_champions": disciplined_pool_size,
            "polluted_pool_champions": polluted_pool_size,
            "hit_chance_per_shop_disciplined_pct": round(prob_per_shop_disciplined * 100, 2),
            "hit_chance_per_shop_polluted_pct": round(prob_per_shop_polluted * 100, 2),
            "relative_roll_efficiency_gain_pct": round(relative_boost_pct, 1),
            "gold_saved_for_2_star_with_guarantee": round(
                max(0.0, (expected_rolls_polluted * 3 - expected_rolls_disciplined * 2) * 2), 1
            ),
        }

    # -------------------------------------------------------------------------
    # 2. UNLOCK PATHFINDER & ANTI-POLLUTION GUARD (Lộ trình mở khóa & Cảnh báo)
    # -------------------------------------------------------------------------
    def get_unlock_plan_for_comp(self, comp_query: str) -> Dict[str, Any]:
        """
        Tìm bài đấu theo tên/từ khóa và trả về:
        - Chuỗi mở khóa theo thứ tự Stage
        - Các tướng bắt buộc phải mở khóa
        - Danh sách 'CẤM MỞ KHÓA' (Do-Not-Unlock Traps) ở cùng bậc giá Carry chính để bảo vệ Shop Pool
        """
        comp_query_lower = comp_query.lower()
        matched_comp = None
        for comp in self.playbooks["meta_comps"]:
            if comp_query_lower in comp["name"].lower() or comp_query_lower in comp["id"].lower():
                matched_comp = comp
                break
            for unit in comp["final_board"]:
                if comp_query_lower in unit.lower():
                    matched_comp = comp
                    break
            if matched_comp:
                break

        if not matched_comp:
            matched_comp = self.playbooks["meta_comps"][0]

        # Xác định những tướng Unlock nằm trong đội hình này
        required_unlocks = []
        comp_unit_names = " ".join(matched_comp["final_board"]).lower()
        for uq in self.schema["unlock_quests"]:
            champ_base = uq["champion"].split("(")[0].strip().lower()
            if champ_base in comp_unit_names or uq["champion"].lower() in comp_unit_names:
                required_unlocks.append(uq)

        # Xác định các tướng Unlock "Bẫy" (cùng bậc giá với Carry nhưng không nằm trong bài) dễ vô tình mở khóa
        required_names = {u["champion"] for u in required_unlocks}
        do_not_unlock_traps = []
        for uq in self.schema["unlock_quests"]:
            if uq["champion"] not in required_names and uq["cost"] in (2, 4, 5):
                do_not_unlock_traps.append({
                    "champion": uq["champion"],
                    "cost": uq["cost"],
                    "accidental_trigger_to_avoid": uq["condition"],
                })

        return {
            "comp": matched_comp,
            "required_unlocks": required_unlocks,
            "do_not_unlock_traps": do_not_unlock_traps[:6],
        }

    # -------------------------------------------------------------------------
    # 3. IN-GAME TACTICAL ADVISOR (Tư vấn chọn bài theo Lõi, Đồ & Tướng đầu trận)
    # -------------------------------------------------------------------------
    def recommend_gameplan(
        self,
        augment: Optional[str] = None,
        items: Optional[List[str]] = None,
        early_units: Optional[List[str]] = None,
        collab_units: Optional[List[str]] = None,
        encounter: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Nhận tình huống đầu trận (Stage 2-1) và gợi ý:
        1. Form Def đầu trận tốt nhất
        2. Top 2 Đội hình Meta phù hợp nhất
        3. Chiến thuật khai thác Lõi (Augment Exploit)
        4. Ghép khung Collab / Jazz động nếu người chơi nhập các tướng Collab trong trận
        """
        items_norm = [i.lower().strip() for i in (items or [])]
        units_norm = [u.lower().strip() for u in (early_units or [])]
        aug_norm = (augment or "").lower().strip()

        # 1. Kiểm tra Lõi đặc biệt (Prismatic Tour / Hero Augment / Econ Exploit) & Xung đột vòng lõi (Stage Exclusivity)
        aug_tokens = [a.strip() for a in aug_norm.split(",") if a.strip()] if aug_norm else []
        matched_augments = []
        augment_match = None

        for cat_key, aug_list in self.playbooks["augment_to_comp_matrix"].items():
            if not isinstance(aug_list, list):
                continue
            for entry in aug_list:
                entry_aug_lower = entry["augment"].lower()
                entry_champ_lower = entry.get("champion", "").lower()
                for token in (aug_tokens or ([aug_norm] if aug_norm else [])):
                    if token and (token in entry_aug_lower or (entry_champ_lower and entry_champ_lower.startswith(token))):
                        m_obj = {"category": cat_key, **entry}
                        if m_obj not in matched_augments:
                            matched_augments.append(m_obj)
                        if not augment_match:
                            augment_match = m_obj

        # Kiểm tra xung đột nếu người dùng nhập >= 2 lõi cùng chỉ xuất hiện ở 2-1
        augment_stage_conflict = None
        exclusive_2_1 = [m["augment"] for m in matched_augments if m.get("offered_stages") == ["2-1"]]
        if len(exclusive_2_1) > 1:
            augment_stage_conflict = (
                f"XUNG ĐỘT VÒNG LÕI 2-1: Các lõi {exclusive_2_1} đều CHỈ xuất hiện duy nhất ở vòng 2-1 "
                f"(2-1 Exclusive). Không bao giờ có thể ghép cặp chúng trong cùng một trận đấu!"
            )
        elif augment_match and augment_match.get("offered_stages") == ["2-1"]:
            # Liệt kê cảnh báo không được chờ các lõi 2-1 khác ở 3-2 / 4-2
            augment_match["stage_exclusivity_note"] = (
                "Lõi này CHỈ xuất hiện ở vòng 2-1 (2-1 Exclusive). "
                "Vì đã chọn lõi này ở 2-1, bạn KHÔNG THỂ gặp các lõi 2-1 khác (như 7 Lõi Anh Hùng 1-2G, "
                "Bài Học Sơ Khai, hay 5 Lõi Prismatic Tour gốc) ở vòng 3-2 và 4-2."
            )

        # 2. Chấm điểm 5 Form Def đầu trận
        scored_defs = []
        for dform in self.playbooks["early_defense_forms"]:
            score = 10
            reasons = []
            d_text = json.dumps(dform, ensure_ascii=False).lower()
            for u in units_norm:
                if u in d_text:
                    score += 15
                    reasons.append(f"Có sẵn tướng khung '{u.title()}'")
            for it in items_norm:
                if it in d_text:
                    score += 8
                    reasons.append(f"Tối ưu mảnh đồ '{it}'")
            if augment_match and any(k in d_text for k in augment_match["augment"].lower().split()):
                score += 25
                reasons.append(f"Đồng bộ trực tiếp với lõi '{augment_match['augment']}'")
            scored_defs.append({"score": score, "reasons": reasons, "form": dform})
        scored_defs.sort(key=lambda x: x["score"], reverse=True)

        # 3. Chấm điểm 7 Đội hình Meta
        scored_comps = []
        for comp in self.playbooks["meta_comps"]:
            score = 20 if comp["tier"] == "S" else 15
            reasons = []
            c_text = json.dumps(comp, ensure_ascii=False).lower()
            for u in units_norm:
                if u in c_text:
                    score += 12
                    reasons.append(f"Khớp tướng khởi đầu '{u.title()}'")
            for it in items_norm:
                if it in c_text:
                    score += 10
                    reasons.append(f"Đồ chuẩn (BiS) khớp '{it}'")
            if aug_norm and aug_norm in c_text:
                score += 35
                reasons.append(f"Lõi trấn phái '{augment}'")
            elif augment_match and augment_match.get("recommended_comp") and augment_match["recommended_comp"].lower() in comp["name"].lower():
                score += 40
                reasons.append(f"Đội hình chỉ định cho lõi '{augment_match['augment']}'")
            scored_comps.append({"score": score, "reasons": reasons, "comp": comp})
        scored_comps.sort(key=lambda x: x["score"], reverse=True)

        # 4. Giải bài toán Collab / Jazz động nếu có nhập tướng Collab của trận
        collab_advice = None
        if collab_units:
            sona_cond = self._get_unlock_condition("Sona")
            smeech_cond = self._get_unlock_condition("Smeech")
            collab_advice = {
                "active_collab_units": collab_units,
                "sona_7g_path": f"Điều kiện mở Sona (7G - Producer): {sona_cond} Sau khi mở khóa, Sona có thể chọn mang bất kỳ Tộc (Band) nào bạn muốn!",
                "smeech_7g_jazz_bridge": f"Kẹp khung đa hệ (Classical Jazz / Collab / Hitmaker) — {smeech_cond} Lắp Cuồng Đao + Huyết Kiếm để Smeech tích 15+ Beats in thêm Ấn Tộc/Hệ mới!",
            }

        # 5. Đối soát Kỳ Ngộ / Map đầu trận & Chế độ Fast-8 Flex
        encounter_info = self.lookup_encounter(encounter) if encounter else None
        flex_augments = [m for m in matched_augments if m.get("flex_mode")]
        flex_guidance = None
        if flex_augments:
            flex_guidance = {
                "flex_mode": True,
                "allow_early_lock": False,
                "rule": (
                    "CHẾ ĐỘ FAST-8 FLEX: Lõi kinh tế/XP KHÔNG PHẢI lõi giữ máu và KHÔNG dùng để chốt cứng 1 bài từ Stage 2. "
                    "Stage 2-3 chỉ định hướng nhóm đồ linh hoạt (AD chí mạng/tốc đánh hoặc AP), giữ vàng/XP lên Cấp 8 ở 4-1/4-2 "
                    "rồi xả tiền chốt theo Carry 4G ra 2* trước hoặc mở khóa 1 bước đơn giản (Jinx, Jhin, Xayah, Yasuo, Yone, Kayle). "
                    "Không ép đợi tướng 5G nhiều tầng điều kiện (Aphelios/Smeech/Baron) khi máu đã thấp."
                ),
                "matched_flex_augments": [m["augment"] for m in flex_augments],
            }

        # 6. Đối chiếu thêm với dữ liệu Live vừa cào (TFTAcademy, CoachingTFT, MetaTFT)
        live_scored = []
        for sc in self.scraped_comps:
            if not sc.get("units"):
                continue
            tier_str = str(sc.get("tier", ""))
            score = 20 if tier_str == "S" else (14 if tier_str == "A" else 8)
            sc_text = f"{sc.get('name', '')} {' '.join(sc.get('units', []))} {sc.get('guide', '')}".lower()
            reasons = []
            for u in units_norm:
                if u in sc_text:
                    score += 12
                    reasons.append(f"Khớp tướng '{u.title()}'")
            for it in items_norm:
                if it in sc_text:
                    score += 6
                    reasons.append(f"Khớp trang bị/hướng '{it}'")
            if aug_norm and aug_norm in sc_text:
                score += 25
                reasons.append(f"Khớp lõi '{augment}'")
            if reasons or tier_str in ("S", "A"):
                live_scored.append({
                    "score": score,
                    "source": sc["source"],
                    "tier": sc["tier"],
                    "name": sc["name"],
                    "style": sc["style"],
                    "units": sc["units"],
                    "reasons": reasons,
                })
        live_scored.sort(key=lambda x: x["score"], reverse=True)

        return {
            "encounter_info": encounter_info,
            "flex_guidance": flex_guidance,
            "matched_augment_guide": augment_match,
            "augment_stage_conflict": augment_stage_conflict,
            "recommended_early_def": scored_defs[0],
            "alternative_early_def": scored_defs[1],
            "top_meta_comps": scored_comps[:2],
            "live_meta_matches": live_scored[:3],
            "collab_solver": collab_advice,
        }

    # -------------------------------------------------------------------------
    # 4. TEAM PLANNER CODE GENERATOR (Sinh mã Team Planner v2 chuẩn TFTSet19)
    # -------------------------------------------------------------------------
    def _load_team_planner_lookup(self) -> Dict[str, Dict[str, Any]]:
        """Build a normalized lookup map from champion name/id to team_planner_code."""
        if hasattr(self, "_planner_lookup"):
            return self._planner_lookup
        lookup: Dict[str, Dict[str, Any]] = {}
        catalog_file = LIVE_CATALOG_PATH if LIVE_CATALOG_PATH.exists() else CATALOG_PATH
        if catalog_file.exists():
            with open(catalog_file, "r", encoding="utf-8") as f:
                catalog = json.load(f)
            for champ in catalog.get("champions", []):
                code = champ.get("team_planner_code")
                if code is None:
                    continue
                entry = {"name": champ["name"], "id": champ["id"], "code": int(code)}
                lookup[champ["name"].strip().lower()] = entry
                lookup[champ["id"].strip().lower()] = entry
        # Common aliases used in playbooks and user queries.
        aliases = {
            "akali (k/da)": "k/da akali",
            "akali k/da": "k/da akali",
            "kda akali": "k/da akali",
            "akali (true damage)": "true damage akali",
            "akali td": "true damage akali",
            "akali true damage": "true damage akali",
            "dr mundo": "dr. mundo",
            "mundo": "dr. mundo",
            "ksante": "k'sante",
            "baron": "baron nashor",
        }
        for alias, target in aliases.items():
            if target in lookup:
                lookup[alias] = lookup[target]
        self._planner_lookup = lookup
        return lookup

    @staticmethod
    def _normalize_unit_label(raw_unit: str) -> str:
        """Extract the primary champion name from playbook annotations like 'Pyke (5G-Unlock) hoặc Aurora (4G)'."""
        primary = re.split(r"\s+hoặc\s+|\s+or\s+", raw_unit.strip(), maxsplit=1, flags=re.IGNORECASE)[0]
        lower = primary.lower()
        if "akali" in lower:
            if "k/da" in lower or "kda" in lower:
                return "k/da akali"
            if "true damage" in lower or "td" in lower:
                return "true damage akali"
        cleaned = re.sub(r"\s*\([^)]*\)", "", primary).strip()
        return cleaned.lower()

    def generate_team_planner_code(self, units: List[str]) -> Dict[str, Any]:
        """Generate a TFTSet19 v2 Team Planner code (`02` + 10x 3-hex slots + `TFTSet19`)."""
        lookup = self._load_team_planner_lookup()
        resolved: List[Dict[str, Any]] = []
        missing: List[str] = []
        hex_slots: List[str] = []

        for raw in units:
            key = self._normalize_unit_label(raw)
            entry = lookup.get(key)
            if not entry:
                missing.append(raw)
                continue
            if len(hex_slots) < 10:
                hex_slots.append(format(entry["code"], "03x"))
                resolved.append(entry)

        while len(hex_slots) < 10:
            hex_slots.append("000")

        return {
            "code": "02" + "".join(hex_slots) + "TFTSet19",
            "units": [r["name"] for r in resolved],
            "missing": missing,
        }

    def get_team_planner_code_for_comp(self, comp_query: str) -> Optional[Dict[str, Any]]:
        """Find a meta comp in playbooks or live scraped sources by id/name and generate its Team Planner code."""
        q = comp_query.strip().lower()
        for comp in self.playbooks.get("meta_comps", []):
            if q == comp["id"].lower() or q in comp["name"].lower():
                res = self.generate_team_planner_code(comp.get("final_board", []))
                res["source"] = "meta_playbooks"
                res["comp_id"] = comp["id"]
                res["comp_name"] = comp["name"]
                return res
        for sc in self.scraped_comps:
            if not sc.get("units"):
                continue
            if q == sc["id"].lower() or q in sc["name"].lower():
                res = self.generate_team_planner_code(sc["units"])
                res["source"] = sc["source"]
                res["comp_id"] = sc["id"]
                res["comp_name"] = sc["name"]
                res["tier"] = sc.get("tier", "")
                return res
        return None


if __name__ == "__main__":
    engine = TFTSet19Engine()
    print("=== TEST SHOP POOL ADVANTAGE (4-COST AT LEVEL 8) ===")
    print(json.dumps(engine.calculate_shop_pool_advantage(cost=4, player_level=8, active_unlocks_at_cost=1), indent=2, ensure_ascii=False))
