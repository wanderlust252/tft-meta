#!/usr/bin/env python3
"""
TFT Set 19: Prismatic Tour — Trợ lý Chiến thuật Thực chiến (CLI Advisor)
========================================================================
Cách sử dụng nhanh trong trận đấu:
1. Xem bảng xếp hạng bài đấu Meta & Form Def đầu trận:
   python3 assistant/tft19_cli.py meta
   python3 assistant/tft19_cli.py def

2. Tư vấn chọn bài ngay ở vòng 2-1 (nhập Lõi, Mảnh đồ, Tướng khởi đầu, Tướng Collab):
   python3 assistant/tft19_cli.py advise --augment "K/DA" --items "Tear,Rod" --units "Lillia,Neeko"

3. Xem lộ trình Mở khóa (Unlock Chain) & Danh sách CẤM MỞ KHÓA để giữ sạch bể tướng:
   python3 assistant/tft19_cli.py unlock "Jinx"
   python3 assistant/tft19_cli.py unlock "Hyperpop"

4. Tính toán lợi thế xác suất roll (Personal Shop Pool Calculator):
   python3 assistant/tft19_cli.py odds --cost 4 --level 8 --unlocked 1

5. Tra cứu toàn bộ các cơ chế Mốc Quà / Bảng Nổ Hũ (Loot Tables & Milestones):
   python3 assistant/tft19_cli.py loot
   python3 assistant/tft19_cli.py loot --query "True Damage"
"""

from __future__ import annotations
import argparse
import json
import os
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

from engine.tactical_engine import TFTSet19Engine
from scrapers.meta_aggregator import LIVE_META_PATH, sync_live_meta
from scrapers.source_scrapers import format_scrape_summary, run_scrapers
from scrapers.sync_live_catalog import LIVE_CATALOG_PATH, run_sync as sync_live_catalog


def cmd_meta(engine: TFTSet19Engine) -> None:
    if not LIVE_META_PATH.exists():
        sync_live_meta(check_network=False)
    with open(LIVE_META_PATH, "r", encoding="utf-8") as f:
        snap = json.load(f)

    print("=" * 88)
    print(f"🎵 BẢNG XẾP HẠNG ĐỘI HÌNH META TFT MÙA 19: PRISMATIC TOUR ({snap['patch']})")
    print("=" * 88)
    if "pbe_balance_highlights" in snap:
        print("📌 ĐIỂM NHẤN CẬP NHẬT META & PBE PATCH NOTES:")
        for hl in snap["pbe_balance_highlights"]:
            print(f"   • {hl}")
        print("-" * 88)
    for c in snap["comp_stats_leaderboard"]:
        print(
            f"#{c['rank']} [{c['tier']}] {c['name']}\n"
            f"   • Avg Place: {c['avg_placement']} | Top 4: {c['top4_rate_pct']}% | Winrate: {c['win_rate_pct']}%\n"
            f"   • Tướng Mở Khóa Cốt Lõi: {', '.join(c['key_unlocks'])}\n"
            f"   • Khởi đầu chuẩn: {c['best_opener']}\n"
        )


def cmd_def(engine: TFTSet19Engine) -> None:
    print("=" * 88)
    print("🛡️  5 FORM DEF ĐẦU TRẬN (STAGE 2 & STAGE 3) CHUẨN NHẤT TFT MÙA 19")
    print("=" * 88)
    for idx, d in enumerate(engine.playbooks["early_defense_forms"], 1):
        print(f"{idx}. {d['name']} [{d['stage']}]")
        print(f"   • Khung tướng : {', '.join(d['core_units'])}")
        print(f"   • Kích hệ     : {', '.join(d['active_traits'])}")
        print(f"   • Đột biến Mở khóa: {d['unlock_trigger']}")
        print(f"   • Cầm đồ Tank : {d['item_holders'].get('tank', '-')}")
        if "ad_carry" in d["item_holders"]:
            print(f"   • Cầm đồ AD   : {d['item_holders']['ad_carry']}")
        if "ap_carry" in d["item_holders"]:
            print(f"   • Cầm đồ AP   : {d['item_holders']['ap_carry']}")
        print(f"   • Hướng xoay bài Stage 4: {', '.join(d['pivot_paths'])}\n")


def cmd_advise(
    engine: TFTSet19Engine,
    augment: str,
    items: str,
    units: str,
    collab: str,
    encounter: str = "",
) -> None:
    item_list = [x.strip() for x in items.split(",") if x.strip()] if items else []
    unit_list = [x.strip() for x in units.split(",") if x.strip()] if units else []
    collab_list = [x.strip() for x in collab.split(",") if x.strip()] if collab else []

    res = engine.recommend_gameplan(
        augment=augment,
        items=item_list,
        early_units=unit_list,
        collab_units=collab_list,
        encounter=encounter or None,
    )

    print("=" * 88)
    print("🧠 PHÁC ĐỒ CHIẾN THUẬT AI CHO VÁN ĐẤU CỦA BẠN")
    print("=" * 88)
    print(f"• Input: Map='{encounter or 'Không rõ'}' | Lõi='{augment or 'Bất kỳ'}' | Đồ={item_list} | Tướng={unit_list} | Collab={collab_list}\n")

    if res.get("encounter_info"):
        enc = res["encounter_info"]
        if enc.get("matched"):
            print(f"🗺️  KỲ NGỘ / MAP: [{enc['name']}] (Mốc: {enc['trigger_stage']})")
            print(f"   • Cơ chế    : {enc['reward']}")
            print(f"   • Chiến thuật: {enc['tactical_rule']}\n")
        else:
            print(f"⚠️  {enc['warning']}\n")

    if res.get("flex_guidance"):
        fg = res["flex_guidance"]
        print(f"🌊 CHẾ ĐỘ FAST-8 FLEX ({', '.join(fg['matched_flex_augments'])})")
        print(f"   • {fg['rule']}\n")

    if res.get("augment_stage_conflict"):
        print(f"🚨 {res['augment_stage_conflict']}\n")

    if res["matched_augment_guide"]:
        ag = res["matched_augment_guide"]
        stage_tag = f" [Vòng xuất hiện: {', '.join(ag['offered_stages'])}]" if "offered_stages" in ag else ""
        print(f"🔥 PHÁT HIỆN LÕI ĐẶC BIỆT: [{ag['augment']}]{stage_tag}")
        if "stage_exclusivity_note" in ag:
            print(f"   ⚠️  Ràng buộc Vòng Lõi: {ag['stage_exclusivity_note']}")
        if "quest_goal" in ag:
            print(f"   • Gói khởi đầu : {ag['granted_bundle']}")
            print(f"   • Nhiệm vụ     : {ag['quest_goal']}")
            print(f"   • Cách triển khai: {ag['tactical_execution']}\n")
        elif "transformation" in ag:
            print(f"   • Hiệu ứng Anh Hùng: {ag['transformation']}")
            print(f"   • Đội hình tối ưu : {ag['best_comp']}")
            print(f"   • Trang bị chuẩn  : {', '.join(ag['items'])}\n")
        elif "tactical_exploit" in ag:
            if ag.get("synergy_unlock"):
                print(f"   • Tướng 5G-7G Mở khóa: {ag['synergy_unlock']}")
            if "primary_carry_and_tank_override" in ag:
                ov = ag["primary_carry_and_tank_override"]
                print(f"   • 🎯 QUY TẮC CARRY/TANK BẮT BUỘC: {ov['rule']}")
                print(f"     - Form K/DA     : {ov['kda_form']}")
                print(f"     - Form Hyperpop : {ov['hyperpop_form']}")
                print(f"     - Form AD 1-Cost: {ov['ad_1cost_reroll_form']}")
            print(f"   • Mẹo Exploit        : {ag['tactical_exploit']}\n")

    d1 = res["recommended_early_def"]["form"]
    print(f"🛡️  FORM DEF ĐẦU TRẬN KHUYÊN DÙNG: {d1['name']}")
    print(f"   • Khung tướng: {', '.join(d1['core_units'])}")
    print(f"   • Kích Mở Khóa Sớm: {d1['unlock_trigger']}")
    print(f"   • Hướng xoay bài: {', '.join(d1['pivot_paths'])}\n")

    print("🏆 TOP 2 ĐỘI HÌNH META PHÙ HỢP NHẤT:")
    for rank, entry in enumerate(res["top_meta_comps"], 1):
        c = entry["comp"]
        reasons_str = "; ".join(entry["reasons"]) if entry["reasons"] else "Đội hình S-Tier ổn định nhất"
        print(f"   {rank}. [{c['tier']}] {c['name']} ({c['playstyle']})")
        print(f"      - Lý do khớp: {reasons_str}")
        print(f"      - Đội hình cuối: {', '.join(c['final_board'])}")
        planner = engine.generate_team_planner_code(c.get("final_board", []))
        print(f"      - Mã Team Planner: {planner['code']}")
        print("      - Lộ trình Mở khóa (Unlock Chain):")
        for step in c["unlock_sequence"]:
            print(f"        * {step}")
        print()

    if res["collab_solver"]:
        cs = res["collab_solver"]
        print("🎶 GỢI Ý XOAY KHUNG COLLAB / JAZZ TRONG TRẬN NÀY:")
        print(f"   • Tướng Collab đã ghi nhận: {', '.join(cs['active_collab_units'])}")
        print(f"   • Đường lên Sona 7G : {cs['sona_7g_path']}")
        print(f"   • Đường lên Smeech 7G: {cs['smeech_7g_jazz_bridge']}\n")


def cmd_unlock(engine: TFTSet19Engine, query: str) -> None:
    plan = engine.get_unlock_plan_for_comp(query)
    c = plan["comp"]
    print("=" * 88)
    print(f"🔓 LỘ TRÌNH MỞ KHÓA & BẢO VỆ BỂ TƯỚNG CHO: {c['name']}")
    print("=" * 88)
    print("1. CHUỖI HÀNH ĐỘNG MỞ KHÓA TỪ STAGE 2 -> STAGE 5:")
    for step in c["unlock_sequence"]:
        print(f"   • {step}")

    print("\n2. CHI TIẾT CÁC TƯỚNG CẦN MỞ KHÓA TRONG BÀI NÀY:")
    for u in plan["required_unlocks"]:
        lvl_str = f"Yêu cầu Cấp {u['min_level']}+" if u["min_level"] > 1 else "Không yêu cầu cấp"
        print(f"   • {u['champion']} ({u['cost']}G - {', '.join(u['traits'])}) [{lvl_str}]: {u['condition']}")

    print("\n3. ⚠️  CẢNH BÁO 'CẤM MỞ KHÓA' (TRÁNH LÀM LOÃNG BỂ TƯỚNG CỬA HÀNG CỦA BẠN):")
    for trap in plan["do_not_unlock_traps"]:
        print(f"   ❌ Tránh mở {trap['champion']} ({trap['cost']}G): Không làm điều kiện -> \"{trap['accidental_trigger_to_avoid']}\"")


def cmd_audit(engine: TFTSet19Engine) -> None:
    """Kiểm tra độ mới của set19_schema.json so với dữ liệu live và rà soát sai lệch."""
    import datetime
    import re

    data_dir = BASE_DIR / "data"
    schema_path = data_dir / "set19_schema.json"
    schema_meta = engine.schema.get("schema_meta", {})
    schema_mtime = datetime.datetime.fromtimestamp(schema_path.stat().st_mtime)

    print("=" * 88)
    print("🩺 KIỂM TRA ĐỘ MỚI & ĐỒNG BỘ DỮ LIỆU (SCHEMA AUDIT)")
    print("=" * 88)
    print(f"• Patch schema     : {schema_meta.get('patch_version', 'unknown')}")
    print(f"• Ngày xác minh    : {schema_meta.get('last_verified', 'unknown')}")
    print(f"• Schema file mtime: {schema_mtime:%Y-%m-%d %H:%M}")

    scraped_files = sorted(data_dir.glob("scraped_*.json"))
    stale_warn = False
    for sf in scraped_files:
        sf_mtime = datetime.datetime.fromtimestamp(sf.stat().st_mtime)
        status = "⚠️  Mới hơn schema" if sf_mtime > schema_mtime else "✅ Đồng bộ"
        if sf_mtime > schema_mtime:
            stale_warn = True
        print(f"  - {sf.name:<28} {sf_mtime:%Y-%m-%d %H:%M}  [{status}]")

    # Cross-check Smeech trait threshold against scraped_tftacademy.json
    issues = []
    tfta_path = data_dir / "scraped_tftacademy.json"
    if tfta_path.exists():
        tfta_text = tfta_path.read_text(encoding="utf-8")
        smeech_cond = engine._get_unlock_condition("Smeech")
        m_schema = re.search(r"(\d+)\s+or more non-unique traits", smeech_cond)
        schema_traits = m_schema.group(1) if m_schema else "?"
        for m in re.finditer(r"(\d+)\s+traits[^.\n]{0,40}Smeech|Smeech[^.\n]{0,40}(\d+)\s+traits", tfta_text, re.IGNORECASE):
            val = m.group(1) or m.group(2)
            if val != schema_traits:
                issues.append(f"Smeech: schema={schema_traits} traits vs scraped_tftacademy={val} traits")

    # Check for legacy PBE strings across repo
    legacy_patterns = [
        (r"350\s*(?:True Damage\s*)?Bling", "Akali TD cũ (350 Bling -> chuẩn 320 Bling)"),
        (r"275-300\s*giây", "Thresh cũ (275-300s -> chuẩn 275s)"),
        (r"20-25\s*vàng", "Janna cũ (20-25g -> chuẩn 25g)"),
        (r"10\s*(?:cấp\s*)?sao\s*Pentakill", "Mordekaiser cũ (10 sao -> chuẩn 9 sao duy nhất)"),
        (r"15\s*(?:lần|\*?Inspired)", "Sona cũ (15 Inspired -> chuẩn 20 Inspired)"),
    ]
    scan_targets = list((BASE_DIR / "docs").glob("*.md")) + [
        data_dir / "meta_playbooks.json",
        BASE_DIR / "AGENTS.md",
        BASE_DIR / "engine" / "tactical_engine.py",
    ]
    for path in scan_targets:
        if not path.exists():
            continue
        content = path.read_text(encoding="utf-8")
        for pat, desc in legacy_patterns:
            if re.search(pat, content, re.IGNORECASE):
                issues.append(f"{path.relative_to(BASE_DIR)}: còn chuỗi cũ ({desc})")

    # Structural diff: compare trait breakpoints in set19_schema.json against live_catalog.json
    if not LIVE_CATALOG_PATH.exists():
        issues.append("Chưa có data/live_catalog.json — hãy chạy `python3 assistant/tft19_cli.py sync` để đồng bộ catalog Live.")
    else:
        live_cat = json.loads(LIVE_CATALOG_PATH.read_text(encoding="utf-8"))
        live_bps = {
            t["name"].strip().lower(): sorted(set(t.get("breakpoints", [])) | set(t.get("quest_breakpoints") or []))
            for t in live_cat.get("traits", [])
            if t.get("name") and t.get("breakpoints")
        }
        traits_sec = engine.schema.get("traits", {})
        for group in ("bands", "classes"):
            for entry in traits_sec.get(group, []):
                tname = entry.get("name", "")
                key = tname.strip().lower()
                if key in live_bps and entry.get("breakpoints", []) != live_bps[key]:
                    issues.append(
                        f"Trait '{tname}': schema breakpoints={entry.get('breakpoints')} vs live_catalog={live_bps[key]}"
                    )

        # Verify live_catalog enrichment health (abilities, utility tags, encounters, augment rounds)
        champs_cat = live_cat.get("champions", [])
        missing_abilities = [c.get("name") for c in champs_cat if not (c.get("ability") or {}).get("desc")]
        if len(champs_cat) != 94:
            issues.append(f"live_catalog.json có {len(champs_cat)} tướng shop (chuẩn Set 19 là 94).")
        if missing_abilities:
            issues.append(f"live_catalog.json thiếu mô tả kỹ năng của {len(missing_abilities)} tướng: {missing_abilities[:5]}")
        live_enc_count = len(live_cat.get("encounters", []))
        if live_enc_count < 25:
            issues.append(f"live_catalog.json mới có {live_enc_count}/25 Kỳ Ngộ — hãy chạy `python3 assistant/tft19_cli.py sync`.")
        if len(engine.encounters) < live_enc_count:
            issues.append(f"data/encounters.json mới có {len(engine.encounters)}/{live_enc_count} Kỳ Ngộ chính thức.")

        # Validate all units & Unlock Gate integrity across meta_playbooks.json
        lookup_map = engine._load_team_planner_lookup()
        for dform in engine.playbooks.get("early_defense_forms", []):
            for raw_u in dform.get("core_units", []):
                for alt in re.split(r"\s+hoặc\s+|\s+or\s+|/", raw_u, flags=re.IGNORECASE):
                    uk = engine._normalize_unit_label(alt)
                    if uk and uk not in lookup_map:
                        issues.append(f"Playbook early_def '{dform.get('id')}': không nhận diện được tướng '{alt.strip()}'")
        for comp in engine.playbooks.get("meta_comps", []):
            board_str = ",".join(comp.get("final_board", []))
            insp = engine.inspect_board(board_str)
            if insp["missing_units"]:
                issues.append(f"Playbook comp '{comp.get('id')}': tướng không tồn tại {insp['missing_units']}")
            for viol in insp["unlock_violations"]:
                issues.append(f"Playbook comp '{comp.get('id')}' vi phạm Unlock Gate: {viol}")

    # Check Web Lite exported assets (if web/dist/comps.json exists)
    web_comps_path = BASE_DIR / "web" / "dist" / "comps.json"
    check_script = BASE_DIR / "scrapers" / "check_web_assets.py"
    if web_comps_path.exists() and check_script.exists():
        import subprocess
        proc = subprocess.run(
            [sys.executable, str(check_script)],
            capture_output=True,
            text=True,
        )
        if proc.returncode != 0:
            issues.append("Web Lite (`web/dist/comps.json`) bị thiếu hoặc hỏng ảnh tướng — chạy `python3 scrapers/check_web_assets.py` để xem chi tiết.")

    print("-" * 88)
    if issues:
        print("❌ PHÁT HIỆN SAI LỆCH:")
        for iss in issues:
            print(f"   • {iss}")
    else:
        print("✅ Không phát hiện sai lệch giữa schema, dữ liệu live và tài liệu.")
    if stale_warn:
        print("💡 Lưu ý: Có file scraped_*.json mới hơn set19_schema.json — hãy đối chiếu patch nếu vừa đổi phiên bản.")


def cmd_sync(timeout: int = 20) -> None:
    """Đồng bộ danh mục tướng/kỹ năng/tộc/đồ/lõi/kỳ ngộ Live vào data/live_catalog.json và cập nhật schema."""
    print("=" * 88)
    print("🔄 ĐỒNG BỘ DỮ LIỆU LIVE CATALOG (MetaTFT Lookup EN/VI + DDragon -> live_catalog.json & schema)")
    print("=" * 88)
    res = sync_live_catalog(timeout=timeout)
    print(f"• Đã lưu   : {res['catalog_path']}")
    print(
        f"• Số lượng : {res['champions']} tướng | {res['traits']} tộc/hệ | "
        f"{res['items']} đồ | {res['augments']} lõi | {res.get('encounters', 0)} kỳ ngộ"
    )
    changes = res["schema_changes"]
    if changes:
        print("• Đã tự động cập nhật breakpoints trong set19_schema.json:")
        for name, old_bp, new_bp in changes:
            print(f"   - {name}: {old_bp} -> {new_bp}")
    else:
        print("• Breakpoints trong set19_schema.json đã khớp 100% với Live.")


def cmd_odds(engine: TFTSet19Engine, cost: int, level: int, unlocked: int) -> None:
    stats = engine.calculate_shop_pool_advantage(cost=cost, player_level=level, active_unlocks_at_cost=unlocked)
    print("=" * 88)
    print(f"🎲 PHÂN TÍCH LỢI THẾ BỂ TƯỚNG CÁ NHÂN (BẬC {cost} VÀNG Ở CẤP {level})")
    print("=" * 88)
    print(f"• Số tướng {cost}G mở sẵn đầu trận      : {stats['base_champions_in_pool']} tướng")
    print(f"• Tổng số tướng {cost}G bị khóa         : {stats['locked_champions_available']} tướng")
    print(f"• Bể tướng của bạn (chỉ mở {unlocked} tướng)   : {stats['disciplined_pool_champions']} tướng")
    print(f"• Bể tướng nếu mở khóa bừa bãi         : {stats['polluted_pool_champions']} tướng")
    print("-" * 88)
    print(f"✅ Xác suất ra đúng Carry mỗi lần Roll (Kỷ luật) : {stats['hit_chance_per_shop_disciplined_pct']}% / shop")
    print(f"❌ Xác suất ra đúng Carry mỗi lần Roll (Làm loãng): {stats['hit_chance_per_shop_polluted_pct']}% / shop")
    print(f"🚀 Hiệu suất Roll tăng thêm                       : +{stats['relative_roll_efficiency_gain_pct']}%")
    print(f"💰 Số vàng tiết kiệm trung bình khi roll Carry 2* : ~{stats['gold_saved_for_2_star_with_guarantee']} vàng (nhờ Next-Shop Guarantee + Pool sạch)")


def cmd_loot(query: str = "") -> None:
    loot_path = BASE_DIR / "data" / "reward_milestones.json"
    with open(loot_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    q = query.strip().lower()
    print("=" * 88)
    print("🎁 BẢNG TRA CỨU CƠ CHẾ MỐC QUÀ & NỔ HŨ (LOOT TABLES) — TFT MÙA 19: PRISMATIC TOUR")
    print("=" * 88)

    tm = data["trait_reward_milestones"]
    if not q or any(k in q for k in ["true damage", "bling", "td"]):
        td = tm["true_damage_bling"]
        print(f"\n💿 [1] {td['trait']} — Đơn vị: {td['currency']}")
        print(f"   • Cơ chế: {td['mechanic']}")
        for t in td["cashout_tiers"]:
            drops = " | ".join(f"{r['odds']} {r['drop']}" for r in t["rewards"])
            print(f"   • Tier {t['tier']:2d} ({t['bling_required']:4d}+ Bling | ~{t['avg_gold_value']:3d}G): {drops}")

    if not q or any(k in q for k in ["hyperpop", "hype", "teemo"]):
        hp = tm["hyperpop_hype"]
        print(f"\n🍬 [2] {hp['trait']} — Đơn vị: {hp['currency']}")
        print(f"   • Cơ chế: {hp['mechanic']}")
        for m in hp["milestones"]:
            print(f"   • {m['hype_required']:4d} Hype -> {m['reward']}")

    if not q or any(k in q for k in ["8-bit", "8bit", "miss fortune", "mf", "high score"]):
        eb = tm["eight_bit_high_scores"]
        print(f"\n🕹️  [3] {eb['trait']} — Đơn vị: {eb['currency']}")
        for m in eb["milestones"]:
            print(f"   • High Score {m['high_score']} ({m['damage_required']:7,d} ST | ~{m['avg_gold_value']:3d}G): {m['reward']}")

    if not q or any(k in q for k in ["tango", "twisted fate", "tf", "wildcard"]):
        tg = tm["tango_wildcard_cortado"]
        print(f"\n🃏 [4] {tg['trait']}")
        print(f"   • Cơ chế: {tg['mechanic']}")
        for h in tg["hands"]:
            print(f"   • [{h['type']}] {h['hand']}: {h['reward']}")

    if not q or any(k in q for k in ["indie", "seraphine", "subscriber"]):
        ind = tm["indie_seraphine_subscribers"]
        print(f"\n🎤 [5] {ind['trait']}")
        for m in ind["milestones"]:
            print(f"   • {m['stage_title']} ({m['condition']}): {m['subscriber_reward']} | Kỹ năng: {m['ability_effect']}")

    if not q or any(k in q for k in ["ionic", "fan", "cheer", "gwen"]):
        ion = tm["ionic_spark_fan_gifts"]
        print(f"\n⚡ [6] {ion['trait']} — {ion['mechanic']}")
        for b in ion["breakpoints"]:
            print(f"   • Mốc ({b['tier']}) [{b['gift_type']}]: {b['reward']}")

    if not q or any(k in q for k in ["k/da", "kda", "song", "star"]):
        kda = tm["kda_star_level_songs"]
        print(f"\n🌟 [7] {kda['trait']} — {kda['mechanic']}")
        for m in kda["milestones"]:
            print(f"   • {m['stars']:2d} Sao [{m['song']}]: {m['reward']}")

    if not q or any(k in q for k in ["manager", "composer", "malzahar", "mundo", "baron"]):
        mgr = tm["manager_spotlight_hex"]
        cmp_t = tm["composer_mystical_instruments"]
        print(f"\n💼 [8] {mgr['trait']}")
        for b in mgr["breakpoints"]:
            print(f"   • Mốc ({b['tier']}): {b['reward']}")
        print(f"🎼 [9] {cmp_t['trait']}: {cmp_t['mechanic']}")

    am = data["augment_reward_milestones"]
    if not q or any(k in q for k in ["augment", "lõi", "prismatic", "cheat", "booster", "bow", "item"]):
        print("\n✨ [10] LÕI NÂNG CẤP CÓ MỐC QUÀ (PRISMATIC TOUR / CHEAT CODE / BOOSTER BOX / COMPONENT QUESTS):")
        for p in am["prismatic_tour_quest_augments"]:
            print(f"   • {p['name']}: Khởi đầu [{p['starting_reward']}] -> Mốc [{p['quest_milestone']}] -> Thưởng [{p['completion_reward']}]")
        for s in am["stage_milestone_augments"]:
            print(f"   • {s['name']}: {s['mechanic']}")
        for c in am["combat_stat_milestone_augments"]:
            print(f"   • {c['name']}: Nhận {c['initial']} -> {c['milestone']} -> {c['reward']}")

    if not q or any(k in q for k in ["braum", "beat drop", "encounter", "kỳ ngộ", "40"]):
        bd = data["encounter_reward_milestones"]["braum_beat_drop"]
        print(f"\n🛡️  [11] {bd['name']} — {bd['condition']}")
        for tier in bd["tiers"]:
            items_str = " | ".join(f"{r['odds']} {r['reward']}" for r in tier["table"])
            print(f"   • {tier['tier_name']}: {items_str}")


def _print_quick_board_guardrails(engine: TFTSet19Engine, unit_names: list[str]) -> None:
    """Self-enforcing guardrail printed automatically whenever a Team Planner code is generated."""
    if not unit_names:
        return
    insp = engine.inspect_board(",".join(unit_names))
    active_str = ", ".join(f"{t['count']} {t['name']}" for t in insp["active_traits"] if not t["is_unique"])
    if active_str:
        print(f"• Kích hệ : {active_str}")
    for v in insp["unlock_violations"]:
        print(f"🚨 CẢNH BÁO CỔNG MỞ KHÓA: {v}")
    for cw in insp["cap_warnings"]:
        print(f"   {cw}")
    for d in insp["item_directives"]:
        print(f"   {d}")
    for fw in insp["fragile_utility_warnings"]:
        print(f"   💡 Vị trí: {fw}")


def cmd_code(engine: TFTSet19Engine, query: str, units: str, show_all: bool) -> None:
    print("=" * 88)
    print("📋 MÃ TEAM PLANNER SET 19 (COPY & DÁN VÀO CLIENT TFT)")
    print("=" * 88)
    if units:
        unit_list = [u.strip() for u in units.split(",") if u.strip()]
        res = engine.generate_team_planner_code(unit_list)
        print(f"• Tướng ({len(res['units'])}/10): {', '.join(res['units'])}")
        if res["missing"]:
            print(f"⚠️  Không tìm thấy tướng: {', '.join(res['missing'])}")
        print(f"• Mã copy: {res['code']}")
        _print_quick_board_guardrails(engine, res["units"])
        print()
        return

    if show_all or not query:
        for comp in engine.playbooks.get("meta_comps", []):
            res = engine.generate_team_planner_code(comp.get("final_board", []))
            print(f"[{comp['tier']}] {comp['name']}")
            print(f"   • Tướng: {', '.join(res['units'])}")
            if res["missing"]:
                print(f"   ⚠️  Thiếu: {', '.join(res['missing'])}")
            print(f"   • Mã   : {res['code']}\n")
        return

    res = engine.get_team_planner_code_for_comp(query)
    if not res:
        print(f"❌ Không tìm thấy bài đấu khớp '{query}'. Thử `--all` hoặc `--units \"...\"`.")
        return
    print(f"• Bài đấu: {res['comp_name']}")
    print(f"• Tướng  : {', '.join(res['units'])}")
    if res["missing"]:
        print(f"⚠️  Thiếu : {', '.join(res['missing'])}")
    print(f"• Mã copy: {res['code']}")
    _print_quick_board_guardrails(engine, res["units"])
    print()


def cmd_inspect(engine: TFTSet19Engine, target: str, as_json: bool = False) -> None:
    """Giải mã & Kiểm định toàn diện 6 chiều cho mã Team Planner (02...TFTSet19), danh sách tướng, hoặc bài đấu."""
    insp = engine.inspect_board(target)
    if as_json:
        print(json.dumps(insp, indent=2, ensure_ascii=False))
        return

    print("=" * 88)
    print(f"🔬 KIỂM ĐỊNH ĐỘI HÌNH & CƠ CHẾ TOÀN DIỆN ({insp['source']})")
    print("=" * 88)
    print(f"• Số tướng : {insp['unit_count']} tướng (Chiếm {insp['board_slots']} ô bàn đấu)")
    print(f"• Mã copy  : {insp['team_planner_code']}")
    if insp["missing_units"]:
        print(f"⚠️  Không nhận diện được: {', '.join(insp['missing_units'])}")

    print("\n1. DANH SÁCH TƯỚNG, VAI TRÒ & TIỆN ÍCH KỸ NĂNG NỘI TẠI:")
    for u in insp["units"]:
        utags = f" | Tags: {', '.join(u['utility_tags'])}" if u["utility_tags"] else ""
        print(
            f"   • {u['name']:<18} ({u['cost']}G | {u['role']:<12} | Range {u['range']} | Mana {u['mana']:<6}) "
            f"[{', '.join(u['traits'])}]{utags}"
        )

    print(f"\n2. MẠNG LƯỚI TỘC / HỆ KÍCH HOẠT ({insp['non_unique_active_traits']} hệ thường):")
    for t in insp["active_traits"]:
        bp_str = "/".join(str(b) for b in t["all_breakpoints"])
        uniq_tag = " [Unique]" if t["is_unique"] else ""
        print(f"   • {t['count']} {t['name']} (Mốc đạt: {t['active_breakpoint']} | Hệ mốc: {bp_str}){uniq_tag}")
    if insp["orphan_traits"]:
        orph = ", ".join(f"{o['name']} ({o['count']}/{o['next_breakpoint']})" for o in insp["orphan_traits"])
        print(f"   • Hệ lẻ chưa kích: {orph}")

    print("\n3. KIỂM ĐỊNH CỔNG MỞ KHÓA (UNLOCK GATE CHECK):")
    if insp["unlock_violations"]:
        for v in insp["unlock_violations"]:
            print(f"   🚨 {v}")
    if not insp["unlock_audit"]:
        print("   ✅ Toàn bộ tướng đều MỞ SẴN (Base Unlocked) — không phụ thuộc nhiệm vụ mở khóa.")
    else:
        for ua in insp["unlock_audit"]:
            icon = "🚨" if ua["status"] == "off_trait_violation" else ("⚠️ " if ua["status"] == "needs_pivot_or_emblems" else "✅")
            print(f"   {icon} {ua['champion']} ({ua['cost']}G | Lv{ua['min_level']}+): {ua['condition']}")
            if ua["status"] != "in_line_or_generic":
                print(f"      -> {ua['note']}")

    print("\n4. ĐỘ TRÂU TUYẾN ĐẦU & CHẤT LƯỢNG CAP (BOARD CAP CHECK):")
    print(f"   • Tuyến đầu 3-5G ({len(insp['frontline_3plus'])}): {', '.join(insp['frontline_3plus']) or 'Không có'}")
    print(f"   • Hệ phòng thủ ({len(insp['active_defensive_traits'])}): {', '.join(insp['active_defensive_traits']) or 'Không có'}")
    if insp["fragile_1_2g"]:
        print(f"   • Tướng 1-2G trên bàn ({len(insp['fragile_1_2g'])}): {', '.join(insp['fragile_1_2g'])}")
    for cw in insp["cap_warnings"]:
        print(f"   {cw}")

    print("\n5. KỶ LUẬT TRANG BỊ & TIỆN ÍCH NỘI TẠI (INNATE UTILITY AUDIT):")
    for d in insp["item_directives"]:
        print(f"   {d}")
    for fw in insp["fragile_utility_warnings"]:
        print(f"   💡 Lưu ý xếp bài: {fw}")
    if insp["utility_map"]["hard_cc"]:
        print(f"   • Khống chế cứng (Hard CC) có sẵn: {', '.join(insp['utility_map']['hard_cc'])}")
    if insp["utility_map"]["econ_loot"]:
        print(f"   • Động cơ kinh tế/nhặt quà có sẵn: {', '.join(insp['utility_map']['econ_loot'])}")

    if insp["shop_pool_traps"]:
        print("\n6. BẢO VỆ BỂ TƯỚNG (TRÁNH VÔ TÌNH MỞ KHÓA CÙNG BẬC GIÁ):")
        for tr in insp["shop_pool_traps"]:
            print(f"   ❌ {tr}")
    print()


def cmd_lookup(engine: TFTSet19Engine, query: str, as_json: bool = False) -> None:
    """Tra cứu tức thì thông số Live, kỹ năng, utility tags, vòng xuất hiện lõi & kỳ ngộ."""
    res = engine.lookup_entity(query)
    if as_json:
        print(json.dumps(res, indent=2, ensure_ascii=False))
        return

    total = sum(len(v) for v in res.values())
    print("=" * 88)
    print(f"🔎 TRA CỨU DỮ LIỆU LIVE CATALOG CHO: '{query}' ({total} kết quả)")
    print("=" * 88)
    if not total:
        print("❌ Không tìm thấy thực thể nào khớp truy vấn.")
        return

    for c in res["champions"][:8]:
        st = c.get("stats") or {}
        ab = c.get("ability") or {}
        ul = c.get("unlock_detail")
        ul_str = f"Unlock Lv{ul['min_level']}+: {ul['text']}" if ul else "Base (Mở sẵn)"
        res_flags = []
        if c.get("is_manaless"):
            res_flags.append("MANALESS")
        if c.get("uses_ammo"):
            res_flags.append("AMMO")
        flag_str = f" [{'/'.join(res_flags)}]" if res_flags else ""
        print(
            f"\n👤 [TƯỚNG] {c['name']} / {c.get('name_vi', c['name'])} "
            f"({c['cost']}G | {c.get('role')}{flag_str} | Pool: {c.get('pool_count')} | Hex: {c.get('team_planner_hex')})"
        )
        print(f"   • Tộc/Hệ : {', '.join(c.get('trait_names') or [])} | {ul_str}")
        print(
            f"   • Chỉ số : HP={st.get('hp')} | Mana={st.get('initialMana')}/{st.get('mana')} | "
            f"AD={st.get('damage')} | AS={st.get('attackSpeed')} | Armor/MR={st.get('armor')}/{st.get('magicResist')} | Range={st.get('range')}"
        )
        print(f"   • Kỹ năng: {ab.get('name')} ({ab.get('name_vi')}) | Scale: {ab.get('scalings')} | Utility: {ab.get('utility_tags')}")
        print(f"     - EN: {ab.get('desc')}")
        if ab.get("desc_vi") and ab.get("desc_vi") != ab.get("desc"):
            print(f"     - VI: {ab.get('desc_vi')}")

    for t in res["traits"][:6]:
        print(f"\n🎵 [TỘC/HỆ] {t['name']} / {t.get('name_vi', t['name'])} (Mốc: {t.get('breakpoints')} | Quest: {t.get('quest_breakpoints')})")
        print(f"   • Utility: {t.get('utility_tags')} | {t.get('description')}")

    for it in res["items"][:8]:
        print(f"\n🗡️  [TRANG BỊ - {it.get('category', 'item').upper()}] {it['name']} / {it.get('name_vi', it['name'])}")
        print(f"   • Ghép từ: {it.get('composition')} | Utility: {it.get('utility_tags')}")
        print(f"   • Hiệu ứng: {it.get('description')}")

    for aug in res["augments"][:10]:
        print(
            f"\n✨ [LÕI - {aug.get('rarity')}] {aug['name']} / {aug.get('name_vi', aug['name'])} "
            f"| Vòng xuất hiện: {aug.get('rounds') or 'Mọi vòng'}"
        )
        if aug.get("associated_traits") or aug.get("incompatible_traits"):
            print(f"   • Ràng buộc tộc: associated={aug.get('associated_traits')} | incompatible={aug.get('incompatible_traits')}")
        print(f"   • Mô tả: {aug.get('description')}")

    for enc in res["encounters"][:6]:
        print(f"\n🗺️  [KỲ NGỘ] {enc['name']} / {enc.get('name_vi', enc['name'])}")
        print(f"   • EN: {enc.get('description')}")
        print(f"   • VI: {enc.get('description_vi')}")
    print()


def cmd_item(query: str, show_tiers: bool) -> None:
    """Tra cứu Item Tier List hoặc Đồ Chuẩn (BiS) của tướng Set 19."""
    item_path = Path(__file__).resolve().parent.parent / "data" / "item_recommendations.json"
    if not item_path.exists():
        print("❌ Chưa có dữ liệu data/item_recommendations.json.")
        return
    data = json.loads(item_path.read_text(encoding="utf-8"))

    if show_tiers or not query.strip():
        print("\n" + "=" * 88)
        print(f"🛡️  ITEM TIER LIST SET 19 ({data['item_tier_list']['version']})")
        print("=" * 88)
        for tier in ("S", "A", "B"):
            print(f"\n[TIER {tier}]")
            for it in data["item_tier_list"]["tiers"][tier]:
                print(f"  • {it['name']} ({it['recipe']}) [{it['role']}] — {it['note']}")
        print("\n[TẠO TÁC NỔI BẬT (ARTIFACTS)]")
        for tier, notes in data["item_tier_list"]["notable_artifacts"].items():
            print(f"  • Tier {tier}: {' | '.join(notes)}")
        print()
        if not query.strip():
            return

    q = query.strip().lower()
    matched_champs = [
        (name, info)
        for name, info in data["champion_bis"].items()
        if q in name.lower()
    ]
    if matched_champs:
        print("\n" + "=" * 88)
        print(f"⚔️  TRANG BỊ KHUYẾN NGHỊ CHO TƯỚNG KHỚP '{query}'")
        print("=" * 88)
        for name, info in matched_champs:
            traits = ", ".join(info["traits"])
            print(f"\n• {name} ({info['cost']}G — {info['role']} | {traits})")
            print(f"  - Đồ chuẩn (BiS)   : {', '.join(info['bis'])}")
            print(f"  - Thay thế (Flex)  : {', '.join(info['flex'])}")
            print(f"  - Ghi chú          : {info['note']}")
        print()
        return

    matched_items = []
    for tier, items in data["item_tier_list"]["tiers"].items():
        for it in items:
            if q in it["name"].lower():
                matched_items.append((tier, it))
    if matched_items:
        print(f"\n🔎 Kết quả trang bị khớp '{query}':")
        for tier, it in matched_items:
            print(f"  • [Tier {tier}] {it['name']} ({it['recipe']}) [{it['role']}] — {it['note']}")
        print()
    else:
        print(f"❌ Không tìm thấy tướng hoặc trang bị khớp '{query}'.")


def cmd_history(
    riot_id: str,
    region: str,
    use_lcu: bool,
    count: int,
    account: str = "",
    check: bool = False,
) -> None:
    """Xem lịch sử đấu gần nhất từ Local LCU Client hoặc Riot Official API."""
    from scrapers.riot_match_fetcher import (
        check_riot_api_key,
        fetch_lcu_matches,
        fetch_riot_api_matches,
        load_dotenv,
        resolve_riot_account_config,
        summarize_match,
    )

    load_dotenv()
    if check:
        active_acc = os.environ.get("RIOT_ACTIVE_ACCOUNT", "").strip()
        print("\n" + "=" * 72)
        print("🔑 KIỂM TRA TRẠNG THÁI RIOT API KEY (.env)")
        print("=" * 72)
        checked_any = False
        for idx in ("1", "2", "3"):
            if not (os.environ.get(f"RIOT_API_KEY_{idx}") or os.environ.get(f"RIOT_GAME_NAME_{idx}")):
                continue
            checked_any = True
            cfg = resolve_riot_account_config(account=idx, default_region=region)
            ok, status_msg = check_riot_api_key(cfg["api_key"], cfg["region"])
            is_active = " [ĐANG CHỌN]" if active_acc == idx else ""
            rid = f"{cfg['game_name']}#{cfg['tag_line']}" if cfg["game_name"] and cfg["tag_line"] else "(chưa điền Riot ID)"
            icon = "✅" if ok else "❌"
            print(f"{icon} Acc {idx}{is_active}: {rid} | Key: {cfg['key_env_name']} -> {status_msg}")
        if not checked_any:
            cfg = resolve_riot_account_config(default_region=region)
            ok, status_msg = check_riot_api_key(cfg["api_key"], cfg["region"])
            rid = f"{cfg['game_name']}#{cfg['tag_line']}" if cfg["game_name"] and cfg["tag_line"] else "(chưa điền Riot ID)"
            icon = "✅" if ok else "❌"
            print(f"{icon} Default: {rid} | Key: {cfg['key_env_name']} -> {status_msg}")
        print()
        return

    result = None
    if use_lcu:
        result = fetch_lcu_matches(count=count)
    elif riot_id:
        if "#" not in riot_id:
            print("❌ Riot ID phải có dạng Ten#TAG (ví dụ: TenBan#VN2).")
            return
        name, tag = riot_id.split("#", 1)
        cfg = resolve_riot_account_config(account=account, default_region=region)
        result = fetch_riot_api_matches(
            name.strip(),
            tag.strip(),
            region=cfg["region"],
            count=count,
            account=account,
        )
    else:
        cfg = resolve_riot_account_config(account=account, default_region=region)
        if cfg["game_name"] and cfg["tag_line"]:
            result = fetch_riot_api_matches(
                cfg["game_name"],
                cfg["tag_line"],
                region=cfg["region"],
                count=count,
                account=account,
            )
        elif cfg["account"]:
            print(
                f"❌ Acc {cfg['account']} chưa có RIOT_GAME_NAME_{cfg['account']} / RIOT_TAG_LINE_{cfg['account']} trong .env.\n"
                f"   Hãy điền vào .env hoặc truyền trực tiếp: --riot-id 'Ten#TAG' --account {cfg['account']}"
            )
            return
        else:
            result = fetch_lcu_matches(count=count)

    print("\n" + "=" * 88)
    print(f"📊 LỊCH SỬ ĐẤU TFT — {result['riot_id']} (Nguồn: {result['source']})")
    print("=" * 88)
    for idx, raw_m in enumerate(result["matches"], 1):
        s = summarize_match(raw_m, result["puuid"])
        me = s["me"]
        print(f"\n[{idx}] Match: {s['match_id']} | Set {s['tft_set']} | Thời lượng: {s['game_length_min']}p")
        print(
            f"    • Hạng của bạn: TOP {me.get('placement')} "
            f"(Lv{me.get('level')} | Round {me.get('last_round')} [Stage {me.get('stage_round')}] | "
            f"Vàng dư: {me.get('gold_left')} | Thời gian: {me.get('time_eliminated_min')}p | Dmg: {me.get('damage_to_players')})"
        )
        print(f"      - Lõi   : {', '.join(me.get('augments', [])) or 'N/A'}")
        print(f"      - Tộc/Hệ: {', '.join(me.get('traits', []))}")
        units_str = ", ".join(
            f"{u['name']} {u['tier']}* [{', '.join(u['items'])}]" if u["items"] else f"{u['name']} {u['tier']}*"
            for u in me.get("units", [])
        )
        print(f"      - Tướng : {units_str}")
        if s.get("top1"):
            t1 = s["top1"]
            print(
                f"    • Đối thủ TOP 1 (Lv{t1.get('level')} | Round {t1.get('last_round')} [Stage {t1.get('stage_round')}] | "
                f"Vàng dư: {t1.get('gold_left')} | Thời gian: {t1.get('time_eliminated_min')}p | Dmg: {t1.get('damage_to_players')}):"
            )
            print(f"      - Lõi   : {', '.join(t1.get('augments', [])) or 'N/A'}")
            print(f"      - Tộc/Hệ: {', '.join(t1.get('traits', []))}")
            t1_units = ", ".join(
                f"{u['name']} {u['tier']}* [{', '.join(u['items'])}]" if u["items"] else f"{u['name']} {u['tier']}*"
                for u in t1.get("units", [])
            )
            print(f"      - Tướng : {t1_units}")
        if s.get("lobby_tempo"):
            print("    • Nhịp độ Lobby (8 nhà):")
            for lp in s["lobby_tempo"]:
                print(
                    f"      - TOP {lp['placement']}: Lv{lp['level']} | R{lp['last_round']} (Stage {lp['stage_round']}) | "
                    f"Vàng dư: {lp['gold_left']} | {lp['time_eliminated_min']}p | {lp['riot_id']}"
                )
    print()


def main() -> None:
    parser = argparse.ArgumentParser(description="TFT Set 19: Prismatic Tour — AI Tactical Assistant")
    sub = parser.add_subparsers(dest="command")

    sub.add_parser("meta", help="Xem bảng xếp hạng các đội hình Meta Mùa 19")
    sub.add_parser("def", help="Xem 5 Form Def giữ máu đầu trận (Stage 2-3)")

    p_adv = sub.add_parser("advise", help="Tư vấn chọn Form Def & Đội hình theo Lõi, Đồ, Tướng đầu trận")
    p_adv.add_argument("--augment", type=str, default="", help="Tên Lõi nâng cấp ở 2-1 (vd: 'K/DA', 'Hedge Fund', 'Elise')")
    p_adv.add_argument("--items", type=str, default="", help="Các mảnh đồ/trang bị đang có, cách nhau dấu phẩy (vd: 'Blue Buff,Rabadon')")
    p_adv.add_argument("--units", type=str, default="", help="Các tướng đang có ở Stage 2 (vd: 'Annie,Elise,Varus')")
    p_adv.add_argument("--collab", type=str, default="", help="Các tướng có tag Collab trong trận (vd: 'Karthus,Yuumi,Ahri')")
    p_adv.add_argument("--encounter", type=str, default="", help="Map / Kỳ Ngộ đầu trận (vd: 'Lò rèn', 'Đầm cua', 'Braum')")

    p_unl = sub.add_parser("unlock", help="Tra cứu chuỗi Mở khóa & Danh sách CẤM MỞ KHÓA cho một đội hình/tướng")
    p_unl.add_argument("query", type=str, help="Tên đội hình hoặc tướng chủ lực (vd: 'Jinx', 'Hyperpop', 'Baron', 'Aphelios')")

    p_odds = sub.add_parser("odds", help="Tính toán lợi thế xác suất roll khi giữ sạch bể tướng cá nhân")
    p_odds.add_argument("--cost", type=int, default=4, help="Bậc giá tướng muốn roll (1, 2, 3, 4, 5, 7)")
    p_odds.add_argument("--level", type=int, default=8, help="Cấp độ Linh thú hiện tại (4 -> 10)")
    p_odds.add_argument("--unlocked", type=int, default=1, help="Số tướng bạn đã mở khóa ở bậc giá đó")

    p_loot = sub.add_parser("loot", help="Tra cứu toàn bộ cơ chế Mốc Quà, Bảng Nổ Hũ (True Damage, Hyperpop, 8-Bit, Tango, Lõi...)")
    p_loot.add_argument("--query", "-q", type=str, default="", help="Lọc theo tên cơ chế (vd: 'True Damage', 'Hyperpop', '8-Bit', 'Tango', 'Indie', 'Braum')")

    p_code = sub.add_parser("code", help="Sinh mã Team Planner Set 19 (02...TFTSet19) để copy vào game")
    p_code.add_argument("query", nargs="?", default="", help="Tên đội hình cần lấy mã (vd: 'Smeech', 'Ionic', 'Zeri', 'Aphelios')")
    p_code.add_argument("--units", type=str, default="", help="Danh sách tướng tùy chọn, cách nhau dấu phẩy")
    p_code.add_argument("--all", action="store_true", help="In mã Team Planner của toàn bộ bài đấu Meta")

    p_item = sub.add_parser("item", help="Tra cứu Item Tier List hoặc Đồ Chuẩn (BiS) của từng tướng Set 19")
    p_item.add_argument("query", nargs="?", default="", help="Tên tướng hoặc tên trang bị (vd: 'Smeech', 'Jinx', 'Guinsoo')")
    p_item.add_argument("--tier", action="store_true", help="Hiển thị toàn bộ Item Tier List S/A/B")

    p_hist = sub.add_parser("history", help="Xem lịch sử trận gần nhất qua Local LCU Client hoặc Riot API")
    p_hist.add_argument("--riot-id", type=str, default="", help="Riot ID dạng Ten#TAG (vd: 'Ten#VN2')")
    p_hist.add_argument("--region", type=str, default="sea", help="Khu vực match routing: sea, asia, americas, europe")
    p_hist.add_argument("--lcu", action="store_true", help="Đọc trực tiếp từ League/TFT Client đang mở trên máy")
    p_hist.add_argument("--count", type=int, default=3, help="Số trận gần nhất muốn xem")
    p_hist.add_argument("--account", "-a", type=str, default="", help="Chọn tài khoản trong .env (vd: '1' hoặc '2')")
    p_hist.add_argument("--check", action="store_true", help="Kiểm tra hạn sử dụng API Key của các tài khoản trong .env")

    p_scrape = sub.add_parser("scrape", help="Cào dữ liệu live theo từng nguồn: tftacademy, metatft, coachingtft, datatft")
    p_scrape.add_argument(
        "--source", "-s", action="append", required=True,
        help="Nguồn cần cào: tftacademy, metatft, coachingtft, datatft, hoặc all"
    )
    p_scrape.add_argument("--top", type=int, default=10, help="Số đội hình top đầu hiển thị (mặc định: 10)")
    p_scrape.add_argument("--timeout", type=int, default=20, help="HTTP timeout (giây)")
    p_scrape.add_argument("--json", action="store_true", help="Xuất JSON thay vì tóm tắt")

    sub.add_parser("audit", help="Kiểm tra độ mới và sai lệch giữa set19_schema.json, dữ liệu live và tài liệu")

    p_sync = sub.add_parser("sync", help="Đồng bộ live_catalog.json (tướng, tộc/hệ, đồ, lõi) và cập nhật breakpoints vào schema")
    p_sync.add_argument("--timeout", type=int, default=20, help="HTTP timeout (giây)")

    p_insp = sub.add_parser(
        "inspect",
        help="Giải mã & kiểm định 6 chiều (Unlock Gate, Tiện ích nội tại, Tuyến đầu, Hệ) cho mã 02...TFTSet19 hoặc danh sách tướng",
    )
    p_insp.add_argument("target", type=str, help="Mã Team Planner (02...TFTSet19), chuỗi tướng 'A,B,C', hoặc tên bài đấu")
    p_insp.add_argument("--json", action="store_true", help="Xuất JSON chi tiết")

    p_lkp = sub.add_parser(
        "lookup",
        help="Tra cứu tức thì chỉ số, kỹ năng, utility tags, vòng lõi (2-1/3-2/4-2) & kỳ ngộ từ live_catalog.json",
    )
    p_lkp.add_argument("query", type=str, help="Tên tướng, tộc/hệ, trang bị, lõi nâng cấp hoặc kỳ ngộ")
    p_lkp.add_argument("--json", action="store_true", help="Xuất JSON chi tiết")

    p_dash = sub.add_parser("dashboard", help="Xuất trang dashboard.html phân tích thuật toán cho mọi tướng Set 19")
    p_dash.add_argument("--open", action="store_true", help="Mở dashboard.html bằng trình duyệt mặc định")

    args = parser.parse_args()

    engine = TFTSet19Engine()

    if args.command == "meta":
        cmd_meta(engine)
    elif args.command == "def":
        cmd_def(engine)
    elif args.command == "advise":
        cmd_advise(engine, args.augment, args.items, args.units, args.collab, args.encounter)
    elif args.command == "unlock":
        cmd_unlock(engine, args.query)
    elif args.command == "odds":
        cmd_odds(engine, args.cost, args.level, args.unlocked)
    elif args.command == "loot":
        cmd_loot(args.query)
    elif args.command == "code":
        cmd_code(engine, args.query, args.units, args.all)
    elif args.command == "inspect":
        cmd_inspect(engine, args.target, as_json=args.json)
    elif args.command == "lookup":
        cmd_lookup(engine, args.query, as_json=args.json)
    elif args.command == "item":
        cmd_item(args.query, args.tier)
    elif args.command == "history":
        cmd_history(args.riot_id, args.region, args.lcu, args.count, args.account, args.check)
    elif args.command == "scrape":
        results = run_scrapers(args.source, timeout=args.timeout)
        if args.json:
            print(json.dumps(results, indent=2, ensure_ascii=False))
        else:
            print(format_scrape_summary(results, top_n=args.top))
    elif args.command == "audit":
        cmd_audit(engine)
    elif args.command == "sync":
        cmd_sync(timeout=args.timeout)
    elif args.command == "dashboard":
        from assistant.build_dashboard import generate_dashboard
        import webbrowser
        out_path = generate_dashboard()
        print(f"✅ Đã xuất Unit Algorithm Dashboard tại: {out_path}")
        if args.open:
            webbrowser.open(out_path.as_uri())
    else:
        cmd_meta(engine)


if __name__ == "__main__":
    main()
