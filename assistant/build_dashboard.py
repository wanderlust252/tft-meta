"""Build an interactive, self-contained HTML analytics dashboard for TFT Set 19 units."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"
OUTPUT_HTML = ROOT_DIR / "dashboard.html"


def _norm(name: str) -> str:
    return re.sub(r"[^a-z0-9]", "", name.lower())


UNIT_ALIASES: dict[str, str] = {
    "akalikda": "kdaakali",
    "akalitruedamage": "truedamageakali",
    "seraphine19indie": "seraphine",
    "nunu": "nunuwillump",
}


def _load_json(filename: str, default: Any) -> Any:
    path = DATA_DIR / filename
    if not path.exists():
        return default
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def build_payload() -> dict[str, Any]:
    schema = _load_json("set19_schema.json", {})
    catalog = _load_json("live_catalog.json", {})
    metatft = _load_json("scraped_metatft.json", {})
    tftacademy = _load_json("scraped_tftacademy.json", {})
    item_recs = _load_json("item_recommendations.json", {})

    rec_champions = item_recs.get("champions", item_recs) if isinstance(item_recs, dict) else {}
    rec_by_norm = {_norm(k): v for k, v in rec_champions.items()}

    trait_names: dict[str, str] = {}
    for t in catalog.get("traits", []):
        tid = t.get("id", "")
        tname = t.get("name") or tid.replace("DA_", "").replace("19", "")
        trait_names[tid] = tname

    champions_raw = catalog.get("champions", [])
    unit_by_norm: dict[str, dict[str, Any]] = {}
    units_out: list[dict[str, Any]] = []

    for c in champions_raw:
        name = c.get("name", "")
        if not name:
            continue
        nkey = _norm(name)
        stats = c.get("stats", {}) or {}
        traits = []
        for tr in c.get("traits", []):
            tid = tr.get("id", "")
            traits.append(trait_names.get(tid, tid.replace("DA_", "").replace("19", "")))

        rec = rec_by_norm.get(nkey, {}) or {}
        unlock_raw = c.get("unlock")
        if isinstance(unlock_raw, str):
            unlock_clean = re.sub(r"\[\[trait:([^\]]+)\]\]", r"\1", unlock_raw)
        else:
            unlock_clean = None

        unit_obj = {
            "id": c.get("id", nkey),
            "name": name,
            "cost": int(c.get("cost", 1) or 1),
            "role": c.get("role", "Flexible"),
            "traits": traits,
            "unlock": unlock_clean,
            "stats": {
                "hp": float(stats.get("hp", 700) or 700),
                "mana": float(stats.get("mana", 60) or 60),
                "initialMana": float(stats.get("initialMana", 0) or 0),
                "damage": float(stats.get("damage", 45) or 45),
                "armor": float(stats.get("armor", 30) or 30),
                "magicResist": float(stats.get("magicResist", 30) or 30),
                "attackSpeed": float(stats.get("attackSpeed", 0.7) or 0.7),
                "range": int(stats.get("range", 1) or 1),
            },
            "bis": rec.get("bis", []),
            "flex": rec.get("flex", []),
            "note": rec.get("note", ""),
            "comps": [],
            "builds": [],
            "tftacademy_tiers": [],
        }
        unit_by_norm[nkey] = unit_obj
        units_out.append(unit_obj)

    def resolve_unit(raw_name: str) -> dict[str, Any] | None:
        nk = _norm(raw_name)
        nk = UNIT_ALIASES.get(nk, nk)
        return unit_by_norm.get(nk)

    # Map TFTAcademy tiers per comp name/units
    ta_comps = []
    for c in tftacademy.get("comps", []):
        comp_units = [u.get("unit", "") for u in c.get("final_comp", []) if u.get("unit")]
        ta_comps.append(
            {
                "name": c.get("name", ""),
                "tier": c.get("tier", "B"),
                "style": c.get("style", ""),
                "main": c.get("main_champion", ""),
                "units": comp_units,
            }
        )
        seen_in_comp = set()
        for raw_u in comp_units:
            uobj = resolve_unit(raw_u)
            if uobj and uobj["name"] not in seen_in_comp:
                seen_in_comp.add(uobj["name"])
                uobj["tftacademy_tiers"].append(
                    {
                        "comp": c.get("name", ""),
                        "tier": c.get("tier", "B"),
                        "style": c.get("style", ""),
                        "is_main": _norm(c.get("main_champion", "")) == _norm(uobj["name"]),
                    }
                )

    # Map MetaTFT comps & conditional item builds
    mt_comps_out: list[dict[str, Any]] = []
    for c in metatft.get("comps", []):
        resolved_names: list[str] = []
        for raw_u in c.get("units", []):
            uobj = resolve_unit(raw_u)
            if uobj and uobj["name"] not in resolved_names:
                resolved_names.append(uobj["name"])

        comp_summary = {
            "name": c.get("name", ""),
            "avg_placement": float(c.get("avg_placement", 4.5) or 4.5),
            "top4_rate_pct": float(c.get("top4_rate_pct", 50.0) or 50.0),
            "win_rate_pct": float(c.get("win_rate_pct", 10.0) or 10.0),
            "pick_rate_pct": float(c.get("pick_rate_pct", 1.0) or 1.0),
            "games_count": int(c.get("games_count", 0) or 0),
            "levelling": c.get("levelling", "Standard"),
            "units": resolved_names,
        }
        mt_comps_out.append(comp_summary)

        for uname in resolved_names:
            uobj = resolve_unit(uname)
            if uobj:
                uobj["comps"].append(comp_summary)

        for b in c.get("top_builds", []):
            raw_u = b.get("unit", "")
            uobj = resolve_unit(raw_u)
            if uobj:
                uobj["builds"].append(
                    {
                        "comp": c.get("name", ""),
                        "comp_avg": comp_summary["avg_placement"],
                        "items": b.get("items", []),
                        "avg_placement": float(b.get("avg_placement", 4.5) or 4.5),
                        "place_change": float(b.get("place_change", 0.0) or 0.0),
                        "count": int(b.get("count", 0) or 0),
                    }
                )

    # Sort comps and builds cleanly for every unit
    for u in units_out:
        u["comps"].sort(key=lambda x: x["avg_placement"])
        u["builds"].sort(key=lambda x: x["place_change"])

    units_out.sort(key=lambda x: (-x["cost"], x["name"]))

    meta_info = schema.get("schema_meta", {})
    return {
        "patch": meta_info.get("patch_version", "19.1"),
        "last_verified": meta_info.get("last_verified", ""),
        "total_comps": len(mt_comps_out),
        "units": units_out,
        "comps": mt_comps_out,
    }


HTML_TEMPLATE = r"""<!DOCTYPE html>
<html lang="vi" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TFT Set 19 — Unit Analytics & Algorithm Lab</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js"></script>
  <style>
    :root {
      --bg: #080c14;
      --surface: #101726;
      --surface-2: #161f33;
      --surface-hover: #1c2740;
      --border: rgba(255, 255, 255, 0.08);
      --border-strong: rgba(255, 255, 255, 0.16);
      --text: #f1f5f9;
      --text-muted: #94a3b8;
      --text-dim: #64748b;
      --accent: #38bdf8;
      --accent-2: #818cf8;
      --emerald: #10b981;
      --rose: #f43f5e;
      --amber: #f59e0b;
      --cost-1: #94a3b8;
      --cost-2: #22c55e;
      --cost-3: #3b82f6;
      --cost-4: #a855f7;
      --cost-5: #eab308;
      --cost-7: #f43f5e;
      --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background: var(--bg);
      color: var(--text);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-font-smoothing: antialiased;
      min-height: 100vh;
      overflow-x: hidden;
    }

    body::before {
      content: "";
      position: fixed;
      inset: 0;
      background:
        radial-gradient(ellipse 70% 45% at 15% -10%, rgba(56, 189, 248, 0.11), transparent 60%),
        radial-gradient(ellipse 60% 40% at 85% 0%, rgba(168, 85, 247, 0.10), transparent 60%);
      pointer-events: none;
      z-index: 0;
    }

    .mono { font-family: 'JetBrains Mono', monospace; }

    /* Top Sticky Command Bar */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 50;
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      background: rgba(8, 12, 20, 0.78);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      max-width: 1440px;
      margin: 0 auto;
      padding: 12px 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px;
      justify-content: space-between;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .brand-mark {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      background: linear-gradient(135deg, #38bdf8, #a855f7);
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 14px;
      color: #080c14;
      box-shadow: 0 0 22px rgba(56, 189, 248, 0.35);
    }
    .brand-title { font-weight: 700; font-size: 15px; letter-spacing: -0.02em; }
    .brand-sub { font-size: 11px; color: var(--text-muted); }

    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      flex: 1;
      justify-content: flex-end;
    }

    /* Searchable Dropdown */
    .picker {
      position: relative;
      min-width: 240px;
    }
    .picker-input-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }
    .picker-input {
      width: 100%;
      background: var(--surface);
      border: 1px solid var(--border-strong);
      color: var(--text);
      padding: 8px 34px 8px 12px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 500;
      outline: none;
      transition: border-color 0.2s var(--ease-out-expo), box-shadow 0.2s var(--ease-out-expo), background 0.2s;
    }
    .picker-input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.16);
      background: var(--surface-2);
    }
    .kbd-hint {
      position: absolute;
      right: 9px;
      font-size: 10px;
      color: var(--text-dim);
      border: 1px solid var(--border-strong);
      border-radius: 5px;
      padding: 1px 5px;
      pointer-events: none;
    }
    .picker-menu {
      position: absolute;
      top: calc(100% + 6px);
      left: 0;
      right: 0;
      max-height: 340px;
      overflow-y: auto;
      background: #0f1625;
      border: 1px solid var(--border-strong);
      border-radius: 12px;
      box-shadow: 0 22px 48px rgba(0, 0, 0, 0.6);
      padding: 6px;
      opacity: 0;
      transform: translateY(-6px) scale(0.98);
      pointer-events: none;
      transition: opacity 0.2s var(--ease-out-expo), transform 0.2s var(--ease-out-expo);
      z-index: 100;
    }
    .picker.open .picker-menu {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }
    .picker-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
      transition: background 0.15s ease, transform 0.15s ease;
    }
    .picker-item:hover, .picker-item.active {
      background: var(--surface-hover);
      transform: translateX(2px);
    }
    .cost-dot {
      width: 8px;
      height: 8px;
      border-radius: 99px;
      flex-shrink: 0;
    }

    .cost-pills {
      display: flex;
      gap: 4px;
      background: var(--surface);
      padding: 4px;
      border-radius: 10px;
      border: 1px solid var(--border);
    }
    .cost-pill {
      border: none;
      background: transparent;
      color: var(--text-muted);
      font-size: 12px;
      font-weight: 600;
      padding: 5px 9px;
      border-radius: 7px;
      cursor: pointer;
      transition: all 0.2s var(--ease-out-expo);
    }
    .cost-pill:hover { color: var(--text); background: rgba(255,255,255,0.05); }
    .cost-pill.active {
      background: var(--surface-hover);
      color: var(--text);
      box-shadow: inset 0 0 0 1px var(--border-strong);
    }

    /* Main Container */
    .container {
      position: relative;
      z-index: 1;
      max-width: 1440px;
      margin: 0 auto;
      padding: 22px 24px 48px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    /* Preset Quick Strip */
    .preset-strip {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 12px;
      color: var(--text-muted);
    }
    .preset-btn {
      background: rgba(255,255,255,0.03);
      border: 1px solid var(--border);
      color: var(--text-muted);
      padding: 5px 11px;
      border-radius: 99px;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s var(--ease-out-expo);
    }
    .preset-btn:hover {
      border-color: var(--accent);
      color: var(--text);
      transform: translateY(-1px);
      background: rgba(56, 189, 248, 0.08);
    }

    /* Hero Card */
    .hero {
      background: linear-gradient(145deg, rgba(16, 23, 38, 0.96), rgba(16, 23, 38, 0.78));
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 20px 22px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      transition: border-color 0.3s ease;
    }
    .hero-top {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 14px;
    }
    .unit-title-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .unit-name {
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.03em;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 99px;
      font-size: 11px;
      font-weight: 600;
      border: 1px solid var(--border);
      background: rgba(255,255,255,0.04);
      color: var(--text-muted);
    }
    .badge.unlock { border-color: rgba(245, 158, 11, 0.35); background: rgba(245, 158, 11, 0.1); color: #fbbf24; }
    .badge.open { border-color: rgba(16, 185, 129, 0.35); background: rgba(16, 185, 129, 0.1); color: #34d399; }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 12px;
    }
    @media (max-width: 1024px) { .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    .kpi {
      background: rgba(8, 12, 20, 0.55);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 12px 14px;
      transition: transform 0.25s var(--ease-out-expo), border-color 0.25s;
    }
    .kpi:hover { transform: translateY(-2px); border-color: var(--border-strong); }
    .kpi-label { font-size: 11px; color: var(--text-muted); font-weight: 500; margin-bottom: 4px; }
    .kpi-value { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
    .kpi-sub { font-size: 11px; color: var(--text-dim); margin-top: 3px; }

    /* Bento Grid */
    .bento {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: 16px;
    }
    .card {
      grid-column: span 6;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      opacity: 0;
      transform: translateY(10px);
      animation: cardIn 0.55s var(--ease-out-expo) forwards;
      transition: border-color 0.25s ease, box-shadow 0.25s ease;
    }
    .card:nth-child(2) { animation-delay: 0.06s; }
    .card:nth-child(3) { animation-delay: 0.12s; }
    .card:nth-child(4) { animation-delay: 0.18s; }
    .card.full { grid-column: span 12; animation-delay: 0.24s; }
    .card:hover { border-color: var(--border-strong); box-shadow: 0 12px 34px rgba(0,0,0,0.28); }
    @media (max-width: 1024px) { .card { grid-column: span 12; } }

    @keyframes cardIn {
      to { opacity: 1; transform: translateY(0); }
    }

    .card-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .card-title { font-size: 15px; font-weight: 700; letter-spacing: -0.01em; }
    .card-desc { font-size: 12px; color: var(--text-muted); margin-top: 2px; }

    .sim-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .sim-pill {
      border: 1px solid var(--border);
      background: rgba(255,255,255,0.03);
      color: var(--text-muted);
      font-size: 11px;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s var(--ease-out-expo);
    }
    .sim-pill:hover { border-color: var(--border-strong); color: var(--text); }
    .sim-pill.active {
      background: rgba(56, 189, 248, 0.14);
      border-color: rgba(56, 189, 248, 0.5);
      color: #7dd3fc;
      box-shadow: 0 0 16px rgba(56, 189, 248, 0.15);
    }

    .chart-box {
      position: relative;
      height: 300px;
      width: 100%;
    }

    .verdict-box {
      background: rgba(8, 12, 20, 0.6);
      border: 1px solid var(--border);
      border-left: 3px solid var(--accent);
      border-radius: 10px;
      padding: 12px 14px;
      font-size: 13px;
      line-height: 1.55;
      color: #cbd5e1;
    }
    .verdict-box strong { color: var(--text); }

    /* Table */
    .table-wrap { overflow-x: auto; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    th {
      text-align: left;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-dim);
      padding: 10px 12px;
      border-bottom: 1px solid var(--border);
    }
    td {
      padding: 11px 12px;
      border-bottom: 1px solid rgba(255,255,255,0.04);
      vertical-align: middle;
    }
    tbody tr { transition: background 0.15s ease; }
    tbody tr:hover { background: rgba(255,255,255,0.03); }

    .tier-pill {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 6px;
      font-weight: 700;
      font-size: 11px;
    }
    .tier-S { background: rgba(244, 63, 94, 0.16); color: #fb7185; border: 1px solid rgba(244, 63, 94, 0.4); }
    .tier-A { background: rgba(168, 85, 247, 0.16); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.4); }
    .tier-B { background: rgba(56, 189, 248, 0.16); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.4); }
    .tier-C { background: rgba(148, 163, 184, 0.15); color: #94a3b8; border: 1px solid rgba(148, 163, 184, 0.35); }

    .empty-state {
      display: grid;
      place-items: center;
      height: 100%;
      color: var(--text-dim);
      font-size: 13px;
      text-align: center;
      padding: 20px;
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <div class="brand-mark">19</div>
        <div>
          <div class="brand-title">TFT Set 19 — Unit Algorithm Lab</div>
          <div class="brand-sub" id="metaSubtitle">Patch 19.1 • Live Data</div>
        </div>
      </div>

      <div class="controls">
        <div class="cost-pills" id="costFilter">
          <button class="cost-pill active" data-cost="all">All</button>
          <button class="cost-pill" data-cost="1">1G</button>
          <button class="cost-pill" data-cost="2">2G</button>
          <button class="cost-pill" data-cost="3">3G</button>
          <button class="cost-pill" data-cost="4">4G</button>
          <button class="cost-pill" data-cost="5">5G</button>
          <button class="cost-pill" data-cost="7">7G</button>
        </div>

        <div class="picker" id="primaryPicker">
          <div class="picker-input-wrap">
            <input type="text" class="picker-input" id="primaryInput" placeholder="Chọn tướng chính..." autocomplete="off" />
            <span class="kbd-hint">/</span>
          </div>
          <div class="picker-menu" id="primaryMenu"></div>
        </div>

        <div class="picker" id="comparePicker">
          <div class="picker-input-wrap">
            <input type="text" class="picker-input" id="compareInput" placeholder="So sánh với (tuỳ chọn)..." autocomplete="off" />
          </div>
          <div class="picker-menu" id="compareMenu"></div>
        </div>
      </div>
    </div>
  </header>

  <main class="container">
    <div class="preset-strip">
      <span>Gợi ý nhanh:</span>
      <button class="preset-btn" data-u="Kayle" data-c="Ahri">Kayle vs Ahri</button>
      <button class="preset-btn" data-u="Nidalee" data-c="Rakan">Nidalee vs Rakan</button>
      <button class="preset-btn" data-u="Ashe" data-c="Vayne">Ashe vs Vayne</button>
      <button class="preset-btn" data-u="Draven" data-c="Jinx">Draven vs Jinx</button>
      <button class="preset-btn" data-u="Sona" data-c="">Chỉ xem Sona</button>
    </div>

    <section class="hero">
      <div class="hero-top">
        <div>
          <div class="unit-title-row">
            <h1 class="unit-name" id="heroName">—</h1>
            <span class="badge mono" id="heroCost">—</span>
            <span class="badge" id="heroRole">—</span>
            <span class="badge" id="heroUnlock">—</span>
          </div>
          <div class="unit-title-row" style="margin-top: 8px;" id="heroTraits"></div>
        </div>
        <div class="unit-title-row" id="heroBis"></div>
      </div>

      <div class="kpi-grid">
        <div class="kpi">
          <div class="kpi-label">Avg Placement (Comps)</div>
          <div class="kpi-value mono" id="kpiAvg">—</div>
          <div class="kpi-sub" id="kpiAvgSub">—</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Best Item Delta</div>
          <div class="kpi-value mono" id="kpiDelta">—</div>
          <div class="kpi-sub" id="kpiDeltaSub">—</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Lobby Contention</div>
          <div class="kpi-value mono" id="kpiPick">—</div>
          <div class="kpi-sub" id="kpiPickSub">—</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Effective HP (Base 1★)</div>
          <div class="kpi-value mono" id="kpiEhp">—</div>
          <div class="kpi-sub" id="kpiEhpSub">—</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Cast Cycle</div>
          <div class="kpi-value mono" id="kpiCast">—</div>
          <div class="kpi-sub" id="kpiCastSub">—</div>
        </div>
      </div>
    </section>

    <section class="bento">
      <!-- Chart 1: DPS Simulation -->
      <article class="card">
        <div class="card-header">
          <div>
            <div class="card-title">1. Mô phỏng đường cong sát thương DPS(t) (0s → 25s)</div>
            <div class="card-desc">Tính từ AS, Mana, AD/AP gốc & hiệu ứng Trait theo thời gian combat</div>
          </div>
          <div class="sim-pills" id="itemSimPills">
            <button class="sim-pill active" data-item="guinsoo">Guinsoo</button>
            <button class="sim-pill" data-item="shojin">Shojin</button>
            <button class="sim-pill" data-item="blue">Blue Buff</button>
            <button class="sim-pill active" data-item="jg">Jeweled Gauntlet</button>
            <button class="sim-pill" data-item="archangel">Archangel</button>
            <button class="sim-pill" data-item="sniper">Sniper's Focus</button>
          </div>
        </div>
        <div class="sim-pills" id="traitSimPills" style="margin-top:-4px;">
          <span style="font-size:11px;color:var(--text-dim);align-self:center;margin-right:4px;">Trait Sim:</span>
          <button class="sim-pill" data-trait="swift_0">Swift: Off</button>
          <button class="sim-pill" data-trait="swift_2">Swift 2</button>
          <button class="sim-pill active" data-trait="swift_4">Swift 4 (+75% AS)</button>
          <button class="sim-pill active" data-trait="penta_5">Penta 5 (+30%)</button>
          <button class="sim-pill active" data-trait="choreo_4">Choreo 4 (+26% DA)</button>
        </div>
        <div class="chart-box"><canvas id="dpsChart"></canvas></div>
      </article>

      <!-- Chart 2: Hidden Gem Matrix -->
      <article class="card">
        <div class="card-header">
          <div>
            <div class="card-title">2. Ma trận Hidden Gem (Pick Rate % vs Avg Placement)</div>
            <div class="card-desc">Góc dưới-trái = Ít người tranh nhưng Avg cao • Điểm sáng = Đội hình chứa tướng đang chọn</div>
          </div>
        </div>
        <div class="chart-box"><canvas id="scatterChart"></canvas></div>
      </article>

      <!-- Chart 3: Conditional Item Delta -->
      <article class="card">
        <div class="card-header">
          <div>
            <div class="card-title">3. Conditional Item Delta (place_change trên MetaTFT)</div>
            <div class="card-desc">Tách biến nhiễu: Mức cải thiện thứ hạng khi tướng cầm đủ 3 đồ so với Avg gốc của bài</div>
          </div>
        </div>
        <div class="chart-box" id="deltaWrap"><canvas id="deltaChart"></canvas></div>
      </article>

      <!-- Chart 4: Radar Profile + Algorithmic Verdict -->
      <article class="card">
        <div class="card-header">
          <div>
            <div class="card-title">4. Hồ sơ thuật toán 5 trục & Kết luận khách quan</div>
            <div class="card-desc">Chuẩn hóa [0–100] trên toàn bộ Roster 94 tướng Set 19</div>
          </div>
        </div>
        <div class="chart-box" style="height: 235px;"><canvas id="radarChart"></canvas></div>
        <div class="verdict-box" id="verdictBox">—</div>
      </article>

      <!-- Bottom Table -->
      <article class="card full">
        <div class="card-header">
          <div>
            <div class="card-title" id="tableTitle">Đội hình sử dụng tướng này</div>
            <div class="card-desc">Đối chiếu MetaTFT (Live Stats) & TFTAcademy Tier</div>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Đội hình</th>
                <th>Nhịp cấp</th>
                <th>Avg Place</th>
                <th>Top 4 %</th>
                <th>Win %</th>
                <th>Pick %</th>
                <th>Khung tướng</th>
              </tr>
            </thead>
            <tbody id="compTableBody"></tbody>
          </table>
        </div>
      </article>
    </section>
  </main>

  <script>
    const PAYLOAD = __PAYLOAD_JSON__;

    const COST_COLORS = {
      1: '#94a3b8',
      2: '#22c55e',
      3: '#3b82f6',
      4: '#a855f7',
      5: '#eab308',
      7: '#f43f5e'
    };

    const state = {
      costFilter: 'all',
      primary: 'Kayle',
      compare: 'Ahri',
      simItems: new Set(['guinsoo', 'jg']),
      swiftLevel: 4, // 0, 2, 4 (also applies if unit has Swiftstriker or Emblem toggled)
      pentaActive: true,
      choreoActive: true,
    };

    const unitMap = new Map(PAYLOAD.units.map(u => [u.name, u]));
    document.getElementById('metaSubtitle').textContent =
      `Patch ${PAYLOAD.patch} • ${PAYLOAD.units.length} Tướng • ${PAYLOAD.total_comps} Đội hình MetaTFT`;

    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.animation.duration = 650;
    Chart.defaults.animation.easing = 'easeOutQuart';

    let dpsChart, scatterChart, deltaChart, radarChart;

    // Smooth number animation
    function animateNumber(el, target, decimals = 2, suffix = '') {
      if (target === null || target === undefined || Number.isNaN(target)) {
        el.textContent = 'N/A';
        return;
      }
      const start = parseFloat(el.dataset.val || '0') || 0;
      const startTime = performance.now();
      const duration = 420;
      el.dataset.val = target;
      function step(now) {
        const p = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const cur = start + (target - start) * eased;
        el.textContent = cur.toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    // DPS(t) Algorithm (0..25s)
    function simulateDPS(unit, itemsSet) {
      const s = unit.stats;
      const baseAS = s.attackSpeed || 0.75;
      const baseAD = s.damage || 50;
      const maxMana = Math.max(10, s.mana || 50);
      const isAP = (unit.role || '').includes('AP');
      const isCarry = (unit.role || '').includes('Carry'); // On-hit / AS scaling carries like Kayle, Aphelios, TF
      const isTank = (unit.role || '').includes('Tank');
      const isSwift = unit.traits.includes('Swiftstriker');
      const isChoreo = unit.traits.includes('Choreographer');
      const isPenta = unit.traits.includes('Pentakill');

      const swiftPerStack = state.swiftLevel === 4 ? 0.15 : state.swiftLevel === 2 ? 0.05 : 0;
      const teamSwiftAS = state.swiftLevel > 0 ? 0.10 : 0;

      const times = [];
      const dpsValues = [];
      let totalDmg = 0;

      for (let t = 0; t <= 25; t++) {
        times.push(t + 's');
        let bonusAS = teamSwiftAS;
        if (isSwift && state.swiftLevel > 0) {
          const stacks = Math.min(5, Math.floor(t / 2));
          bonusAS += stacks * swiftPerStack;
        }
        if (itemsSet.has('guinsoo')) {
          bonusAS += Math.min(3.0, t * 0.085 * (1 + bonusAS * 0.45));
        }
        const curAS = Math.min(5.0, baseAS * (1 + bonusAS));

        let manaPerHit = 10 + (itemsSet.has('shojin') ? 5 : 0);
        let passiveManaPerSec = itemsSet.has('sniper') ? 3 : 0;
        if (itemsSet.has('blue')) passiveManaPerSec += 2;
        const effectiveMana = itemsSet.has('blue') ? Math.max(10, maxMana - 10) : maxMana;
        const castsPerSec = (curAS * manaPerHit + passiveManaPerSec) / effectiveMana;

        let apMult = 1.0 + (isPenta && state.pentaActive ? 0.30 : 0);
        if (itemsSet.has('archangel')) apMult += Math.floor(t / 4) * 0.20;
        if (itemsSet.has('jg')) apMult += 0.35;

        let dmgAmp = 1.0;
        if (isChoreo && state.choreoActive && s.range >= 3) dmgAmp += 0.26;
        if (itemsSet.has('sniper')) dmgAmp += (s.range >= 4 ? 0.40 : 0.18);
        if (itemsSet.has('jg')) dmgAmp *= 1.24;

        // Distinguish AS-scaling on-hit carries (e.g. Kayle) vs pure spell casters (e.g. Ahri)
        const onHitMagic = (isAP && isCarry) ? (unit.cost * 26 * apMult * dmgAmp) : 0;
        const spellBase = (unit.cost * 62 + (isTank ? 90 : isCarry ? 155 : 210)) * (isAP ? apMult : 1.0 + (apMult - 1) * 0.35);
        const aaDPS = curAS * (baseAD * (isAP ? 1.0 : 1.35 * dmgAmp) + onHitMagic);
        const spellDPS = castsPerSec * spellBase * dmgAmp * (isPenta && state.pentaActive ? 1.11 : 1.0);

        const dps = Math.round(aaDPS + spellDPS);
        totalDmg += dps;
        dpsValues.push(dps);
      }
      return { times, dpsValues, totalDmg };
    }

    // Compute 5-axis normalized profile
    function computeRadarProfile(unit) {
      const sim = simulateDPS(unit, state.simItems);
      const earlyAvg = sim.dpsValues.slice(0, 7).reduce((a, b) => a + b, 0) / 7;
      const lateAvg = sim.dpsValues.slice(15).reduce((a, b) => a + b, 0) / 11;
      const s = unit.stats;
      const ehp = s.hp * (1 + ((s.armor + s.magicResist) / 2) / 100);

      const pickSum = unit.comps.reduce((acc, c) => acc + c.pick_rate_pct, 0);
      const uncontestedScore = Math.max(10, Math.min(100, 100 - pickSum * 1.15 + (unit.unlock ? 14 : 0)));

      const bestDelta = unit.builds.length
        ? Math.min(...unit.builds.map(b => b.place_change))
        : 0;
      const itemDepScore = unit.builds.length
        ? Math.min(100, Math.max(20, Math.abs(bestDelta) * 65))
        : 55;

      return [
        Math.min(100, Math.round((earlyAvg / 750) * 100)),
        Math.min(100, Math.round((lateAvg / 1500) * 100)),
        Math.min(100, Math.round((ehp / 2600) * 100)),
        Math.round(uncontestedScore),
        Math.round(itemDepScore),
      ];
    }

    function buildVerdict(unit) {
      const comps = unit.comps;
      const builds = unit.builds;
      const sim = simulateDPS(unit, state.simItems);
      const early = sim.dpsValues[5];
      const late = sim.dpsValues[22];
      const ratio = late / Math.max(1, early);

      const totalPick = comps.reduce((a, c) => a + c.pick_rate_pct, 0);
      const avgPlace = comps.length ? comps.reduce((a, c) => a + c.avg_placement, 0) / comps.length : null;
      const bestBuild = builds[0];

      const parts = [];
      if (ratio >= 2.2) {
        parts.push(`<strong>Scale theo thời gian rất mạnh (x${ratio.toFixed(1)} DPS từ 5s → 22s):</strong> Cần dàn tank câu đủ 10–12s đầu combat.`);
      } else if (ratio >= 1.45) {
        parts.push(`<strong>Nhịp sát thương cân bằng (x${ratio.toFixed(1)}):</strong> Ổn định từ đầu tới cuối giao tranh.`);
      } else {
        parts.push(`<strong>Thiên về Sốc sát thương / Chống chịu sớm:</strong> Hiệu quả cao trong giao tranh ngắn.`);
      }

      if (bestBuild && bestBuild.place_change <= -0.5) {
        parts.push(`<strong>Phụ thuộc đồ chuẩn:</strong> Lắp bộ <em>${bestBuild.items.join(' + ')}</em> kéo hạng trung bình xuống <strong>${bestBuild.avg_placement.toFixed(2)}</strong> (${bestBuild.place_change.toFixed(2)}).`);
      }

      if (unit.unlock) {
        parts.push(`<strong>Bảo vệ bể shop (Unlock):</strong> Người không mở khóa sẽ không thấy trong shop, dễ roll hơn nếu vào đúng nhịp.`);
      } else if (totalPick > 35) {
        parts.push(`<strong>Cảnh báo tranh bài:</strong> Tổng Pick Rate các đội hình chứa ${unit.name} đạt <strong>${totalPick.toFixed(1)}%</strong> — cần giữ máu/tiền tốt trước khi roll.`);
      } else if (avgPlace !== null && avgPlace <= 4.35) {
        parts.push(`<strong>Tiềm năng Hidden Gem:</strong> Độ tranh chấp thấp (${totalPick.toFixed(1)}%) nhưng Avg chỉ <strong>${avgPlace.toFixed(2)}</strong>.`);
      }

      return parts.join(' ');
    }

    function renderHero(unit) {
      const color = COST_COLORS[unit.cost] || '#94a3b8';
      const heroName = document.getElementById('heroName');
      heroName.textContent = unit.name;
      heroName.style.color = color;

      const costEl = document.getElementById('heroCost');
      costEl.textContent = `${unit.cost} Vàng`;
      costEl.style.borderColor = color;
      costEl.style.color = color;

      document.getElementById('heroRole').textContent = unit.role;

      const unlockEl = document.getElementById('heroUnlock');
      if (unit.unlock) {
        unlockEl.className = 'badge unlock';
        unlockEl.textContent = `🔒 Unlock: ${unit.unlock}`;
      } else {
        unlockEl.className = 'badge open';
        unlockEl.textContent = '🔓 Mở sẵn trong Shop';
      }

      const traitsEl = document.getElementById('heroTraits');
      traitsEl.innerHTML = unit.traits.map(t => `<span class="badge">${t}</span>`).join('');

      const bisEl = document.getElementById('heroBis');
      bisEl.innerHTML = (unit.bis || []).slice(0, 3).map(i => `<span class="badge" style="color:#e2e8f0;">★ ${i}</span>`).join('');

      // KPIs
      const avgPlace = unit.comps.length
        ? unit.comps.reduce((a, c) => a + c.avg_placement, 0) / unit.comps.length
        : NaN;
      animateNumber(document.getElementById('kpiAvg'), avgPlace, 2);
      document.getElementById('kpiAvgSub').textContent = unit.comps.length
        ? `Trên ${unit.comps.length} đội hình MetaTFT`
        : 'Chưa đủ mẫu MetaTFT';

      const bestBuild = unit.builds[0];
      const deltaEl = document.getElementById('kpiDelta');
      if (bestBuild) {
        animateNumber(deltaEl, bestBuild.place_change, 2);
        deltaEl.style.color = bestBuild.place_change < 0 ? '#34d399' : '#f43f5e';
        document.getElementById('kpiDeltaSub').textContent = bestBuild.items.join(' • ');
      } else {
        deltaEl.textContent = 'N/A';
        deltaEl.style.color = '#94a3b8';
        document.getElementById('kpiDeltaSub').textContent = 'Chưa có thống kê Item Delta';
      }

      const pickSum = unit.comps.reduce((a, c) => a + c.pick_rate_pct, 0);
      animateNumber(document.getElementById('kpiPick'), pickSum, 1, '%');
      document.getElementById('kpiPickSub').textContent =
        pickSum > 35 ? '🔥 Tranh chấp rất cao' : pickSum > 15 ? '⚡ Trung bình' : '💎 Ít bị tranh';

      const s = unit.stats;
      const ehp = s.hp * (1 + ((s.armor + s.magicResist) / 2) / 100);
      animateNumber(document.getElementById('kpiEhp'), ehp, 0);
      document.getElementById('kpiEhpSub').textContent = `${s.hp} HP • ${s.armor}/${s.magicResist} Giáp/MR`;

      const hitsToCast = Math.ceil((s.mana - s.initialMana) / 10);
      const secToCast = hitsToCast / (s.attackSpeed || 0.75);
      animateNumber(document.getElementById('kpiCast'), secToCast, 1, 's');
      document.getElementById('kpiCastSub').textContent = `${s.initialMana}/${s.mana} Mana • ${hitsToCast} đòn • AS ${s.attackSpeed}`;
    }

    function renderDPSChart(unit, compareUnit) {
      const simA = simulateDPS(unit, state.simItems);
      const datasets = [{
        label: `${unit.name} DPS`,
        data: simA.dpsValues,
        borderColor: '#38bdf8',
        backgroundColor: 'rgba(56, 189, 248, 0.14)',
        borderWidth: 2.5,
        tension: 0.35,
        fill: true,
        pointRadius: 0,
        pointHoverRadius: 5,
      }];

      if (compareUnit && compareUnit.name !== unit.name) {
        const simB = simulateDPS(compareUnit, state.simItems);
        datasets.push({
          label: `${compareUnit.name} DPS`,
          data: simB.dpsValues,
          borderColor: '#f43f5e',
          backgroundColor: 'rgba(244, 63, 94, 0.08)',
          borderWidth: 2.2,
          borderDash: [5, 4],
          tension: 0.35,
          fill: false,
          pointRadius: 0,
          pointHoverRadius: 5,
        });
      }

      if (dpsChart) {
        dpsChart.data.labels = simA.times;
        dpsChart.data.datasets = datasets;
        dpsChart.update();
      } else {
        dpsChart = new Chart(document.getElementById('dpsChart'), {
          type: 'line',
          data: { labels: simA.times, datasets },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { labels: { usePointStyle: true, boxWidth: 8 } },
              tooltip: { backgroundColor: '#0b1120', borderColor: 'rgba(255,255,255,0.14)', borderWidth: 1 }
            },
            scales: {
              x: { grid: { color: 'rgba(255,255,255,0.04)' } },
              y: { grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true }
            }
          }
        });
      }
    }

    function renderScatterChart(unit) {
      const highlightSet = new Set(unit.comps.map(c => c.name));
      const others = [];
      const highlighted = [];

      PAYLOAD.comps.forEach(c => {
        const pt = { x: c.pick_rate_pct, y: c.avg_placement, comp: c };
        if (highlightSet.has(c.name)) highlighted.push(pt);
        else others.push(pt);
      });

      const datasets = [
        {
          label: 'Các đội hình khác',
          data: others,
          backgroundColor: 'rgba(148, 163, 184, 0.26)',
          borderColor: 'rgba(148, 163, 184, 0.45)',
          pointRadius: 5,
          pointHoverRadius: 7,
        },
        {
          label: `Đội hình có ${unit.name}`,
          data: highlighted,
          backgroundColor: 'rgba(56, 189, 248, 0.85)',
          borderColor: '#ffffff',
          borderWidth: 1.5,
          pointRadius: 8,
          pointHoverRadius: 10,
        }
      ];

      if (scatterChart) {
        scatterChart.data.datasets = datasets;
        scatterChart.update();
      } else {
        scatterChart = new Chart(document.getElementById('scatterChart'), {
          type: 'scatter',
          data: { datasets },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { labels: { usePointStyle: true } },
              tooltip: {
                backgroundColor: '#0b1120',
                borderColor: 'rgba(255,255,255,0.14)',
                borderWidth: 1,
                callbacks: {
                  label: ctx => {
                    const c = ctx.raw.comp;
                    return `${c.name}: Avg ${c.avg_placement} | Pick ${c.pick_rate_pct}% | Win ${c.win_rate_pct}%`;
                  }
                }
              }
            },
            scales: {
              x: { title: { display: true, text: 'Pick Rate (%)' }, grid: { color: 'rgba(255,255,255,0.04)' } },
              y: {
                title: { display: true, text: 'Avg Placement (Thấp hơn = Mạnh hơn)' },
                reverse: true,
                grid: { color: 'rgba(255,255,255,0.05)' }
              }
            }
          }
        });
      }
    }

    function renderDeltaChart(unit) {
      const wrap = document.getElementById('deltaWrap');
      const builds = unit.builds.slice(0, 7);
      if (!builds.length) {
        if (deltaChart) { deltaChart.destroy(); deltaChart = null; }
        wrap.innerHTML = `<div class="empty-state">Chưa có mẫu Conditional Item Delta đủ lớn trên MetaTFT cho <strong>${unit.name}</strong>.<br/>Đồ gợi ý: ${(unit.bis || []).join(', ') || 'Chưa cập nhật'}.</div>`;
        return;
      }
      if (!wrap.querySelector('canvas')) {
        wrap.innerHTML = '<canvas id="deltaChart"></canvas>';
      }

      const labels = builds.map(b => b.items.join(' + '));
      const values = builds.map(b => b.place_change);
      const colors = values.map(v => v <= -0.5 ? 'rgba(16, 185, 129, 0.8)' : v < 0 ? 'rgba(56, 189, 248, 0.78)' : 'rgba(244, 63, 94, 0.78)');

      if (deltaChart) {
        deltaChart.data.labels = labels;
        deltaChart.data.datasets[0].data = values;
        deltaChart.data.datasets[0].backgroundColor = colors;
        deltaChart.data.datasets[0].builds = builds;
        deltaChart.update();
      } else {
        deltaChart = new Chart(document.getElementById('deltaChart'), {
          type: 'bar',
          data: {
            labels,
            datasets: [{
              label: 'Place Change',
              data: values,
              backgroundColor: colors,
              borderRadius: 6,
              builds,
            }]
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: '#0b1120',
                borderColor: 'rgba(255,255,255,0.14)',
                borderWidth: 1,
                callbacks: {
                  label: ctx => {
                    const b = ctx.dataset.builds[ctx.dataIndex];
                    return `Delta: ${b.place_change} | Avg: ${b.avg_placement} (${b.count} trận • ${b.comp})`;
                  }
                }
              }
            },
            scales: {
              x: { grid: { color: 'rgba(255,255,255,0.05)' } },
              y: { grid: { display: false }, ticks: { font: { size: 11 } } }
            }
          }
        });
      }
    }

    function renderRadar(unit, compareUnit) {
      const labels = ['Early Burst', 'Late Scaling', 'Effective HP', 'Uncontested', 'Item Scaling'];
      const datasets = [{
        label: unit.name,
        data: computeRadarProfile(unit),
        borderColor: '#38bdf8',
        backgroundColor: 'rgba(56, 189, 248, 0.20)',
        borderWidth: 2,
        pointBackgroundColor: '#38bdf8',
      }];

      if (compareUnit && compareUnit.name !== unit.name) {
        datasets.push({
          label: compareUnit.name,
          data: computeRadarProfile(compareUnit),
          borderColor: '#f43f5e',
          backgroundColor: 'rgba(244, 63, 94, 0.14)',
          borderWidth: 2,
          pointBackgroundColor: '#f43f5e',
        });
      }

      if (radarChart) {
        radarChart.data.datasets = datasets;
        radarChart.update();
      } else {
        radarChart = new Chart(document.getElementById('radarChart'), {
          type: 'radar',
          data: { labels, datasets },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { usePointStyle: true } } },
            scales: {
              r: {
                min: 0,
                max: 100,
                ticks: { display: false },
                grid: { color: 'rgba(255,255,255,0.08)' },
                angleLines: { color: 'rgba(255,255,255,0.08)' },
                pointLabels: { color: '#cbd5e1', font: { size: 11, weight: '600' } }
              }
            }
          }
        });
      }

      document.getElementById('verdictBox').innerHTML = buildVerdict(unit);
    }

    function renderTable(unit) {
      document.getElementById('tableTitle').textContent = `Đội hình sử dụng ${unit.name} (${unit.comps.length} MetaTFT comps)`;
      const tbody = document.getElementById('compTableBody');
      if (!unit.comps.length) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-dim);padding:24px;">Không có đội hình MetaTFT nào ghi nhận ${unit.name} trong khung chính.</td></tr>`;
        return;
      }
      tbody.innerHTML = unit.comps.map(c => {
        const avgColor = c.avg_placement <= 4.2 ? '#34d399' : c.avg_placement <= 4.5 ? '#fbbf24' : '#f43f5e';
        return `
          <tr>
            <td><strong>${c.name}</strong></td>
            <td><span class="badge">${c.levelling}</span></td>
            <td class="mono" style="color:${avgColor};font-weight:700;">${c.avg_placement.toFixed(2)}</td>
            <td class="mono">${c.top4_rate_pct.toFixed(1)}%</td>
            <td class="mono">${c.win_rate_pct.toFixed(1)}%</td>
            <td class="mono">${c.pick_rate_pct.toFixed(2)}%</td>
            <td style="color:var(--text-muted);font-size:12px;">${c.units.join(', ')}</td>
          </tr>
        `;
      }).join('');
    }

    function updateAll() {
      const unit = unitMap.get(state.primary) || PAYLOAD.units[0];
      const compareUnit = state.compare ? unitMap.get(state.compare) : null;
      document.getElementById('primaryInput').value = unit.name;
      document.getElementById('compareInput').value = compareUnit ? compareUnit.name : '';

      renderHero(unit);
      renderDPSChart(unit, compareUnit);
      renderScatterChart(unit);
      renderDeltaChart(unit);
      renderRadar(unit, compareUnit);
      renderTable(unit);
    }

    // Searchable Pickers
    function setupPicker(pickerId, inputId, menuId, isCompare) {
      const picker = document.getElementById(pickerId);
      const input = document.getElementById(inputId);
      const menu = document.getElementById(menuId);

      function renderMenu(query = '') {
        const q = query.trim().toLowerCase();
        const list = PAYLOAD.units.filter(u => {
          if (state.costFilter !== 'all' && String(u.cost) !== state.costFilter) return false;
          return !q || u.name.toLowerCase().includes(q) || u.traits.some(t => t.toLowerCase().includes(q));
        });

        let html = isCompare ? `<div class="picker-item" data-name=""><span>— Không so sánh —</span></div>` : '';
        html += list.slice(0, 40).map(u => `
          <div class="picker-item" data-name="${u.name}">
            <span style="display:flex;align-items:center;gap:8px;">
              <span class="cost-dot" style="background:${COST_COLORS[u.cost] || '#94a3b8'}"></span>
              <strong>${u.name}</strong>
            </span>
            <span class="mono" style="font-size:11px;color:var(--text-dim);">${u.cost}G • ${u.role}</span>
          </div>
        `).join('');
        menu.innerHTML = html;

        menu.querySelectorAll('.picker-item').forEach(item => {
          item.addEventListener('mousedown', e => {
            e.preventDefault();
            const chosen = item.dataset.name;
            if (isCompare) state.compare = chosen;
            else if (chosen) state.primary = chosen;
            picker.classList.remove('open');
            updateAll();
          });
        });
      }

      input.addEventListener('focus', () => {
        input.select();
        renderMenu('');
        picker.classList.add('open');
      });
      input.addEventListener('input', () => renderMenu(input.value));
      input.addEventListener('blur', () => setTimeout(() => picker.classList.remove('open'), 150));
    }

    setupPicker('primaryPicker', 'primaryInput', 'primaryMenu', false);
    setupPicker('comparePicker', 'compareInput', 'compareMenu', true);

    // Cost Filter
    document.querySelectorAll('#costFilter .cost-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#costFilter .cost-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.costFilter = btn.dataset.cost;
        if (state.costFilter !== 'all') {
          const firstMatch = PAYLOAD.units.find(u => String(u.cost) === state.costFilter);
          if (firstMatch) state.primary = firstMatch.name;
          updateAll();
        }
      });
    });

    // Item Sim Toggles
    document.querySelectorAll('#itemSimPills .sim-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.item;
        if (state.simItems.has(key)) state.simItems.delete(key);
        else state.simItems.add(key);
        btn.classList.toggle('active');
        const unit = unitMap.get(state.primary) || PAYLOAD.units[0];
        const compareUnit = state.compare ? unitMap.get(state.compare) : null;
        renderDPSChart(unit, compareUnit);
        renderRadar(unit, compareUnit);
      });
    });

    // Trait Sim Toggles
    document.querySelectorAll('#traitSimPills .sim-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.trait;
        if (key.startsWith('swift_')) {
          state.swiftLevel = parseInt(key.split('_')[1], 10);
          document.querySelectorAll('#traitSimPills [data-trait^="swift_"]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
        } else if (key === 'penta_5') {
          state.pentaActive = !state.pentaActive;
          btn.classList.toggle('active');
        } else if (key === 'choreo_4') {
          state.choreoActive = !state.choreoActive;
          btn.classList.toggle('active');
        }
        const unit = unitMap.get(state.primary) || PAYLOAD.units[0];
        const compareUnit = state.compare ? unitMap.get(state.compare) : null;
        renderDPSChart(unit, compareUnit);
        renderRadar(unit, compareUnit);
      });
    });

    // Presets
    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.primary = btn.dataset.u;
        state.compare = btn.dataset.c;
        updateAll();
      });
    });

    // Keyboard shortcut '/'
    document.addEventListener('keydown', e => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
        document.getElementById('primaryInput').focus();
      }
    });

    updateAll();
  </script>
</body>
</html>
"""


def generate_dashboard(output_path: Path = OUTPUT_HTML) -> Path:
    payload = build_payload()
    payload_json = json.dumps(payload, ensure_ascii=False)
    html = HTML_TEMPLATE.replace("__PAYLOAD_JSON__", payload_json)
    output_path.write_text(html, encoding="utf-8")
    return output_path


if __name__ == "__main__":
    out = generate_dashboard()
    print(f"✅ Generated interactive dashboard at: {out}")
