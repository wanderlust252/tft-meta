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
  Rell: { name: "Rell", cost: 1, icon: "/assets/champions/da_rell19.png" },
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
  Wukong: { name: "Wukong", cost: 4, icon: "/assets/champions/da_wukong19.png" }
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
  SpiritVisage: { name: "Spirit Visage", icon: "/assets/items/da_spiritvisage.png" }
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
  const perCast = 2 + Math.floor(g / 10);
  const casts = Math.ceil(185 / perCast);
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
  if(barEl) barEl.style.width = `${Math.round((res.perCast / 9) * 100)}%`;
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
              <span>${isVi ? "Nhiệm vụ: 185 Danh Vọng" : "Quest: 185 Fame"}</span>
              <span class="exp-plat-pill">${isVi ? "Đĩa Bạch Kim: +15% Chống Chịu & +1g/cast" : "Platinum: +15% Durability & +1g/cast"}</span>
            </div>
            <p class="exp-muted">${isVi
              ? "Mỗi lần tung chiêu trong giao tranh người chơi nhận 2 Danh Vọng + 1 cho mỗi 10g đang ôm (tối đa 70g = 9 Danh Vọng/cast)."
              : "On cast in player combat, gains 2 Fame + 1 per 10g held (capped at 70g = 9 Fame/cast)."}</p>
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
              <div class="exp-muted">${isVi ? "Kéo thanh vàng hoặc chọn mốc để xem tốc độ chạm Đĩa Bạch Kim (185 Danh Vọng)" : "Drag the gold slider or pick a threshold to see Platinum (185 Fame) speed"}</div>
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
                <span>${isVi ? "Số lần Cast cần" : "Casts to 185"}</span>
                <strong id="expCastsNeeded" class="plat">${calc.casts}</strong>
              </div>
            </div>
          </div>
          <div class="exp-bar-wrap">
            <div class="exp-bar-track">
              <div class="exp-bar-fill" id="expFameBar" style="width:${Math.round((calc.perCast / 9) * 100)}%"></div>
            </div>
            <div class="exp-bar-labels">
              <span>0g (+2/cast • 93 casts)</span>
              <span>50g (+7/cast • 27 casts)</span>
              <span>70g+ (+9/cast • 21 casts)</span>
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
              <p>${isVi ? "Độ trâu + hồi máu giúp Illaoi cast 3–4 lần/round; sau khi đạt Đĩa Bạch Kim (185 Danh Vọng) mỗi lần cast in thêm +1g nuôi thẳng lên Cấp 9." : "Sustain + durability lets Illaoi cast 3–4 times per round; once Platinum (185 Fame), each cast prints +1g to fund Lv 9."}</p>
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
    tags: ["Econ Tech", "Flex Guide", "Patch 19.1"],
    updated: "2026-12-10",
    readMinutes: 6,
    coverIcon: "/assets/champions/da_illaoi19.png",
    secondaryIcon: "/assets/champions/da_sona19.png",
    en: {
      title: "Illbeats / Illaoi 3★ + Collab Flex Playbook",
      summary: "Dual gold-and-copy econ engine using Platinum Illaoi (185 Fame) + Collab (Sona 7G gate), complete with Fame Calculator and interactive pivot tree."
    },
    vi: {
      title: "Illbeats / Illaoi 3★ + Collab Flex Playbook",
      summary: "Động cơ in tiền kép từ Illaoi Đĩa Bạch Kim (185 Danh Vọng) + Collab (mở Sona 7G), kèm máy tính Danh Vọng và cây quyết định xoay bài tương tác."
    },
    renderBody: renderIllbeatsArticleBody
  }
];
