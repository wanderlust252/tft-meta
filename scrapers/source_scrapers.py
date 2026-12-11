"""
TFT Set 19: Prismatic Tour — Targeted Live Scrapers (TFTAcademy, MetaTFT, CoachingTFT, DataTFT)
===============================================================================================
Cào dữ liệu meta Set 19 theo từng nguồn được chỉ định (nhắc nguồn nào cào nguồn đó):
- tftacademy  : https://tftacademy.com/api/tierlist/comps?set=19 (Direct JSON API)
- metatft     : https://api-hc.metatft.com/tft-comps-api/comps_data + comps_stats
- coachingtft : https://api.coachingtft.vn/api/public/tft/comps?set=19
- datatft     : https://api.datatft.com/team/findTips (Tricks / Tips Set 19)
"""

from __future__ import annotations

import argparse
import datetime
import json
import re
import urllib.request
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"

DEFAULT_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "application/json, text/html;q=0.9, */*;q=0.8",
}

SOURCE_ALIASES: Dict[str, str] = {
    "tftacademy": "tftacademy",
    "tfa": "tftacademy",
    "academy": "tftacademy",
    "metatft": "metatft",
    "meta": "metatft",
    "coachingtft": "coachingtft",
    "coaching": "coachingtft",
    "ctft": "coachingtft",
    "datatft": "datatft",
    "dtft": "datatft",
    "tips": "datatft",
    "tricks": "datatft",
}

ALL_SOURCES = ("tftacademy", "metatft", "coachingtft", "datatft")


def _clean_api_name(raw: Any) -> str:
    """Chuẩn hóa tên API như 'DA_Ezreal19' hoặc 'TFT19_Ahri' -> 'Ezreal' / 'Ahri'."""
    if isinstance(raw, dict):
        raw = raw.get("apiName") or raw.get("name") or ""
    if not raw or not isinstance(raw, str):
        return ""
    s = raw.strip()
    for prefix in ("TFT19_", "DA_19_", "DA_", "TFT_Item_", "TFT19_Item_"):
        if s.startswith(prefix):
            s = s[len(prefix):]
            break
    # Bỏ hậu tố '19' ở tên tướng/tộc hệ (vd: Ezreal19, Encore19)
    s = re.sub(r"19$", "", s)
    return s


def _split_csv_names(raw: str) -> List[str]:
    if not raw:
        return []
    return [_clean_api_name(part) for part in raw.split(",") if part.strip()]


def _http_get_json(url: str, timeout: int = 20) -> Any:
    req = urllib.request.Request(url, headers=DEFAULT_HEADERS, method="GET")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _http_post_json(
    url: str,
    payload: Dict[str, Any],
    headers: Optional[Dict[str, str]] = None,
    timeout: int = 20,
) -> Any:
    req_headers = {**DEFAULT_HEADERS, "Content-Type": "application/json", **(headers or {})}
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=req_headers, method="POST")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _save_source_payload(source_id: str, payload: Dict[str, Any]) -> Path:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    out_path = DATA_DIR / f"scraped_{source_id}.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    return out_path


# ---------------------------------------------------------------------------
# 1. TFTAcademy Scraper
# ---------------------------------------------------------------------------
def scrape_tftacademy(timeout: int = 20) -> Dict[str, Any]:
    """Cào bảng xếp hạng & guide Set 19 trực tiếp từ JSON API của TFTAcademy."""
    url = "https://tftacademy.com/tierlist/comps"
    api_url = "https://tftacademy.com/api/tierlist/comps?set=19"
    inner = _http_get_json(api_url, timeout=timeout)
    raw_guides = inner.get("guides", [])

    comps: List[Dict[str, Any]] = []
    for g in raw_guides:
        set_num = g.get("set")
        slug = g.get("compSlug", "")
        if set_num != 19 and not str(slug).startswith("set-19-"):
            continue

        final_units = []
        for u in g.get("finalComp", []) or []:
            final_units.append({
                "unit": _clean_api_name(u.get("apiName", "")),
                "stars": u.get("stars", 1),
                "items": [_clean_api_name(it) for it in (u.get("items") or [])],
                "board_index": u.get("boardIndex"),
            })

        early_units = [
            _clean_api_name(u.get("apiName", ""))
            for u in (g.get("earlyComp") or [])
            if u.get("apiName")
        ]

        def _parse_upgrade_slots(raw_slots: Any) -> List[Dict[str, Any]]:
            parsed: List[Dict[str, Any]] = []
            for sl in raw_slots or []:
                if not isinstance(sl, dict) or not sl.get("apiName"):
                    continue
                lvl: Optional[int] = None
                unit_preds: List[str] = []
                for p in sl.get("predecessors") or []:
                    m = re.search(r"Lv(\d+)", str(p), flags=re.IGNORECASE)
                    if m:
                        lvl = int(m.group(1))
                    elif p:
                        cp = _clean_api_name(p)
                        if cp:
                            unit_preds.append(cp)
                parsed.append({
                    "unit": _clean_api_name(sl.get("apiName", "")),
                    "level": lvl,
                    "stars": sl.get("stars", 2),
                    "items": [_clean_api_name(it) for it in (sl.get("items") or [])],
                    "predecessors": unit_preds,
                    "board_index": sl.get("boardIndex"),
                })
            return parsed

        level_up_units = _parse_upgrade_slots(g.get("levelUpUnits"))
        # TFTAcademy labels this API field "Flex Units" in the UI.
        # Preserve its source key; these options are not necessarily upgrades.
        max_cap = _parse_upgrade_slots(g.get("maxCap"))

        alt_builds = []
        for ab in g.get("altBuilds", []) or []:
            alt_builds.append({
                "unit": _clean_api_name(ab.get("apiName", "")),
                "stars": ab.get("stars", 2),
                "items": [_clean_api_name(it) for it in (ab.get("items") or [])],
            })

        augments = [
            _clean_api_name(a.get("apiName", ""))
            for a in (g.get("augments") or [])
            if a.get("apiName") and not a.get("disabled")
        ]

        tier = str(g.get("tier", "") or "").strip().upper()
        sticker = g.get("sticker")
        sticker_tier_map = {8: "S", 9: "A", 10: "B", 11: "C", 12: "D"}
        sub_tier = sticker_tier_map.get(sticker) if tier == "X" else None
        display_index = g.get("displayIndex")

        comps.append({
            "id": g.get("id", ""),
            "slug": slug,
            "name": g.get("title", ""),
            "tier": tier,
            "sub_tier": sub_tier,
            "sticker": sticker,
            "display_index": display_index,
            "rank": g.get("rank") or None,
            "style": g.get("style", ""),
            "difficulty": g.get("difficulty", ""),
            "main_champion": _clean_api_name(g.get("mainChampion", "")),
            "early_comp": early_units,
            "final_comp": final_units,
            "level_up_units": level_up_units,
            "max_cap": max_cap,
            "alt_builds": alt_builds,
            "augments": augments,
            "augment_types": g.get("augmentTypes") or [],
            "augments_tip": g.get("augmentsTip", ""),
            "tips": g.get("tips", []),
            "updated": g.get("updated", ""),
            "url": f"https://tftacademy.com/tierlist/comps/{slug}" if slug else url,
        })

    tier_order = {"S+": 0, "S": 1, "S-": 2, "A+": 3, "A": 4, "A-": 5, "B+": 6, "B": 7, "C": 8, "D": 9, "X": 10}
    sub_tier_order = {"S": 0, "A": 1, "B": 2, "C": 3, "D": 4}
    comps.sort(key=lambda c: (
        tier_order.get(c["tier"], 99),
        sub_tier_order.get(c.get("sub_tier"), 99) if c["tier"] == "X" else 0,
        c.get("display_index") if isinstance(c.get("display_index"), (int, float)) else 9999,
        c["name"],
    ))

    payload = {
        "source": "tftacademy",
        "source_url": url,
        "scraped_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "set": "TFTSet19",
        "total_comps": len(comps),
        "comps": comps,
    }
    _save_source_payload("tftacademy", payload)
    return payload


# ---------------------------------------------------------------------------
# 2. MetaTFT Scraper
# ---------------------------------------------------------------------------
def scrape_metatft(timeout: int = 20) -> Dict[str, Any]:
    """Cào thống kê cụm đội hình & trang bị Set 19 từ MetaTFT API."""
    data_url = "https://api-hc.metatft.com/tft-comps-api/comps_data"
    stats_url = "https://api-hc.metatft.com/tft-comps-api/comps_stats"

    comps_data = _http_get_json(data_url, timeout=timeout)
    comps_stats = _http_get_json(stats_url, timeout=timeout)

    results_data = comps_data.get("results", {}).get("data", {})
    cluster_details = results_data.get("cluster_details", {})
    tft_set = comps_data.get("tft_set") or results_data.get("tft_set") or "TFTSet19"

    stats_by_cluster: Dict[str, Dict[str, Any]] = {}
    total_games = 0
    for row in comps_stats.get("results", []) or []:
        cid = str(row.get("cluster", ""))
        places = row.get("places") or []
        if cid == "" and places:
            total_games = int(places[0])
        elif cid:
            stats_by_cluster[cid] = row

    comps: List[Dict[str, Any]] = []
    for cid, detail in cluster_details.items():
        stat_row = stats_by_cluster.get(str(cid), {})
        places = stat_row.get("places") or []
        overall = detail.get("overall") or {}
        count = int(stat_row.get("count") or overall.get("count") or 0)

        avg_place = overall.get("avg")
        win_rate_pct: Optional[float] = None
        top4_rate_pct: Optional[float] = None
        pick_rate_pct: Optional[float] = None

        if len(places) >= 8 and count > 0:
            weighted_sum = sum((i + 1) * places[i] for i in range(8))
            avg_place = round(weighted_sum / count, 2)
            win_rate_pct = round(places[0] / count * 100, 2)
            top4_rate_pct = round(sum(places[:4]) / count * 100, 2)
            if total_games > 0:
                # Mỗi trận có 8 người chơi
                pick_rate_pct = round(count / (total_games / 8) * 100, 2)
        elif avg_place is not None:
            avg_place = round(float(avg_place), 2)

        builds = []
        for b in (detail.get("builds") or [])[:6]:
            builds.append({
                "unit": _clean_api_name(b.get("unit", "")),
                "items": [_clean_api_name(it) for it in (b.get("buildName") or [])],
                "avg_placement": round(float(b["avg"]), 2) if b.get("avg") is not None else None,
                "place_change": round(float(b["place_change"]), 2) if b.get("place_change") is not None else None,
                "count": b.get("count", 0),
            })

        comps.append({
            "cluster_id": str(cid),
            "name": ", ".join(_split_csv_names(detail.get("name_string", ""))) or f"Cluster {cid}",
            "units": _split_csv_names(detail.get("units_string", "")),
            "traits": _split_csv_names(detail.get("traits_string", "")),
            "games_count": count,
            "avg_placement": avg_place,
            "top4_rate_pct": top4_rate_pct,
            "win_rate_pct": win_rate_pct,
            "pick_rate_pct": pick_rate_pct,
            "difficulty": detail.get("difficulty"),
            "levelling": detail.get("levelling"),
            "top_builds": builds,
        })

    comps.sort(key=lambda c: (c["avg_placement"] if c["avg_placement"] is not None else 99.0))

    payload = {
        "source": "metatft",
        "source_url": "https://www.metatft.com/comps",
        "api_updated_at": comps_data.get("updated"),
        "scraped_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "set": tft_set,
        "cluster_id": comps_data.get("cluster_id"),
        "total_comps": len(comps),
        "comps": comps,
    }
    _save_source_payload("metatft", payload)
    return payload


# ---------------------------------------------------------------------------
# 3. CoachingTFT Scraper
# ---------------------------------------------------------------------------
def scrape_coachingtft(timeout: int = 20) -> Dict[str, Any]:
    """Cào dữ liệu đội hình & bảng xếp hạng Lõi Set 19 từ CoachingTFT API."""
    comps_url = "https://api.coachingtft.vn/api/public/tft/comps?set=19"
    aug_url = "https://api.coachingtft.vn/api/public/tft/augment-tier-list"

    raw_comps = _http_get_json(comps_url, timeout=timeout)
    try:
        raw_aug = _http_get_json(aug_url, timeout=timeout)
        set19_aug_tiers = raw_aug.get("set19") or {}
    except Exception:
        set19_aug_tiers = {}

    comps: List[Dict[str, Any]] = []
    for c in raw_comps or []:
        item_priorities = []
        for ip in c.get("itemPriorities") or []:
            item_priorities.append({
                "champion": _clean_api_name(ip.get("champion", "")),
                "role": ip.get("role", ""),
                "items": ip.get("items") or [],
                "alt_items": ip.get("itemsA") or [],
            })

        augments = [
            {
                "name": a.get("name", ""),
                "tier": a.get("tier", ""),
                "round": a.get("round", ""),
                "rank": a.get("rank", ""),
            }
            for a in (c.get("augments") or [])
        ]

        comps.append({
            "id": str(c.get("id", "")),
            "name": c.get("name", ""),
            "patch": c.get("patch", ""),
            "tier": c.get("tier", ""),
            "category": c.get("mainCategory", ""),
            "level_plan": c.get("levelPlan", ""),
            "difficulty": c.get("difficulty", ""),
            "damage_type": c.get("damageType", ""),
            "style": c.get("style", ""),
            "champions": [_clean_api_name(u) for u in (c.get("champions") or [])],
            "traits": c.get("traits") or [],
            "item_priorities": item_priorities,
            "augments": augments,
            "conditions": c.get("conditions") or [],
            "guide": c.get("guide", ""),
            "rank_avg": c.get("rankAvg", 0.0),
            "pick_rate": c.get("pickRate", 0.0),
            "win_rate": c.get("winRate", 0.0),
            "top4_rate": c.get("top4Rate", 0.0),
        })

    tier_order = {"S+": 0, "S": 1, "S-": 2, "A+": 3, "A": 4, "A-": 5, "B+": 6, "B": 7, "C": 8}
    comps.sort(key=lambda c: (tier_order.get(c["tier"], 99), c["name"]))

    payload = {
        "source": "coachingtft",
        "source_url": "https://coachingtft.vn",
        "scraped_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "set": "TFTSet19",
        "total_comps": len(comps),
        "comps": comps,
        "augment_tier_list_set19": set19_aug_tiers,
    }
    _save_source_payload("coachingtft", payload)
    return payload


# ---------------------------------------------------------------------------
# 4. DataTFT Tricks / Tips Scraper
# ---------------------------------------------------------------------------
def scrape_datatft(timeout: int = 20) -> Dict[str, Any]:
    """Cào danh sách Tricks / Tips Set 19 từ https://api.datatft.com/team/findTips."""
    url = "https://api.datatft.com/team/findTips"
    body = _http_post_json(
        url,
        payload={"gamePlatform": 1, "season": 19},
        headers={"Accept-Language": "en"},
        timeout=timeout,
    )
    if body.get("code") != 1:
        raise RuntimeError(f"DataTFT API trả về lỗi: {body.get('message', 'Unknown error')}")

    raw_list = (body.get("data") or {}).get("list") or []
    tips: List[Dict[str, Any]] = []
    for item in raw_list:
        labels = []
        for lbl in item.get("labels") or []:
            key = lbl.get("key") or ""
            labels.append({
                "type": lbl.get("type", ""),
                "key": key,
                "name": _clean_api_name(key),
            })
        raw_type = item.get("type") or ""
        types = [t.strip() for t in raw_type.split(",") if t.strip()]
        tips.append({
            "id": item.get("id"),
            "types": types,
            "labels": labels,
            "description": (item.get("description") or "").strip(),
            "author": item.get("author") or "",
            "update_time": item.get("updateTime") or "",
            "likes": item.get("like") or 0,
            "vip": bool(item.get("vipStatus", False)),
            "comment": (item.get("comment") or "").strip(),
        })

    tips.sort(key=lambda t: t.get("update_time", ""), reverse=True)

    payload = {
        "source": "datatft",
        "source_url": "https://www.datatft.com/tip",
        "scraped_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "set": "TFTSet19",
        "total_tips": len(tips),
        "tips": tips,
    }
    _save_source_payload("datatft", payload)
    return payload


SCRAPER_REGISTRY: Dict[str, Callable[[int], Dict[str, Any]]] = {
    "tftacademy": scrape_tftacademy,
    "metatft": scrape_metatft,
    "coachingtft": scrape_coachingtft,
    "datatft": scrape_datatft,
}


def resolve_sources(raw_sources: List[str]) -> List[str]:
    """Chuẩn hóa danh sách nguồn được yêu cầu; giữ nguyên thứ tự và loại trùng."""
    resolved: List[str] = []
    for item in raw_sources:
        for token in item.split(","):
            key = token.strip().lower()
            if not key:
                continue
            if key == "all":
                for src in ALL_SOURCES:
                    if src not in resolved:
                        resolved.append(src)
                continue
            canonical = SOURCE_ALIASES.get(key)
            if not canonical:
                valid = ", ".join(sorted(set(SOURCE_ALIASES.keys()) | {"all"}))
                raise ValueError(f"Nguồn không hợp lệ: '{token}'. Hỗ trợ: {valid}")
            if canonical not in resolved:
                resolved.append(canonical)
    return resolved


def run_scrapers(sources: List[str], timeout: int = 20) -> Dict[str, Dict[str, Any]]:
    """Chỉ chạy đúng các scraper thuộc `sources` được yêu cầu."""
    targets = resolve_sources(sources)
    results: Dict[str, Dict[str, Any]] = {}
    for src in targets:
        results[src] = SCRAPER_REGISTRY[src](timeout=timeout)
    return results


def format_scrape_summary(results: Dict[str, Dict[str, Any]], top_n: int = 10) -> str:
    """Định dạng báo cáo ngắn gọn kết quả vừa cào cho từng nguồn."""
    lines: List[str] = []
    for src, data in results.items():
        if src == "datatft":
            tips = data.get("tips", [])
            lines.append(
                f"=== [DATATFT] {data.get('total_tips', len(tips))} tricks/tips Set 19 "
                f"(Lưu tại: data/scraped_datatft.json) ==="
            )
            for idx, t in enumerate(tips[:top_n], start=1):
                lbls = ", ".join(lbl["name"] for lbl in t.get("labels", []) if lbl.get("name"))
                tag_str = f"[{lbls}] " if lbls else ""
                first_line = (t.get("description") or "").splitlines()[0] if t.get("description") else ""
                if len(first_line) > 120:
                    first_line = first_line[:117] + "..."
                lines.append(f"  {idx:2d}. {tag_str}{first_line}")
            lines.append("")
            continue

        comps = data.get("comps", [])
        lines.append(
            f"=== [{src.upper()}] {data.get('total_comps', len(comps))} đội hình "
            f"(Lưu tại: data/scraped_{src}.json) ==="
        )
        for idx, c in enumerate(comps[:top_n], start=1):
            if src == "tftacademy":
                units = ", ".join(u["unit"] for u in c.get("final_comp", [])[:8])
                lines.append(
                    f"  {idx:2d}. [{c.get('tier', '?')}] {c['name']} "
                    f"({c.get('style', '')} | {c.get('difficulty', '')}) — {units}"
                )
            elif src == "metatft":
                units = ", ".join(c.get("units", [])[:8])
                lines.append(
                    f"  {idx:2d}. Avg {c.get('avg_placement')} | Top4 {c.get('top4_rate_pct')}% | "
                    f"Win {c.get('win_rate_pct')}% | {c['name']} ({c.get('games_count')} trận) — {units}"
                )
            elif src == "coachingtft":
                units = ", ".join(c.get("champions", [])[:8])
                lines.append(
                    f"  {idx:2d}. [{c.get('tier', '?')}] {c['name']} "
                    f"({c.get('level_plan', '')} | Patch {c.get('patch', '')}) — {units}"
                )
        lines.append("")
    return "\n".join(lines).rstrip()


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Cào dữ liệu TFT Set 19 theo đúng nguồn được chỉ định (TFTAcademy, MetaTFT, CoachingTFT, DataTFT)"
    )
    parser.add_argument(
        "--source",
        "-s",
        action="append",
        required=True,
        help="Nguồn cần cào: tftacademy, metatft, coachingtft, datatft, hoặc all (có thể ngăn cách bằng dấu phẩy)",
    )
    parser.add_argument("--top", type=int, default=10, help="Số đội hình top đầu hiển thị tóm tắt (mặc định: 10)")
    parser.add_argument("--timeout", type=int, default=20, help="HTTP timeout tính bằng giây (mặc định: 20)")
    parser.add_argument("--json", action="store_true", help="In toàn bộ kết quả dạng JSON ra stdout")
    args = parser.parse_args()

    results = run_scrapers(args.source, timeout=args.timeout)
    if args.json:
        print(json.dumps(results, indent=2, ensure_ascii=False))
    else:
        print(format_scrape_summary(results, top_n=args.top))


if __name__ == "__main__":
    main()
