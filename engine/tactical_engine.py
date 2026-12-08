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
    def _load_live_catalog(self) -> Dict[str, Any]:
        """Load enriched live_catalog.json (fallback pbe_19.1.0.json) once and cache."""
        if hasattr(self, "_live_catalog"):
            return self._live_catalog
        catalog_file = LIVE_CATALOG_PATH if LIVE_CATALOG_PATH.exists() else CATALOG_PATH
        if catalog_file.exists():
            with open(catalog_file, "r", encoding="utf-8") as f:
                self._live_catalog = json.load(f)
        else:
            self._live_catalog = {"champions": [], "traits": [], "items": [], "augments": [], "encounters": []}
        return self._live_catalog

    def _load_team_planner_lookup(self) -> Dict[str, Dict[str, Any]]:
        """Build a normalized lookup map from champion name/id to team_planner_code and full catalog data."""
        if hasattr(self, "_planner_lookup"):
            return self._planner_lookup
        lookup: Dict[str, Dict[str, Any]] = {}
        catalog = self._load_live_catalog()
        for champ in catalog.get("champions", []):
            code = champ.get("team_planner_code")
            if code is None:
                continue
            entry = {"name": champ["name"], "id": champ["id"], "code": int(code), "champ": champ}
            lookup[champ["name"].strip().lower()] = entry
            lookup[champ["id"].strip().lower()] = entry
            if champ.get("name_vi"):
                lookup[champ["name_vi"].strip().lower()] = entry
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
            "nunu": "nunu & willump",
            "tf": "twisted fate",
            "mf": "miss fortune",
        }
        for alias, target in aliases.items():
            if target in lookup:
                lookup[alias] = lookup[target]
        self._planner_lookup = lookup
        return lookup

    def decode_team_planner_code(self, code: str) -> Dict[str, Any]:
        """Decode a TFTSet19 Team Planner hex code (`02...TFTSet19`) into resolved champion entries."""
        raw = code.strip()
        if not raw.lower().startswith("02") or not raw.lower().endswith("tftset19"):
            raise ValueError(f"Mã Team Planner không đúng định dạng 02...TFTSet19: '{code}'")
        body = raw[2:-len("TFTSet19")]
        chunks = [body[i:i + 3].lower() for i in range(0, len(body), 3) if len(body[i:i + 3]) == 3]
        catalog = self._load_live_catalog()
        by_hex: Dict[str, Dict[str, Any]] = {}
        for champ in catalog.get("champions", []):
            cval = champ.get("team_planner_code")
            if cval is not None:
                by_hex[format(int(cval), "03x")] = champ
            if champ.get("team_planner_hex"):
                by_hex[str(champ["team_planner_hex"]).lower()] = champ

        units: List[Dict[str, Any]] = []
        unknown_hex: List[str] = []
        for ch in chunks:
            if ch == "000":
                continue
            if ch in by_hex:
                units.append(by_hex[ch])
            else:
                unknown_hex.append(ch)
        return {
            "code": raw,
            "units": units,
            "unit_names": [u["name"] for u in units],
            "unknown_hex": unknown_hex,
        }

    def inspect_board(self, query_or_units: str) -> Dict[str, Any]:
        """
        Comprehensive 6-Dimensional Tactical & Mechanical Board Inspector.
        Accepts a Team Planner code (`02...TFTSet19`), a comma-separated unit list, or a comp query.
        Audits:
        1. Decoded Roster, Board Slots, Manaless & Ammo resource flags
        2. Active Trait Breakpoints, Defensive Frontline Traits & Orphan Traits
        3. Unlock Gate Feasibility (In-Line vs Econ/Generic vs Off-Trait Violations & Exclusive Variants)
        4. Frontline Integrity & Level 8/9 Cap Quality
        5. Innate Ability & Trait Utility Coverage (Burn/Wound, %/Flat Sunder, %/Flat Shred, CC, Sustain, Econ)
        6. Shop Pool Hygiene Warnings for primary 4G/5G carries
        """
        q = query_or_units.strip()
        catalog = self._load_live_catalog()
        lookup = self._load_team_planner_lookup()
        source_label = "custom_units"
        missing_units: List[str] = []
        resolved_champs: List[Dict[str, Any]] = []

        if q.lower().startswith("02") and q.lower().endswith("tftset19"):
            dec = self.decode_team_planner_code(q)
            source_label = f"team_planner_code ({q})"
            resolved_champs = dec["units"]
            missing_units = [f"0x{h}" for h in dec["unknown_hex"]]
        elif "," in q:
            for part in [x.strip() for x in q.split(",") if x.strip()]:
                norm_k = self._normalize_unit_label(part)
                ent = lookup.get(norm_k)
                if ent and ent.get("champ"):
                    resolved_champs.append(ent["champ"])
                else:
                    missing_units.append(part)
        else:
            comp_res = self.get_team_planner_code_for_comp(q)
            if comp_res:
                source_label = f"comp:{comp_res.get('comp_name')} ({comp_res.get('source')})"
                for uname in comp_res.get("units", []):
                    ent = lookup.get(uname.lower())
                    if ent and ent.get("champ"):
                        resolved_champs.append(ent["champ"])
            else:
                ent = lookup.get(self._normalize_unit_label(q))
                if ent and ent.get("champ"):
                    resolved_champs.append(ent["champ"])
                else:
                    missing_units.append(q)

        planner = self.generate_team_planner_code([c["name"] for c in resolved_champs])

        # Trait lookup map
        trait_meta: Dict[str, Dict[str, Any]] = {t["id"]: t for t in catalog.get("traits", [])}
        trait_counts: Dict[str, int] = {}
        for c in resolved_champs:
            for tr in c.get("traits", []):
                tid = tr.get("id", "")
                if tid:
                    trait_counts[tid] = trait_counts.get(tid, 0) + int(tr.get("amount", 1))

        active_traits: List[Dict[str, Any]] = []
        orphan_traits: List[Dict[str, Any]] = []
        non_unique_active_count = 0
        defensive_trait_names = {"Bodyguard", "Frontman", "Juggernaut", "Manager", "R&B"}
        active_defensive_traits: List[str] = []

        for tid, cnt in sorted(trait_counts.items(), key=lambda x: -x[1]):
            tinfo = trait_meta.get(tid, {})
            tname = tinfo.get("name") or tid.replace("DA_", "").replace("19", "")
            bps = tinfo.get("breakpoints") or []
            is_uniq = bool(tinfo.get("is_unique"))
            reached = [b for b in bps if cnt >= b]
            if reached:
                tier_reached = max(reached)
                if not is_uniq:
                    non_unique_active_count += 1
                if tname in defensive_trait_names:
                    active_defensive_traits.append(f"{cnt} {tname}")
                active_traits.append({
                    "id": tid,
                    "name": tname,
                    "name_vi": tinfo.get("name_vi", tname),
                    "count": cnt,
                    "active_breakpoint": tier_reached,
                    "all_breakpoints": bps,
                    "is_unique": is_uniq,
                    "utility_tags": tinfo.get("utility_tags", []),
                })
            elif bps:
                orphan_traits.append({
                    "name": tname,
                    "count": cnt,
                    "next_breakpoint": bps[0],
                })

        # Board slots & frontline check
        unit_names_set = {c["name"] for c in resolved_champs}
        active_trait_names_lower = {t["name"].lower() for t in active_traits}
        all_board_trait_names_lower = {
            (trait_meta.get(tr["id"], {}).get("name") or tr["id"]).lower()
            for c in resolved_champs
            for tr in c.get("traits", [])
        }
        board_slots = sum(2 if c["name"] == "Baron Nashor" else 1 for c in resolved_champs)

        frontline_3plus: List[str] = []
        fragile_1_2g: List[str] = []
        manaless_units: List[str] = []
        ammo_units: List[str] = []
        has_ad_carry = False
        has_ap_carry = False

        for c in resolved_champs:
            cost = int(c.get("cost") or 1)
            role = c.get("role") or ""
            rng = int((c.get("stats") or {}).get("range") or 1)
            is_front = ("Tank" in role) or ("Fighter" in role) or (rng == 1)
            if is_front and cost >= 3:
                frontline_3plus.append(f"{c['name']} ({cost}G)")
            if cost <= 2:
                fragile_1_2g.append(f"{c['name']} ({cost}G)")
            if c.get("is_manaless"):
                manaless_units.append(c["name"])
            if c.get("uses_ammo"):
                ammo_units.append(c["name"])
            if cost >= 3 and any(k in role for k in ("ADCarry", "ADCaster", "ADFighter", "ADReaper", "ADSpecialist")):
                has_ad_carry = True
            if cost >= 3 and any(k in role for k in ("APCarry", "APCaster", "APFighter", "APReaper", "APSpecialist")):
                has_ap_carry = True

        # Unlock Gate Feasibility Audit
        schema_unlocks = {q_it["champion"].lower(): q_it for q_it in self.schema.get("unlock_quests", [])}
        unlock_audit: List[Dict[str, Any]] = []
        unlock_violations: List[str] = []

        # Mutually exclusive Akali check
        if "K/DA Akali" in unit_names_set and "True Damage Akali" in unit_names_set:
            unlock_violations.append(
                "XUNG ĐỘT BIẾN THỂ ĐỘC QUYỀN: K/DA Akali và True Damage Akali loại trừ lẫn nhau — mở 1 phiên bản sẽ khóa vĩnh viễn phiên bản kia!"
            )

        for c in resolved_champs:
            cname = c["name"]
            sq = schema_unlocks.get(cname.lower())
            udet = c.get("unlock_detail")
            if not sq and not udet and not c.get("unlock"):
                continue
            cond_str = (sq.get("condition") if sq else None) or (udet.get("text") if udet else None) or str(c.get("unlock"))
            min_lv = (sq.get("min_level") if sq else None) or (udet.get("min_level") if udet else 1) or 1
            cond_low = cond_str.lower()
            cond_positive = re.sub(r"without\s+[^.]*unlocked", "", cond_low)

            # Evaluate anchor requirements against OTHER units on the board (a locked unit cannot unlock itself!)
            other_champs = [u for u in resolved_champs if u.get("id") != c.get("id")]
            other_names = {u["name"] for u in other_champs}
            other_traits = {
                (trait_meta.get(tr["id"], {}).get("name") or tr["id"]).lower()
                for u in other_champs
                for tr in u.get("traits", [])
            }

            trait_or_unit_anchors = [
                ("xayah", lambda: "Xayah" in other_names or "gu feng" in other_traits, "Cần triển khai Xayah trên sân gây sát thương"),
                ("ziggs", lambda: "Ziggs" in other_names or "hyperpop" in other_traits, "Cần Ziggs 2* cầm đồ"),
                ("annie", lambda: "Annie" in other_names or "ionic spark" in other_traits, "Cần Annie 2* cầm đồ (có thể bỏ Annie ở late sau khi đã mở)"),
                ("malzahar", lambda: "Malzahar" in other_names, "Cần thu thập đủ 5 Nhạc cụ Thần bí của Malzahar"),
                ("classical", lambda: "classical" in other_traits, "Cần khung Classical tích thời gian Captivated"),
                ("hyperpop", lambda: "hyperpop" in other_traits, "Cần khung Hyperpop tích Hype/cast"),
                ("ionic spark", lambda: "ionic spark" in other_traits or ("hitmaker" in cond_low and "hitmaker" in other_traits), "Cần khung Ionic Spark"),
                ("true damage", lambda: "true damage" in other_traits, "Cần khung True Damage tích Bling"),
                ("k/da", lambda: "k/da" in other_traits, "Cần khung K/DA tích cấp sao"),
                ("heartsteel", lambda: "heartsteel" in other_traits or "Yone" in other_names or "Alune" in other_names, "Cần khung Heartsteel / Yone / Alune"),
                ("taric or zoe", lambda: "beach pop" in other_traits or "Taric" in other_names or "Zoe" in other_names, "Cần khung Beach Pop (Taric/Zoe)"),
                ("illaoi", lambda: "illbeats" in other_traits or "Illaoi" in other_names, "Cần khung Illbeats / Illaoi"),
                ("rock", lambda: "rock" in other_traits or ("trickshot" in cond_low and "trickshot" in other_traits), "Cần khung Rock / Trickshot"),
            ]

            status = "in_line_or_generic"
            note = "Khớp khung hoặc mở theo điều kiện kinh tế/giao tranh chung."

            if cname == "Smeech":
                m_sm = re.search(r"(\d+)\s+or more non-unique", cond_low)
                req_tr = int(m_sm.group(1)) if m_sm else 8
                if non_unique_active_count < req_tr:
                    status = "needs_pivot_or_emblems"
                    note = f"Hiện bàn chốt mới kích {non_unique_active_count}/{req_tr} hệ thường -> Cần Ấn hoặc mượn tướng kích đủ {req_tr} hệ ở round mở khóa rồi mới thay vào."
            elif cname == "Mordekaiser":
                if sum(1 for u in other_champs if "pentakill" in [x.lower() for x in u.get("trait_names", [])]) < 2:
                    status = "off_trait_violation"
                    note = "Cần đạt 9 cấp sao tướng Pentakill — KHÔNG THỂ mở để kẹp lẻ ngoài bài Pentakill!"
                    unlock_violations.append(f"{cname} ({c['cost']}G): {note}")
            elif cname == "Kayle":
                if not ("pentakill" in other_traits or "swiftstriker" in other_traits):
                    status = "off_trait_violation"
                    note = f"LỆCH KHUNG MỞ KHÓA (Cần khung Pentakill hoặc Swiftstriker) — Điều kiện gốc: '{cond_str}'"
                    unlock_violations.append(f"{cname} ({c['cost']}G): {note}")
            else:
                for kw, check_fn, reason in trait_or_unit_anchors:
                    if kw in cond_positive and not check_fn():
                        status = "off_trait_violation"
                        note = f"LỆCH KHUNG MỞ KHÓA ({reason}) — Điều kiện gốc: '{cond_str}'"
                        unlock_violations.append(f"{cname} ({c['cost']}G): {note}")
                        break

            unlock_audit.append({
                "champion": cname,
                "cost": c["cost"],
                "min_level": min_lv,
                "condition": cond_str,
                "status": status,
                "note": note,
            })

        # Innate Ability & Trait Utility Audit
        utility_map: Dict[str, List[str]] = {
            "anti_heal": [],
            "pct_sunder": [],
            "flat_sunder": [],
            "self_armor_pen": [],
            "pct_shred": [],
            "flat_shred": [],
            "hard_cc": [],
            "shield": [],
            "heal_sustain": [],
            "econ_loot": [],
        }
        fragile_utility_warnings: List[str] = []

        for c in resolved_champs:
            ab = c.get("ability") or {}
            utags = set(ab.get("utility_tags") or [])
            st = c.get("stats") or {}
            label = f"{c['name']} ({c['cost']}G, Mana {st.get('initialMana', 0)}/{st.get('mana', 0)})"
            if "anti_heal" in utags:
                utility_map["anti_heal"].append(label)
                if int(c.get("cost") or 1) <= 2:
                    fragile_utility_warnings.append(
                        f"{c['name']} ({c['cost']}G, Mana {st.get('initialMana', 0)}/{st.get('mana', 0)}) giữ hiệu ứng Thiêu Đốt/Giảm Hồi Máu nhưng mỏng ở Stage 5+ -> Xếp lệch tâm/hàng 2 cạnh Tank chính để chắc chắn kịp tung chiêu!"
                    )
            if "sunder" in utags:
                if "flat_sunder" in utags:
                    utility_map["flat_sunder"].append(label)
                else:
                    utility_map["pct_sunder"].append(label)
            if "self_armor_pen" in utags:
                utility_map["self_armor_pen"].append(label)
            if "shred" in utags:
                if "flat_shred" in utags:
                    utility_map["flat_shred"].append(label)
                else:
                    utility_map["pct_shred"].append(label)
            if "hard_cc" in utags:
                utility_map["hard_cc"].append(c["name"])
            if "shield" in utags:
                utility_map["shield"].append(c["name"])
            if "heal_sustain" in utags:
                utility_map["heal_sustain"].append(c["name"])
            if "econ_loot" in utags:
                utility_map["econ_loot"].append(c["name"])

        for at in active_traits:
            ttags = set(at.get("utility_tags") or [])
            tlabel = f"Tộc/Hệ {at['name']} ({at['count']})"
            if "anti_heal" in ttags:
                utility_map["anti_heal"].append(tlabel)
            if "sunder" in ttags:
                utility_map["pct_sunder"].append(tlabel)
            if "shred" in ttags:
                utility_map["pct_shred"].append(tlabel)
            if "hard_cc" in ttags:
                utility_map["hard_cc"].append(tlabel)

        item_directives: List[str] = []
        if utility_map["anti_heal"]:
            item_directives.append(
                f"✅ GIẢM HỒI MÁU NỘI TẠI: Đã có sẵn từ {', '.join(utility_map['anti_heal'])} -> KHÔNG cần ép ghép Giáp Lửa / Quỷ Thư (tiết kiệm 1 slot cho đồ chống chịu/sát thương thuần)."
            )
        else:
            item_directives.append(
                "⚠️ THIẾU GIẢM HỒI MÁU: Khung tướng chưa có Burn/Wound nội tại -> BẮT BUỘC ghép Giáp Lửa (trên Tank) hoặc Quỷ Thư / Bùa Đỏ (trên Phụ đam)."
            )

        if has_ad_carry:
            if utility_map["pct_sunder"]:
                item_directives.append(
                    f"✅ XUYÊN GIÁP (% SUNDER): Đã có từ {', '.join(utility_map['pct_sunder'])}."
                )
            elif utility_map["flat_sunder"]:
                item_directives.append(
                    f"ℹ️ TRỪ GIÁP PHẲNG (FLAT SUNDER): Có {', '.join(utility_map['flat_sunder'])} — vẫn NÊN có Cung Xanh (Last Whisper) hoặc Giáp Vai Nguyệt Thần (Evenshroud) vì % Sunder tính trước Flat Sunder giúp xuyên Tank 200+ Giáp hiệu quả hơn nhiều."
                )
            else:
                item_directives.append(
                    "⚠️ THIẾU XUYÊN GIÁP CHO CARRY AD: Chưa có Sunder nội tại -> BẮT BUỘC ghép Cung Xanh (Last Whisper) hoặc Giáp Vai Nguyệt Thần (Evenshroud)."
                )

        if has_ap_carry:
            if utility_map["pct_shred"]:
                extra_flat = f" (cộng hưởng cực mạnh với trừ kháng phẳng từ {', '.join(utility_map['flat_shred'])} vì % Shred tính trước Flat Shred!)" if utility_map["flat_shred"] else ""
                item_directives.append(
                    f"✅ XUYÊN KHÁNG PHÉP (% SHRED): Đã có từ {', '.join(utility_map['pct_shred'])}{extra_flat}."
                )
            elif utility_map["flat_shred"]:
                item_directives.append(
                    f"ℹ️ TRỪ KHÁNG PHẲNG (FLAT SHRED): Có {', '.join(utility_map['flat_shred'])} — nếu đánh AP làm chủ lực chính vẫn nên kẹp Nỏ Sét (Ionic Spark) hoặc Trượng Hư Vô (Void Staff) để % Shred nhân trước Flat Shred."
                )
            else:
                item_directives.append(
                    "⚠️ THIẾU XUYÊN KHÁNG CHO CARRY AP: Chưa có Shred nội tại -> BẮT BUỘC ghép Nỏ Sét (Ionic Spark) hoặc Trượng Hư Vô (Void Staff) nếu dồn đồ AP."
                )

        if manaless_units:
            item_directives.append(
                f"🚫 TƯỚNG KHÔNG DÙNG MANA ({', '.join(manaless_units)}): Tuyệt đối KHÔNG gắn đồ hồi Mana (Bùa Xanh, Shojin, Lời Thề Hộ Vệ, Mũ Thích Nghi)."
            )
        if ammo_units:
            item_directives.append(
                f"🔫 TƯỚNG CƠ CHẾ ĐẠN ({', '.join(ammo_units)}): Kiểm tra cơ chế chuyển hóa Tốc đánh / nạp đạn trước khi đóng Cuồng Đao."
            )

        # Frontline cap warnings
        cap_warnings: List[str] = []
        if len(resolved_champs) >= 8:
            if len(frontline_3plus) < 4:
                cap_warnings.append(
                    f"⚠️ TUYẾN ĐẦU MỎNG Ở CẤP 8/9: Mới có {len(frontline_3plus)} tướng tuyến đầu 3-5G ({', '.join(frontline_3plus) or 'Không có'}) — chuẩn Cấp 9 cần >= 4 tướng 3-5G (trừ bài Reroll 3-sao)."
                )
            if len(active_defensive_traits) < 2:
                cap_warnings.append(
                    f"⚠️ THIẾU HỆ PHÒNG THỦ: Mới kích {len(active_defensive_traits)} hệ phòng thủ ({', '.join(active_defensive_traits) or 'Không có'}) — chuẩn Cấp 9 nên có >= 2 hệ (Bodyguard, Frontman, Juggernaut, Manager, R&B)."
                )

        # Shop pool traps at 4G/5G
        unlocked_on_board = {u["champion"] for u in unlock_audit}
        carry_costs = sorted({int(c["cost"]) for c in resolved_champs if int(c.get("cost") or 1) in (4, 5)})
        pool_traps = [
            f"{uq['champion']} ({uq['cost']}G): Tránh '{uq['condition']}'"
            for uq in self.schema.get("unlock_quests", [])
            if uq["cost"] in carry_costs and uq["champion"] not in unlocked_on_board
        ][:6]

        return {
            "source": source_label,
            "team_planner_code": planner["code"],
            "board_slots": board_slots,
            "unit_count": len(resolved_champs),
            "missing_units": missing_units,
            "units": [
                {
                    "name": c["name"],
                    "cost": c["cost"],
                    "role": c.get("role"),
                    "traits": c.get("trait_names") or [tr["id"] for tr in c.get("traits", [])],
                    "mana": f"{(c.get('stats') or {}).get('initialMana', 0)}/{(c.get('stats') or {}).get('mana', 0)}",
                    "range": (c.get("stats") or {}).get("range"),
                    "utility_tags": (c.get("ability") or {}).get("utility_tags", []),
                }
                for c in resolved_champs
            ],
            "active_traits": active_traits,
            "non_unique_active_traits": non_unique_active_count,
            "orphan_traits": orphan_traits,
            "frontline_3plus": frontline_3plus,
            "fragile_1_2g": fragile_1_2g,
            "active_defensive_traits": active_defensive_traits,
            "cap_warnings": cap_warnings,
            "unlock_audit": unlock_audit,
            "unlock_violations": unlock_violations,
            "utility_map": utility_map,
            "fragile_utility_warnings": fragile_utility_warnings,
            "item_directives": item_directives,
            "shop_pool_traps": pool_traps,
        }

    def lookup_entity(self, query: str) -> Dict[str, Any]:
        """Instant live lookup across champions, traits, items, augments, and encounters in live_catalog.json."""
        q = query.strip().lower()
        catalog = self._load_live_catalog()
        matches: Dict[str, List[Dict[str, Any]]] = {
            "champions": [],
            "traits": [],
            "items": [],
            "augments": [],
            "encounters": [],
        }
        for c in catalog.get("champions", []):
            if q in c.get("name", "").lower() or q in c.get("name_vi", "").lower() or q == c.get("id", "").lower():
                matches["champions"].append(c)
        for t in catalog.get("traits", []):
            if q in t.get("name", "").lower() or q in t.get("name_vi", "").lower() or q == t.get("id", "").lower():
                matches["traits"].append(t)
        for it in catalog.get("items", []):
            if q in it.get("name", "").lower() or q in it.get("name_vi", "").lower() or q == it.get("id", "").lower():
                matches["items"].append(it)
        for aug in catalog.get("augments", []):
            if not aug.get("excluded_from_catalog") and (
                q in aug.get("name", "").lower() or q in aug.get("name_vi", "").lower() or q == aug.get("id", "").lower()
            ):
                matches["augments"].append(aug)
        for enc in catalog.get("encounters", []):
            if q in enc.get("name", "").lower() or q in enc.get("name_vi", "").lower() or q == enc.get("id", "").lower():
                matches["encounters"].append(enc)
        return matches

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
