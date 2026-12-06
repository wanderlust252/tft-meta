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
        "akali (k/da)" | "akali k/da" | "kda akali" => "k/da akali".to_string(),
        "akali (true damage)" | "akali td" | "akali true damage" => "true damage akali".to_string(),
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

    let load_ms = started.elapsed().as_millis();

    Ok(AppIndex {
        source: academy.source,
        scraped_at: academy.scraped_at,
        set: academy.set,
        comps,
        by_slug,
        load_ms,
    })
}

// ---------------------------------------------------------------------------
// HTTP Handlers
// ---------------------------------------------------------------------------

async fn serve_index() -> Html<&'static str> {
    Html(INDEX_HTML)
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

    let copied = copy_referenced_assets(&idx.comps, assets_dir, &out_dir.join("assets"));
    println!(
        "📦 Exported {} ({} comps, {} KB JSON, {} referenced icons) in {}ms",
        out_dir.display(),
        idx.comps.len(),
        json_bytes.len() / 1024,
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
