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

const INDEX_HTML_SHELL: &str = include_str!("index.html");
const STYLES_CSS: &str = include_str!("styles.css");
const CORE_JS: &str = include_str!("core.js");
const I18N_JS: &str = include_str!("i18n.js");
const BOARD_JS: &str = include_str!("board.js");
const EXPERIMENTS_JS: &str = include_str!("experiments.js");
const PATCHNOTES_JS: &str = include_str!("patchnotes.js");
const PAGES_JS: &str = include_str!("pages.js");
const MODALS_JS: &str = include_str!("modals.js");
const APP_JS: &str = include_str!("app.js");

fn build_index_html() -> String {
    let app_js = [CORE_JS, I18N_JS, BOARD_JS, EXPERIMENTS_JS, PATCHNOTES_JS, PAGES_JS, MODALS_JS, APP_JS].join("\n");
    INDEX_HTML_SHELL
        .replace("/*__APP_CSS__*/", STYLES_CSS)
        .replace("/*__APP_JS__*/", &app_js)
}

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
    #[serde(default)]
    sub_tier: Option<String>,
    #[serde(default)]
    display_index: Option<u32>,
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
    level_up_units: Vec<RawUpgradeSlot>,
    #[serde(default)]
    max_cap: Vec<RawUpgradeSlot>,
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
    #[serde(default)]
    is_addon: bool,
}

#[derive(Debug, Deserialize)]
struct RawAddonComps {
    #[serde(default)]
    comps: Vec<RawComp>,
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
struct RawUpgradeSlot {
    unit: String,
    #[serde(default)]
    level: Option<u8>,
    #[serde(default = "default_stars")]
    stars: u8,
    #[serde(default)]
    items: Vec<String>,
    #[serde(default)]
    predecessors: Vec<String>,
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
    non_shop_units: Vec<RawCatalogNonShopUnit>,
    #[serde(default)]
    traits: Vec<RawCatalogTrait>,
    #[serde(default)]
    items: Vec<RawCatalogItem>,
    #[serde(default)]
    augments: Vec<RawCatalogAugment>,
}

#[derive(Debug, Deserialize)]
struct RawCatalogNonShopUnit {
    id: String,
    #[serde(default)]
    name: String,
    #[serde(default)]
    name_vi: String,
}

#[derive(Debug, Deserialize)]
struct RawCatalogItem {
    id: String,
    name: String,
    #[serde(default)]
    name_vi: String,
}

#[derive(Debug, Deserialize)]
struct RawCatalogAugment {
    id: String,
    name: String,
    #[serde(default)]
    name_vi: String,
    #[serde(default)]
    rarity: String,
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
    name_vi: String,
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
struct EnrichedUpgradeUnit {
    unit: String,
    display_name: String,
    icon: Option<String>,
    cost: u8,
    stars: u8,
    #[serde(skip_serializing_if = "Option::is_none")]
    level: Option<u8>,
    items: Vec<EnrichedItem>,
    predecessors: Vec<EnrichedEarlyUnit>,
    is_unlock: bool,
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

// ---------------------------------------------------------------------------
// Positioning Playbook & Live Tricks models
// ---------------------------------------------------------------------------

#[derive(Debug, Deserialize, Default)]
struct RawPositioningPlaybook {
    #[serde(default)]
    version: String,
    #[serde(default)]
    updated_at: String,
    #[serde(default)]
    patterns: Vec<RawPosPattern>,
}

#[derive(Debug, Deserialize)]
struct RawPosPattern {
    id: String,
    #[serde(default)]
    category: String,
    #[serde(default)]
    timing: String,
    #[serde(default)]
    badge: String,
    #[serde(default)]
    icon_unit: String,
    #[serde(default)]
    board_mode: String,
    en: RawPosLocale,
    vi: RawPosLocale,
    #[serde(default)]
    tokens: Vec<RawPosToken>,
    #[serde(default)]
    zones: Vec<PosZone>,
    #[serde(default)]
    arrows: Vec<PosArrow>,
    #[serde(default)]
    match_rules: RawPosRuleSet,
    #[serde(default)]
    counter_target_rules: RawPosRuleSet,
}

#[derive(Debug, Clone, Deserialize, Serialize, Default)]
struct RawPosLocale {
    #[serde(default)]
    title: String,
    #[serde(default)]
    subtitle: String,
    #[serde(default)]
    when: String,
    #[serde(default)]
    do_list: Vec<String>,
    #[serde(default)]
    avoid: String,
}

#[derive(Debug, Deserialize)]
struct RawPosToken {
    side: String,
    row: u8,
    col: u8,
    role: String,
    #[serde(default)]
    unit: String,
    #[serde(default)]
    label_en: String,
    #[serde(default)]
    label_vi: String,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
struct PosZone {
    row: u8,
    col: u8,
    kind: String,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
struct PosArrow {
    from: [u8; 2],
    to: [u8; 2],
    #[serde(default, skip_serializing_if = "Option::is_none")]
    via: Option<[u8; 2]>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    waypoints: Vec<[u8; 2]>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    curve: Option<String>,
    kind: String,
}

#[derive(Debug, Deserialize, Default)]
struct RawPosRuleSet {
    #[serde(default)]
    any_units: Vec<String>,
    #[serde(default)]
    any_traits: Vec<String>,
    #[serde(default)]
    any_main_champions: Vec<String>,
    #[serde(default)]
    any_styles: Vec<String>,
    #[serde(default)]
    solo_frontline: bool,
}

#[derive(Debug, Deserialize, Default)]
struct RawDataTftFile {
    #[serde(default)]
    tips: Vec<RawDataTftTip>,
}

#[derive(Debug, Deserialize)]
struct RawDataTftTip {
    id: u64,
    #[serde(default)]
    types: Vec<String>,
    #[serde(default)]
    labels: Vec<RawDataTftLabel>,
    #[serde(default)]
    description: String,
    #[serde(default)]
    update_time: String,
}

#[derive(Debug, Deserialize)]
struct RawDataTftLabel {
    #[serde(rename = "type", default)]
    kind: String,
    #[serde(default)]
    name: String,
}

#[derive(Debug, Clone, Serialize)]
struct CompRefChip {
    slug: String,
    name: String,
    tier: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    sub_tier: Option<String>,
    icon: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
struct CompPosRef {
    id: String,
    badge: String,
    category: String,
    relation: String, // "apply" | "watch_out"
    title_en: String,
    title_vi: String,
}

#[derive(Debug, Clone, Serialize)]
struct EnrichedPosToken {
    side: String,
    row: u8,
    col: u8,
    role: String,
    unit: String,
    display_name: String,
    icon: Option<String>,
    cost: u8,
    label_en: String,
    label_vi: String,
}

#[derive(Debug, Clone, Serialize)]
struct EnrichedPosPattern {
    id: String,
    category: String,
    timing: String,
    badge: String,
    icon: Option<String>,
    board_mode: String,
    en: RawPosLocale,
    vi: RawPosLocale,
    tokens: Vec<EnrichedPosToken>,
    zones: Vec<PosZone>,
    arrows: Vec<PosArrow>,
    matched_comps: Vec<CompRefChip>,
    countered_comps: Vec<CompRefChip>,
}

#[derive(Debug, Clone, Serialize)]
struct EnrichedTipLabel {
    kind: String,
    name: String,
    icon: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
struct EnrichedLivePosTip {
    id: u64,
    types: Vec<String>,
    labels: Vec<EnrichedTipLabel>,
    description: String,
    description_vi: String,
    update_time: String,
    matched_comps: Vec<CompRefChip>,
}

#[derive(Debug, Clone, Serialize, Default)]
struct PositioningResponse {
    version: String,
    updated_at: String,
    total_patterns: usize,
    patterns: Vec<EnrichedPosPattern>,
    live_tips: Vec<EnrichedLivePosTip>,
    general_tips: Vec<EnrichedLivePosTip>,
    mechanics_addon: serde_json::Value,
}

#[derive(Debug, Clone, Serialize)]
struct EnrichedComp {
    id: String,
    slug: String,
    name: String,
    tier: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    sub_tier: Option<String>,
    #[serde(skip_serializing)]
    display_index: Option<u32>,
    rank: Option<u32>,
    style: String,
    difficulty: String,
    main_champion: String,
    early_comp: Vec<EnrichedEarlyUnit>,
    final_comp: Vec<EnrichedUnit>,
    level_up_units: Vec<EnrichedUpgradeUnit>,
    max_cap: Vec<EnrichedUpgradeUnit>,
    alt_builds: Vec<EnrichedAltBuild>,
    augments: Vec<EnrichedAugment>,
    augment_types: Vec<String>,
    augments_tip: String,
    tips: Vec<StageTip>,
    updated: String,
    url: String,
    team_code: String,
    traits: Vec<TraitSummary>,
    positioning_refs: Vec<CompPosRef>,
    #[serde(default, skip_serializing_if = "is_false")]
    is_addon: bool,
    #[serde(skip_serializing)]
    search_blob: String,
}

fn is_false(b: &bool) -> bool {
    !*b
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
    positioning: PositioningResponse,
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

fn strip_api_prefix(raw: &str) -> &str {
    let s = raw.trim();
    for pref in [
        "TFT19_Augment_",
        "TFT_Augment_",
        "TFT19_Item_",
        "TFT_Item_",
        "DA_19_",
        "TFT19_",
        "DA_",
    ] {
        if let Some(rest) = s.strip_prefix(pref) {
            return rest;
        }
    }
    s
}

fn lookup_asset(map: &HashMap<String, String>, candidates: &[&str]) -> Option<String> {
    for raw in candidates {
        if raw.trim().is_empty() {
            continue;
        }
        let low = raw.trim().to_lowercase();
        if let Some(rel) = map.get(&low) {
            return Some(format!("/assets/{}", rel));
        }
        let sk = slug_key(&low);
        if let Some(rel) = map.get(&sk) {
            return Some(format!("/assets/{}", rel));
        }
        let stripped = low
            .replace("da_19_", "")
            .replace("da_", "")
            .replace("tft19_augment_", "")
            .replace("tft_augment_", "")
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
        "demonvision_infernalidol"
        | "tft19_demonvision_infernalidol"
        | "demonvision_infernal idol" => "infernal idol".to_string(),
        "tft19_maracas" => "maracas".to_string(),
        "tft19_ukelele" | "ukulele" | "tft19_ukulele" => "ukelele".to_string(),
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
    let mut academy: RawTftAcademy = serde_json::from_str(&academy_raw)
        .map_err(|e| format!("Failed to parse {}: {}", academy_path.display(), e))?;

    let addon_path = data_dir.join("addon_comps.json");
    if addon_path.exists() {
        if let Ok(addon_raw) = std::fs::read_to_string(&addon_path) {
            if let Ok(addon) = serde_json::from_str::<RawAddonComps>(&addon_raw) {
                for mut c in addon.comps {
                    c.is_addon = true;
                    academy.comps.push(c);
                }
            }
        }
    }

    let manifest: AssetManifest = std::fs::read_to_string(assets_dir.join("manifest.json"))
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default();

    let mut champ_map: HashMap<String, Arc<ChampMeta>> = HashMap::new();
    let mut non_shop_map: HashMap<String, (String, String, String)> = HashMap::new();
    let mut trait_map: HashMap<String, RawCatalogTrait> = HashMap::new();
    let mut trait_alias_map: HashMap<String, (String, String, String)> = HashMap::new();
    let mut item_alias_map: HashMap<String, (String, String, String)> = HashMap::new();
    let mut aug_alias_map: HashMap<String, (String, String, String)> = HashMap::new();

    let catalog_path = data_dir.join("live_catalog.json");
    if catalog_path.exists() {
        if let Ok(cat_raw) = std::fs::read_to_string(&catalog_path) {
            if let Ok(cat) = serde_json::from_str::<RawCatalog>(&cat_raw) {
                for t in cat.traits {
                    let stripped = strip_api_prefix(&t.id);
                    let no19 = stripped.strip_suffix("19").unwrap_or(stripped);
                    let triple = (t.id.clone(), t.name.clone(), t.name_vi.clone());
                    for k in [
                        t.id.to_lowercase(),
                        stripped.to_lowercase(),
                        no19.to_lowercase(),
                        t.name.to_lowercase(),
                        slug_key(&t.id),
                        slug_key(stripped),
                        slug_key(no19),
                        slug_key(&t.name),
                    ] {
                        if !k.is_empty() {
                            trait_alias_map.entry(k).or_insert_with(|| triple.clone());
                        }
                    }
                    trait_map.insert(t.id.clone(), t);
                }
                for it in cat.items {
                    let stripped = strip_api_prefix(&it.id);
                    let no19 = stripped.strip_suffix("19").unwrap_or(stripped);
                    let triple = (it.id.clone(), it.name.clone(), it.name_vi.clone());
                    for k in [
                        it.id.to_lowercase(),
                        stripped.to_lowercase(),
                        no19.to_lowercase(),
                        it.name.to_lowercase(),
                        slug_key(&it.id),
                        slug_key(stripped),
                        slug_key(no19),
                        slug_key(&it.name),
                    ] {
                        if !k.is_empty() {
                            item_alias_map.entry(k).or_insert_with(|| triple.clone());
                        }
                    }
                }
                for aug in cat.augments {
                    let stripped = strip_api_prefix(&aug.id);
                    let no19 = stripped.strip_suffix("19").unwrap_or(stripped);
                    let rar = aug.rarity.trim().to_lowercase();
                    let triple = (aug.id.clone(), aug.name.clone(), aug.name_vi.clone());
                    // Insert rarity-qualified keys first so Gold/Silver variants never collide
                    if !rar.is_empty() {
                        for k in [
                            format!("{}_{}", stripped.to_lowercase(), rar),
                            format!("{}{}", stripped.to_lowercase(), rar),
                            format!("{}_{}", slug_key(stripped), rar),
                            format!("{}{}", slug_key(stripped), rar),
                        ] {
                            aug_alias_map.insert(k, triple.clone());
                        }
                    }
                    for k in [
                        aug.id.to_lowercase(),
                        stripped.to_lowercase(),
                        no19.to_lowercase(),
                        aug.name.to_lowercase(),
                        slug_key(&aug.id),
                        slug_key(stripped),
                        slug_key(no19),
                        slug_key(&aug.name),
                    ] {
                        if !k.is_empty() {
                            aug_alias_map.entry(k).or_insert_with(|| triple.clone());
                        }
                    }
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
                for u in cat.non_shop_units {
                    if u.name.trim().is_empty() {
                        continue;
                    }
                    let stripped = strip_api_prefix(&u.id);
                    let no19 = stripped.strip_suffix("19").unwrap_or(stripped);
                    let triple = (u.id.clone(), u.name.clone(), u.name_vi.clone());
                    for k in [
                        u.id.to_lowercase(),
                        stripped.to_lowercase(),
                        no19.to_lowercase(),
                        u.name.to_lowercase(),
                        slug_key(&u.id),
                        slug_key(stripped),
                        slug_key(no19),
                        slug_key(&u.name),
                    ] {
                        if !k.is_empty() && !champ_map.contains_key(&k) {
                            non_shop_map.entry(k).or_insert_with(|| triple.clone());
                        }
                    }
                }
            }
        }
    }

    let resolve_item = |raw_item: &str| -> EnrichedItem {
        let low = raw_item.trim().to_lowercase();
        let sk = slug_key(&low);
        if let Some((cid, cname, _)) = item_alias_map.get(&low).or_else(|| item_alias_map.get(&sk)) {
            let icon = lookup_asset(&manifest.items, &[raw_item, cid, cname]);
            EnrichedItem {
                name: cname.clone(),
                icon,
            }
        } else {
            let pretty = prettify_token(raw_item);
            let icon = lookup_asset(&manifest.items, &[raw_item, &pretty]);
            EnrichedItem { name: pretty, icon }
        }
    };

    let resolve_upgrade_list = |slots: Vec<RawUpgradeSlot>| -> Vec<EnrichedUpgradeUnit> {
        slots
            .into_iter()
            .map(|sl| {
                let key = normalize_unit_key(&sl.unit);
                let meta = champ_map
                    .get(&key)
                    .or_else(|| champ_map.get(&key.replace([' ', '\'', '.'], "")));
                let (display_name, cost, is_unlock) = meta
                    .map(|m| (m.name.clone(), m.cost, m.is_unlock))
                    .unwrap_or_else(|| (prettify_token(&sl.unit), 0, false));
                let icon = lookup_asset(&manifest.champions, &[&display_name, &sl.unit]);
                let items = sl.items.iter().map(|it| resolve_item(it)).collect();
                let predecessors = sl
                    .predecessors
                    .into_iter()
                    .map(|p| {
                        let pk = normalize_unit_key(&p);
                        let pmeta = champ_map
                            .get(&pk)
                            .or_else(|| champ_map.get(&pk.replace([' ', '\'', '.'], "")));
                        let pname = pmeta.map(|m| m.name.clone()).unwrap_or_else(|| prettify_token(&p));
                        let picon = lookup_asset(&manifest.champions, &[&pname, &p]);
                        EnrichedEarlyUnit {
                            name: pname,
                            icon: picon,
                            cost: pmeta.map(|m| m.cost).unwrap_or(1),
                        }
                    })
                    .collect();
                EnrichedUpgradeUnit {
                    unit: sl.unit,
                    display_name,
                    icon,
                    cost,
                    stars: sl.stars,
                    level: sl.level,
                    items,
                    predecessors,
                    is_unlock,
                }
            })
            .collect()
    };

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
                        hex_slots.push(format!("{:03X}", code));
                    }
                }
                if !seen_units_for_traits.contains(&m.name) {
                    seen_units_for_traits.push(m.name.clone());
                    for tid in &m.trait_ids {
                        *trait_counts.entry(tid.clone()).or_insert(0) += 1;
                    }
                }
                (m.name.clone(), m.cost, m.is_unlock)
            } else if let Some((_, uname, _)) = non_shop_map
                .get(&key)
                .or_else(|| non_shop_map.get(&slug_key(&slot.unit)))
            {
                (uname.clone(), 0, false)
            } else {
                (prettify_token(&slot.unit), 0, false)
            };

            let items: Vec<EnrichedItem> = slot
                .items
                .iter()
                .map(|raw_item| resolve_item(raw_item))
                .collect();

            let icon = lookup_asset(&manifest.champions, &[&display_name, &slot.unit, &key]);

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

        let level_up_units = resolve_upgrade_list(raw.level_up_units);
        let max_cap = resolve_upgrade_list(raw.max_cap);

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
                    items: ab.items.iter().map(|raw_item| resolve_item(raw_item)).collect(),
                }
            })
            .collect();

        let augments: Vec<EnrichedAugment> = raw
            .augments
            .into_iter()
            .map(|raw_aug| {
                let low = raw_aug.trim().to_lowercase();
                let sk = slug_key(&low);
                if let Some((aid, aname, _)) = aug_alias_map.get(&low).or_else(|| aug_alias_map.get(&sk)) {
                    let icon = lookup_asset(&manifest.augments, &[&raw_aug, aid, aname]);
                    EnrichedAugment {
                        name: aname.clone(),
                        icon,
                    }
                } else {
                    let pretty = prettify_token(&raw_aug);
                    let icon = lookup_asset(&manifest.augments, &[&raw_aug, &pretty]);
                    EnrichedAugment { name: pretty, icon }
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
            sub_tier: raw.sub_tier,
            display_index: raw.display_index,
            rank: raw.rank,
            style: raw.style,
            difficulty: raw.difficulty,
            main_champion: raw.main_champion,
            early_comp,
            final_comp,
            level_up_units,
            max_cap,
            alt_builds,
            augments,
            augment_types: raw.augment_types,
            augments_tip: raw.augments_tip.unwrap_or_default(),
            tips,
            updated: raw.updated,
            url: raw.url,
            team_code,
            traits,
            positioning_refs: Vec::new(),
            is_addon: raw.is_addon,
            search_blob,
        });
    }

    comps.sort_by(|a, b| {
        tier_sort_weight(&a.tier)
            .cmp(&tier_sort_weight(&b.tier))
            .then_with(|| {
                let wa = a.sub_tier.as_deref().map(tier_sort_weight).unwrap_or(99);
                let wb = b.sub_tier.as_deref().map(tier_sort_weight).unwrap_or(99);
                wa.cmp(&wb)
            })
            .then_with(|| a.display_index.unwrap_or(9999).cmp(&b.display_index.unwrap_or(9999)))
            .then_with(|| a.rank.unwrap_or(999).cmp(&b.rank.unwrap_or(999)))
            .then_with(|| a.name.cmp(&b.name))
    });

    let positioning = build_positioning(
        data_dir,
        &manifest,
        &champ_map,
        &non_shop_map,
        &trait_alias_map,
        &item_alias_map,
        &aug_alias_map,
        &mut comps,
    );

    let mut by_slug = HashMap::with_capacity(comps.len());
    for (idx, c) in comps.iter().enumerate() {
        by_slug.insert(c.slug.clone(), idx);
    }

    let i18n_vi = build_i18n_vi(
        data_dir,
        &comps,
        &positioning,
        &non_shop_map,
        &trait_alias_map,
        &item_alias_map,
        &aug_alias_map,
    );
    let load_ms = started.elapsed().as_millis();

    Ok(AppIndex {
        source: academy.source,
        scraped_at: academy.scraped_at,
        set: academy.set,
        comps,
        by_slug,
        positioning,
        i18n_vi,
        load_ms,
    })
}

// ---------------------------------------------------------------------------
// Positioning Playbook & Cross-Reference Builder
// ---------------------------------------------------------------------------

fn comp_chip(c: &EnrichedComp) -> CompRefChip {
    let mk = normalize_unit_key(&c.main_champion);
    let icon = c
        .final_comp
        .iter()
        .find(|u| normalize_unit_key(&u.unit) == mk || normalize_unit_key(&u.display_name) == mk)
        .and_then(|u| u.icon.clone())
        .or_else(|| c.final_comp.iter().find_map(|u| u.icon.clone()));
    CompRefChip {
        slug: c.slug.clone(),
        name: c.name.clone(),
        tier: c.tier.clone(),
        sub_tier: c.sub_tier.clone(),
        icon,
    }
}

fn matches_rule_set(c: &EnrichedComp, rules: &RawPosRuleSet) -> bool {
    if rules.solo_frontline {
        let mut r0 = 0usize;
        let mut r1 = 0usize;
        for u in &c.final_comp {
            if u.cost == 0 {
                continue;
            }
            if let Some(bi) = u.board_index {
                if bi < 7 {
                    r0 += 1;
                } else if bi < 14 {
                    r1 += 1;
                }
            }
        }
        if r0 == 1 && r1 == 0 {
            return true;
        }
    }

    if !rules.any_traits.is_empty()
        && c.traits.iter().any(|tr| {
            tr.active_tier > 0
                && rules
                    .any_traits
                    .iter()
                    .any(|rt| rt.eq_ignore_ascii_case(&tr.name))
        })
    {
        return true;
    }

    if !rules.any_units.is_empty()
        && c.final_comp.iter().any(|u| {
            let uk = normalize_unit_key(&u.unit);
            let dk = normalize_unit_key(&u.display_name);
            rules.any_units.iter().any(|ru| {
                let rk = normalize_unit_key(ru);
                rk == uk || rk == dk
            })
        })
    {
        return true;
    }

    if !rules.any_main_champions.is_empty() {
        let mk = normalize_unit_key(&c.main_champion);
        if !mk.is_empty()
            && rules
                .any_main_champions
                .iter()
                .any(|rm| normalize_unit_key(rm) == mk)
        {
            return true;
        }
    }

    if !rules.any_styles.is_empty()
        && rules
            .any_styles
            .iter()
            .any(|rs| rs.eq_ignore_ascii_case(&c.style))
    {
        return true;
    }

    false
}

fn build_positioning(
    data_dir: &FsPath,
    manifest: &AssetManifest,
    champ_map: &HashMap<String, Arc<ChampMeta>>,
    non_shop_map: &HashMap<String, (String, String, String)>,
    trait_alias_map: &HashMap<String, (String, String, String)>,
    item_alias_map: &HashMap<String, (String, String, String)>,
    aug_alias_map: &HashMap<String, (String, String, String)>,
    comps: &mut [EnrichedComp],
) -> PositioningResponse {
    let translations: RawTranslations =
        std::fs::read_to_string(data_dir.join("translations_vi.json"))
            .ok()
            .and_then(|s| serde_json::from_str(&s).ok())
            .unwrap_or_default();

    let pb_path = data_dir.join("positioning_playbook.json");
    let raw_pb: RawPositioningPlaybook = std::fs::read_to_string(&pb_path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default();

    let mut patterns: Vec<EnrichedPosPattern> = Vec::with_capacity(raw_pb.patterns.len());

    for pat in raw_pb.patterns {
        let icon_key = normalize_unit_key(&pat.icon_unit);
        let icon_disp = champ_map
            .get(&icon_key)
            .or_else(|| champ_map.get(&icon_key.replace([' ', '\'', '.'], "")))
            .map(|m| m.name.clone())
            .unwrap_or_else(|| pat.icon_unit.clone());
        let icon = lookup_asset(&manifest.champions, &[&icon_disp, &pat.icon_unit]);

        let tokens: Vec<EnrichedPosToken> = pat
            .tokens
            .into_iter()
            .map(|tk| {
                let uk = normalize_unit_key(&tk.unit);
                let meta = champ_map
                    .get(&uk)
                    .or_else(|| champ_map.get(&uk.replace([' ', '\'', '.'], "")));
                let (display_name, cost) = if let Some(m) = meta {
                    (m.name.clone(), m.cost)
                } else if let Some((_, uname, _)) = non_shop_map
                    .get(&uk)
                    .or_else(|| non_shop_map.get(&slug_key(&tk.unit)))
                {
                    (uname.clone(), 0)
                } else {
                    (prettify_token(&tk.unit), 0)
                };
                let t_icon = if tk.unit.is_empty() {
                    None
                } else {
                    lookup_asset(&manifest.champions, &[&display_name, &tk.unit, &uk])
                };
                EnrichedPosToken {
                    side: tk.side,
                    row: tk.row,
                    col: tk.col,
                    role: tk.role,
                    unit: tk.unit,
                    display_name,
                    icon: t_icon,
                    cost,
                    label_en: tk.label_en,
                    label_vi: tk.label_vi,
                }
            })
            .collect();

        let mut matched_comps: Vec<CompRefChip> = Vec::new();
        let mut countered_comps: Vec<CompRefChip> = Vec::new();

        for c in comps.iter_mut() {
            let is_apply = matches_rule_set(c, &pat.match_rules);
            let is_countered = matches_rule_set(c, &pat.counter_target_rules);

            if is_apply {
                matched_comps.push(comp_chip(c));
                c.positioning_refs.push(CompPosRef {
                    id: pat.id.clone(),
                    badge: pat.badge.clone(),
                    category: pat.category.clone(),
                    relation: "apply".to_string(),
                    title_en: pat.en.title.clone(),
                    title_vi: pat.vi.title.clone(),
                });
            } else if is_countered {
                countered_comps.push(comp_chip(c));
                c.positioning_refs.push(CompPosRef {
                    id: pat.id.clone(),
                    badge: pat.badge.clone(),
                    category: pat.category.clone(),
                    relation: "watch_out".to_string(),
                    title_en: pat.en.title.clone(),
                    title_vi: pat.vi.title.clone(),
                });
            } else {
                // Still check countered even if is_apply was true so countered_comps list is complete
            }
            if is_apply && is_countered {
                countered_comps.push(comp_chip(c));
            }
        }

        patterns.push(EnrichedPosPattern {
            id: pat.id,
            category: pat.category,
            timing: pat.timing,
            badge: pat.badge,
            icon,
            board_mode: pat.board_mode,
            en: pat.en,
            vi: pat.vi,
            tokens,
            zones: pat.zones,
            arrows: pat.arrows,
            matched_comps,
            countered_comps,
        });
    }

    // Sort comp positioning_refs so set19_mechanic ("apply") comes first, then counter ("apply"), then "watch_out"
    for c in comps.iter_mut() {
        c.positioning_refs.sort_by_key(|r| match (r.relation.as_str(), r.category.as_str()) {
            ("apply", "set19_mechanic") => 0u8,
            ("apply", _) => 1u8,
            _ => 2u8,
        });
    }

    // Load DataTFT live tricks (all -> general_tips, "position" -> live_tips)
    let dt_path = data_dir.join("scraped_datatft.json");
    let raw_dt: RawDataTftFile = std::fs::read_to_string(&dt_path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default();

    let mut live_tips: Vec<EnrichedLivePosTip> = Vec::new();
    let mut general_tips: Vec<EnrichedLivePosTip> = Vec::new();
    for tip in raw_dt.tips {
        let is_position = tip.types.iter().any(|t| t.eq_ignore_ascii_case("position"));
        let desc = tip.description.trim().to_string();
        if desc.is_empty() {
            continue;
        }
        let desc_vi = translations
            .entries
            .get(&sha256_prefix16(&desc))
            .cloned()
            .unwrap_or_else(|| desc.clone());

        let mut labels: Vec<EnrichedTipLabel> = Vec::new();
        let mut label_slugs: Vec<String> = Vec::new();
        for lb in tip.labels {
            let low = lb.name.trim().to_lowercase();
            let sk = slug_key(&low);
            let uk = normalize_unit_key(&lb.name);
            let (disp, icon) = if let Some(m) = champ_map
                .get(&uk)
                .or_else(|| champ_map.get(&uk.replace([' ', '\'', '.'], "")))
            {
                let ic = lookup_asset(&manifest.champions, &[&m.name, &lb.name]);
                (m.name.clone(), ic)
            } else if let Some((tid, tname, _)) =
                trait_alias_map.get(&low).or_else(|| trait_alias_map.get(&sk))
            {
                let ic = lookup_asset(&manifest.traits, &[tid, tname, &lb.name]);
                (tname.clone(), ic)
            } else if let Some((aid, aname, _)) =
                aug_alias_map.get(&low).or_else(|| aug_alias_map.get(&sk))
            {
                let ic = lookup_asset(&manifest.augments, &[aid, aname, &lb.name]);
                (aname.clone(), ic)
            } else if let Some((iid, iname, _)) =
                item_alias_map.get(&low).or_else(|| item_alias_map.get(&sk))
            {
                let ic = lookup_asset(&manifest.items, &[iid, iname, &lb.name]);
                (iname.clone(), ic)
            } else {
                let pretty = prettify_token(&lb.name);
                let ic = lookup_asset(&manifest.champions, &[&pretty, &lb.name])
                    .or_else(|| lookup_asset(&manifest.augments, &[&lb.name, &pretty]))
                    .or_else(|| lookup_asset(&manifest.items, &[&lb.name, &pretty]))
                    .or_else(|| lookup_asset(&manifest.traits, &[&lb.name, &pretty]));
                (pretty, ic)
            };
            label_slugs.push(slug_key(&disp));
            label_slugs.push(slug_key(&lb.name));
            labels.push(EnrichedTipLabel {
                kind: lb.kind,
                name: disp,
                icon,
            });
        }

        let mut matched_comps: Vec<CompRefChip> = Vec::new();
        if !label_slugs.is_empty() {
            for c in comps.iter() {
                let hit = c.final_comp.iter().any(|u| {
                    let s1 = slug_key(&u.display_name);
                    let s2 = slug_key(&u.unit);
                    label_slugs.iter().any(|ls| !ls.is_empty() && (ls == &s1 || ls == &s2))
                        || u.items.iter().any(|it| {
                            let si = slug_key(&it.name);
                            label_slugs.iter().any(|ls| !ls.is_empty() && ls == &si)
                        })
                }) || c.augments.iter().any(|a| {
                    let sa = slug_key(&a.name);
                    label_slugs.iter().any(|ls| !ls.is_empty() && sa.contains(ls))
                }) || c.traits.iter().any(|tr| {
                    let st = slug_key(&tr.name);
                    label_slugs.iter().any(|ls| !ls.is_empty() && ls == &st)
                });
                if hit {
                    matched_comps.push(comp_chip(c));
                }
            }
        }

        let enriched = EnrichedLivePosTip {
            id: tip.id,
            types: tip.types,
            labels,
            description: desc,
            description_vi: desc_vi,
            update_time: tip.update_time,
            matched_comps,
        };
        if is_position {
            live_tips.push(enriched.clone());
        }
        general_tips.push(enriched);
    }

    // User-requested reference add-on; never merge into scraped DataTFT tips.
    let read_reference = |name: &str| -> serde_json::Value {
        let path = data_dir.join(name);
        let content = std::fs::read_to_string(&path)
            .unwrap_or_else(|e| panic!("Cannot read reference {}: {}", path.display(), e));
        serde_json::from_str(&content)
            .unwrap_or_else(|e| panic!("Invalid reference {}: {}", path.display(), e))
    };
    let catalog = read_reference("live_catalog.json");
    let schema = read_reference("set19_schema.json");
    let mechanics = read_reference("live_mechanics.json");
    let editorial = read_reference("addon_tips.json");
    let mut icon_keys = std::collections::HashSet::<String>::new();
    for tip in editorial["tips"].as_array().into_iter().flatten() {
        let refs = std::iter::once(tip["ref"].as_str()).chain(
            tip["versions"].as_array().into_iter().flatten().map(|v| v["ref"].as_str()));
        for reference in refs.flatten() {
            icon_keys.insert(reference.split(':').next_back().unwrap_or(reference).to_lowercase());
            let owner = &mechanics["loot_owners"][reference];
            if let Some(name) = owner["name"].as_str() { icon_keys.insert(name.to_lowercase()); }
            for table in owner["tables"].as_array().into_iter().flatten() {
                for outcome in table["outcomes"].as_array().into_iter().flatten() {
                    for item in outcome["items"].as_array().into_iter().flatten() {
                        for key in ["name", "api_name"] {
                            if let Some(name) = item[key].as_str() { icon_keys.insert(name.to_lowercase()); }
                        }
                    }
                }
            }
        }
    }
    let mut addon_icons = serde_json::Map::new();
    for (group, assets) in [("champions", &manifest.champions), ("items", &manifest.items),
                            ("traits", &manifest.traits), ("augments", &manifest.augments)] {
        for entry in catalog[group].as_array().into_iter().flatten() {
            let id = entry["id"].as_str().unwrap_or("");
            let name = entry["name"].as_str().unwrap_or("");
            if icon_keys.contains(&id.to_lowercase()) || icon_keys.contains(&name.to_lowercase()) {
                if let Some(icon) = lookup_asset(assets, &[id, name]) {
                    addon_icons.insert(id.to_lowercase(), serde_json::json!(icon));
                    addon_icons.insert(name.to_lowercase(), serde_json::json!(icon));
                }
            }
        }
    }
    let mechanics_addon = serde_json::json!({
        "icons": addon_icons,
        "tips": editorial["tips"],
        "synced_at": catalog["synced_at"],
        "mechanics_synced_at": mechanics["synced_at"],
        "patch": catalog["hotfix_patch"],
        "champions": catalog["champions"],
        "items": catalog["items"],
        "traits": catalog["traits"],
        "augments": catalog["augments"],
        "unlocks": schema["unlock_quests"],
        "core": schema["core_mechanics"],
        "quests": mechanics["prismatic_quests"],
        "loot": mechanics["loot_owners"],
        "tables": mechanics["trait_tables"],
        "cheat_codes": mechanics["cheat_code_family"],
        "selectors": mechanics["special_slot_choices"],
        "systems": mechanics["system_mechanics"]
    });

    PositioningResponse {
        mechanics_addon,
        version: raw_pb.version,
        updated_at: raw_pb.updated_at,
        total_patterns: patterns.len(),
        patterns,
        live_tips,
        general_tips,
    }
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

fn build_i18n_vi(
    data_dir: &FsPath,
    comps: &[EnrichedComp],
    positioning: &PositioningResponse,
    non_shop_map: &HashMap<String, (String, String, String)>,
    trait_alias_map: &HashMap<String, (String, String, String)>,
    item_alias_map: &HashMap<String, (String, String, String)>,
    aug_alias_map: &HashMap<String, (String, String, String)>,
) -> serde_json::Value {
    let entities: RawI18nEntities = std::fs::read_to_string(data_dir.join("i18n_entities_vi.json"))
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default();
    let translations: RawTranslations = std::fs::read_to_string(data_dir.join("translations_vi.json"))
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default();

    let resolve_vi = |primary: &HashMap<String, String>,
                      alias_map: &HashMap<String, (String, String, String)>,
                      name: &str|
     -> Option<String> {
        lookup_vi_entity(primary, name).or_else(|| {
            let low = name.trim().to_lowercase();
            let sk = slug_key(&low);
            alias_map
                .get(&low)
                .or_else(|| alias_map.get(&sk))
                .and_then(|(_, _, vi)| (!vi.is_empty()).then(|| vi.clone()))
        })
    };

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
                    .or_else(|| resolve_vi(&entities.champions, non_shop_map, &u.display_name))
                {
                    champ_out.insert(u.display_name.clone(), vi);
                }
            }
            for it in &u.items {
                if !item_out.contains_key(&it.name) {
                    if let Some(vi) = resolve_vi(&entities.items, item_alias_map, &it.name) {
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
        for up in c.level_up_units.iter().chain(c.max_cap.iter()) {
            if !champ_out.contains_key(&up.display_name) {
                if let Some(vi) = lookup_vi_entity(&entities.champions, &up.display_name)
                    .or_else(|| lookup_vi_entity(&entities.champions, &up.unit))
                {
                    champ_out.insert(up.display_name.clone(), vi);
                }
            }
            for pred in &up.predecessors {
                if !champ_out.contains_key(&pred.name) {
                    if let Some(vi) = lookup_vi_entity(&entities.champions, &pred.name) {
                        champ_out.insert(pred.name.clone(), vi);
                    }
                }
            }
            for it in &up.items {
                if !item_out.contains_key(&it.name) {
                    if let Some(vi) = resolve_vi(&entities.items, item_alias_map, &it.name) {
                        item_out.insert(it.name.clone(), vi);
                    }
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
                    if let Some(vi) = resolve_vi(&entities.items, item_alias_map, &it.name) {
                        item_out.insert(it.name.clone(), vi);
                    }
                }
            }
        }
        for tr in &c.traits {
            if !trait_out.contains_key(&tr.name) {
                if let Some(vi) = resolve_vi(&entities.traits, trait_alias_map, &tr.name) {
                    trait_out.insert(tr.name.clone(), vi);
                }
            }
        }
        for aug in &c.augments {
            if !aug_out.contains_key(&aug.name) {
                if let Some(vi) = resolve_vi(&entities.augments, aug_alias_map, &aug.name) {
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

    for pat in &positioning.patterns {
        for tk in &pat.tokens {
            if !tk.display_name.is_empty() && !champ_out.contains_key(&tk.display_name) {
                if let Some(vi) = lookup_vi_entity(&entities.champions, &tk.display_name)
                    .or_else(|| lookup_vi_entity(&entities.champions, &tk.unit))
                    .or_else(|| resolve_vi(&entities.champions, non_shop_map, &tk.display_name))
                {
                    champ_out.insert(tk.display_name.clone(), vi);
                }
            }
        }
    }
    for lt in &positioning.general_tips {
        for lb in &lt.labels {
            if let Some(vi) = lookup_vi_entity(&entities.champions, &lb.name) {
                champ_out.entry(lb.name.clone()).or_insert(vi);
            } else if let Some(vi) = resolve_vi(&entities.augments, aug_alias_map, &lb.name) {
                aug_out.entry(lb.name.clone()).or_insert(vi);
            } else if let Some(vi) = resolve_vi(&entities.items, item_alias_map, &lb.name) {
                item_out.entry(lb.name.clone()).or_insert(vi);
            } else if let Some(vi) = resolve_vi(&entities.traits, trait_alias_map, &lb.name) {
                trait_out.entry(lb.name.clone()).or_insert(vi);
            }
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

async fn serve_index() -> Html<String> {
    Html(build_index_html())
}

async fn get_i18n_vi(State(state): State<Arc<AppState>>) -> Json<serde_json::Value> {
    let idx = state.index.read().unwrap().clone();
    Json(idx.i18n_vi.clone())
}

async fn get_positioning(State(state): State<Arc<AppState>>) -> Json<PositioningResponse> {
    let idx = state.index.read().unwrap().clone();
    Json(idx.positioning.clone())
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

fn extract_inline_asset_paths(html: &str) -> Vec<String> {
    let mut out = Vec::new();
    let needle = "/assets/";
    let mut rest = html;
    while let Some(pos) = rest.find(needle) {
        let after = &rest[pos + needle.len()..];
        let end = after
            .find(|c: char| !(c.is_ascii_alphanumeric() || matches!(c, '_' | '-' | '.' | '/')))
            .unwrap_or(after.len());
        let rel = &after[..end];
        if rel.contains('.') && !rel.ends_with('/') {
            out.push(rel.to_string());
        }
        rest = &after[end..];
    }
    out
}

fn copy_referenced_assets(
    comps: &[EnrichedComp],
    positioning: &PositioningResponse,
    index_html: &str,
    assets_dir: &FsPath,
    out_assets: &FsPath,
) -> usize {
    let mut paths: std::collections::HashSet<String> = std::collections::HashSet::new();
    for rel in extract_inline_asset_paths(index_html) {
        paths.insert(rel);
    }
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
        for up in c.level_up_units.iter().chain(c.max_cap.iter()) {
            collect(&up.icon);
            for pred in &up.predecessors {
                collect(&pred.icon);
            }
            for it in &up.items {
                collect(&it.icon);
            }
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
    for pat in &positioning.patterns {
        collect(&pat.icon);
        for tk in &pat.tokens {
            collect(&tk.icon);
        }
    }
    for lt in &positioning.general_tips {
        for lb in &lt.labels {
            collect(&lb.icon);
        }
    }
    for icon in positioning.mechanics_addon["icons"].as_object().into_iter().flat_map(|m| m.values()) {
        collect(&icon.as_str().map(String::from));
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
    let manifest_file = assets_dir.join("manifest.json");
    if !manifest_file.exists() {
        panic!(
            "Refusing to export Web Lite: missing {}. Run `python3 scrapers/sync_assets.py` first!",
            manifest_file.display()
        );
    }
    let idx = build_index(data_dir, assets_dir).expect("Failed to load TFT data for export");
    std::fs::create_dir_all(out_dir).expect("Failed to create export dir");
    let index_html = build_index_html();
    std::fs::write(out_dir.join("index.html"), &index_html).expect("Failed to write index.html");

    let payload = CompsResponse {
        source: idx.source.clone(),
        scraped_at: idx.scraped_at.clone(),
        set: idx.set.clone(),
        total: idx.comps.len(),
        comps: idx.comps.clone(),
    };
    let json_bytes = serde_json::to_vec(&payload).expect("Failed to serialize comps.json");
    std::fs::write(out_dir.join("comps.json"), &json_bytes).expect("Failed to write comps.json");

    let pos_bytes =
        serde_json::to_vec(&idx.positioning).expect("Failed to serialize positioning.json");
    std::fs::write(out_dir.join("positioning.json"), &pos_bytes)
        .expect("Failed to write positioning.json");

    let i18n_bytes = serde_json::to_vec(&idx.i18n_vi).expect("Failed to serialize i18n_vi.json");
    std::fs::write(out_dir.join("i18n_vi.json"), &i18n_bytes).expect("Failed to write i18n_vi.json");

    let copied = copy_referenced_assets(
        &idx.comps,
        &idx.positioning,
        &index_html,
        assets_dir,
        &out_dir.join("assets"),
    );
    println!(
        "📦 Exported {} ({} comps, {} pos patterns, {} general tips, {} KB comps.json, {} KB positioning.json, {} KB i18n_vi.json, {} referenced icons) in {}ms",
        out_dir.display(),
        idx.comps.len(),
        idx.positioning.patterns.len(),
        idx.positioning.general_tips.len(),
        json_bytes.len() / 1024,
        pos_bytes.len() / 1024,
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
        .route("/positioning.json", get(get_positioning))
        .route("/api/positioning", get(get_positioning))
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
