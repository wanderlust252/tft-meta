"""Incremental Vietnamese editorial translation manager for scraped_tftacademy.json.

Computes sha256[:16] hashes for every comp name, augments_tip, and stage tip,
reports cache coverage against data/translations_vi.json, and optionally
translates missing entries incrementally via Gemini API (if GEMINI_API_KEY is set).
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path
from typing import Dict
import urllib.request

BASE_DIR = Path(__file__).resolve().parent.parent
ACADEMY_PATH = BASE_DIR / "data" / "scraped_tftacademy.json"
DATATFT_PATH = BASE_DIR / "data" / "scraped_datatft.json"
TRANSLATIONS_PATH = BASE_DIR / "data" / "translations_vi.json"


def text_hash(text: str) -> str:
    return hashlib.sha256(text.strip().encode("utf-8")).hexdigest()[:16]


def collect_editorial_strings(
    academy_path: Path = ACADEMY_PATH,
    datatft_path: Path = DATATFT_PATH,
) -> Dict[str, str]:
    strings: Dict[str, str] = {}
    if academy_path.exists():
        with open(academy_path, "r", encoding="utf-8") as f:
            data = json.load(f)
        for comp in data.get("comps", []):
            for val in (comp.get("name"), comp.get("augments_tip")):
                s = (val or "").strip()
                if s:
                    strings[text_hash(s)] = s
            tips = comp.get("tips")
            if isinstance(tips, dict):
                for tip_list in tips.values():
                    if isinstance(tip_list, list):
                        for item in tip_list:
                            s = (str(item) if item is not None else "").strip()
                            if s:
                                strings[text_hash(s)] = s
                    elif isinstance(tip_list, str) and tip_list.strip():
                        s = tip_list.strip()
                        strings[text_hash(s)] = s
            elif isinstance(tips, list):
                for row in tips:
                    if isinstance(row, dict):
                        s = (row.get("tip") or "").strip()
                        if s:
                            strings[text_hash(s)] = s
    if datatft_path.exists():
        with open(datatft_path, "r", encoding="utf-8") as f:
            dt_data = json.load(f)
        for tip in dt_data.get("tips", []):
            s = (tip.get("description") or "").strip()
            if s:
                strings[text_hash(s)] = s
    return strings


def load_cache(path: Path = TRANSLATIONS_PATH) -> Dict[str, str]:
    if not path.exists():
        return {}
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return dict(data.get("entries", {}))


def save_cache(entries: Dict[str, str], path: Path = TRANSLATIONS_PATH) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = {"schema_version": 1, "lang": "vi", "entries": entries}
    with open(path, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
        f.write("\n")


def translate_batch_gemini(missing: Dict[str, str], api_key: str) -> Dict[str, str]:
    prompt = (
        "Translate these Teamfight Tactics Set 19 strategy & trick strings to natural Vietnamese.\n"
        "Rules:\n"
        "- Preserve champion names (Ahri, Garen, Seraphine, Smeech, Xayah, Wukong...) and trait/item proper nouns using official Riot Vietnamese TFT Set 19 names (e.g. Gu Feng -> Cổ Phong, Prodigy -> Phi Thường, Classical -> Cổ Điển, Swiftstriker -> Tốc Kích, Mogul's Mail -> Giáp Đại Hãn, Blighting Jewel -> Đá Hắc Hóa, Striker's Flail -> Chùy Đoản Côn).\n"
        "- In DataTFT strings machine-translated from Chinese ('云铲差异'), 'Cloud'/'Rift'/'TFT PC'/'云顶' means ĐTCL (TFT), while 'Shovel'/'Soda'/'Wild Rift'/'Spatula'/'Tactics'/'铲铲' means Golden Spatula (bản Mobile TQ) — never translate those literally as Mây, Xẻng, Soda or Tốc Chiến.\n"
        "- Keep TFT gameplay terms natural for Vietnamese players (slow roll, Fast 8/9, chuỗi thắng, chuỗi thua, ghép đồ, mở khóa, 2*, 3*).\n"
        "Return ONLY a valid JSON object mapping the exact hash keys to Vietnamese translations.\n\n"
        + json.dumps(missing, ensure_ascii=False)
    )
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    body = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json"},
    }).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        res = json.loads(resp.read().decode("utf-8"))
    text = res["candidates"][0]["content"]["parts"][0]["text"]
    return json.loads(text)


def main() -> None:
    parser = argparse.ArgumentParser(description="Manage incremental Vietnamese translations for TFTAcademy comps.")
    parser.add_argument("--apply", action="store_true", help="Translate missing hashes using GEMINI_API_KEY")
    parser.add_argument("--prune", action="store_true", help="Remove stale hashes no longer in scraped_tftacademy.json")
    args = parser.parse_args()

    needed = collect_editorial_strings()
    cache = load_cache()
    missing = {h: s for h, s in needed.items() if h not in cache}

    print(f"Total unique strings: {len(needed)} | Cached: {len(needed) - len(missing)} | Missing: {len(missing)}")

    if args.apply and missing:
        api_key = os.environ.get("GEMINI_API_KEY", "").strip()
        if not api_key:
            raise SystemExit("GEMINI_API_KEY is not set; cannot auto-translate missing entries.")
        translated = translate_batch_gemini(missing, api_key)
        for h, vi in translated.items():
            if h in missing and isinstance(vi, str) and vi.strip():
                cache[h] = vi.strip()
        print(f"Translated {len(translated)} entries.")

    if args.prune:
        cache = {h: v for h, v in cache.items() if h in needed}

    if (args.apply and missing) or args.prune:
        save_cache(cache)
        print(f"Saved {len(cache)} entries to {TRANSLATIONS_PATH}")


if __name__ == "__main__":
    main()
