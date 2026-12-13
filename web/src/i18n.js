const I18N = {
  en: {
    searchPh: "Search comp, unit, item, augment…",
    all: "All",
    allStyles: "All Styles",
    reload: "Reload",
    reloading: "Reloading…",
    reloaded: "Data reloaded",
    loading: "Loading…",
    compsCount: (n, t) => `${n} / ${t} comps`,
    empty: "No matching comps found.",
    copyCode: "Copy Code",
    copied: "Copied",
    copiedToast: c => `Copied Team Code: ${c.slice(0,14)}…`,
    copyPrompt: "Copy Team Planner Code:",
    guide: "Guide",
    source: "Source",
    addonBadge: "Add-on",
    addonHint: "Community / CN-KR Add-on (Not official TFTAcademy)",
    unlockable: "Unlockable Champion",
    tierXTitle: "Situational / Conditional Comps (ranked S/A/B/C)",
    situationalTier: st => `Situational • ${st} Tier`,
    positioning: "Positioning (4×7 Hex Board)",
    posBtn: "Positioning",
    advBtn: "Advanced Tips",
    ddPosTitle: "Positioning Tips",
    ddPosSub: "Patterns, 8×7 counters & position tricks",
    ddGenTitle: "General Tips",
    ddGenSub: "All DataTFT tricks: items, augments, units…",
    backToComps: "Back to Comps",
    expBtn: "Experiment",
    expHubTitle: "Experiment Lab — Deep-Dive Playbooks & Tech",
    expHubSub: "Interactive Set 19 strategy articles, econ engines, decision trees & tempo guides",
    searchExpPh: "Search experiments, tech, champions…",
    expBackHub: "Back to Experiment",
    expReadTime: m => `${m} min read`,
    expUpdated: "Updated",
    expEmpty: "No matching experiments found.",
    expCount: (n, t) => `${n} / ${t} articles`,
    patchBtn: "Patch Notes",
    patchHubTitle: "Patch Notes Blog — Set 19 Updates",
    patchHubSub: "Visual patch breakdowns, stat deltas, trait breakpoints & meta impact analysis",
    searchPatchPh: "Search patch, champion, trait, augment…",
    patchBackHub: "Back to Patch Notes",
    patchEmpty: "No matching patch notes found.",
    patchCount: (n, t) => `${n} / ${t} patches`,
    genTipsTitle: "General Tips & Set 19 Reference",
    genTipsSub: "Live mechanics, bugfixes, item/augment interactions & comp synergies",
    searchTipsPh: "Search tips, units, items, augments…",
    searchPosPh: "Search positioning patterns or tricks…",
    tipsCount: (n, t) => `${n} / ${t} tips`,
    patternsCount: (n, t) => `${n} / ${t} patterns`,
    emptyTips: "No matching tips found.",
    tipTypes: {
      ALL: "All",
      augment: "Augment",
      item: "Item",
      unit: "Champion",
      trait: "Trait",
      position: "Position",
      other: "Other"
    },
    posHubTitle: "Positioning Playbook & Counter Setups",
    posHubSub: "Interactive Set 19 trait mechanics, 8×7 matchup counters & two-way comp references",
    posTabAll: "All Patterns",
    posTabCounter: "Matchup & Counters",
    posTabMech: "Set 19 Mechanics",
    posTabLive: "Live Tricks (DataTFT)",
    posCatCounter: "Counter Setup",
    posCatMech: "Set 19 Mechanic",
    posMirror: "Mirror L/R",
    posMirroredOn: "Mirrored (Flipped)",
    posBack: "Back",
    posAllTips: "All Positioning Tips",
    posApplyLabel: "Positioning Tips & Variants for This Comp",
    posWatchLabel: "Matchup Watch-Out (How Opponents Counter You)",
    posWatchPrefix: "Watch out:",
    posWhen: "When to Use",
    posDo: "How to Position",
    posAvoid: "Mistake to Avoid",
    posMatchedComps: "Comps Using This Setup",
    posCounteredComps: "Meta Comps Countered by This Setup",
    posEnemySide: "Enemy Board (Scout Target)",
    posAllySide: "Your Board (Counter Setup)",
    posLegendFocus: "Focus Fire",
    posLegendFlank: "Flank / Wrap Path",
    posLegendDanger: "Danger / Target Hex",
    posLegendBuff: "Spotlight / Buff Zone",
    timings: {
      all_stages: "All Stages",
      early_unlock: "Stage 2–3 / Unlock",
      stage4_plus: "Stage 4+ Scouting"
    },
    earlyOpener: "Early Opener (Stage 2–3)",
    levelUpAdd: "Level Up Additions (Lv 8 / 9 / 10)",
    levelTag: lv => lv ? `Lv ${lv}` : "Flex",
    flexUnits: "Flex Units",
    flexUnitsNote: "Flexible unit options; not necessarily late-game upgrades.",
    flexUnitOption: "Option",
    altBuilds: "Alt / Artifact Builds",
    augments: "Augments & Priority",
    augNotes: "Augment & Flex Notes",
    gameplan: "Gameplan & Tips",
    priority: n => `Priority #${n}`,
    styles: {},
    diffs: {},
    augTypes: { ECON: "Econ", ITEMS: "Items", COMBAT: "Combat", EMBLEM: "Emblem", HERO: "Hero" },
    stages: {}
  },
  vi: {
    searchPh: "Tìm đội hình, tướng, trang bị, lõi…",
    all: "Tất cả",
    allStyles: "Mọi lối chơi",
    reload: "Tải lại",
    reloading: "Đang tải…",
    reloaded: "Đã tải lại dữ liệu",
    loading: "Đang tải…",
    compsCount: (n, t) => `${n} / ${t} đội hình`,
    empty: "Không tìm thấy đội hình phù hợp.",
    copyCode: "Chép Mã",
    copied: "Đã chép",
    copiedToast: c => `Đã chép mã đội hình: ${c.slice(0,14)}…`,
    copyPrompt: "Sao chép mã Team Planner:",
    guide: "Chi tiết",
    source: "Nguồn",
    addonBadge: "Add-on",
    addonHint: "Bài Add-on (CN/KR — Không thuộc TFTAcademy)",
    unlockable: "Tướng mở khóa",
    tierXTitle: "Bài theo điều kiện triển khai (vẫn xếp hạng S/A/B/C)",
    situationalTier: st => `Điều kiện • Hạng ${st}`,
    positioning: "Xếp bài (Bàn cờ 4×7)",
    posBtn: "Mẹo Xếp Bài",
    advBtn: "Mẹo Nâng Cao",
    ddPosTitle: "Mẹo Xếp Bài",
    ddPosSub: "Sơ đồ đối vị 8×7, cơ chế ô & mẹo xếp bài",
    ddGenTitle: "Mẹo Nói Chung",
    ddGenSub: "Mẹo DataTFT & add-on cơ chế, mở khóa, phần thưởng",
    backToComps: "Quay lại Đội hình",
    expBtn: "Experiment",
    expHubTitle: "Experiment Lab — Cẩm Nang Chuyên Sâu & Tech",
    expHubSub: "Bài viết chiến thuật Set 19 tương tác: động cơ in tiền, cây quyết định xoay bài & nhịp độ thực chiến",
    searchExpPh: "Tìm bài viết, tech, tướng, cơ chế…",
    expBackHub: "Quay lại Experiment",
    expReadTime: m => `${m} phút đọc`,
    expUpdated: "Cập nhật",
    expEmpty: "Không tìm thấy bài viết phù hợp.",
    expCount: (n, t) => `${n} / ${t} bài viết`,
    patchBtn: "Bản Cập Nhật",
    patchHubTitle: "Patch Notes Blog — Cập Nhật Mùa 19",
    patchHubSub: "Phân tích trực quan thay đổi chỉ số, tộc/hệ, lõi nâng cấp & tác động meta",
    searchPatchPh: "Tìm bản vá, tướng, tộc/hệ, lõi…",
    patchBackHub: "Quay lại Bản Cập Nhật",
    patchEmpty: "Không tìm thấy bản cập nhật phù hợp.",
    patchCount: (n, t) => `${n} / ${t} bản vá`,
    genTipsTitle: "Mẹo Nói Chung & Tra Cứu Mùa 19",
    genTipsSub: "Tổng hợp mẹo tương tác trang bị, lõi nâng cấp, tướng, tộc/hệ & sửa lỗi thực chiến",
    searchTipsPh: "Tìm mẹo, tướng, trang bị, lõi…",
    searchPosPh: "Tìm mẫu xếp bài hoặc mẹo đối vị…",
    tipsCount: (n, t) => `${n} / ${t} mẹo`,
    patternsCount: (n, t) => `${n} / ${t} mẫu`,
    emptyTips: "Không tìm thấy mẹo phù hợp.",
    tipTypes: {
      ALL: "Tất cả",
      augment: "Lõi nâng cấp",
      item: "Trang bị",
      unit: "Tướng",
      trait: "Tộc/Hệ",
      position: "Xếp bài",
      other: "Khác"
    },
    posHubTitle: "Cẩm Nang Xếp Bài & Đối Vị Counter",
    posHubSub: "Cơ chế ô đặc thù Mùa 19, sơ đồ đối kháng 8×7 (Counter Solo Tank, Sát thủ, AOE) & tham chiếu đội hình 2 chiều",
    posTabAll: "Tất cả mẫu",
    posTabCounter: "Đối vị & Counter",
    posTabMech: "Cơ chế Mùa 19",
    posTabLive: "Mẹo Live (DataTFT)",
    posCatCounter: "Counter Thế Trận",
    posCatMech: "Cơ Chế Mùa 19",
    posMirror: "Lật Trái/Phải",
    posMirroredOn: "Đang lật góc",
    posBack: "Quay lại",
    posAllTips: "Tất cả mẹo xếp bài",
    posApplyLabel: "Mẹo Xếp Bài & Biến Thể Áp Dụng Cho Bài Này",
    posWatchLabel: "Điểm Yếu Thế Đứng (Cách Địch Xếp Bài Khắc Chế Bạn)",
    posWatchPrefix: "Coi chừng:",
    posWhen: "Khi nào áp dụng",
    posDo: "Cách xếp chi tiết",
    posAvoid: "Lỗi chí mạng cần tránh",
    posMatchedComps: "Đội hình áp dụng hiệu quả",
    posCounteredComps: "Đội hình địch trong Meta bị cách xếp này khắc chế",
    posEnemySide: "Sân Địch (Thế trận giả định)",
    posAllySide: "Sân Mình (Cách xếp đáp trả)",
    posLegendFocus: "Dồn sát thương",
    posLegendFlank: "Đường lách hông",
    posLegendDanger: "Ô nguy hiểm / Bị nhắm",
    posLegendBuff: "Ô Spotlight / Hào quang",
    timings: {
      all_stages: "Mọi giai đoạn",
      early_unlock: "Stage 2–3 / Mở khóa",
      stage4_plus: "Stage 4+ & Cuối trận"
    },
    earlyOpener: "Khung đầu trận (Stage 2–3)",
    levelUpAdd: "Bổ sung tướng khi lên cấp (Cấp 8 / 9 / 10)",
    levelTag: lv => lv ? `Cấp ${lv}` : "Linh hoạt",
    flexUnits: "Tướng linh hoạt (Flex Units)",
    flexUnitsNote: "Các lựa chọn tướng linh hoạt, không mặc định là nâng cấp cuối trận.",
    flexUnitOption: "Tùy chọn",
    altBuilds: "Trang bị thay thế / Tạo Tác",
    augments: "Lõi nâng cấp & Thứ tự ưu tiên",
    augNotes: "Ghi chú Lõi & Xoay bài",
    gameplan: "Lối chơi & Mẹo theo Stage",
    priority: n => `Ưu tiên #${n}`,
    styles: {
      "1-Cost Reroll": "Reroll 1 Vàng",
      "2-Cost Reroll": "Reroll 2 Vàng",
      "3-Cost Reroll": "Reroll 3 Vàng",
      "4-Cost Fast 8": "Fast 8 (4 Vàng)",
      "Fast 9": "Fast 9"
    },
    diffs: { EASY: "Dễ", MEDIUM: "Trung bình", HARD: "Khó" },
    augTypes: { ECON: "Kinh tế", ITEMS: "Trang bị", COMBAT: "Giao tranh", EMBLEM: "Ấn", HERO: "Anh hùng" },
    stages: { "Stage 2": "Giai đoạn 2", "Stage 3": "Giai đoạn 3", "Stage 4": "Giai đoạn 4" }
  }
};

function tUI(k){ return (I18N[lang]||I18N.en)[k]; }
function tMap(group, val){
  if(lang !== "vi") return val;
  return (I18N.vi[group] && I18N.vi[group][val]) || val;
}
function tEnt(kind, en){
  if(lang !== "vi" || !VI_DATA || !VI_DATA.entities || !VI_DATA.entities[kind]) return en;
  return VI_DATA.entities[kind][en] || en;
}
function tComp(c){
  if(lang !== "vi" || !VI_DATA || !VI_DATA.comps || !VI_DATA.comps[c.slug]){
    return { name: c.name, augments_tip: c.augments_tip, tips: c.tips };
  }
  const ov = VI_DATA.comps[c.slug];
  return {
    name: ov.name || c.name,
    augments_tip: ov.augments_tip || c.augments_tip,
    tips: (c.tips || []).map((t, i) => ({
      stage: tMap("stages", t.stage),
      tip: (ov.tips && ov.tips[i]) || t.tip
    }))
  };
}

async function ensureViData(){
  if(VI_DATA) return;
  const res = await fetch("/i18n_vi.json").catch(()=>null);
  if(res && res.ok) VI_DATA = await res.json();
}


function compChipName(slug, fallback){
  if(lang === "vi" && VI_DATA && VI_DATA.comps && VI_DATA.comps[slug] && VI_DATA.comps[slug].name){
    return VI_DATA.comps[slug].name;
  }
  return fallback;
}

