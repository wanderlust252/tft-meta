/* Extensible Experiment Blog Hub Registry & Custom Interactive Article Renderers */

const EXP_UNITS = {
  Illaoi: { name: "Illaoi", cost: 2, icon: "/assets/champions/da_illaoi19.png" },
  Sona: { name: "Sona", cost: 7, icon: "/assets/champions/da_sona19.png" },
  Gnar: { name: "Gnar", cost: 1, icon: "/assets/champions/da_gnar19.png" },
  Olaf: { name: "Olaf", cost: 1, icon: "/assets/champions/da_olaf19.png" },
  Braum: { name: "Braum", cost: 3, icon: "/assets/champions/da_braum19.png" },
  Draven: { name: "Draven", cost: 3, icon: "/assets/champions/da_draven19.png" },
  Yorick: { name: "Yorick", cost: 4, icon: "/assets/champions/da_yorick19.png" },
  Vayne: { name: "Vayne", cost: 4, icon: "/assets/champions/da_vayne19.png" },
  Zac: { name: "Zac", cost: 4, icon: "/assets/champions/da_zac19.png" },
  Pyke: { name: "Pyke", cost: 5, icon: "/assets/champions/da_pyke19.png" },
  Yuumi: { name: "Yuumi", cost: 4, icon: "/assets/champions/da_yuumi19.png" },
  Swain: { name: "Swain", cost: 3, icon: "/assets/champions/da_swain19.png" },
  Galio: { name: "Galio", cost: 3, icon: "/assets/champions/da_galio19.png" },
  Lucian: { name: "Lucian", cost: 3, icon: "/assets/champions/da_lucian19.png" },
  Nunu: { name: "Nunu & Willump", cost: 2, icon: "/assets/champions/da_nunu19.png" },
  Mel: { name: "Mel", cost: 4, icon: "/assets/champions/da_mel19.png" },
  Rell: { name: "Rell", cost: 5, icon: "/assets/champions/da_rell19.png" },
  Taric: { name: "Taric", cost: 1, icon: "/assets/champions/da_taric19.png" },
  Zoe: { name: "Zoe", cost: 1, icon: "/assets/champions/da_zoe19.png" },
  Renekton: { name: "Renekton", cost: 2, icon: "/assets/champions/da_renekton19.png" },
  Graves: { name: "Graves", cost: 4, icon: "/assets/champions/da_graves19.png" },
  Taliyah: { name: "Taliyah", cost: 5, icon: "/assets/champions/da_taliyah19.png" },
  TwistedFate: { name: "Twisted Fate", cost: 5, icon: "/assets/champions/da_twistedfate19.png" },
  Jax: { name: "Jax", cost: 2, icon: "/assets/champions/da_jax19.png" },
  Kayle: { name: "Kayle", cost: 4, icon: "/assets/champions/da_kayle19.png" },
  Vi: { name: "Vi", cost: 5, icon: "/assets/champions/da_vi19.png" },
  Annie: { name: "Annie", cost: 2, icon: "/assets/champions/da_annie19.png" },
  Bard: { name: "Bard", cost: 3, icon: "/assets/champions/da_bard19.png" },
  Locke: { name: "Locke", cost: 4, icon: "/assets/champions/da_locke19.png" },
  Alistar: { name: "Alistar", cost: 4, icon: "/assets/champions/da_alistar19.png" },
  Aurora: { name: "Aurora", cost: 4, icon: "/assets/champions/da_aurora19.png" },
  KSante: { name: "K'Sante", cost: 3, icon: "/assets/champions/da_ksante19.png" },
  Malzahar: { name: "Malzahar", cost: 3, icon: "/assets/champions/da_malzahar19.png" },
  Viego: { name: "Viego", cost: 3, icon: "/assets/champions/da_viego19.png" },
  Leona: { name: "Leona", cost: 4, icon: "/assets/champions/da_leona19.png" },
  Yone: { name: "Yone", cost: 4, icon: "/assets/champions/da_yone19.png" },
  Ahri: { name: "Ahri", cost: 4, icon: "/assets/champions/da_ahri19.png" },
  Alune: { name: "Alune", cost: 4, icon: "/assets/champions/da_alune19.png" },
  Garen: { name: "Garen", cost: 4, icon: "/assets/champions/da_garen19.png" },
  DrMundo: { name: "Dr. Mundo", cost: 5, icon: "/assets/champions/da_drmundo19.png" },
  Jinx: { name: "Jinx", cost: 4, icon: "/assets/champions/da_jinx19.png" },
  Smeech: { name: "Smeech", cost: 7, icon: "/assets/champions/da_smeech19.png" },
  Rakan: { name: "Rakan", cost: 7, icon: "/assets/champions/da_rakan19.png" },
  Xayah: { name: "Xayah", cost: 4, icon: "/assets/champions/da_xayah19.png" },
  Wukong: { name: "Wukong", cost: 4, icon: "/assets/champions/da_wukong19.png" },
  Aphelios: { name: "Aphelios", cost: 5, icon: "/assets/champions/da_aphelios19.png" },
  Lulu: { name: "Lulu", cost: 2, icon: "/assets/champions/da_lulu19.png" },
  Seraphine: { name: "Seraphine", cost: 2, icon: "/assets/champions/da_seraphineindie19.png" },
  Kobuko: { name: "Kobuko", cost: 1, icon: "/assets/champions/da_kobuko19.png" },
  Ziggs: { name: "Ziggs", cost: 1, icon: "/assets/champions/da_ziggs19.png" },
  Sett: { name: "Sett", cost: 1, icon: "/assets/champions/da_sett19.png" },
  Kayn: { name: "Kayn", cost: 1, icon: "/assets/champions/da_kayn19.png" },
  Ezreal: { name: "Ezreal", cost: 2, icon: "/assets/champions/da_ezreal19.png" },
  Yunara: { name: "Yunara", cost: 1, icon: "/assets/champions/da_yunara19.png" },
  Senna: { name: "Senna", cost: 3, icon: "/assets/champions/da_senna19.png" }
};

const EXP_ITEMS = {
  Guinsoo: { name: "Guinsoo's Rageblade", icon: "/assets/items/da_guinsoosrageblade.png" },
  LastWhisper: { name: "Last Whisper", icon: "/assets/items/da_lastwhisper.png" },
  Evenshroud: { name: "Evenshroud", icon: "/assets/items/da_evenshroud.png" },
  Sunfire: { name: "Sunfire Cape", icon: "/assets/items/da_sunfirecape.png" },
  RedBuff: { name: "Red Buff", icon: "/assets/items/da_redbuff.png" },
  Shojin: { name: "Spear of Shojin", icon: "/assets/items/da_spearofshojin.png" },
  JG: { name: "Jeweled Gauntlet", icon: "/assets/items/da_jeweledgauntlet.png" },
  Ionic: { name: "Ionic Spark", icon: "/assets/items/da_ionicspark.png" },
  VoidStaff: { name: "Void Staff", icon: "/assets/items/da_voidstaff.png" },
  Gargoyle: { name: "Gargoyle Stoneplate", icon: "/assets/items/da_gargoylestoneplate.png" },
  Warmog: { name: "Warmog's Armor", icon: "/assets/items/da_warmogsarmor.png" },
  SpiritVisage: { name: "Spirit Visage", icon: "/assets/items/da_spiritvisage.png" },
  IE: { name: "Infinity Edge", icon: "/assets/items/da_infinityedge.png" },
  BlueBuff: { name: "Blue Buff", icon: "/assets/items/da_bluebuff.png" },
  Archangel: { name: "Archangel's Staff", icon: "/assets/items/da_archangelsstaff.png" },
  Sterak: { name: "Sterak's Gage", icon: "/assets/items/da_steraksgage.png" },
  Crownguard: { name: "Crownguard", icon: "/assets/items/da_crownguard.png" }
};

const ILLBEATS_DECISION_COMPS = [
  // TAB 1: Keep Illaoi 3*
  {
    tab: "keep",
    cat: "ad",
    name: "AD Juggs (Vayne)",
    badge_en: "AD / Guinsoo (Vayne + Zac + Pyke)",
    badge_vi: "AD / Cuồng Đao (Vayne + Zac + Pyke)",
    code: "024024473F63FA43F437442420405000TFTSet19",
    units: ["Gnar", "Olaf", "Braum", "Draven", "Yorick", "Vayne", "Zac", "Pyke", "Illaoi"],
    items: ["Guinsoo", "LastWhisper", "Sunfire", "RedBuff"],
    traits_en: "4 Juggernaut + 3 Illbeats + 3 Rock + 3 Trickshot + 3 Pentakill",
    traits_vi: "4 Juggernaut + 3 Illbeats + 3 Rock + 3 Trickshot + 3 Pentakill",
    warn_en: "No innate Burn or Sunder: MUST slam Sunfire/Red Buff + Last Whisper/Evenshroud.",
    warn_vi: "Thiếu Burn & Sunder nội tại: BẮT BUỘC ghép Giáp Lửa/Bùa Đỏ + Cung Xanh/Giáp Vai."
  },
  {
    tab: "keep",
    cat: "ap",
    name: "Illbeats Yuumi / Mel Jazz",
    badge_en: "AP / Mana (Yuumi + Mel)",
    badge_vi: "Phép / Mana (Yuumi + Mel)",
    code: "0240544142D40041541E4193F6422000TFTSet19",
    units: ["Illaoi", "Yuumi", "Swain", "Galio", "Lucian", "Nunu", "Mel", "Braum", "Rell"],
    items: ["Shojin", "JG", "Ionic", "Sunfire"],
    traits_en: "100% Base Unlocked • 4 Frontman + 3 Illbeats + 2 R&B",
    traits_vi: "100% Mở sẵn • 4 Frontman + 3 Illbeats + 2 R&B",
    warn_en: "Yuumi has Flat Shred (0/20 Mana); still pair % Shred (Ionic/Void) + Burn for late-game tanks.",
    warn_vi: "Yuumi có Trừ Kháng Phẳng (0/20 Mana); vẫn nên kẹp % Shred (Nỏ Sét/Trượng Hư Vô) + Giáp Lửa."
  },
  {
    tab: "keep",
    cat: "hybrid",
    name: "Beach Beats",
    badge_en: "Fighter / Hybrid (Graves + Taliyah)",
    badge_vi: "Đấu sĩ / Hybrid (Graves + Taliyah)",
    code: "0243044542440544944244142042F000TFTSet19",
    units: ["Taric", "Zoe", "Renekton", "Illaoi", "Graves", "Zac", "Yuumi", "Pyke", "Taliyah"],
    items: ["Guinsoo", "JG", "Sunfire", "Evenshroud"],
    traits_en: "2 Juggernaut + 2 Frontman + 2 Illbeats + 2 Renegade + 2 Encore",
    traits_vi: "2 Juggernaut + 2 Frontman + 2 Illbeats + 2 Renegade + 2 Encore",
    warn_en: "Unlock Taliyah by placing 1 unit of each cost (1–5G) in Beach Pop hexes; add Burn + Sunder.",
    warn_vi: "Mở Taliyah bằng cách đặt 1 tướng mỗi giá 1–5G vào ô Beach Pop; nhớ ghép Burn + Sunder."
  },
  {
    tab: "keep",
    cat: "ad",
    name: "Xayah Flex (Smeech 9 Traits)",
    badge_en: "AD / Jazz Flex (Xayah + Wukong + Smeech)",
    badge_vi: "AD / Jazz Flex (Xayah + Wukong + Smeech)",
    code: "0241543C43B42244143E42A405400000TFTSet19",
    units: ["Lucian", "Illaoi", "Galio", "Xayah", "Wukong", "Yuumi", "Yone", "Rell", "Smeech"],
    items: ["Shojin", "LastWhisper", "Sunfire", "Gargoyle"],
    traits_en: "3 Jazz + 2 Illbeats + 2 Frontman + 2 Hitmaker + 2 Encore + 2 Gu Feng + 2 Slayer (9 Traits!)",
    traits_vi: "3 Jazz + 2 Illbeats + 2 Frontman + 2 Hitmaker + 2 Encore + 2 Gu Feng + 2 Slayer (Đủ 9 hệ!)",
    warn_en: "Naturally activates 9 non-unique traits for Smeech (7G) while keeping Illaoi! Still build Burn + % Sunder.",
    warn_vi: "Kích sẵn 9 hệ thường mở Smeech (7G) mà vẫn giữ Illaoi đến late! Nhớ ghép Burn + % Sunder."
  },
  {
    tab: "keep",
    cat: "ap",
    name: "Ahri Yuumi (Illbeats Jazz)",
    badge_en: "AP / Jazz Cap (Ahri + Yuumi + Smeech)",
    badge_vi: "Phép / Jazz Cap (Ahri + Yuumi + Smeech)",
    code: "024054154004114124413E940142A000TFTSet19",
    units: ["Illaoi", "Lucian", "Galio", "KSante", "Leona", "Yuumi", "Ahri", "Garen", "Smeech"],
    items: ["Shojin", "JG", "Ionic", "Sunfire"],
    traits_en: "3 Jazz + 2 Illbeats + 2 Frontman + 2 Bodyguard + 2 Encore + 2 Choreographer",
    traits_vi: "3 Jazz + 2 Illbeats + 2 Frontman + 2 Bodyguard + 2 Encore + 2 Choreographer",
    warn_en: "Leona & Yuumi provide Flat Shred; pair % Shred (Ionic/Void) + Burn, and flex 9 traits briefly to unlock Smeech.",
    warn_vi: "Leona & Yuumi có Flat Shred; kẹp % Shred + Burn, và mượn đủ 9 hệ ở Lv9 để mở Smeech."
  },
  // TAB 2: Illaoi as Econ Bridge (Sell/Pivot Late)
  {
    tab: "pivot",
    cat: "ad",
    name: "AD Juggs (Vayne — Twisted Fate)",
    badge_en: "AD / Guinsoo • Pivot TF (5G)",
    badge_vi: "AD / Cuồng Đao • Bản Twisted Fate",
    code: "024024473F63FA43F437442420435000TFTSet19",
    units: ["Gnar", "Olaf", "Braum", "Draven", "Yorick", "Vayne", "Zac", "Pyke", "TwistedFate"],
    items: ["Guinsoo", "LastWhisper", "Evenshroud"],
    traits_en: "4 Trickshot + 4 Juggernaut + 3 Pentakill + 3 Rock + 1 Tango (Innate Burn!)",
    traits_vi: "4 Trickshot + 4 Juggernaut + 3 Pentakill + 3 Rock + 1 Tango (Có sẵn Burn!)",
    warn_en: "Tango provides innate Burn (skip Sunfire/Red Buff); still build Last Whisper/Evenshroud.",
    warn_vi: "Tango có sẵn Thiêu Đốt (bỏ qua Giáp Lửa/Bùa Đỏ); vẫn bắt buộc ghép Cung Xanh/Giáp Vai."
  },
  {
    tab: "pivot",
    cat: "ad",
    name: "Vayne Graves",
    badge_en: "AD / Guinsoo • Fast 8 Standard",
    badge_vi: "AD / Cuồng Đao • Vayne Graves",
    code: "0240243743044243F449420447000000TFTSet19",
    units: ["Olaf", "Taric", "Gnar", "Vayne", "Zac", "Graves", "Yorick", "Pyke"],
    items: ["Guinsoo", "LastWhisper", "Sunfire"],
    traits_en: "4 Juggernaut + 3 Rock + 2 Trickshot + 2 Beach Pop + 2 Renegade",
    traits_vi: "4 Juggernaut + 3 Rock + 2 Trickshot + 2 Beach Pop + 2 Renegade",
    warn_en: "Pivot here if you natural Graves 2★ on Stage 4 instead of rolling Illaoi 3★.",
    warn_vi: "Xoay sang khung này nếu ra Graves 2★ sớm ở Stage 4 thay vì cố giữ Illaoi 3★."
  },
  {
    tab: "pivot",
    cat: "ap",
    name: "AP Juggs (Kayle)",
    badge_en: "AP + Guinsoo (Zac + Kayle)",
    badge_vi: "AP + Cuồng Đao (Zac + Kayle)",
    code: "024073F643F40D4424383F0447000000TFTSet19",
    units: ["Jax", "Braum", "Yorick", "Kayle", "Zac", "Vi", "Annie", "Olaf"],
    items: ["Guinsoo", "JG", "Ionic", "VoidStaff"],
    traits_en: "6 Juggernaut + 3 Pentakill + 2 EDM + 2 Swiftstriker",
    traits_vi: "6 Juggernaut + 3 Pentakill + 2 EDM + 2 Swiftstriker",
    warn_en: "Annie (2G) provides innate Burn — position her row 2 / off-center so she casts before dying!",
    warn_vi: "Annie (2G) có sẵn Burn — xếp hàng 2 / lệch cạnh Tank chính để kịp tung chiêu; ghép thêm % Shred."
  },
  {
    tab: "pivot",
    cat: "ap",
    name: "Backstage Access",
    badge_en: "Pure AP / Mana",
    badge_vi: "AP / Mana Thuần",
    code: "023F44144193ED3F342040042D000000TFTSet19",
    units: ["Bard", "Locke", "Mel", "Alistar", "Aurora", "Pyke", "Galio", "Swain"],
    items: ["Shojin", "JG", "Ionic", "Sunfire"],
    traits_en: "3 Rock + 2 Jazz + 2 Swiftstriker + 2 Arcanist + 2 Renegade + 2 Frontman",
    traits_vi: "3 Rock + 2 Jazz + 2 Swiftstriker + 2 Arcanist + 2 Renegade + 2 Frontman",
    warn_en: "Unlock Alistar at Lv7+ with Chain Vest on a Caster/Marksman; add Burn + % Shred.",
    warn_vi: "Mở Alistar ở Lv7+ bằng Giáp Lưới trên Caster/Marksman; bổ sung Burn + % Shred."
  },
  {
    tab: "pivot",
    cat: "ap",
    name: "Ahri Alune",
    badge_en: "AP / Mana (Prodigy)",
    badge_vi: "AP / Mana (Prodigy)",
    code: "0241141843941243E3E93EE401000000TFTSet19",
    units: ["K'Sante", "Malzahar", "Viego", "Leona", "Yone", "Ahri", "Alune", "Garen"].map(n => n === "K'Sante" ? "KSante" : n),
    items: ["Shojin", "JG", "Sunfire"],
    traits_en: "3 Heartsteel + 2 Prodigy + 2 Bodyguard + 2 Slayer + 2 Choreographer",
    traits_vi: "3 Heartsteel + 2 Prodigy + 2 Bodyguard + 2 Slayer + 2 Choreographer",
    warn_en: "Malzahar & Leona provide Shred; unlock Alune by fielding 4 unique Heartsteel/Prodigy at Lv7+.",
    warn_vi: "Malzahar & Leona có sẵn Shred; mở Alune bằng 4 tướng Heartsteel/Prodigy ở Lv7+."
  },
  {
    tab: "pivot",
    cat: "cap",
    name: "Goth Baddie",
    badge_en: "Rich Cap (Lv 9 • Jinx + Smeech)",
    badge_vi: "Giàu Tột Đỉnh (Lv 9 • Jinx + Smeech)",
    code: "024073F44004124383FB41E44342A000TFTSet19",
    units: ["Jax", "Alistar", "Galio", "Leona", "Vi", "DrMundo", "Nunu", "Jinx", "Smeech"],
    items: ["Guinsoo", "LastWhisper", "Sunfire", "Gargoyle"],
    traits_en: "High-Econ Lv9 Cap • Heavy Frontline + Smeech (7G)",
    traits_vi: "Khung Lv9 Siêu Giàu • Dàn Chắn Cứng + Smeech (7G)",
    warn_en: "Requires 9 non-unique traits active at Lv9+ to unlock Smeech (use Emblem/temp units for 1 round).",
    warn_vi: "Mở Smeech (7G) ở Lv9+ bằng 9 hệ thường (dùng Ấn hoặc mượn tướng kích đủ 9 hệ 1 round)."
  },
  {
    tab: "pivot",
    cat: "cap",
    name: "Sona Max Cap",
    badge_en: "Ultra Cap (Lv 10 • Sona + Rakan + Smeech)",
    badge_vi: "Trần Tối Thượng (Lv 10 • Sona + Rakan + Smeech)",
    code: "0240041142D4014194123FB42A44842CTFTSet19",
    units: ["Galio", "KSante", "Swain", "Garen", "Mel", "Leona", "DrMundo", "Smeech", "Rakan", "Sona"],
    items: ["Shojin", "JG", "Ionic", "Warmog"],
    traits_en: "Lv10 Exodia • 20 Collab Inspired (Sona) + 9 Traits (Smeech) + Win 4 / Lose 3 (Rakan)",
    traits_vi: "Exodia Cấp 10 • Sona (20 Collab Inspired) + Smeech (9 hệ thường) + Rakan (Win 4 / Lose 3 Lv8+)",
    warn_en: "Sona unlocks at Lv10+ after 20 Collab Inspired triggers; Smeech needs 9 non-unique traits at Lv9+; Rakan needs 4W/3L streak at Lv8+.",
    warn_vi: "Mở Sona ở Lv10+ sau 20 lần Collab Inspired; Smeech cần 9 hệ thường ở Lv9+; Rakan cần thắng 4 / thua 3 ở Lv8+."
  }
];

let expIllaoiGold = 70;
let expDecisionTab = "keep";
let expDecisionFilter = "ALL";

function expCalcFame(gold){
  const g = Math.max(0, Math.min(70, Number(gold) || 0));
  const perCast = 3 + Math.floor(g / 10);
  const casts = Math.ceil(175 / perCast);
  return { gold: g, perCast, casts };
}

function expSetGold(val){
  expIllaoiGold = Math.max(0, Math.min(70, Number(val) || 0));
  const res = expCalcFame(expIllaoiGold);
  const slider = $("#expGoldSlider");
  if(slider && Number(slider.value) !== res.gold) slider.value = res.gold;
  const gEl = $("#expGoldVal");
  if(gEl) gEl.textContent = `${res.gold}g`;
  const fEl = $("#expFamePerCast");
  if(fEl) fEl.textContent = `+${res.perCast}`;
  const cEl = $("#expCastsNeeded");
  if(cEl) cEl.textContent = `${res.casts}`;
  const barEl = $("#expFameBar");
  if(barEl) barEl.style.width = `${Math.round((res.perCast / 10) * 100)}%`;
  document.querySelectorAll(".exp-gold-pill").forEach(b => {
    b.classList.toggle("active", Number(b.dataset.gold) === res.gold);
  });
}

function renderIllbeatsDecisionCards(){
  const list = ILLBEATS_DECISION_COMPS.filter(c => {
    if(c.tab !== expDecisionTab) return false;
    if(expDecisionFilter !== "ALL" && c.cat !== expDecisionFilter) return false;
    return true;
  });
  if(!list.length){
    return `<div class="empty">${esc(tUI("expEmpty"))}</div>`;
  }
  return list.map(c => {
    const badge = lang === "vi" ? c.badge_vi : c.badge_en;
    const traits = lang === "vi" ? c.traits_vi : c.traits_en;
    const warn = lang === "vi" ? c.warn_vi : c.warn_en;
    const unitsHtml = c.units.map(k => {
      const u = EXP_UNITS[k];
      if(!u) return "";
      const nm = tEnt("champions", u.name);
      return `<div class="exp-u" title="${esc(nm)} (${u.cost}G)">
        <img class="cost-${u.cost}" src="${esc(u.icon)}" alt="${esc(nm)}" loading="lazy" decoding="async">
        <span>${esc(nm)}</span>
      </div>`;
    }).join("");
    const itemsHtml = c.items.map(k => {
      const it = EXP_ITEMS[k];
      if(!it) return "";
      const nm = tEnt("items", it.name);
      return `<span class="exp-it" title="${esc(nm)}"><img src="${esc(it.icon)}" alt="${esc(nm)}" loading="lazy"><span>${esc(nm)}</span></span>`;
    }).join("");
    return `
      <article class="exp-comp-card">
        <div class="exp-comp-head">
          <div>
            <span class="exp-comp-badge exp-cat-${esc(c.cat)}">${esc(badge)}</span>
            <h3>${esc(c.name)}</h3>
          </div>
          <button type="button" class="btn btn-primary" onclick="copyCode('${esc(c.code)}', this)">
            ${ICO.copy}<span>${esc(tUI("copyCode"))}</span>
          </button>
        </div>
        <div class="exp-comp-traits">${esc(traits)}</div>
        <div class="exp-u-row">${unitsHtml}</div>
        <div class="exp-it-row">${itemsHtml}</div>
        <div class="exp-comp-warn">${ICO.warn}<span>${esc(warn)}</span></div>
      </article>`;
  }).join("");
}

function expSetDecisionTab(tab){
  if(expDecisionTab === tab) return;
  expDecisionTab = tab;
  expDecisionFilter = "ALL";
  document.querySelectorAll(".exp-tab-btn").forEach(b => b.classList.toggle("active", b.dataset.exptab === tab));
  document.querySelectorAll(".exp-filter-pill").forEach(b => b.classList.toggle("active", b.dataset.expcat === "ALL"));
  const capPill = document.querySelector('.exp-filter-pill[data-expcat="cap"]');
  if(capPill) capPill.style.display = tab === "pivot" ? "" : "none";
  const hybPill = document.querySelector('.exp-filter-pill[data-expcat="hybrid"]');
  if(hybPill) hybPill.style.display = tab === "keep" ? "" : "none";
  const keepBox = $("#expKeepFocusBox");
  if(keepBox) keepBox.style.display = tab === "keep" ? "" : "none";
  const box = $("#expDecisionCards");
  if(box) box.innerHTML = renderIllbeatsDecisionCards();
}

function expSetDecisionFilter(cat){
  expDecisionFilter = (cat !== "ALL" && expDecisionFilter === cat) ? "ALL" : cat;
  document.querySelectorAll(".exp-filter-pill").forEach(b => b.classList.toggle("active", b.dataset.expcat === expDecisionFilter));
  const box = $("#expDecisionCards");
  if(box) box.innerHTML = renderIllbeatsDecisionCards();
}

function renderIllbeatsArticleBody(){
  const isVi = lang === "vi";
  const calc = expCalcFame(expIllaoiGold);
  const steps = isVi ? [
    {
      stage: "Stage 2–3",
      title: "Ôm 70g & Slam Đồ Tank Illaoi",
      body: "Giữ kinh tế chạm mốc 70g (hoặc max lợi tức sớm). Slam thẳng đồ chống chịu đa dụng cho Illaoi: Thú Tượng Thạch Giáp, Giáp Máu Warmog, Giáp Tâm Linh hoặc Giáp Lửa để vừa giữ máu vừa câu thêm lượt cast tích Danh Vọng."
    },
    {
      stage: "Cấp 6 (Bailout 4-1/4-2)",
      title: "Slow-roll 60–70g & Ngưỡng Thoát Hiểm",
      body: "Nếu đánh nhánh Illaoi 3★: slow-roll ở Cấp 6 trên ngưỡng 60–70g. Đặt Bailout Gate ở 4-1 / 4-2: nếu máu dưới 35–40 HP mà mới có 4–5 Illaoi → bỏ 3★, đẩy thẳng Cấp 8 để ổn định bàn với carry 4G."
    },
    {
      stage: "Stage 4–5",
      title: "Bảo Vệ Bể Tướng 4G & Xếp Bài",
      body: "Tuyệt đối tránh vô tình kích mở khóa Alistar, Jinx, Kayle hoặc Alune nếu không đánh bài đó để không loãng shop 4G. Nếu Illaoi mới 2★, xếp lệch cạnh tránh dồn sát thương đầu giao tranh để chắc chắn cast đủ lần."
    },
    {
      stage: "Stage 5-5 / Stage 6+",
      title: "Xả Cạn 0g & Tối Ưu Slot Cuối",
      body: "Khi máu xuống ngưỡng 1–2 mạng, xả cạn 0g nâng 2★ các tướng còn kẹt hoặc đẩy cấp. Sẵn sàng bán Illaoi 2★ lấy slot kẹp tướng 5G/7G ở combat quyết định."
    }
  ] : [
    {
      stage: "Stage 2–3",
      title: "Hold 70g & Slam Illaoi Tank Items",
      body: "Build economy toward 70g (max Fame scaling). Slam flexible tank items on Illaoi—Gargoyle Stoneplate, Warmog's Armor, Spirit Visage, or Sunfire Cape—to save HP and maximize casts per round."
    },
    {
      stage: "Lv 6 (Bailout 4-1/4-2)",
      title: "Slow-roll 60–70g & Bailout Gate",
      body: "If playing Illaoi 3★: slow-roll at Lv6 above 60–70g. Set a strict Bailout Gate at 4-1 / 4-2: if below 35–40 HP with only 4–5 Illaois, abandon 3★ and push Lv8 immediately to stabilize around 4-cost carries."
    },
    {
      stage: "Stage 4–5",
      title: "Protect 4-Cost Pool & Positioning",
      body: "Avoid accidentally unlocking off-plan 4-costs (Alistar, Jinx, Kayle, Alune) so you don't dilute your Lv8 shop. If Illaoi is still 2★, position her off-center to dodge initial focus fire and guarantee casts."
    },
    {
      stage: "Stage 5-5 / Stage 6+",
      title: "Zero-Gold-Left & Final Slot Swap",
      body: "When at 1–2 lives left, roll down to 0g to hit missing 2★ upgrades or push levels. Never hesitate to sell a 2★ Illaoi to field a capped 5-cost or 7-cost unit for the final fight."
    }
  ];

  return `
    <div class="exp-article-stack">
      <!-- 1. Hero & Core Identity -->
      <section class="exp-section">
        <div class="exp-hero-grid">
          <div class="exp-pillar-card">
            <div class="exp-pillar-top">
              <img class="exp-pillar-ico cost-2" src="${EXP_UNITS.Illaoi.icon}" alt="Illaoi">
              <div>
                <div class="exp-pillar-kicker">${isVi ? "Trụ cột 1 • Động cơ In tiền" : "Pillar 1 • Econ Engine"}</div>
                <h2>Illaoi <span class="exp-cost-tag">2G • Illbeats / Frontman</span></h2>
              </div>
            </div>
            <div class="exp-stat-pills">
              <span>Mana 30/90</span>
              <span>${isVi ? "Nhiệm vụ: 175 Danh Vọng" : "Quest: 175 Fame"}</span>
              <span class="exp-plat-pill">${isVi ? "Đĩa Bạch Kim: +15% Chống Chịu & +1g/cast" : "Platinum: +15% Durability & +1g/cast"}</span>
            </div>
            <p class="exp-muted">${isVi
              ? "Mỗi lần tung chiêu trong giao tranh người chơi nhận 3 Danh Vọng + 1 cho mỗi 10g đang ôm (tối đa 70g = 10 Danh Vọng/cast)."
              : "On cast in player combat, gains 3 Fame + 1 per 10g held (capped at 70g = 10 Fame/cast)."}</p>
          </div>

          <div class="exp-pillar-card">
            <div class="exp-pillar-top">
              <img class="exp-pillar-ico" src="/assets/traits/da_collab19.png" alt="Collab">
              <div>
                <div class="exp-pillar-kicker">${isVi ? "Trụ cột 2 • In tướng & Mở Sona" : "Pillar 2 • Printer & Sona Gate"}</div>
                <h2>Collab <span class="exp-cost-tag">3 / 5</span></h2>
              </div>
            </div>
            <div class="exp-stat-pills">
              <span>${isVi ? "7 Inspired → Nhả bản sao Collab" : "7 Inspired → Drop Collab copy"}</span>
              <span class="exp-sona-pill">
                <img src="${EXP_UNITS.Sona.icon}" alt="Sona">
                ${isVi ? "20 Inspired → Mở Sona (7G) ở Cấp 10+" : "20 Inspired → Unlock Sona (7G) at Lv10+"}
              </span>
            </div>
            <p class="exp-muted">${isVi
              ? "Tướng Collab trở nên Inspired sau 8 lần gây/nhận sát thương. Kết hợp cùng Illaoi tạo nguồn vàng và tài nguyên kép để lên Cấp 9/10."
              : "Collab units become Inspired after dealing or taking damage 8 times. Paired with Illaoi, this creates a dual gold-and-copy engine to reach Lv9/10."}</p>
          </div>
        </div>

        <!-- Interactive Fame Calculator -->
        <div class="exp-calc-box">
          <div class="exp-calc-head">
            <div>
              <div class="exp-calc-title">${isVi ? "Máy Tính Danh Vọng Illaoi (Interactive Fame Calculator)" : "Interactive Illaoi Fame Calculator"}</div>
              <div class="exp-muted">${isVi ? "Kéo thanh vàng hoặc chọn mốc để xem tốc độ chạm Đĩa Bạch Kim (175 Danh Vọng — Patch 19.1c)" : "Drag the gold slider or pick a threshold to see Platinum (175 Fame — Patch 19.1c) speed"}</div>
            </div>
            <div class="exp-gold-pills">
              ${[0, 20, 40, 50, 60, 70].map(g => `
                <button type="button" class="pill exp-gold-pill ${calc.gold === g ? "active" : ""}" data-gold="${g}" onclick="expSetGold(${g})">${g}g</button>
              `).join("")}
            </div>
          </div>
          <div class="exp-calc-controls">
            <input id="expGoldSlider" type="range" min="0" max="70" step="1" value="${calc.gold}" oninput="expSetGold(this.value)">
            <div class="exp-calc-metrics">
              <div class="exp-metric">
                <span>${isVi ? "Vàng đang ôm" : "Gold Held"}</span>
                <strong id="expGoldVal">${calc.gold}g</strong>
              </div>
              <div class="exp-metric">
                <span>${isVi ? "Danh Vọng / Cast" : "Fame / Cast"}</span>
                <strong id="expFamePerCast" class="accent">+${calc.perCast}</strong>
              </div>
              <div class="exp-metric">
                <span>${isVi ? "Số lần Cast cần" : "Casts to 175"}</span>
                <strong id="expCastsNeeded" class="plat">${calc.casts}</strong>
              </div>
            </div>
          </div>
          <div class="exp-bar-wrap">
            <div class="exp-bar-track">
              <div class="exp-bar-fill" id="expFameBar" style="width:${Math.round((calc.perCast / 10) * 100)}%"></div>
            </div>
            <div class="exp-bar-labels">
              <span>0g (+3/cast • 59 casts)</span>
              <span>50g (+8/cast • 22 casts)</span>
              <span>70g+ (+10/cast • 18 casts)</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. Interactive Decision Tree -->
      <section class="exp-section">
        <div class="exp-sec-head">
          <div>
            <h2>${isVi ? "Cây Quyết Định: Giàu Rồi Thì Xoay Bài Gì?" : "Interactive Decision Tree: Rich Already — What Do You Pivot Into?"}</h2>
            <p class="exp-muted">${isVi ? "Chọn hướng giữ Illaoi 3★ hay dùng làm bước đệm, sau đó lọc theo đồ đang có." : "Choose whether to keep Illaoi 3★ or pivot out, then filter by your current items."}</p>
          </div>
        </div>

        <div class="exp-tree-controls">
          <div class="exp-mode-tabs">
            <button type="button" class="pill exp-tab-btn active" data-exptab="keep" onclick="expSetDecisionTab('keep')">
              ${isVi ? "Tab 1: Giữ Illaoi 3★ Tank Chính (Slow-roll Lv6)" : "Tab 1: Keep Illaoi 3★ Main Tank (Lv6 Slow-roll)"}
            </button>
            <button type="button" class="pill exp-tab-btn" data-exptab="pivot" onclick="expSetDecisionTab('pivot')">
              ${isVi ? "Tab 2: Illaoi Chỉ Làm Bước Đệm In Tiền (Bán Late)" : "Tab 2: Illaoi as Econ Bridge (Sell / Pivot Late)"}
            </button>
          </div>
          <div class="tiers exp-filter-row">
            <button type="button" class="pill exp-filter-pill active" data-expcat="ALL" onclick="expSetDecisionFilter('ALL')">${esc(tUI("all"))}</button>
            <button type="button" class="pill exp-filter-pill" data-expcat="ad" onclick="expSetDecisionFilter('ad')">${isVi ? "AD / Cuồng Đao" : "AD / Guinsoo"}</button>
            <button type="button" class="pill exp-filter-pill" data-expcat="ap" onclick="expSetDecisionFilter('ap')">${isVi ? "Phép / Mana" : "AP / Mana"}</button>
            <button type="button" class="pill exp-filter-pill" data-expcat="hybrid" onclick="expSetDecisionFilter('hybrid')">${isVi ? "Đấu sĩ / Hybrid" : "Fighter / Hybrid"}</button>
            <button type="button" class="pill exp-filter-pill" data-expcat="cap" style="display:none" onclick="expSetDecisionFilter('cap')">${isVi ? "Giàu Tột Đỉnh (Lv9/10)" : "Ultra Cap (Lv9/10)"}</button>
          </div>
        </div>

        <div class="exp-keep-focus" id="expKeepFocusBox">
          <div class="exp-keep-focus-title">${isVi ? "Kỷ Luật Giữ Illaoi 3★ Đến Late Game" : "Core Rules for Keeping Illaoi 3★ to Late Game"}</div>
          <div class="exp-keep-focus-grid">
            <div class="exp-keep-tip">
              <strong>${isVi ? "Đồ Chuẩn Illaoi Tank" : "Illaoi Tank BIS"}</strong>
              <div class="exp-it-row" style="margin:6px 0">
                <span class="exp-it"><img src="${EXP_ITEMS.Gargoyle.icon}" alt=""><span>${esc(tEnt("items", EXP_ITEMS.Gargoyle.name))}</span></span>
                <span class="exp-it"><img src="${EXP_ITEMS.Warmog.icon}" alt=""><span>${esc(tEnt("items", EXP_ITEMS.Warmog.name))}</span></span>
                <span class="exp-it"><img src="${EXP_ITEMS.SpiritVisage.icon}" alt=""><span>${esc(tEnt("items", EXP_ITEMS.SpiritVisage.name))}</span></span>
                <span class="exp-it"><img src="${EXP_ITEMS.Sunfire.icon}" alt=""><span>${esc(tEnt("items", EXP_ITEMS.Sunfire.name))}</span></span>
              </div>
              <p>${isVi ? "Độ trâu + hồi máu giúp Illaoi cast 3–4 lần/round; sau khi đạt Đĩa Bạch Kim (175 Danh Vọng) mỗi lần cast in thêm +1g nuôi thẳng lên Cấp 9." : "Sustain + durability lets Illaoi cast 3–4 times per round; once Platinum (175 Fame), each cast prints +1g to fund Lv 9."}</p>
            </div>
            <div class="exp-keep-tip">
              <strong>${isVi ? "Xếp Bài & Tuyến Đầu Cấp 8/9" : "Positioning & Lv 8/9 Frontline"}</strong>
              <p>${isVi ? "• Nếu Illaoi 3★ + 3 đồ: đứng tâm/solo hàng 1 ăn sát thương lấy Mana cast liên tục (tối ưu Thú Tượng).\n• Nếu vẫn Illaoi 2★ ở Stage 4–5: xếp lệch cạnh để không bị sốc chết trước khi kịp cast.\n• Luôn kẹp đủ tuyến đầu 3–5G (Braum, Yorick, Zac, Galio, Wukong) để kích >= 2 hệ phòng thủ." : "• Illaoi 3★ + 3 items: center/solo front row to soak mana (max Gargoyle value).\n• Still Illaoi 2★ in Stage 4–5: position off-center so she casts before dying.\n• Pair 3–5G frontline (Braum, Yorick, Zac, Galio, Wukong) for >= 2 defensive traits."}</p>
            </div>
          </div>
        </div>

        <div class="exp-comp-grid" id="expDecisionCards">
          ${renderIllbeatsDecisionCards()}
        </div>
      </section>

      <!-- 3. Tempo Timeline -->
      <section class="exp-section">
        <div class="exp-sec-head">
          <h2>${isVi ? "Timeline Nhịp Độ & Kỷ Luật Thực Chiến (Stage 2 → Stage 6)" : "Tempo Timeline & Practical Discipline (Stage 2 → Stage 6)"}</h2>
        </div>
        <div class="exp-timeline">
          ${steps.map((st, idx) => `
            <div class="exp-step">
              <div class="exp-step-num">${idx + 1}</div>
              <div class="exp-step-stage">${esc(st.stage)}</div>
              <h3>${esc(st.title)}</h3>
              <p>${esc(st.body)}</p>
            </div>
          `).join("")}
        </div>
      </section>
    </div>
  `;
}

const EXPERIMENT_ARTICLES = [
  {
    slug: "illbeats-illaoi-collab-flex",
    tags: ["Econ Tech", "Flex Guide", "Patch 19.1c"],
    updated: "2026-12-11",
    readMinutes: 6,
    coverIcon: "/assets/champions/da_illaoi19.png",
    secondaryIcon: "/assets/champions/da_sona19.png",
    en: {
      title: "Illbeats / Illaoi 3★ + Collab Flex Playbook",
      summary: "Dual gold-and-copy econ engine using Platinum Illaoi (175 Fame) + Collab (Sona 7G gate), complete with Fame Calculator and interactive pivot tree."
    },
    vi: {
      title: "Illbeats / Illaoi 3★ + Collab Flex Playbook",
      summary: "Động cơ in tiền kép từ Illaoi Đĩa Bạch Kim (175 Danh Vọng) + Collab (mở Sona 7G), kèm máy tính Danh Vọng và cây quyết định xoay bài tương tác."
    },
    renderBody: renderIllbeatsArticleBody
  },
  {
    slug: "aphelios-lulu-cn95-audit",
    tags: ["CN/KR Tech", "Fast 8/9", "Agent Audit"],
    updated: "2026-12-10",
    readMinutes: 5,
    coverIcon: "/assets/champions/da_aphelios19.png",
    secondaryIcon: "/assets/champions/da_lulu19.png",
    en: {
      title: "Aphelios + Lulu (CN 95): Transcript Breakdown & Agent Audit",
      summary: "Deep-dive into the CN/KR Aphelios + Lulu synergy, interactive 4×7 positioning boards across all 4 stages, 4-tier unlock chain, and Set 19 utility audit."
    },
    vi: {
      title: "Aphelios + Lulu (CN 95): Giải Mã Transcript & Đánh Giá Thực Chiến",
      summary: "Phân tích chuyên sâu bài CN/KR Aphelios + Lulu: bàn cờ 4×7 tương tác qua 4 giai đoạn, chuỗi mở khóa 4 tầng và kiểm toán tuyến đầu/tiện ích Set 19."
    },
    renderBody: renderApheliosLuluArticleBody
  }
];

let expAphBoardTab = "lv8";

const APH_BOARD_PRESETS = [
  {
    id: "eco",
    tab_en: "1. Branch A: Seraphine Eco (Lv 6)",
    tab_vi: "1. Nhánh A: Seraphine Eco (Lv 6)",
    title_en: "Branch A — Seraphine Eco + 2 Hyperpop Opener",
    title_vi: "Nhánh A — Mở Bài Seraphine Eco + 2 Hyperpop",
    code: "02427444410440411428000000000000TFTSet19",
    traits_en: "2 Hyperpop • 2 Swiftstriker • 2 Frontman • 2 Heartsteel",
    traits_vi: "2 Hyperpop • 2 Swiftstriker • 2 Frontman • 2 Heartsteel",
    note_en: "Roll 4× before Stage 2 Carousel to unlock Seraphine, farm free units, and let Ziggs + Kobuko cast 10 times to unlock Lulu. Hold Guinsoo on Yunara (avoid Gnar's ammo trap!).",
    note_vi: "Roll 4 lần trước đi chợ Stage 2 mở Seraphine lấy tướng thưởng, cho Ziggs + Kobuko tung chiêu 10 lần để mở khóa vĩnh viễn Lulu. Cho Yunara cầm Cuồng Đao hộ (tránh bẫy cơ chế đạn của Gnar!).",
    slots: [
      { idx: 2, unit: "KSante", items: ["Sunfire"] },
      { idx: 4, unit: "Sett", items: [] },
      { idx: 5, unit: "Kobuko", items: [] },
      { idx: 21, unit: "Seraphine", items: ["Shojin"] },
      { idx: 23, unit: "Ziggs", items: [] },
      { idx: 27, unit: "Yunara", items: ["Guinsoo", "IE"] }
    ]
  },
  {
    id: "heartsteel",
    tab_en: "2. Branch B: Heartsteel Early (Lv 6)",
    tab_vi: "2. Nhánh B: Heartsteel Sớm (Lv 6)",
    title_en: "Branch B — Early 3 Heartsteel + Hyperpop Fallback",
    title_vi: "Nhánh B — Khung 3 Heartsteel Sớm + Hyperpop",
    code: "0240E4283FF444410415000000000000TFTSet19",
    traits_en: "3 Heartsteel • 2 Frontman • 2 Encore • 2 Hyperpop",
    traits_vi: "3 Heartsteel • 2 Frontman • 2 Encore • 2 Hyperpop",
    note_en: "Use this when you miss Seraphine or natural Heartsteel pairs early. Saves the 8g early roll cost while still unlocking Lulu via Ziggs + Kobuko.",
    note_vi: "Dùng khi không ra Seraphine hoặc lên sẵn Heartsteel đầu trận. Tiết kiệm 8 vàng roll sớm ở Stage 2 mà vẫn kích Ziggs + Kobuko mở khóa Lulu.",
    slots: [
      { idx: 2, unit: "Kayn", items: [] },
      { idx: 3, unit: "Sett", items: ["Sunfire"] },
      { idx: 5, unit: "Kobuko", items: [] },
      { idx: 21, unit: "Ziggs", items: [] },
      { idx: 25, unit: "Lucian", items: ["Shojin"] },
      { idx: 27, unit: "Ezreal", items: ["Guinsoo"] }
    ]
  },
  {
    id: "lv7",
    tab_en: "3. Lv 7 Def Bridge (Ezreal)",
    tab_vi: "3. Def Cấp 7 (Ezreal Cầm Đồ)",
    title_en: "Lv 7 Stabilize — Ezreal 2★ Holds Aphelios Items + Unlock Alune/Alistar",
    title_vi: "Def Cấp 7 — Ezreal 2★ Cầm Đồ Aphelios & Mở Alune/Alistar",
    code: "024014124114283EE4163FF000000000TFTSet19",
    traits_en: "4 Heartsteel • 2 Bodyguard • 2 Manager • 2 Choreographer • 1 Synthwave",
    traits_vi: "4 Heartsteel • 2 Bodyguard • 2 Manager • 2 Choreographer • 1 Synthwave",
    note_en: "Before Lv7 Alune, field Kayn + Sett + Ezreal + K'Sante (4 Heartsteel) to unlock Alune with 0g rolled, then swap Kayn -> Alune. Equip 1 Chain Vest on Ezreal/Lulu to unlock Alistar. Do not roll deep at Lv7; Ezreal 2★ + Lulu 2★ + Garen/K'Sante 2★ holds HP to Lv8.",
    note_vi: "Trước khi có Alune ở Cấp 7, đặt Kayn + Sett + Ezreal + K'Sante (4 Heartsteel) để mở Alune với 0 vàng roll rồi thay Kayn -> Alune. Lắp tạm 1 Giáp Lưới lên Ezreal/Lulu để mở Alistar. Không roll cạn ở Lv7; Ezreal 2★ + Lulu 2★ + Garen/K'Sante 2★ đủ giữ máu lên 8.",
    slots: [
      { idx: 1, unit: "Leona", items: [] },
      { idx: 3, unit: "Garen", items: ["Gargoyle", "Sterak", "Sunfire"] },
      { idx: 4, unit: "KSante", items: [] },
      { idx: 5, unit: "Sett", items: [] },
      { idx: 21, unit: "Alune", items: [] },
      { idx: 25, unit: "Lulu", items: ["Shojin", "BlueBuff"] },
      { idx: 27, unit: "Ezreal", items: ["Guinsoo", "IE", "LastWhisper"] }
    ]
  },
  {
    id: "lv8",
    tab_en: "4. Core Lv 8 Board (Audit)",
    tab_vi: "4. Khung Chuẩn Cấp 8 (Audit)",
    title_en: "Core Lv 8 — Transcript Board + Agent Utility Fix",
    title_vi: "Khung Cấp 8 Chuẩn — Transcript + Sửa Tiện Ích",
    code: "024014123FB3EE3F14163ED411000000TFTSet19",
    traits_en: "3 Manager • 3 Heartsteel • 2 Choreographer • 2 Bodyguard • 1 Country • 1 Record Mogul • 1 Synthwave",
    traits_vi: "3 Manager • 3 Heartsteel • 2 Choreographer • 2 Bodyguard • 1 Country • 1 Record Mogul • 1 Synthwave",
    note_en: "5 frontline units (3–5G) + 2 defensive traits. Lulu sits next to Aphelios so Whimsy! buffs his 15-Chakram barrage; Dr. Mundo signs Record Contract on Aphelios (+5% Amp). Sunfire + Last Whisper fix the 0-Burn/0-Sunder gap.",
    note_vi: "5 tướng tuyến đầu (3–5G) + 2 hệ phòng thủ. Lulu đứng cạnh Aphelios để buff Biến Hóa! cho loạt 15 Thăng Hoa Luân; Dr. Mundo ký Hợp Đồng Thu Âm lên Aphelios (+5% Damage Amp). Giáp Lửa + Cung Xanh bù lỗ hổng thiếu Burn/Sunder nội tại.",
    slots: [
      { idx: 1, unit: "Leona", items: [] },
      { idx: 2, unit: "DrMundo", items: [] },
      { idx: 3, unit: "Garen", items: ["Gargoyle", "Sterak", "Sunfire"] },
      { idx: 4, unit: "Alistar", items: ["Crownguard"] },
      { idx: 5, unit: "KSante", items: [] },
      { idx: 21, unit: "Alune", items: [] },
      { idx: 25, unit: "Lulu", items: ["Shojin", "BlueBuff", "Archangel"] },
      { idx: 27, unit: "Aphelios", items: ["Guinsoo", "IE", "LastWhisper"] }
    ]
  },
  {
    id: "lv9",
    tab_en: "5. Lv 9 Cap & Anti-Flank",
    tab_vi: "5. Cấp 9 Cap & Chống Đột Kích",
    title_en: "Lv 9 Cap — Add Rell (Clean 3 Heartsteel) & Corner-Bait Positioning",
    title_vi: "Cấp 9 Nâng Cap — Kẹp Rell (Tránh Lẻ 4 Heartsteel) & Chống Đột Kích",
    code: "024014123FB3EE3F14163ED411422000TFTSet19",
    traits_en: "3 Heartsteel • 3 Manager • 2 Choreographer • 2 Bodyguard • 1 R&B • 1 Beat Master",
    traits_vi: "3 Heartsteel • 3 Manager • 2 Choreographer • 2 Bodyguard • 1 R&B • 1 Beat Master",
    note_en: "Add Rell (5G) at Lv9 instead of Yone to avoid awkward 4 Heartsteel (breakpoints are 1/3/5/7) and gain 1 R&B + 1 Beat Master. Only play Yone over Rell if you have Heartsteel Emblem (5 Heartsteel). Tuck Aphelios at hex 26 with Alune (21) as corner bait.",
    note_vi: "Kẹp Rell (5G) ở Cấp 9 thay vì Yone để giữ tròn 3 Heartsteel (mốc 1/3/5/7, tránh lẻ 4) và kích thêm 1 R&B + 1 Beat Master. Chỉ dùng Yone thay Rell khi có Ấn Heartsteel (lên thẳng 5 Heartsteel). Kéo Aphelios vào ô 26, đặt Alune (21) góc trái làm mồi nhử.",
    slots: [
      { idx: 1, unit: "Leona", items: [] },
      { idx: 2, unit: "DrMundo", items: [] },
      { idx: 3, unit: "Garen", items: ["Gargoyle", "Sterak", "Sunfire"] },
      { idx: 4, unit: "Alistar", items: ["Crownguard"] },
      { idx: 5, unit: "KSante", items: [] },
      { idx: 6, unit: "Rell", items: [] },
      { idx: 21, unit: "Alune", items: [] },
      { idx: 25, unit: "Lulu", items: ["Shojin", "BlueBuff", "Archangel"] },
      { idx: 26, unit: "Aphelios", items: ["Guinsoo", "IE", "LastWhisper"] }
    ]
  }
];

function renderExpHexBoard(preset){
  const isVi = lang === "vi";
  const board = Array(28).fill(null);
  for(const sl of preset.slots){
    if(sl.idx >= 0 && sl.idx < 28) board[sl.idx] = sl;
  }
  let rowsHtml = "";
  for(let r = 0; r < 4; r++){
    rowsHtml += `<div class="brow ${r % 2 === 1 ? "odd" : ""}">`;
    for(let col = 0; col < 7; col++){
      const sl = board[r * 7 + col];
      if(sl && EXP_UNITS[sl.unit]){
        const u = EXP_UNITS[sl.unit];
        const uName = tEnt("champions", u.name);
        const itemsHtml = (sl.items || []).map(ik => {
          const it = EXP_ITEMS[ik];
          return it ? `<img class="it-ico" src="${esc(it.icon)}" title="${esc(tEnt("items", it.name))}" alt="">` : "";
        }).join("");
        rowsHtml += `<div class="hex filled cost-${u.cost}" title="${esc(uName)}">
          <img class="h-pic" src="${esc(u.icon)}" alt="${esc(uName)}" loading="lazy">
          <div class="hex-name">${esc(uName)}</div>
          ${itemsHtml ? `<div class="hex-items">${itemsHtml}</div>` : ""}
        </div>`;
      } else {
        rowsHtml += `<div class="hex"></div>`;
      }
    }
    rowsHtml += `</div>`;
  }
  return `
    <div class="exp-board-meta">
      <div>
        <h3>${esc(isVi ? preset.title_vi : preset.title_en)}</h3>
        <div class="exp-comp-traits">${esc(isVi ? preset.traits_vi : preset.traits_en)}</div>
      </div>
      <button type="button" class="btn btn-primary" onclick="copyCode('${esc(preset.code)}', this)">
        ${ICO.copy}<span>${esc(tUI("copyCode"))}</span>
      </button>
    </div>
    <div class="board exp-hex-board">${rowsHtml}</div>
    <div class="exp-board-note">${esc(isVi ? preset.note_vi : preset.note_en)}</div>
  `;
}

function expSetAphBoardTab(id){
  if(expAphBoardTab === id) return;
  expAphBoardTab = id;
  document.querySelectorAll(".exp-aph-tab").forEach(b => b.classList.toggle("active", b.dataset.aphtab === id));
  const preset = APH_BOARD_PRESETS.find(p => p.id === id) || APH_BOARD_PRESETS[2];
  const panel = $("#expAphBoardPanel");
  if(panel) panel.innerHTML = renderExpHexBoard(preset);
}

function renderApheliosLuluArticleBody(){
  const isVi = lang === "vi";
  const activePreset = APH_BOARD_PRESETS.find(p => p.id === expAphBoardTab) || APH_BOARD_PRESETS[2];
  const unlocks = isVi ? [
    { step: "1", unit: "Seraphine", gate: "Tùy chọn • Roll 4 lần trước đi chợ Stage 2 để lấy tướng thưởng eco" },
    { step: "2", unit: "Lulu", gate: "Bắt buộc • Kích Hyperpop (Ziggs + Kobuko) tung chiêu 10 lần" },
    { step: "3", unit: "Alune", gate: "Cấp 7+ • Đặt 4 tướng Heartsteel hoặc Prodigy khác nhau" },
    { step: "4", unit: "Alistar", gate: "Cấp 7+ • Lắp Giáp Lưới lên tướng Phép hoặc Xạ Thủ" },
    { step: "5", unit: "Aphelios", gate: "Mở chốt • Nâng Alune 2★ hoặc Yone 2★ trên sân" }
  ] : [
    { step: "1", unit: "Seraphine", gate: "Optional • Roll 4× before Stage 2 Carousel for eco unit drops" },
    { step: "2", unit: "Lulu", gate: "Required • Have active Hyperpop (Ziggs + Kobuko) cast 10 times" },
    { step: "3", unit: "Alune", gate: "Lv 7+ • Field 4 unique Heartsteel or Prodigy champions" },
    { step: "4", unit: "Alistar", gate: "Lv 7+ • Equip a Chain Vest on a Caster or Marksman" },
    { step: "5", unit: "Aphelios", gate: "Finisher • Field a 2-star Alune or 2-star Yone" }
  ];

  return `
    <div class="exp-article-stack">
      <!-- 1. Synergy Pillars -->
      <section class="exp-section">
        <div class="exp-hero-grid">
          <div class="exp-pillar-card">
            <div class="exp-pillar-top">
              <img class="exp-pillar-ico cost-2" src="${EXP_UNITS.Lulu.icon}" alt="Lulu">
              <div>
                <div class="exp-pillar-kicker">${isVi ? "Động cơ On-Hit • 2 Vàng" : "On-Hit Enabler • 2 Cost"}</div>
                <h2>Lulu <span class="exp-cost-tag">Hyperpop / Choreographer</span></h2>
              </div>
            </div>
            <div class="exp-stat-pills">
              <span>Mana 0/40</span>
              <span>+0.8/0.9/1.0 AS</span>
              <span class="exp-plat-pill">${isVi ? "+20/30/45 Phép trên đòn đánh (5s)" : "+20/30/45 Magic On-Hit (5s)"}</span>
            </div>
            <p class="exp-muted">${isVi
              ? "Theo phân tích transcript video, hiệu ứng sát thương phép trên đòn đánh của Biến Hóa! kích hoạt trên từng Thăng Hoa Luân của Aphelios, giúp Lulu 2★ + Aphelios 1★ đủ sức giữ máu lên Cấp 9."
              : "Per the video breakdown, Whimsy!'s magic on-hit damage triggers across Aphelios's Chakram barrage, letting Lulu 2★ + Aphelios 1★ stabilize Stage 4 and push Lv 9."}</p>
          </div>

          <div class="exp-pillar-card">
            <div class="exp-pillar-top">
              <img class="exp-pillar-ico cost-5" src="${EXP_UNITS.Aphelios.icon}" alt="Aphelios">
              <div>
                <div class="exp-pillar-kicker">${isVi ? "Chủ lực Tuyến sau • 5 Vàng" : "Main Carry • 5 Cost"}</div>
                <h2>Aphelios <span class="exp-cost-tag">Heartsteel • Range 5</span></h2>
              </div>
            </div>
            <div class="exp-stat-pills">
              <span>Mana 50/180</span>
              <span>${isVi ? "15 Thăng Hoa Luân → Tầm vô hạn" : "15 Chakrams → Infinite Range"}</span>
              <span class="exp-sona-pill">
                <img src="${EXP_UNITS.DrMundo.icon}" alt="Dr. Mundo">
                ${isVi ? "Hợp Đồng Thu Âm (+5% Amp)" : "Record Contract (+5% Amp)"}
              </span>
            </div>
            <p class="exp-muted">${isVi
              ? "Khởi đầu sẵn 5 Thăng Hoa Luân từ Heartsteel, tích đủ 15 cái nhận 30%/500% AD + tầm đánh vô hạn. Khi đi cùng Dr. Mundo, ký Hợp Đồng Thu Âm cho Aphelios để cộng thêm Damage Amp và Máu vĩnh viễn cho Mundo."
              : "Starts with 5 Chakrams from Heartsteel; at 15 Chakrams gains 30%/500% AD and infinite range. Pair with Dr. Mundo's Record Contract for +5% Damage Amp and permanent Mundo HP."}</p>
          </div>
        </div>
      </section>

      <!-- 2. Interactive 4x7 Visual Boards -->
      <section class="exp-section">
        <div class="exp-sec-head">
          <div>
            <h2>${isVi ? "Bàn Đấu & Xếp Bài Trực Quan Theo Giai Đoạn (4×7 Hex)" : "Interactive Stage-by-Stage 4×7 Hex Boards"}</h2>
            <p class="exp-muted">${isVi ? "Chọn từng giai đoạn để xem vị trí xếp bài, trang bị chuẩn và chép mã Team Planner." : "Switch stages to inspect exact hex positioning, itemization, and copy Team Planner codes."}</p>
          </div>
        </div>
        <div class="exp-mode-tabs">
          ${APH_BOARD_PRESETS.map(p => `
            <button type="button" class="pill exp-aph-tab ${p.id === activePreset.id ? "active" : ""}" data-aphtab="${p.id}" onclick="expSetAphBoardTab('${p.id}')">
              ${esc(isVi ? p.tab_vi : p.tab_en)}
            </button>
          `).join("")}
        </div>
        <div class="exp-board-panel" id="expAphBoardPanel">
          ${renderExpHexBoard(activePreset)}
        </div>
      </section>

      <!-- 2b. Item-Holder Matrix -->
      <section class="exp-section">
        <div class="exp-sec-head">
          <div>
            <h2>${isVi ? "Chuỗi Chuyển Đồ Thực Chiến (Stage 2 → Cấp 7 → Cấp 8/9)" : "Item-Holder Transition Matrix (Stage 2 → Lv 7 → Lv 8/9)"}</h2>
            <p class="exp-muted">${isVi ? "Khi đã vẽ sớm đồ Aphelios/Garen/Lulu, dùng đúng tướng giữ đồ cùng hệ để không mất tiền roll và không loãng shop 4G." : "When slamming Aphelios/Garen/Lulu items early, use in-line holders to save HP without diluting your Lv 8 4-cost pool."}</p>
          </div>
        </div>
        <div class="exp-holder-grid">
          <div class="exp-holder-card">
            <div class="exp-holder-head">
              <strong>${isVi ? "Bộ Đồ Aphelios (AD + Cuồng Đao)" : "Aphelios Items (AD + Guinsoo)"}</strong>
              <div class="exp-it-row">
                <span class="exp-it"><img src="${EXP_ITEMS.Guinsoo.icon}" alt=""></span>
                <span class="exp-it"><img src="${EXP_ITEMS.IE.icon}" alt=""></span>
                <span class="exp-it"><img src="${EXP_ITEMS.LastWhisper.icon}" alt=""></span>
              </div>
            </div>
            <div class="exp-holder-chain">
              <span>${EXP_UNITS.Yunara ? `<img src="${EXP_UNITS.Yunara.icon}" alt="">` : ""}<b>Yunara</b> (S2–3)</span>
              <span class="exp-arrow">→</span>
              <span>${EXP_UNITS.Senna ? `<img src="${EXP_UNITS.Senna.icon}" alt="">` : ""}<b>Senna 2★</b> (${isVi ? "nếu ra sớm" : "if natural"})</span>
              <span class="exp-arrow">→</span>
              <span>${EXP_UNITS.Ezreal ? `<img src="${EXP_UNITS.Ezreal.icon}" alt="">` : ""}<b>Ezreal 2★</b> (Lv 7–8)</span>
              <span class="exp-arrow">→</span>
              <span>${EXP_UNITS.Aphelios ? `<img src="${EXP_UNITS.Aphelios.icon}" alt="">` : ""}<b>Aphelios</b> (Lv 8–9)</span>
            </div>
          </div>

          <div class="exp-holder-card">
            <div class="exp-holder-head">
              <strong>${isVi ? "Bộ Đồ Garen (Tank Chính)" : "Garen Items (Main Tank)"}</strong>
              <div class="exp-it-row">
                <span class="exp-it"><img src="${EXP_ITEMS.Gargoyle.icon}" alt=""></span>
                <span class="exp-it"><img src="${EXP_ITEMS.Sterak.icon}" alt=""></span>
                <span class="exp-it"><img src="${EXP_ITEMS.Sunfire.icon}" alt=""></span>
              </div>
            </div>
            <div class="exp-holder-chain">
              <span>${EXP_UNITS.Sett ? `<img src="${EXP_UNITS.Sett.icon}" alt="">` : ""}<b>Sett</b> (S2–3)</span>
              <span class="exp-arrow">→</span>
              <span>${EXP_UNITS.KSante ? `<img src="${EXP_UNITS.KSante.icon}" alt="">` : ""}<b>K'Sante 2★</b> (Lv 6–7)</span>
              <span class="exp-arrow">→</span>
              <span>${EXP_UNITS.Garen ? `<img src="${EXP_UNITS.Garen.icon}" alt="">` : ""}<b>Garen 2★</b> (Lv 8–9)</span>
            </div>
          </div>

          <div class="exp-holder-card">
            <div class="exp-holder-head">
              <strong>${isVi ? "Bộ Đồ Lulu (Mana / Spam Chiêu)" : "Lulu Items (Mana / Cast Spam)"}</strong>
              <div class="exp-it-row">
                <span class="exp-it"><img src="${EXP_ITEMS.Shojin.icon}" alt=""></span>
                <span class="exp-it"><img src="${EXP_ITEMS.BlueBuff.icon}" alt=""></span>
                <span class="exp-it"><img src="${EXP_ITEMS.Archangel.icon}" alt=""></span>
              </div>
            </div>
            <div class="exp-holder-chain">
              <span>${EXP_UNITS.Seraphine ? `<img src="${EXP_UNITS.Seraphine.icon}" alt="">` : ""}<b>Seraphine</b> (S2–3)</span>
              <span class="exp-arrow">→</span>
              <span>${EXP_UNITS.Lucian ? `<img src="${EXP_UNITS.Lucian.icon}" alt="">` : ""}<b>Lucian</b> (${isVi ? "nhánh B" : "Branch B"})</span>
              <span class="exp-arrow">→</span>
              <span>${EXP_UNITS.Lulu ? `<img src="${EXP_UNITS.Lulu.icon}" alt="">` : ""}<b>Lulu 2★</b> (Lv 7–9)</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. 5-Step Unlock Chain -->
      <section class="exp-section">
        <div class="exp-sec-head">
          <h2>${isVi ? "Chuỗi Mở Khóa 4–5 Tầng (Bắt Buộc Đúng Nhịp)" : "Multi-Layer Unlock Chain (Sequence Matters)"}</h2>
        </div>
        <div class="exp-unlock-chain">
          ${unlocks.map(u => {
            const meta = EXP_UNITS[u.unit];
            const nm = meta ? tEnt("champions", meta.name) : u.unit;
            return `
              <div class="exp-unlock-node">
                <div class="exp-unlock-top">
                  <span class="exp-step-num">${u.step}</span>
                  ${meta ? `<img class="cost-${meta.cost}" src="${esc(meta.icon)}" alt="${esc(nm)}">` : ""}
                  <strong>${esc(nm)}</strong>
                </div>
                <p>${esc(u.gate)}</p>
              </div>`;
          }).join("")}
        </div>
      </section>

      <!-- 4. Agent Critical Audit -->
      <section class="exp-section">
        <div class="exp-sec-head">
          <h2>${isVi ? "Đánh Giá Phản Biện Của Agent (Từ Transcript + CLI Inspect)" : "Agent Critical Audit (Transcript vs. Set 19 Engine)"}</h2>
        </div>
        <div class="exp-audit-grid">
          <div class="exp-audit-box good">
            <h3>${isVi ? "Điểm Mạnh Đã Kiểm Chứng" : "Verified Strengths"}</h3>
            <ul>
              <li>${isVi ? "Khung 8 tướng (Garen, Leona, Dr. Mundo, Alune, Aphelios, Lulu, Alistar, K'Sante) đạt chuẩn 5 tướng tuyến đầu 3–5G và 2 hệ phòng thủ (3 Manager + 2 Bodyguard)." : "The 8-unit core hits 5 frontline units (3–5G) and 2 defensive traits (3 Manager + 2 Bodyguard)."}</li>
              <li>${isVi ? "Kích tự nhiên 2 Choreographer (Garen + Lulu) mà không cần tốn slot kẹp thêm tướng yếu." : "Naturally activates 2 Choreographer (Garen + Lulu) without wasting a slot."}</li>
              <li>${isVi ? "Lulu mở khóa vĩnh viễn vào shop sau 10 lần cast Hyperpop -> lên Cấp 8 bỏ hết tướng 1G vẫn giữ Lulu." : "Lulu stays in your shop permanently once unlocked -> drop 1-cost Hyperpop units at Lv 8."}</li>
            </ul>
          </div>
          <div class="exp-audit-box warn">
            <h3>${isVi ? "4 Rủi Ro & Điểm Cần Sửa So Với Video" : "4 Risks & Corrections vs. Video"}</h3>
            <ul>
              <li>${isVi ? "Nhánh Seraphine tốn 8 vàng roll ở Stage 2: chỉ đánh khi có lõi Kinh Tế hoặc bài đầu khỏe; nếu thiếu tiền hãy chuyển sang Nhánh B (3 Heartsteel)." : "Seraphine branch burns 8g rolling at Stage 2: skip it without Econ augments and pivot to Branch B (3 Heartsteel)."}</li>
              <li>${isVi ? "Thiếu Burn & Sunder nội tại: Bắt buộc ghép Giáp Lửa (Garen) + Cung Xanh (Aphelios), không lên 3 đồ thủ thuần bỏ qua giảm hồi máu." : "0 innate Burn & Sunder: Sunfire (Garen) + Last Whisper (Aphelios) are mandatory."}</li>
              <li>${isVi ? "Video 1 gợi ý Gnar cầm Cuồng Đao hộ, nhưng Gnar có cơ chế đạn (uses_ammo) — Yunara cầm Cuồng Đao ổn định hơn." : "Video 1 suggests Gnar as Guinsoo holder, but Gnar has an ammo mechanic—Yunara holds Guinsoo cleaner."}</li>
              <li>${isVi ? "Video 2 nhầm Alistar kích Choreographer; thực tế Alistar là Country (cung cấp Hard CC + hồi phục), Choreographer đã có từ Garen + Lulu." : "Video 2 misstates Alistar as Choreographer; Alistar is Country (Hard CC + sustain), while Garen + Lulu provide 2 Choreographer."}</li>
              <li>${isVi ? "Tránh lẻ 4 Heartsteel ở Cấp 9: Mốc Heartsteel là 1/3/5/7 — nếu không có Ấn Heartsteel, hãy kẹp Rell (5G) ở Cấp 9 thay vì Yone." : "Avoid awkward 4 Heartsteel at Lv9: Heartsteel breakpoints are 1/3/5/7—cap with Rell (5G) unless holding Heartsteel Emblem."}</li>
            </ul>
          </div>
        </div>
        <div class="exp-sources-row">
          <span>${isVi ? "Video nguồn đã cào transcript:" : "Transcript-analyzed sources:"}</span>
          <a class="btn" href="https://www.youtube.com/watch?v=Xj_lOVxoC98" target="_blank" rel="noopener">KR Guide (우마애) ${ICO.ext}</a>
          <a class="btn" href="https://www.youtube.com/watch?v=tVaOd4VXf2c" target="_blank" rel="noopener">Aphelios + Lulu 95 ${ICO.ext}</a>
        </div>
      </section>
    </div>
  `;
}
