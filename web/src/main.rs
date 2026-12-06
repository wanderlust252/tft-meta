use axum::{
    extract::{Path, Query, State},
    http::{header::CACHE_CONTROL, HeaderValue, StatusCode},
    response::{Html, IntoResponse, Json},
    routing::{get, post},
    Router,
};
use serde::{Deserialize, Serialize};
use std::{
    collections::HashMap,
    net::SocketAddr,
    path::{Path as FsPath, PathBuf},
    sync::{Arc, RwLock},
    time::Instant,
};
use tower_http::{
    compression::CompressionLayer,
    services::ServeDir,
    set_header::SetResponseHeaderLayer,
};

const INDEX_HTML: &str = include_str!("index.html");

// ---------------------------------------------------------------------------
// Raw JSON input models
// ---------------------------------------------------------------------------

#[derive(Debug, Deserialize)]
struct RawTftAcademy {
    #[serde(default)]
    source: String,
    #[serde(default)]
    scraped_at: String,
    #[serde(default)]
    set: String,
    #[serde(default)]
    comps: Vec<RawComp>,
}

#[derive(Debug, Deserialize)]
struct RawComp {
    id: String,
    slug: String,
    name: String,
    #[serde(default)]
    tier: String,
    rank: Option<u32>,
    #[serde(default)]
    style: String,
    #[serde(default)]
    difficulty: String,
    #[serde(default)]
    main_champion: String,
    #[serde(default)]
    early_comp: Vec<String>,
    #[serde(default)]
    final_comp: Vec<RawUnitSlot>,
    #[serde(default)]
    alt_builds: Vec<RawAltBuild>,
    #[serde(default)]
    augments: Vec<String>,
    #[serde(default)]
    augment_types: Vec<String>,
    #[serde(default)]
    augments_tip: Option<String>,
    #[serde(default)]
    tips: serde_json::Value,
    #[serde(default)]
    updated: String,
    #[serde(default)]
    url: String,
}

#[derive(Debug, Deserialize)]
struct RawUnitSlot {
    unit: String,
    #[serde(default = "default_stars")]
    stars: u8,
    #[serde(default)]
    items: Vec<String>,
    board_index: Option<u8>,
}

fn default_stars() -> u8 {
    2
}

#[derive(Debug, Deserialize)]
struct RawAltBuild {
    unit: String,
    #[serde(default = "default_stars")]
    stars: u8,
    #[serde(default)]
    items: Vec<String>,
}

#[derive(Debug, Deserialize)]
struct RawCatalog {
    #[serde(default)]
    champions: Vec<RawCatalogChamp>,
    #[serde(default)]
    traits: Vec<RawCatalogTrait>,
}

#[derive(Debug, Deserialize)]
struct RawCatalogChamp {
    id: String,
    name: String,
    #[serde(default)]
    cost: u8,
    team_planner_code: Option<u32>,
    #[serde(default)]
    traits: Vec<RawChampTrait>,
    unlock: Option<serde_json::Value>,
}

#[derive(Debug, Deserialize)]
struct RawChampTrait {
    id: String,
}

#[derive(Debug, Deserialize)]
struct RawCatalogTrait {
    id: String,
    name: String,
    #[serde(default)]
    breakpoints: Vec<u8>,
}

// ---------------------------------------------------------------------------
// Enriched output models (pre-computed in RAM for 0ms query latency)
// ---------------------------------------------------------------------------

#[derive(Debug, Deserialize, Default)]
struct AssetManifest {
    #[serde(default)]
    champions: HashMap<String, String>,
    #[serde(default)]
    items: HashMap<String, String>,
    #[serde(default)]
    traits: HashMap<String, String>,
    #[serde(default)]
    augments: HashMap<String, String>,
}

#[derive(Debug, Clone, Serialize)]
struct EnrichedItem {
    name: String,
    icon: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
struct EnrichedAugment {
    name: String,
    icon: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
struct EnrichedUnit {
    unit: String,
    display_name: String,
    icon: Option<String>,
    cost: u8,
    stars: u8,
    items: Vec<EnrichedItem>,
    board_index: Option<u8>,
    is_unlock: bool,
}

#[derive(Debug, Clone, Serialize)]
struct EnrichedEarlyUnit {
    name: String,
    icon: Option<String>,
    cost: u8,
}

#[derive(Debug, Clone, Serialize)]
struct EnrichedAltBuild {
    unit: String,
    icon: Option<String>,
    cost: u8,
    stars: u8,
    items: Vec<EnrichedItem>,
}

#[derive(Debug, Clone, Serialize)]
struct TraitSummary {
    name: String,
    icon: Option<String>,
    count: u8,
    active_tier: u8,
}

#[derive(Debug, Clone, Serialize)]
struct StageTip {
    stage: String,
    tip: String,
}

#[derive(Debug, Clone, Serialize)]
struct EnrichedComp {
    id: String,
    slug: String,
    name: String,
    tier: String,
    rank: Option<u32>,
    style: String,
    difficulty: String,
    main_champion: String,
    early_comp: Vec<EnrichedEarlyUnit>,
    final_comp: Vec<EnrichedUnit>,
    alt_builds: Vec<EnrichedAltBuild>,
    augments: Vec<EnrichedAugment>,
    augment_types: Vec<String>,
    augments_tip: String,
    tips: Vec<StageTip>,
    updated: String,
    url: String,
    team_code: String,
    traits: Vec<TraitSummary>,
    #[serde(skip_serializing)]
    search_blob: String,
}

#[derive(Debug, Serialize)]
struct CompsResponse {
    source: String,
    scraped_at: String,
    set: String,
    total: usize,
    comps: Vec<EnrichedComp>,
}

#[derive(Debug, Deserialize)]
struct CompsQuery {
    tier: Option<String>,
    style: Option<String>,
    q: Option<String>,
}

struct ChampMeta {
    name: String,
    cost: u8,
    team_planner_code: Option<u32>,
    trait_ids: Vec<String>,
    is_unlock: bool,
}

struct AppIndex {
    source: String,
    scraped_at: String,
    set: String,
    comps: Vec<EnrichedComp>,
    by_slug: HashMap<String, usize>,
    i18n_vi: serde_json::Value,
    load_ms: u128,
}

struct AppState {
    data_dir: PathBuf,
    assets_dir: PathBuf,
    index: RwLock<Arc<AppIndex>>,
}

// ---------------------------------------------------------------------------
// Data Loading & Indexing
// ---------------------------------------------------------------------------

fn resolve_dir(env_key: &str, marker: &str, fallbacks: &[&str]) -> PathBuf {
    if let Ok(env_dir) = std::env::var(env_key) {
        let p = PathBuf::from(env_dir);
        if p.exists() {
            return p;
        }
    }
    for c in fallbacks {
        let p = FsPath::new(c);
        if p.join(marker).exists() {
            return p.to_path_buf();
        }
    }
    PathBuf::from(fallbacks[0])
}

fn resolve_data_dir() -> PathBuf {
    resolve_dir("TFT_DATA_DIR", "scraped_tftacademy.json", &["../data", "data", "../../data"])
}

fn resolve_assets_dir() -> PathBuf {
    resolve_dir("TFT_ASSETS_DIR", "manifest.json", &["../assets", "assets", "../../assets"])
}

fn slug_key(s: &str) -> String {
    s.chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '_')
        .map(|c| c.to_ascii_lowercase())
        .collect()
}

fn lookup_asset(map: &HashMap<String, String>, candidates: &[&str]) -> Option<String> {
    for raw in candidates {
        let low = raw.trim().to_lowercase();
        if let Some(rel) = map.get(&low) {
            return Some(format!("/assets/{}", rel));
        }
        let sk = slug_key(&low);
        if let Some(rel) = map.get(&sk) {
            return Some(format!("/assets/{}", rel));
        }
        let stripped = low
            .replace("artifact_", "")
            .replace("radiant_", "")
            .replace("tft19_", "")
            .replace("tft_item_", "");
        let sk2 = slug_key(&stripped);
        if let Some(rel) = map.get(&sk2) {
            return Some(format!("/assets/{}", rel));
        }
    }
    None
}

fn normalize_unit_key(raw: &str) -> String {
    let lower = raw.trim().to_lowercase();
    match lower.as_str() {
        "akali (k/da)" | "akali k/da" | "kda akali" | "akalikda" | "akali kda" => {
            "k/da akali".to_string()
        }
        "akali (true damage)"
        | "akali td"
        | "akali true damage"
        | "akali_truedamage"
        | "akalitruedamage" => "true damage akali".to_string(),
        "nunu" => "nunu & willump".to_string(),
        "seraphine19_indie" | "seraphineindie" => "seraphine".to_string(),
        "dr mundo" | "mundo" => "dr. mundo".to_string(),
        "ksante" => "k'sante".to_string(),
        "baron" => "baron nashor".to_string(),
        "twistedfate" => "twisted fate".to_string(),
        "missfortune" => "miss fortune".to_string(),
        "tahmkench" => "tahm kench".to_string(),
        "leesin" => "lee sin".to_string(),
        "aurelionsol" => "aurelion sol".to_string(),
        "chogath" => "cho'gath".to_string(),
        "khazix" => "kha'zix".to_string(),
        "kogmaw" => "kog'maw".to_string(),
        "reksai" => "rek'sai".to_string(),
        "velkoz" => "vel'koz".to_string(),
        "jarvaniv" => "jarvan iv".to_string(),
        "xinzhao" => "xin zhao".to_string(),
        "masteryi" => "master yi".to_string(),
        _ => lower,
    }
}

fn prettify_token(raw: &str) -> String {
    let cleaned = raw
        .trim()
        .replace("Artifact_", "[Artifact] ")
        .replace("Radiant_", "[Radiant] ")
        .replace("TFT19_", "")
        .replace("TFT_Item_", "")
        .replace("_Gold", " (Gold)")
        .replace("_Silver", " (Silver)")
        .replace("_Prismatic", " (Prismatic)");

    // Insert spaces before CamelCase capitals while keeping acronyms intact
    let mut out = String::with_capacity(cleaned.len() + 8);
    let chars: Vec<char> = cleaned.chars().collect();
    for (i, &ch) in chars.iter().enumerate() {
        if i > 0 && ch.is_uppercase() {
            let prev = chars[i - 1];
            if prev.is_lowercase() {
                out.push(' ');
            }
        }
        out.push(ch);
    }
    out.replace("  ", " ").trim().to_string()
}

fn tier_sort_weight(tier: &str) -> u8 {
    match tier.trim().to_uppercase().as_str() {
        "S+" => 0,
        "S" => 1,
        "A" => 2,
        "B" => 3,
        "C" => 4,
        "D" => 5,
        _ => 9,
    }
}

fn build_index(data_dir: &FsPath, assets_dir: &FsPath) -> Result<AppIndex, String> {
    let started = Instant::now();

    let academy_path = data_dir.join("scraped_tftacademy.json");
    let academy_raw = std::fs::read_to_string(&academy_path)
        .map_err(|e| format!("Failed to read {}: {}", academy_path.display(), e))?;
    let academy: RawTftAcademy = serde_json::from_str(&academy_raw)
        .map_err(|e| format!("Failed to parse {}: {}", academy_path.display(), e))?;

    let manifest: AssetManifest = std::fs::read_to_string(assets_dir.join("manifest.json"))
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default();

    let mut champ_map: HashMap<String, Arc<ChampMeta>> = HashMap::new();
    let mut trait_map: HashMap<String, RawCatalogTrait> = HashMap::new();

    let catalog_path = data_dir.join("live_catalog.json");
    if catalog_path.exists() {
        if let Ok(cat_raw) = std::fs::read_to_string(&catalog_path) {
            if let Ok(cat) = serde_json::from_str::<RawCatalog>(&cat_raw) {
                for t in cat.traits {
                    trait_map.insert(t.id.clone(), t);
                }
                for c in cat.champions {
                    let meta = Arc::new(ChampMeta {
                        name: c.name.clone(),
                        cost: c.cost,
                        team_planner_code: c.team_planner_code,
                        trait_ids: c.traits.into_iter().map(|t| t.id).collect(),
                        is_unlock: c.unlock.is_some(),
                    });
                    champ_map.insert(c.name.trim().to_lowercase(), meta.clone());
                    champ_map.insert(c.id.trim().to_lowercase(), meta.clone());
                    let no_space = c.name.trim().to_lowercase().replace([' ', '\'', '.'], "");
                    champ_map.insert(no_space, meta);
                }
            }
        }
    }

    let mut comps: Vec<EnrichedComp> = Vec::with_capacity(academy.comps.len());

    for raw in academy.comps {
        let mut hex_slots: Vec<String> = Vec::with_capacity(10);
        let mut trait_counts: HashMap<String, u8> = HashMap::new();
        let mut seen_units_for_traits: Vec<String> = Vec::new();
        let mut final_comp: Vec<EnrichedUnit> = Vec::with_capacity(raw.final_comp.len());

        for slot in raw.final_comp {
            let key = normalize_unit_key(&slot.unit);
            let meta = champ_map
                .get(&key)
                .or_else(|| champ_map.get(&key.replace([' ', '\'', '.'], "")));

            let (display_name, cost, is_unlock) = if let Some(m) = meta {
                if hex_slots.len() < 10 {
                    if let Some(code) = m.team_planner_code {
                        hex_slots.push(format!("{:03x}", code));
                    }
                }
                if !seen_units_for_traits.contains(&m.name) {
                    seen_units_for_traits.push(m.name.clone());
                    for tid in &m.trait_ids {
                        *trait_counts.entry(tid.clone()).or_insert(0) += 1;
                    }
                }
                (m.name.clone(), m.cost, m.is_unlock)
            } else {
                (prettify_token(&slot.unit), 0, false)
            };

            let items: Vec<EnrichedItem> = slot
                .items
                .into_iter()
                .map(|raw_item| {
                    let icon = lookup_asset(&manifest.items, &[&raw_item]);
                    EnrichedItem {
                        name: prettify_token(&raw_item),
                        icon,
                    }
                })
                .collect();

            let icon = lookup_asset(&manifest.champions, &[&display_name, &slot.unit]);

            final_comp.push(EnrichedUnit {
                unit: slot.unit,
                display_name,
                icon,
                cost,
                stars: slot.stars,
                items,
                board_index: slot.board_index,
                is_unlock,
            });
        }

        // Sort final_comp by cost desc, then stars desc for clean card rendering
        final_comp.sort_by(|a, b| b.cost.cmp(&a.cost).then_with(|| b.stars.cmp(&a.stars)));

        while hex_slots.len() < 10 {
            hex_slots.push("000".to_string());
        }
        let team_code = format!("02{}TFTSet19", hex_slots.join(""));

        let early_comp: Vec<EnrichedEarlyUnit> = raw
            .early_comp
            .into_iter()
            .map(|u| {
                let key = normalize_unit_key(&u);
                let meta = champ_map
                    .get(&key)
                    .or_else(|| champ_map.get(&key.replace([' ', '\'', '.'], "")));
                let name = meta.map(|m| m.name.clone()).unwrap_or_else(|| prettify_token(&u));
                let icon = lookup_asset(&manifest.champions, &[&name, &u]);
                EnrichedEarlyUnit {
                    name,
                    icon,
                    cost: meta.map(|m| m.cost).unwrap_or(1),
                }
            })
            .collect();

        let alt_builds: Vec<EnrichedAltBuild> = raw
            .alt_builds
            .into_iter()
            .map(|ab| {
                let key = normalize_unit_key(&ab.unit);
                let meta = champ_map
                    .get(&key)
                    .or_else(|| champ_map.get(&key.replace([' ', '\'', '.'], "")));
                let unit = meta.map(|m| m.name.clone()).unwrap_or_else(|| prettify_token(&ab.unit));
                let icon = lookup_asset(&manifest.champions, &[&unit, &ab.unit]);
                EnrichedAltBuild {
                    unit,
                    icon,
                    cost: meta.map(|m| m.cost).unwrap_or(0),
                    stars: ab.stars,
                    items: ab
                        .items
                        .into_iter()
                        .map(|raw_item| EnrichedItem {
                            icon: lookup_asset(&manifest.items, &[&raw_item]),
                            name: prettify_token(&raw_item),
                        })
                        .collect(),
                }
            })
            .collect();

        let augments: Vec<EnrichedAugment> = raw
            .augments
            .into_iter()
            .map(|raw_aug| {
                let icon = lookup_asset(&manifest.augments, &[&raw_aug]);
                EnrichedAugment {
                    name: prettify_token(&raw_aug),
                    icon,
                }
            })
            .collect();

        let mut traits: Vec<TraitSummary> = trait_counts
            .into_iter()
            .filter_map(|(tid, count)| {
                trait_map.get(&tid).map(|t| {
                    let active_tier = t
                        .breakpoints
                        .iter()
                        .copied()
                        .filter(|&bp| count >= bp)
                        .max()
                        .unwrap_or(0);
                    TraitSummary {
                        name: t.name.clone(),
                        icon: lookup_asset(&manifest.traits, &[&t.id, &t.name]),
                        count,
                        active_tier,
                    }
                })
            })
            .collect();
        traits.sort_by(|a, b| {
            (b.active_tier > 0)
                .cmp(&(a.active_tier > 0))
                .then_with(|| b.count.cmp(&a.count))
                .then_with(|| a.name.cmp(&b.name))
        });

        let mut search_parts = vec![
            raw.name.to_lowercase(),
            raw.style.to_lowercase(),
            raw.main_champion.to_lowercase(),
            raw.tier.to_lowercase(),
        ];
        for u in &final_comp {
            search_parts.push(u.display_name.to_lowercase());
            for it in &u.items {
                search_parts.push(it.name.to_lowercase());
            }
        }
        for a in &augments {
            search_parts.push(a.name.to_lowercase());
        }
        let search_blob = search_parts.join(" ");

        let tips: Vec<StageTip> = match raw.tips {
            serde_json::Value::Array(arr) => arr
                .into_iter()
                .filter_map(|v| {
                    let stage = v.get("stage")?.as_str()?.to_string();
                    let tip = v.get("tip")?.as_str()?.to_string();
                    Some(StageTip { stage, tip })
                })
                .collect(),
            serde_json::Value::String(s) if !s.trim().is_empty() => vec![StageTip {
                stage: "General".to_string(),
                tip: s,
            }],
            _ => Vec::new(),
        };

        comps.push(EnrichedComp {
            id: raw.id,
            slug: raw.slug,
            name: raw.name,
            tier: raw.tier,
            rank: raw.rank,
            style: raw.style,
            difficulty: raw.difficulty,
            main_champion: raw.main_champion,
            early_comp,
            final_comp,
            alt_builds,
            augments,
            augment_types: raw.augment_types,
            augments_tip: raw.augments_tip.unwrap_or_default(),
            tips,
            updated: raw.updated,
            url: raw.url,
            team_code,
            traits,
            search_blob,
        });
    }

    comps.sort_by(|a, b| {
        tier_sort_weight(&a.tier)
            .cmp(&tier_sort_weight(&b.tier))
            .then_with(|| a.rank.unwrap_or(999).cmp(&b.rank.unwrap_or(999)))
            .then_with(|| a.name.cmp(&b.name))
    });

    let mut by_slug = HashMap::with_capacity(comps.len());
    for (idx, c) in comps.iter().enumerate() {
        by_slug.insert(c.slug.clone(), idx);
    }

    let i18n_vi = build_i18n_vi(data_dir, &comps);
    let load_ms = started.elapsed().as_millis();

    Ok(AppIndex {
        source: academy.source,
        scraped_at: academy.scraped_at,
        set: academy.set,
        comps,
        by_slug,
        i18n_vi,
        load_ms,
    })
}

// ---------------------------------------------------------------------------
// Vietnamese i18n bundle builder
// ---------------------------------------------------------------------------

#[derive(Debug, Deserialize, Default)]
struct RawI18nEntities {
    #[serde(default)]
    champions: HashMap<String, String>,
    #[serde(default)]
    items: HashMap<String, String>,
    #[serde(default)]
    traits: HashMap<String, String>,
    #[serde(default)]
    augments: HashMap<String, String>,
}

#[derive(Debug, Deserialize, Default)]
struct RawTranslations {
    #[serde(default)]
    entries: HashMap<String, String>,
}

fn sha256_prefix16(input: &str) -> String {
    const K: [u32; 64] = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];
    let mut h: [u32; 8] = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
        0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
    ];
    let bytes = input.as_bytes();
    let bit_len = (bytes.len() as u64) * 8;
    let mut msg = bytes.to_vec();
    msg.push(0x80);
    while (msg.len() % 64) != 56 {
        msg.push(0);
    }
    msg.extend_from_slice(&bit_len.to_be_bytes());

    for chunk in msg.chunks_exact(64) {
        let mut w = [0u32; 64];
        for i in 0..16 {
            w[i] = u32::from_be_bytes([chunk[i * 4], chunk[i * 4 + 1], chunk[i * 4 + 2], chunk[i * 4 + 3]]);
        }
        for i in 16..64 {
            let s0 = w[i - 15].rotate_right(7) ^ w[i - 15].rotate_right(18) ^ (w[i - 15] >> 3);
            let s1 = w[i - 2].rotate_right(17) ^ w[i - 2].rotate_right(19) ^ (w[i - 2] >> 10);
            w[i] = w[i - 16].wrapping_add(s0).wrapping_add(w[i - 7]).wrapping_add(s1);
        }
        let [mut a, mut b, mut c, mut d, mut e, mut f, mut g, mut hh] = h;
        for i in 0..64 {
            let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
            let ch = (e & f) ^ ((!e) & g);
            let temp1 = hh.wrapping_add(s1).wrapping_add(ch).wrapping_add(K[i]).wrapping_add(w[i]);
            let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
            let maj = (a & b) ^ (a & c) ^ (b & c);
            let temp2 = s0.wrapping_add(maj);
            hh = g;
            g = f;
            f = e;
            e = d.wrapping_add(temp1);
            d = c;
            c = b;
            b = a;
            a = temp1.wrapping_add(temp2);
        }
        for (idx, val) in [a, b, c, d, e, f, g, hh].iter().enumerate() {
            h[idx] = h[idx].wrapping_add(*val);
        }
    }
    format!("{:08x}{:08x}", h[0], h[1])
}

fn norm_i18n_key(raw: &str) -> String {
    let lower = raw
        .to_lowercase()
        .replace("[artifact]", "")
        .replace("item_", "")
        .replace("radiant", "")
        .replace("plus", "+");
    lower
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '+')
        .collect()
}

fn lookup_vi_entity(map: &HashMap<String, String>, raw: &str) -> Option<String> {
    if let Some(v) = map.get(raw) {
        return Some(v.clone());
    }
    let nk = norm_i18n_key(raw);
    if raw.to_lowercase().contains("radiant") {
        if let Some(v) = map.get(&format!("{}__radiant", nk)) {
            return Some(v.clone());
        }
    }
    map.get(&nk).cloned()
}

fn build_i18n_vi(data_dir: &FsPath, comps: &[EnrichedComp]) -> serde_json::Value {
    let entities: RawI18nEntities = std::fs::read_to_string(data_dir.join("i18n_entities_vi.json"))
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default();
    let translations: RawTranslations = std::fs::read_to_string(data_dir.join("translations_vi.json"))
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default();

    let mut champ_out: HashMap<String, String> = HashMap::new();
    let mut item_out: HashMap<String, String> = HashMap::new();
    let mut trait_out: HashMap<String, String> = HashMap::new();
    let mut aug_out: HashMap<String, String> = HashMap::new();
    let mut comp_out: serde_json::Map<String, serde_json::Value> = serde_json::Map::new();

    for c in comps {
        for u in &c.final_comp {
            if !champ_out.contains_key(&u.display_name) {
                if let Some(vi) = lookup_vi_entity(&entities.champions, &u.display_name)
                    .or_else(|| lookup_vi_entity(&entities.champions, &u.unit))
                {
                    champ_out.insert(u.display_name.clone(), vi);
                }
            }
            for it in &u.items {
                if !item_out.contains_key(&it.name) {
                    if let Some(vi) = lookup_vi_entity(&entities.items, &it.name) {
                        item_out.insert(it.name.clone(), vi);
                    }
                }
            }
        }
        for eu in &c.early_comp {
            if !champ_out.contains_key(&eu.name) {
                if let Some(vi) = lookup_vi_entity(&entities.champions, &eu.name) {
                    champ_out.insert(eu.name.clone(), vi);
                }
            }
        }
        for ab in &c.alt_builds {
            if !champ_out.contains_key(&ab.unit) {
                if let Some(vi) = lookup_vi_entity(&entities.champions, &ab.unit) {
                    champ_out.insert(ab.unit.clone(), vi);
                }
            }
            for it in &ab.items {
                if !item_out.contains_key(&it.name) {
                    if let Some(vi) = lookup_vi_entity(&entities.items, &it.name) {
                        item_out.insert(it.name.clone(), vi);
                    }
                }
            }
        }
        for tr in &c.traits {
            if !trait_out.contains_key(&tr.name) {
                if let Some(vi) = lookup_vi_entity(&entities.traits, &tr.name) {
                    trait_out.insert(tr.name.clone(), vi);
                }
            }
        }
        for aug in &c.augments {
            if !aug_out.contains_key(&aug.name) {
                if let Some(vi) = lookup_vi_entity(&entities.augments, &aug.name) {
                    aug_out.insert(aug.name.clone(), vi);
                }
            }
        }

        let mut c_obj = serde_json::Map::new();
        let name_trimmed = c.name.trim();
        if !name_trimmed.is_empty() {
            if let Some(vi) = translations.entries.get(&sha256_prefix16(name_trimmed)) {
                c_obj.insert("name".to_string(), serde_json::Value::String(vi.clone()));
            }
        }
        let aug_tip_trimmed = c.augments_tip.trim();
        if !aug_tip_trimmed.is_empty() {
            if let Some(vi) = translations.entries.get(&sha256_prefix16(aug_tip_trimmed)) {
                c_obj.insert("augments_tip".to_string(), serde_json::Value::String(vi.clone()));
            }
        }
        let tips_vi: Vec<serde_json::Value> = c
            .tips
            .iter()
            .map(|t| {
                let s = t.tip.trim();
                let vi = translations
                    .entries
                    .get(&sha256_prefix16(s))
                    .cloned()
                    .unwrap_or_else(|| t.tip.clone());
                serde_json::Value::String(vi)
            })
            .collect();
        if !tips_vi.is_empty() {
            c_obj.insert("tips".to_string(), serde_json::Value::Array(tips_vi));
        }
        if !c_obj.is_empty() {
            comp_out.insert(c.slug.clone(), serde_json::Value::Object(c_obj));
        }
    }

    serde_json::json!({
        "entities": {
            "champions": champ_out,
            "items": item_out,
            "traits": trait_out,
            "augments": aug_out,
        },
        "comps": comp_out,
    })
}

// ---------------------------------------------------------------------------
// HTTP Handlers
// ---------------------------------------------------------------------------

async fn serve_index() -> Html<&'static str> {
    Html(INDEX_HTML)
}

async fn get_i18n_vi(State(state): State<Arc<AppState>>) -> Json<serde_json::Value> {
    let idx = state.index.read().unwrap().clone();
    Json(idx.i18n_vi.clone())
}

async fn get_comps(
    State(state): State<Arc<AppState>>,
    Query(params): Query<CompsQuery>,
) -> Json<CompsResponse> {
    let idx = state.index.read().unwrap().clone();
    let tier_filter = params.tier.as_deref().map(|s| s.trim().to_uppercase());
    let style_filter = params.style.as_deref().map(|s| s.trim().to_lowercase());
    let q_filter = params.q.as_deref().map(|s| s.trim().to_lowercase());

    let filtered: Vec<EnrichedComp> = idx
        .comps
        .iter()
        .filter(|c| {
            if let Some(ref t) = tier_filter {
                if !t.is_empty() && t != "ALL" && c.tier.to_uppercase() != *t {
                    return false;
                }
            }
            if let Some(ref st) = style_filter {
                if !st.is_empty() && st != "all" && !c.style.to_lowercase().contains(st) {
                    return false;
                }
            }
            if let Some(ref q) = q_filter {
                if !q.is_empty() && !c.search_blob.contains(q) {
                    return false;
                }
            }
            true
        })
        .cloned()
        .collect();

    Json(CompsResponse {
        source: idx.source.clone(),
        scraped_at: idx.scraped_at.clone(),
        set: idx.set.clone(),
        total: filtered.len(),
        comps: filtered,
    })
}

async fn get_comp_by_slug(
    State(state): State<Arc<AppState>>,
    Path(slug): Path<String>,
) -> impl IntoResponse {
    let idx = state.index.read().unwrap().clone();
    if let Some(&pos) = idx.by_slug.get(&slug) {
        Json(idx.comps[pos].clone()).into_response()
    } else {
        (StatusCode::NOT_FOUND, Json(serde_json::json!({ "error": "Comp not found" }))).into_response()
    }
}

async fn reload_data(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    match build_index(&state.data_dir, &state.assets_dir) {
        Ok(new_idx) => {
            let total = new_idx.comps.len();
            let load_ms = new_idx.load_ms;
            let scraped_at = new_idx.scraped_at.clone();
            *state.index.write().unwrap() = Arc::new(new_idx);
            Json(serde_json::json!({
                "ok": true,
                "total_comps": total,
                "load_ms": load_ms,
                "scraped_at": scraped_at,
            }))
            .into_response()
        }
        Err(err) => (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(serde_json::json!({ "ok": false, "error": err })),
        )
            .into_response(),
    }
}

async fn health(State(state): State<Arc<AppState>>) -> Json<serde_json::Value> {
    let idx = state.index.read().unwrap().clone();
    Json(serde_json::json!({
        "status": "ok",
        "total_comps": idx.comps.len(),
        "scraped_at": idx.scraped_at,
        "load_ms": idx.load_ms,
    }))
}

fn copy_referenced_assets(comps: &[EnrichedComp], assets_dir: &FsPath, out_assets: &FsPath) -> usize {
    let mut paths: std::collections::HashSet<String> = std::collections::HashSet::new();
    let mut collect = |opt: &Option<String>| {
        if let Some(p) = opt {
            if let Some(rel) = p.strip_prefix("/assets/") {
                paths.insert(rel.to_string());
            }
        }
    };
    for c in comps {
        for u in &c.final_comp {
            collect(&u.icon);
            for it in &u.items {
                collect(&it.icon);
            }
        }
        for eu in &c.early_comp {
            collect(&eu.icon);
        }
        for ab in &c.alt_builds {
            collect(&ab.icon);
            for it in &ab.items {
                collect(&it.icon);
            }
        }
        for tr in &c.traits {
            collect(&tr.icon);
        }
        for aug in &c.augments {
            collect(&aug.icon);
        }
    }
    let mut copied = 0;
    for rel in paths {
        let src = assets_dir.join(&rel);
        let dst = out_assets.join(&rel);
        if src.exists() {
            if let Some(parent) = dst.parent() {
                let _ = std::fs::create_dir_all(parent);
            }
            if std::fs::copy(&src, &dst).is_ok() {
                copied += 1;
            }
        }
    }
    copied
}

fn export_static_dist(out_dir: &FsPath, data_dir: &FsPath, assets_dir: &FsPath) {
    let idx = build_index(data_dir, assets_dir).expect("Failed to load TFT data for export");
    std::fs::create_dir_all(out_dir).expect("Failed to create export dir");
    std::fs::write(out_dir.join("index.html"), INDEX_HTML).expect("Failed to write index.html");

    let payload = CompsResponse {
        source: idx.source.clone(),
        scraped_at: idx.scraped_at.clone(),
        set: idx.set.clone(),
        total: idx.comps.len(),
        comps: idx.comps.clone(),
    };
    let json_bytes = serde_json::to_vec(&payload).expect("Failed to serialize comps.json");
    std::fs::write(out_dir.join("comps.json"), &json_bytes).expect("Failed to write comps.json");

    let i18n_bytes = serde_json::to_vec(&idx.i18n_vi).expect("Failed to serialize i18n_vi.json");
    std::fs::write(out_dir.join("i18n_vi.json"), &i18n_bytes).expect("Failed to write i18n_vi.json");

    let copied = copy_referenced_assets(&idx.comps, assets_dir, &out_dir.join("assets"));
    println!(
        "📦 Exported {} ({} comps, {} KB comps.json, {} KB i18n_vi.json, {} referenced icons) in {}ms",
        out_dir.display(),
        idx.comps.len(),
        json_bytes.len() / 1024,
        i18n_bytes.len() / 1024,
        copied,
        idx.load_ms
    );
}

#[tokio::main]
async fn main() {
    let data_dir = resolve_data_dir();
    let assets_dir = resolve_assets_dir();

    let args: Vec<String> = std::env::args().collect();
    if args.len() >= 3 && args[1] == "--export" {
        export_static_dist(FsPath::new(&args[2]), &data_dir, &assets_dir);
        return;
    }

    let initial_index = build_index(&data_dir, &assets_dir).expect("Failed to load initial TFT data");
    println!(
        "⚡ TFTAcademy Lite loaded {} comps in {}ms from {} (assets: {})",
        initial_index.comps.len(),
        initial_index.load_ms,
        data_dir.display(),
        assets_dir.display()
    );

    let state = Arc::new(AppState {
        data_dir,
        assets_dir: assets_dir.clone(),
        index: RwLock::new(Arc::new(initial_index)),
    });

    let assets_service = ServeDir::new(assets_dir);

    let app = Router::new()
        .route("/", get(serve_index))
        .route("/i18n_vi.json", get(get_i18n_vi))
        .route("/api/comps", get(get_comps))
        .route("/api/comps/:slug", get(get_comp_by_slug))
        .route("/api/reload", post(reload_data))
        .route("/health", get(health))
        .nest_service(
            "/assets",
            tower::ServiceBuilder::new()
                .layer(SetResponseHeaderLayer::if_not_present(
                    CACHE_CONTROL,
                    HeaderValue::from_static("public, max-age=604800, immutable"),
                ))
                .service(assets_service),
        )
        .layer(CompressionLayer::new())
        .with_state(state);

    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|p| p.parse().ok())
        .unwrap_or(3000);
    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    println!("🚀 Listening on http://{}", addr);

    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app)
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await
        .unwrap();
}
