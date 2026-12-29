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
  Nunu: { name: "Nunu & Willump", cost: 5, icon: "/assets/champions/da_nunu19.png" },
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
  Senna: { name: "Senna", cost: 3, icon: "/assets/champions/da_senna19.png" },
  Ashe: { name: "Ashe", cost: 2, icon: "/assets/champions/da_ashe19.png" },
  Elise: { name: "Elise", cost: 1, icon: "/assets/champions/da_elise19.png" },
  Nidalee: { name: "Nidalee", cost: 5, icon: "/assets/champions/da_nidalee19.png" },
  RenataGlasc: { name: "Renata Glasc", cost: 2, icon: "/assets/champions/da_renataglasc19.png" },
  MissFortune: { name: "Miss Fortune", cost: 5, icon: "/assets/champions/da_missfortune19.png" },
  Neeko: { name: "Neeko", cost: 1, icon: "/assets/champions/da_neeko19.png" },
  Gwen: { name: "Gwen", cost: 5, icon: "/assets/champions/da_gwen19.png" },
  Shyvana: { name: "Shyvana", cost: 4, icon: "/assets/champions/da_shyvana19.png" },
  Tibbers: { name: "Tibbers", cost: 3, icon: "/assets/champions/da_tibbers19.png" },
  Lux: { name: "Lux", cost: 2, icon: "/assets/champions/da_lux19.png" },
  Yasuo: { name: "Yasuo", cost: 4, icon: "/assets/champions/da_yasuo19.png" },
  Ekko: { name: "Ekko", cost: 3, icon: "/assets/champions/da_ekko19.png" },
  Kennen: { name: "Kennen", cost: 1, icon: "/assets/champions/da_kennen19.png" },
  Qiyana: { name: "Qiyana", cost: 2, icon: "/assets/champions/da_qiyana19.png" },
  AkaliTD: { name: "True Damage Akali", cost: 5, icon: "/assets/champions/da_akali_truedamage19.png" },
  Briar: { name: "Briar", cost: 3, icon: "/assets/champions/da_briar19.png" },
  Camille: { name: "Camille", cost: 2, icon: "/assets/champions/da_camille19.png" }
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
  Crownguard: { name: "Crownguard", icon: "/assets/items/da_crownguard.png" },
  Quicksilver: { name: "Quicksilver", icon: "/assets/items/da_quicksilver.png" },
  Morello: { name: "Morellonomicon", icon: "/assets/items/da_morellonomicon.png" },
  EdgeOfNight: { name: "Edge of Night", icon: "/assets/items/da_edgeofnight.png" },
  AdaptiveHelm: { name: "Adaptive Helm", icon: "/assets/items/da_adaptivehelm.png" },
  StrikersFlail: { name: "Striker's Flail", icon: "/assets/items/da_strikersflail.png" },
  ThiefsGloves: { name: "Thief's Gloves", icon: "/assets/items/da_thiefsgloves.png" },
  HOJ: { name: "Hand of Justice", icon: "/assets/items/da_handofjustice.png" },
  Rabadon: { name: "Rabadon's Deathcap", icon: "/assets/items/da_rabadonsdeathcap.png" },
  BT: { name: "Bloodthirster", icon: "/assets/items/da_bloodthirster.png" }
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
    tags: ["CN/KR Tech", "Triple Route 95", "Agent Audit"],
    updated: "2026-12-18",
    readMinutes: 10,
    coverIcon: "/assets/champions/da_aphelios19.png",
    secondaryIcon: "/assets/champions/da_gwen19.png",
    en: {
      title: "Aphelios CN 95 Playbook: Choreographer TF, Gwen Ionic 95 & Lulu Hyperpop",
      summary: "Three Challenger CN/KR Aphelios routes in one interactive guide: Choreographer + TF 6×5G Exodia (编舞月卡九五), the new Gwen + Aphelios 5 Ionic Spark 95 (格温月男九五), and Lulu Hyperpop On-Hit."
    },
    vi: {
      title: "Aphelios CN 95 Toàn Tập: Biên Đạo TF, Gwen Ionic 95 & Lulu Hyperpop",
      summary: "Ba giáo án Aphelios 95 từ cao thủ Trung/Hàn: Biên Đạo TF 6 tướng 5G (编舞月卡九五), giáo án mới Gwen + Aphelios 5 Ionic Spark (格温月男九五) và bản Lulu Hyperpop On-Hit."
    },
    renderBody: renderApheliosLuluArticleBody
  },
  {
    slug: "mf-jazz-smeech-exodia",
    tags: ["Econ 95", "Anti-Aurora", "GM/Challenger"],
    updated: "2026-12-16",
    readMinutes: 5,
    coverIcon: "/assets/champions/da_missfortune19.png",
    secondaryIcon: "/assets/champions/da_smeech19.png",
    en: {
      title: "Miss Fortune Jazz Smeech 95: Econ Pivot & Anti-Aurora Guide",
      summary: "When Econ augments push you to Lv 9 in a Zeri-nerfed meta: cheap Lucian/Galio/K'Sante opener, triple AoE (MF + Nunu + Smeech), 8-Bit item scaling, and Rakan Lv 10 cap."
    },
    vi: {
      title: "Giáo Án Miss Fortune Jazz Smeech 95: Bài Lõi Tiền & Khắc Chế Aurora",
      summary: "Lối ra khi game trả nhiều lõi tiền buộc lên 9: khung def rẻ Lucian + Galio + K'Sante, sát thương AoE hủy diệt hàng sau từ MF + Nunu + Smeech, hack đồ 8-Bit mốc 125k/175k và chốt Rakan ở Lv 10."
    },
    renderBody: renderMfJazzExodiaArticleBody
  },
  {
    slug: "yasuo-dual-playbook-192b",
    tags: ["CN/MetaTFT", "Dual Route", "Patch 19.2B"],
    updated: "2026-12-29",
    readMinutes: 7,
    coverIcon: "/assets/champions/da_yasuo19.png",
    secondaryIcon: "/assets/champions/da_yone19.png",
    en: {
      title: "Yasuo Dual Playbook (19.2B): 5 True Damage Cashout & 4 Slayer Choreographer",
      summary: "Two trending Set 19 Yasuo routes side-by-side: Tencent S-Tier 5 True Damage B-Side 500–600 Bling cashout, and the Bilibili/MetaTFT 4 Slayer + 3 Choreographer Yasuo/Yone duo carry board."
    },
    vi: {
      title: "Giáo Án Yasuo Toàn Tập (19.2B): 5 True Damage Nổ Hũ & 4 Đồ Tể Biên Đạo",
      summary: "Hai giáo án Yasuo đang hot nhất Mùa 19 trong một trang tương tác: bài Tier S Tencent 5 True Damage Mặt B nổ hũ 500–600 Bling và bài Bilibili/MetaTFT 4 Đồ Tể + 3 Biên Đạo song kiếm Yasuo + Yone."
    },
    renderBody: renderYasuoDualArticleBody
  }
];

let expAphRoute = "choreo_tf";
let expAphBoardTab = "lv8";
let expAphTfBoardTab = "tf_lv9";
let expAphGwenBoardTab = "gw_lv9";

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

const APH_TF_BOARD_PRESETS = [
  {
    id: "tf_s2",
    tab_en: "1. Stage 2–3: Beach Pop Ashe + Elise",
    tab_vi: "1. Stage 2–3: Beach Pop Ashe + Elise",
    title_en: "Stage 2–3 Opener — Unlock Ashe at 2-1 via Beach Pop + Elise Frontman",
    title_vi: "Giữ Bàn Stage 2–3 — Mở Ashe Ngay 2-1 (Beach Pop 2 Đồ) + Elise Khống Chế",
    code: "024304243F23FD407428000000000000TFTSet19",
    traits_en: "3 Beach Pop (1 Instrument) • 3 Frontman • 2 Swiftstriker • 1 Heartsteel",
    traits_vi: "3 Beach Pop (1 Nhạc Cụ) • 3 Frontman • 2 Swiftstriker • 1 Heartsteel",
    note_en: "During Stage 1 PvE, place 2 items/components on a Beach Pop unit (Taric/Zoe/Renekton) to trigger Ashe's Next-Shop Guarantee on 2-1 with 0g rolled. Ashe holds Aphelios AD items seamlessly while Elise stuns the enemy top DPS for easy Stage 2–3 winstreaks. Bench Heartsteel units for Stage 3-7.",
    note_vi: "Ngay vòng quái Stage 1, lắp 2 trang bị/mảnh lên tướng Beach Pop (Taric/Zoe/Renekton) để mở khóa Ashe chắc chắn ở shop 2-1 với 0 vàng roll. Ashe cầm hộ đồ Aphelios cực mạnh, Elise bắn kén choáng chủ lực địch giúp nối chuỗi thắng dài Stage 2–3. Nhớ ôm sẵn tướng Heartsteel trên hàng chờ.",
    slots: [
      { idx: 2, unit: "Taric", items: [] },
      { idx: 3, unit: "Renekton", items: ["Gargoyle", "Sterak"] },
      { idx: 4, unit: "Elise", items: [] },
      { idx: 5, unit: "Sett", items: [] },
      { idx: 11, unit: "Jax", items: [] },
      { idx: 27, unit: "Ashe", items: ["Guinsoo", "Quicksilver"] }
    ]
  },
  {
    id: "tf_lv8_pre",
    tab_en: "2. Lv 8 Pre-Unlock (Ashe Bridge)",
    tab_vi: "2. Cấp 8 Chờ Mở Aphelios (Ashe)",
    title_en: "Lv 8 Pre-Unlock — Field 4 Heartsteel at 3-7 Wolves -> Roll Alune 2★",
    title_vi: "Cấp 8 Tạm Trước Khi Mở Aphelios — Mở Alune Ở Quái 3-7 & Roll Alune/Yone 2★",
    code: "024014124283EE3E94233F2411000000TFTSet19",
    traits_en: "3 Choreographer • 3 Heartsteel • 2 Bodyguard • 2 Manager • 1 Synthwave",
    traits_vi: "3 Choreographer • 3 Heartsteel • 2 Bodyguard • 2 Manager • 1 Synthwave",
    note_en: "Pro trick: Field 4 Heartsteel/Prodigy during Stage 3-7 PvE (Wolves) at Lv 7 to unlock Alune at 4-1 with zero PvP HP loss. At Lv 8 (4-1/4-2), Ashe 2★ keeps killing enemy units to save HP while you roll for Alune 2★ or Yone 2★ to unlock Aphelios.",
    note_vi: "Mẹo cao thủ CN: Ra sân 4 tướng Heartsteel/Prodigy ngay vòng quái Sói 3-7 (Cấp 7) để mở Alune ở shop 4-1 mà không tốn 1 giọt máu PvP. Lên Cấp 8 (4-1/4-2), dùng Ashe 2★ giữ đồ hạ bớt tướng địch bảo toàn máu trong lúc roll tìm Alune 2★ hoặc Yone 2★ mở Aphelios.",
    slots: [
      { idx: 2, unit: "Leona", items: [] },
      { idx: 3, unit: "Garen", items: ["Gargoyle", "Sterak", "Warmog"] },
      { idx: 4, unit: "KSante", items: [] },
      { idx: 5, unit: "Sett", items: [] },
      { idx: 21, unit: "Alune", items: [] },
      { idx: 24, unit: "RenataGlasc", items: [] },
      { idx: 26, unit: "Ahri", items: ["Morello"] },
      { idx: 27, unit: "Ashe", items: ["Guinsoo", "Quicksilver", "LastWhisper"] }
    ]
  },
  {
    id: "tf_lv8_post",
    tab_en: "3. Lv 8 Stabilize (1★ Aphelios)",
    tab_vi: "3. Cấp 8 Đổi Bài (Aphelios 1★)",
    title_en: "Lv 8 Post-Unlock — Lock Aphelios + 3 Choreo, Flex Every Other Slot to 5G",
    title_vi: "Cấp 8 Sau Khi Mở Aphelios — Khóa Aphelios + 3 Biên Đạo, Slot Dư Linh Hoạt Lên 5G",
    code: "024014124004283EE3E94393F1000000TFTSet19",
    traits_en: "3 Choreographer • 3 Heartsteel • 2 Manager • 2 Frontman • 1 Synthwave",
    traits_vi: "3 Choreographer • 3 Heartsteel • 2 Manager • 2 Frontman • 1 Synthwave",
    note_en: "Core CN rule: Aphelios + 3 Choreographers stay locked, while every flex slot (Galio, Viego...) immediately upgrades into any 5-cost you hit on Lv 8 (Twisted Fate, Nunu, Dr. Mundo, Nidalee). Aphelios 1★ + Garen/Leona 2★ easily stabilizes Stage 4 to econ to Lv 9.",
    note_vi: "Quy tắc vàng từ 洛城烟雨楼: Cố định Aphelios + 3 tướng Biên Đạo, mọi slot phụ (Galio, Viego...) bắt được tướng 5G nào ở Cấp 8 (Twisted Fate, Nunu, Dr. Mundo, Nidalee) là thay thẳng vào nâng sức mạnh tức thì. Chỉ cần Garen/Leona 2★ + Aphelios 1★ là đủ giữ máu tích tiền lên 9.",
    slots: [
      { idx: 3, unit: "Garen", items: ["Gargoyle", "Sterak", "Warmog"] },
      { idx: 8, unit: "Galio", items: [] },
      { idx: 9, unit: "Leona", items: [] },
      { idx: 10, unit: "Viego", items: [] },
      { idx: 11, unit: "Sett", items: [] },
      { idx: 21, unit: "Alune", items: [] },
      { idx: 23, unit: "Ahri", items: ["Morello"] },
      { idx: 27, unit: "Aphelios", items: ["Guinsoo", "Quicksilver", "LastWhisper"] }
    ]
  },
  {
    id: "tf_lv9",
    tab_en: "4. Lv 9 Standard (编舞月卡九五)",
    tab_vi: "4. Cấp 9 Chuẩn (编舞月卡九五)",
    title_en: "Lv 9 Formula — Choreographer Aphelios + Twisted Fate + Disco Nunu",
    title_vi: "Công Thức Cấp 9 Chuẩn (编舞月卡九五) — Biên Đạo Aphelios + Twisted Fate + Nunu Disco",
    code: "024014123FB4283EE41E3E94353F1000TFTSet19",
    traits_en: "3 Manager • 3 Heartsteel • 2 Choreographer • 2 Frontman • 1 Tango • 1 Disco • 1 Record Mogul • 1 Synthwave",
    traits_vi: "3 Manager • 3 Heartsteel • 2 Choreographer • 2 Frontman • 1 Tango • 1 Disco • 1 Record Mogul • 1 Synthwave",
    note_en: "Exact pixel-verified CN chart: Garen solo Row 1 (double Choreo Shield); Leona + Mundo + Sett in Row 2 (still inside Front-2-Row Shield zone, skipping K'Sante/2 Bodyguard!); Nunu starts Row 4 to snapshot Choreo Damage Amp while triggering Disco Fever (+125% team AS); TF sits at hex 26 next to Aphelios (hex 27) to grant Tango (+15% AS + innate Burn/Wound!).",
    note_vi: "Chuẩn sơ đồ gốc 洛城烟雨楼: Garen solo Hàng 1 (x2 Lá Chắn Biên Đạo); Leona + Mundo + Sett đứng Hàng 2 (vẫn ăn Lá Chắn 2 hàng đầu, chủ động bỏ K'Sante / 2 Bodyguard!); Nunu xuất phát Hàng 4 lấy Damage Amp của Biên Đạo và bật Sốt Disco (+125% Tốc Đánh toàn đội); TF đứng ô 26 sát Aphelios (ô 27) cấp Tango (+15% Tốc Đánh + Thiêu Đốt/Giảm Hồi Máu nội tại!).",
    slots: [
      { idx: 3, unit: "Garen", items: ["Gargoyle", "Sterak", "Warmog"] },
      { idx: 9, unit: "Leona", items: ["Crownguard"] },
      { idx: 10, unit: "DrMundo", items: [] },
      { idx: 11, unit: "Sett", items: [] },
      { idx: 21, unit: "Alune", items: [] },
      { idx: 22, unit: "Nunu", items: [] },
      { idx: 23, unit: "Ahri", items: [] },
      { idx: 26, unit: "TwistedFate", items: ["Shojin", "Archangel"] },
      { idx: 27, unit: "Aphelios", items: ["Guinsoo", "Quicksilver", "LastWhisper"] }
    ]
  },
  {
    id: "tf_cap",
    tab_en: "5. Max Cap: 6× 5-Cost Exodia",
    tab_vi: "5. Max Cap: Exodia 6 Tướng 5G",
    title_en: "Lv 9/10 Ultra Cap — Full 6× 5-Cost Exodia (Add Nidalee + Rell)",
    title_vi: "Trần Tối Đa Cấp 9/10 — Exodia 6 Tướng 5 Vàng (Nidalee + Rell Thay Tướng Kích Hệ)",
    code: "024014123FB42241D41E3E94353F1000TFTSet19",
    traits_en: "3 Choreographer • 2 Manager • 1 Tango • 1 Disco • 1 R&B • 1 Record Mogul • 1 Mariachi • 1 Heartsteel (6× 5G!)",
    traits_vi: "3 Choreographer • 2 Manager • 1 Tango • 1 Disco • 1 R&B • 1 Record Mogul • 1 Mariachi • 1 Heartsteel (6 Tướng 5G!)",
    note_en: "Once your 5-costs hit 2★, Aphelios stays permanently unlocked even without Alune/Sett: upgrade into 6 five-costs (Aphelios, TF, Mundo, Nunu, Nidalee, Rell) for 3 Choreographer + R&B (-6% Ability dmg). At Lv 10 (024014123FB42242841D41E3EE4353F1TFTSet19), drop Ahri for Rell while keeping Alune + Sett for 3 Heartsteel + 3 Manager + 2 Frontman!",
    note_vi: "Khi dàn 5G đã lên 2★, Aphelios đã mở vĩnh viễn nên có thể thay cặp kích hệ bằng Nidalee (5G) + Rell (5G) để đạt mốc Exodia 6 tướng 5 Vàng (3 Biên Đạo + R&B giảm 6% sát thương kỹ năng). Nếu lên Cấp 10 (mã: 024014123FB42242841D41E3EE4353F1TFTSet19), bỏ Ahri thay bằng Rell và giữ cả Alune + Sett để full 3 Heartsteel + 3 Manager + 2 Frontman!",
    slots: [
      { idx: 3, unit: "Garen", items: ["Gargoyle", "Sterak", "Warmog"] },
      { idx: 8, unit: "Rell", items: ["Crownguard"] },
      { idx: 9, unit: "Leona", items: [] },
      { idx: 10, unit: "DrMundo", items: [] },
      { idx: 22, unit: "Nunu", items: [] },
      { idx: 23, unit: "Ahri", items: [] },
      { idx: 24, unit: "Nidalee", items: [] },
      { idx: 26, unit: "TwistedFate", items: ["Shojin", "Archangel", "Morello"] },
      { idx: 27, unit: "Aphelios", items: ["Guinsoo", "Quicksilver", "LastWhisper"] }
    ]
  }
];

function expSetAphRoute(route){
  if(expAphRoute === route) return;
  expAphRoute = route;
  document.querySelectorAll(".exp-aph-route-btn").forEach(b => b.classList.toggle("active", b.dataset.aphroute === route));
  const box = $("#expAphRouteBody");
  if(box){
    box.innerHTML = route === "choreo_tf"
      ? renderApheliosChoreoTfRoute()
      : (route === "gwen_ionic" ? renderApheliosGwenRoute() : renderApheliosLuluRoute());
  }
}

function expSetAphGwenBoardTab(id){
  if(expAphGwenBoardTab === id) return;
  expAphGwenBoardTab = id;
  document.querySelectorAll(".exp-aphgw-tab").forEach(b => b.classList.toggle("active", b.dataset.aphgwtab === id));
  const preset = APH_GWEN_BOARD_PRESETS.find(p => p.id === id) || APH_GWEN_BOARD_PRESETS[4];
  const panel = $("#expAphGwenBoardPanel");
  if(panel) panel.innerHTML = renderExpHexBoard(preset);
}

const APH_GWEN_BOARD_PRESETS = [
  {
    id: "gw_s2",
    tab_en: "1. Stage 2–3: Ionic + Tibbers",
    tab_vi: "1. Stage 2–3: Ionic + Tibbers",
    title_en: "Stage 2–3 Opener — Unlock Tibbers (Annie 2★ + 1 Item) & Farm Ionic Cheers",
    title_vi: "Giữ Bàn Stage 2–3 — Mở Tibbers (Annie 2★ + 1 Đồ) & Tích Cổ Vũ Fan Ionic Spark",
    code: "023F0433417440428411000000000000TFTSet19",
    traits_en: "4 Ionic Spark • 2 Bodyguard • 2 Heartsteel",
    traits_vi: "4 Ionic Spark • 2 Bodyguard • 2 Heartsteel",
    note_en: "Field Annie 2★ with 1 item to unlock Tibbers and start stacking the 250 Ionic Spark fan cheers for Gwen. Yunara holds Aphelios AD items cleanly; Annie provides innate Burn/Wound so position her row 2 next to Tibbers.",
    note_vi: "Cho Annie 2★ cầm 1 đồ để mở khóa Tibbers và tích sớm 250 lượt cổ vũ fan Ionic Spark mở Gwen. Yunara cầm hộ đồ AD cho Aphelios; Annie có sẵn Thiêu Đốt/Giảm Hồi Máu nên xếp hàng 2 cạnh Tibbers để kịp tung chiêu.",
    slots: [
      { idx: 2, unit: "Tibbers", items: ["Gargoyle", "Warmog"] },
      { idx: 3, unit: "KSante", items: [] },
      { idx: 4, unit: "Sett", items: [] },
      { idx: 9, unit: "Annie", items: [] },
      { idx: 21, unit: "Lux", items: [] },
      { idx: 27, unit: "Yunara", items: ["Guinsoo", "IE"] }
    ]
  },
  {
    id: "gw_lv7_7is",
    tab_en: "2. Lv 7–8: 7 Ionic Farm",
    tab_vi: "2. Cấp 7–8: 7 Ionic Farm",
    title_en: "Lv 7–8 Def — 7 Ionic Spark Farm (Gold + Consumables Every 2 Combats)",
    title_vi: "Def Cấp 7–8 — Kẹp 7 Ionic Spark Lấy Tiền + Vật Phẩm Buff Đẩy Cấp 9",
    code: "024403FD3F0433417429409000000000TFTSet19",
    traits_en: "7 Ionic Spark • 2 Frontman",
    traits_vi: "7 Ionic Spark • 2 Frontman",
    note_en: "Alternative tempo route: equip 3 items on an Ionic Spark unit at Lv 7 to unlock Jinx and immediately activate 7 Ionic Spark (+400 HP + gold & a consumable every 2 player combats). Use this extra economy and buff loot to stabilize HP and push Lv 9, or pivot based on your Lv 8 roll.",
    note_vi: "Hướng đánh farm tài nguyên: lắp 3 đồ lên tướng Ionic Spark ở Cấp 7 để mở Jinx và kích thẳng 7 Ionic Spark (+400 Máu, mỗi 2 giao tranh PvP nhận vàng + vật phẩm buff). Tận dụng lượng tiền và đồ buff này để def giữ máu đẩy Cấp 9 hoặc xoay bài tùy kết quả roll Cấp 8.",
    slots: [
      { idx: 2, unit: "Tibbers", items: [] },
      { idx: 3, unit: "Shyvana", items: ["Gargoyle", "Warmog", "Ionic"] },
      { idx: 4, unit: "Elise", items: [] },
      { idx: 9, unit: "Annie", items: [] },
      { idx: 21, unit: "Lux", items: [] },
      { idx: 25, unit: "Yunara", items: [] },
      { idx: 27, unit: "Jinx", items: ["Guinsoo", "IE", "LastWhisper"] }
    ]
  },
  {
    id: "gw_lv8",
    tab_en: "3. Lv 8: Alune 2★ Unlock",
    tab_vi: "3. Cấp 8: Mở Aphelios",
    title_en: "Lv 8 Stabilize — 5 Ionic Spark (Jinx Holds AD) + Roll Alune 2★ for Aphelios",
    title_vi: "Cấp 8 Giữ Máu — 5 Ionic Spark (Jinx Cầm Đồ AD) & Roll Alune 2★ Mở Aphelios",
    code: "024294334094173F03EE411412000000TFTSet19",
    traits_en: "5 Ionic Spark • 3 Bodyguard • 2 Prodigy • 2 Heartsteel • 2 Manager",
    traits_vi: "5 Ionic Spark • 3 Bodyguard • 2 Prodigy • 2 Heartsteel • 2 Manager",
    note_en: "If rich enough at Lv 8, roll for Alune 2★ (unlocked via 4 Heartsteel at 3-7 Wolves) or Yone 2★ to unlock Aphelios, while Shyvana holds tank items and Annie covers Burn. If you miss Alune/Yone 2★ and are low on gold, bail out to Jinx + Yuumi.",
    note_vi: "Nếu lên 8 đủ tiền, roll tìm Alune 2★ (đã mở ở Sói 3-7 bằng 4 Heartsteel) hoặc Yone 2★ để mở Aphelios, Shyvana cầm đồ tank còn Annie giữ Burn nội tại. Nếu lên 8 nghèo và hụt Alune/Yone 2★, xoay ngay sang bài Jinx + Yuumi giữ Top 4.",
    slots: [
      { idx: 1, unit: "Leona", items: ["Ionic"] },
      { idx: 2, unit: "Tibbers", items: [] },
      { idx: 3, unit: "Shyvana", items: ["Gargoyle", "Warmog", "Sunfire"] },
      { idx: 4, unit: "KSante", items: [] },
      { idx: 9, unit: "Annie", items: [] },
      { idx: 21, unit: "Lux", items: [] },
      { idx: 23, unit: "Alune", items: [] },
      { idx: 27, unit: "Jinx", items: ["Guinsoo", "IE", "LastWhisper"] }
    ]
  },
  {
    id: "gw_bail_yuumi",
    tab_en: "4. Bailout: Jinx + Yuumi",
    tab_vi: "4. Xoay Nghèo: Jinx + Yuumi",
    title_en: "Lv 8 Poor Bailout — Missed Alune/Yone 2★? Pivot to Jinx + Yuumi",
    title_vi: "Cửa Thoát Hiểm Cấp 8 Nghèo — Hụt Alune/Yone 2★ → Xoay Sang Jinx + Yuumi",
    code: "024094414294044114173F0433000000TFTSet19",
    traits_en: "6 Ionic Spark • 2 Bodyguard • 1 Melodic Heart",
    traits_vi: "6 Ionic Spark • 2 Bodyguard • 1 Melodic Heart",
    note_en: "When Lv 8 is too poor to hit Alune 2★ or Yone 2★ for Aphelios, keep Jinx 2★ as your AD carry and pair her with Yuumi (AP + Flat Shred). Keep Annie row 2 for innate Burn/Wound and pair Ionic Spark on Shyvana so % Shred multiplies before Yuumi's Flat Shred.",
    note_vi: "Khi lên 8 nghèo và không ra Alune 2★ hoặc Yone 2★ để mở Aphelios, giữ Jinx 2★ cầm trọn đồ AD và kẹp thêm Yuumi (AP + Flat Shred). Giữ Annie hàng 2 lấy Thiêu Đốt nội tại và lắp Nỏ Sét trên Shyvana để % Shred nhân trước Flat Shred của Yuumi.",
    slots: [
      { idx: 2, unit: "Tibbers", items: [] },
      { idx: 3, unit: "Shyvana", items: ["Gargoyle", "Warmog", "Ionic"] },
      { idx: 4, unit: "Gwen", items: ["JG", "HOJ"] },
      { idx: 5, unit: "KSante", items: [] },
      { idx: 9, unit: "Annie", items: [] },
      { idx: 21, unit: "Lux", items: [] },
      { idx: 24, unit: "Yuumi", items: ["BlueBuff", "Rabadon"] },
      { idx: 27, unit: "Jinx", items: ["Guinsoo", "IE", "LastWhisper"] }
    ]
  },
  {
    id: "gw_lv9",
    tab_en: "5. Lv 9: 5 Ionic + Aphelios",
    tab_vi: "5. Cấp 9: 5 Ionic + Aphelios",
    title_en: "Lv 9 Cap — 5 Ionic Spark + 3 Heartsteel + 3 Bodyguard (Or MF Ionic Cap)",
    title_vi: "Cấp 9 Trần Cao — 5 Ionic Spark + 3 Heartsteel + 3 Bodyguard (Hoặc Kẹp Miss Fortune)",
    code: "024043F14294334094173EE411412000TFTSet19",
    traits_en: "5 Ionic Spark • 3 Heartsteel • 3 Bodyguard • 2 Prodigy • 2 Manager • 1 Melodic Heart",
    traits_vi: "5 Ionic Spark • 3 Heartsteel • 3 Bodyguard • 2 Prodigy • 2 Manager • 1 Melodic Heart",
    note_en: "If Aphelios is unlocked and you can push Lv 9, cap with Gwen + Aphelios (or run the Web Lite 'Ionic Spark' Lv 9 Miss Fortune board: Jinx, Miss Fortune, Gwen, Shyvana, K'Sante, Aurora, Annie, Elise, Tibbers). Keep Sunfire/Red Buff since Gwen replaces Annie's Burn.",
    note_vi: "Nếu đã mở Aphelios và đủ lực lên 9, đánh trần cao với Gwen + Aphelios (hoặc nếu không theo Heartsteel có thể đánh luôn bài Ionic Spark Cấp 9 dùng Miss Fortune trên tab Meta Web Lite). Bắt buộc giữ Giáp Lửa/Bùa Đỏ khi bỏ Annie để không hụt Thiêu Đốt.",
    slots: [
      { idx: 1, unit: "Leona", items: ["Ionic"] },
      { idx: 2, unit: "Tibbers", items: [] },
      { idx: 3, unit: "Shyvana", items: ["Gargoyle", "Warmog", "Sunfire"] },
      { idx: 4, unit: "Gwen", items: ["JG", "HOJ", "Rabadon"] },
      { idx: 5, unit: "KSante", items: [] },
      { idx: 21, unit: "Lux", items: [] },
      { idx: 23, unit: "Alune", items: [] },
      { idx: 25, unit: "Jinx", items: [] },
      { idx: 27, unit: "Aphelios", items: ["Guinsoo", "IE", "LastWhisper"] }
    ]
  },
  {
    id: "gw_lv10_cap",
    tab_en: "6. Lv 10 Ideal Exodia",
    tab_vi: "6. Cấp 10 Lý Tưởng",
    title_en: "Ideal Final Form (Lv 10) — Mundo, Nunu, TF, Aphelios, Rell, Alune, Sett, Gwen, Shyvana, Elise",
    title_vi: "Chốt Form Lý Tưởng (Cấp 10) — Mundo, Nunu, TF, Aphelios, Rell, Alune, Sett, Gwen, Shyvana, Elise",
    code: "023FB41E4353F14223EE4284044293FDTFTSet19",
    traits_en: "4 Frontman • 3 Heartsteel • 3 Ionic Spark • 2 Manager • 1 Tango • 1 Disco • 1 Record Mogul • 1 R&B • 1 Beat Master • 1 Melodic Heart",
    traits_vi: "4 Frontman • 3 Heartsteel • 3 Ionic Spark • 2 Manager • 1 Tango • 1 Disco • 1 Record Mogul • 1 R&B • 1 Beat Master • 1 Melodic Heart",
    note_en: "5× 3–5G frontline (Mundo, Nunu, Rell, Gwen, Shyvana) + 3 defensive traits (4 Frontman, 2 Manager, 1 R&B). Twisted Fate (Tango 1) grants innate Burn/Wound so you save Sunfire/Morello! Position Elise row 2 next to Tank (60/120 Mana) so she survives to cast her stun.",
    note_vi: "Chuẩn 5 tướng tuyến đầu 3–5G (Mundo, Nunu, Rell, Gwen, Shyvana) + 3 hệ phòng thủ (4 Frontman, 2 Manager, 1 R&B). Twisted Fate (Tango 1) cấp sẵn Thiêu Đốt/Giảm Hồi Máu giúp bỏ Giáp Lửa/Quỷ Thư! Xếp Elise hàng 2 cạnh Tank (Mana 60/120) để không chết sốc trước khi kịp tung choáng.",
    slots: [
      { idx: 1, unit: "Rell", items: [] },
      { idx: 2, unit: "DrMundo", items: ["Warmog", "Gargoyle"] },
      { idx: 3, unit: "Shyvana", items: ["Ionic", "SpiritVisage"] },
      { idx: 4, unit: "Gwen", items: ["JG", "HOJ", "Rabadon"] },
      { idx: 5, unit: "Sett", items: [] },
      { idx: 9, unit: "Elise", items: [] },
      { idx: 21, unit: "Alune", items: [] },
      { idx: 25, unit: "Nunu", items: [] },
      { idx: 26, unit: "TwistedFate", items: ["Shojin", "Morello"] },
      { idx: 27, unit: "Aphelios", items: ["Guinsoo", "IE", "LastWhisper"] }
    ]
  }
];

function renderApheliosGwenRoute(){
  const isVi = lang === "vi";
  const activePreset = APH_GWEN_BOARD_PRESETS.find(p => p.id === expAphGwenBoardTab) || APH_GWEN_BOARD_PRESETS[4];
  const unlocks = isVi ? [
    { step: "1", unit: "Tibbers", gate: "Stage 2–3 • Đặt Annie 2★ cầm 1 trang bị -> mở Tibbers (3G) vào khung Ionic Spark" },
    { step: "2", unit: "Jinx", gate: "Cấp 7+ • Lắp 3 trang bị cho tướng Ionic Spark/Hitmaker -> mở Jinx (4G) cầm đồ AD" },
    { step: "3", unit: "Alune", gate: "Sói 3-7 (Lv 7) • Ra sân 4 Heartsteel/Prodigy -> mở Alune ở 4-1 không mất máu" },
    { step: "4", unit: "Aphelios", gate: "Cấp 8 • Nâng Alune 2★ (hoặc Yone 2★) -> mở Aphelios (5G) thế chỗ Jinx" },
    { step: "5", unit: "Gwen", gate: "Tích lũy • Fan Ionic Spark cổ vũ đủ 250 lần -> mở Gwen (5G) thế chỗ Annie" }
  ] : [
    { step: "1", unit: "Tibbers", gate: "Stage 2–3 • Field 2★ Annie with 1 item -> unlock Tibbers (3G) for Ionic frontline" },
    { step: "2", unit: "Jinx", gate: "Lv 7+ • Equip 3 items on an Ionic Spark/Hitmaker unit -> unlock Jinx (4G) AD bridge" },
    { step: "3", unit: "Alune", gate: "3-7 Wolves (Lv 7) • Field 4 Heartsteel/Prodigy -> unlock Alune at 4-1 with 0 HP lost" },
    { step: "4", unit: "Aphelios", gate: "Lv 8 • Hit Alune 2★ (or Yone 2★) -> unlock Aphelios (5G) to take Jinx items" },
    { step: "5", unit: "Gwen", gate: "Passive • Reach 250 Ionic Spark fan cheers -> unlock Gwen (5G) to replace Annie" }
  ];

  return `
    <div class="exp-article-stack">
      <section class="exp-section">
        <div class="exp-hero-grid">
          <div class="exp-pillar-card">
            <div class="exp-pillar-top">
              <img class="exp-pillar-ico cost-5" src="${EXP_UNITS.Gwen.icon}" alt="Gwen">
              <div>
                <div class="exp-pillar-kicker">${isVi ? "Đấu Sĩ Phép • 5 Vàng (250 Cổ Vũ)" : "AP Fighter • 5 Cost (250 Cheers)"}</div>
                <h2>Gwen <span class="exp-cost-tag">Ionic Spark • Melodic Heart</span></h2>
              </div>
            </div>
            <div class="exp-stat-pills">
              <span>Mana 0/100</span>
              <span>Range 2</span>
              <span class="exp-plat-pill">${isVi ? "5 Ionic: +225 Máu & Quà +25% AD/AP" : "5 Ionic: +225 HP & +25% AD/AP Gifts"}</span>
            </div>
            <p class="exp-muted">${isVi
              ? "Mở tự nhiên khi chơi 3→5 Ionic Spark từ đầu trận. Đòn đánh lướt kèm sát thương phép hình nón và hoàn 50 Mana nếu chiêu chỉ trúng ≤1 mục tiêu, dọn dàn tank cực nhanh cùng Aphelios."
              : "Unlocks naturally by running 3→5 Ionic Spark from Stage 2. Cone magic damage on attacks plus 50 Mana refund on single-target snips melts frontlines alongside Aphelios."}</p>
          </div>

          <div class="exp-pillar-card">
            <div class="exp-pillar-top">
              <img class="exp-pillar-ico cost-5" src="${EXP_UNITS.Aphelios.icon}" alt="Aphelios">
              <div>
                <div class="exp-pillar-kicker">${isVi ? "Chủ Lực AD • 5 Vàng (Ôm Chung Bể)" : "AD Carry • 5 Cost (Dual-Lobby Flex)"}</div>
                <h2>Aphelios <span class="exp-cost-tag">Heartsteel • Range 5</span></h2>
              </div>
            </div>
            <div class="exp-stat-pills">
              <span>Mana 50/180</span>
              <span class="exp-plat-pill">${isVi ? "3 Heartsteel: Khởi đầu 5 Thăng Hoa Luân" : "3 Heartsteel: Starts w/ 5 Chakrams"}</span>
              <span>${isVi ? "Jinx → Aphelios mượt 100%" : "Seamless Jinx → Aphelios Swap"}</span>
            </div>
            <p class="exp-muted">${isVi
              ? "Điểm mạnh lớn nhất theo 金铲铲剑神 (18/12): bài này tranh/chia sẻ bể tướng với cả nhà Heartsteel lẫn nhà Ionic Spark, chuyển đồ mượt từ Yunara → Jinx → Aphelios mà không cần giữ Lulu."
              : "Key CN insight from 金铲铲剑神 (Dec 18): contests/shares pools with both Heartsteel and Ionic Spark lobbies, transferring AD items cleanly from Yunara → Jinx → Aphelios with zero Lulu gate."}</p>
          </div>
        </div>
      </section>

      <section class="exp-section">
        <div class="exp-sec-head">
          <div>
            <h2>${isVi ? "Lộ Trình 4×7 Hex: Gwen + Aphelios (5 Ionic Spark + 3 Heartsteel)" : "4×7 Hex Progression: Gwen + Aphelios (5 Ionic Spark + 3 Heartsteel)"}</h2>
            <p class="exp-muted">${isVi ? "Từ khung mở bài Annie/Tibbers → cầu nối Jinx/Shyvana Cấp 8 → chốt 5 Ionic + 3 Heartsteel + 3 Bodyguard ở Cấp 9." : "From Annie/Tibbers opener → Lv 8 Jinx/Shyvana bridge → Lv 9 5 Ionic + 3 Heartsteel + 3 Bodyguard cap."}</p>
          </div>
        </div>
        <div class="exp-mode-tabs">
          ${APH_GWEN_BOARD_PRESETS.map(p => `
            <button type="button" class="pill exp-aphgw-tab ${p.id === activePreset.id ? "active" : ""}" data-aphgwtab="${p.id}" onclick="expSetAphGwenBoardTab('${p.id}')">
              ${esc(isVi ? p.tab_vi : p.tab_en)}
            </button>
          `).join("")}
        </div>
        <div class="exp-board-panel" id="expAphGwenBoardPanel">
          ${renderExpHexBoard(activePreset)}
        </div>
      </section>

      <section class="exp-section">
        <div class="exp-sec-head">
          <h2>${isVi ? "Chuỗi Mở Khóa 5 Bước Đúng Nhịp (100% In-Line)" : "5-Step In-Line Unlock Sequence"}</h2>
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

      <section class="exp-section">
        <div class="exp-sec-head">
          <div>
            <h2>${isVi ? "Cây Quyết Định Cấp 7–10: 7 Ionic Farm, Xoay Jinx Yuumi & Chốt Form Lý Tưởng" : "Lv 7–10 Decision Tree: 7 Ionic Farm, Jinx Yuumi Bailout & Ideal Cap"}</h2>
            <p class="exp-muted">${isVi ? "Linh hoạt đổi hướng theo lượng vàng ở Cấp 8 để không bị kẹt máu khi hụt Alune/Yone 2★." : "Branch cleanly based on Lv 8 economy so you never bleed out when missing Alune/Yone 2★."}</p>
          </div>
        </div>
        <div class="exp-audit-grid">
          <div class="exp-audit-box good">
            <h3>${isVi ? "Nhánh Def Farm & Lên 9 Trần Cao" : "7 Ionic Farm & Lv 9–10 Cap Routes"}</h3>
            <ul>
              <li>${isVi ? "<strong>Kẹp 7 Ionic Spark ở Cấp 7–8:</strong> Dùng <code>Yunara, Elise, Annie, Tibbers, Lux, Shyvana, Jinx</code> lấy +400 Máu và nhận <strong>vàng + vật phẩm buff mỗi 2 giao tranh PvP</strong> để giữ máu đẩy Cấp 9." : "<strong>Field 7 Ionic Spark at Lv 7–8:</strong> Run <code>Yunara, Elise, Annie, Tibbers, Lux, Shyvana, Jinx</code> for +400 HP plus <strong>gold &amp; consumables every 2 player combats</strong> to push Lv 9."}</li>
              <li>${isVi ? "<strong>Đủ lực lên 9:</strong> Đánh <code>5 Ionic + Gwen + Aphelios</code>, hoặc nếu không theo Heartsteel thì chốt bài <strong>Ionic Spark Cấp 9 dùng Miss Fortune</strong> (có sẵn trên tab Meta Web Lite: <code>Jinx, Miss Fortune, Gwen, Shyvana, K'Sante, Aurora, Annie, Elise, Tibbers</code>)." : "<strong>Rich enough for Lv 9:</strong> Cap with <code>5 Ionic + Gwen + Aphelios</code>, or pivot into the Web Lite <strong>Ionic Spark Lv 9 Miss Fortune</strong> board (<code>Jinx, Miss Fortune, Gwen, Shyvana, K'Sante, Aurora, Annie, Elise, Tibbers</code>)."}</li>
              <li>${isVi ? "<strong>Chốt Form Lý Tưởng (Cấp 10 Exodia):</strong> <code>Dr. Mundo, Nunu, Twisted Fate, Aphelios, Rell, Alune, Sett, Gwen, Shyvana, Elise</code> (<code>4 Frontman • 3 Heartsteel • 3 Ionic • 2 Manager • 1 Tango • 1 Disco • 1 R&amp;B</code>)." : "<strong>Ideal Final Form (Lv 10 Exodia):</strong> <code>Dr. Mundo, Nunu, Twisted Fate, Aphelios, Rell, Alune, Sett, Gwen, Shyvana, Elise</code> (<code>4 Frontman • 3 Heartsteel • 3 Ionic • 2 Manager • 1 Tango • 1 Disco • 1 R&amp;B</code>)."}</li>
            </ul>
          </div>
          <div class="exp-audit-box warn">
            <h3>${isVi ? "Cửa Thoát Hiểm Khi Lên 8 Nghèo" : "Lv 8 Poor Bailout (Top 4 Save)"}</h3>
            <ul>
              <li>${isVi ? "<strong>Hụt Alune 2★ / Yone 2★:</strong> Nếu lên Cấp 8 cạn vàng và không mở được Aphelios, <strong>xoay ngay sang Jinx + Yuumi</strong> (giữ <code>Jinx, Yuumi, Shyvana, Gwen, K'Sante, Lux, Annie, Tibbers</code>)." : "<strong>Missed Alune 2★ / Yone 2★:</strong> If you hit Lv 8 broke without unlocking Aphelios, <strong>pivot straight to Jinx + Yuumi</strong> (<code>Jinx, Yuumi, Shyvana, Gwen, K'Sante, Lux, Annie, Tibbers</code>)."}</li>
              <li>${isVi ? "<strong>Chuyển đồ 0 lãng phí:</strong> Toàn bộ đồ AD của Aphelios (<code>Cuồng Đao, Vô Cực, Cung Xanh</code>) nằm nguyên trên Jinx; đồ AP/Mana dồn cho Yuumi + Gwen." : "<strong>Zero wasted items:</strong> Aphelios AD items (<code>Guinsoo, IE, Last Whisper</code>) stay on Jinx; AP/Mana items go to Yuumi + Gwen."}</li>
              <li>${isVi ? "<strong>Lưu ý tiện ích khi xoay:</strong> Giữ Annie hàng 2 lấy Burn nội tại; lắp <code>Nỏ Sét</code> trên Shyvana để <code>% Shred</code> nhân trước <code>Flat Shred</code> của Yuumi." : "<strong>Bailout utility:</strong> Keep Annie row 2 for innate Burn; equip <code>Ionic Spark</code> on Shyvana so <code>% Shred</code> multiplies before Yuumi's <code>Flat Shred</code>."}</li>
            </ul>
          </div>
        </div>
      </section>

      <section class="exp-section">
        <div class="exp-sec-head">
          <h2>${isVi ? "Kiểm Toán Agent (CLI Inspect + Nguồn CN)" : "Agent Audit (CLI Inspect + CN Source)"}</h2>
        </div>
        <div class="exp-audit-grid">
          <div class="exp-audit-box good">
            <h3>${isVi ? "Điểm Mạnh Đã Kiểm Chứng" : "Verified Strengths"}</h3>
            <ul>
              <li>${isVi ? "Tuyến đầu cực dày: Form 9 giữ 5 tướng 3–5G (3 Bodyguard + 2 Manager); Form 10 lý tưởng có 5 tuyến đầu 3–5G (Mundo, Nunu, Rell, Gwen, Shyvana) kèm 4 Frontman + 2 Manager + 1 R&B." : "Heavy frontline: Lv 9 runs 5× 3–5G units (3 Bodyguard + 2 Manager); Lv 10 Ideal Form upgrades to 5× 3–5G frontline (Mundo, Nunu, Rell, Gwen, Shyvana) with 4 Frontman + 2 Manager + 1 R&B."}</li>
              <li>${isVi ? "5/5 tướng khóa đều mở tự nhiên theo đúng khung bài, không cần kẹp tướng mồi ngoài hệ." : "All 5 unlockable units unlock naturally in-line without off-trait anchors."}</li>
              <li>${isVi ? "Ở Form 10 lý tưởng, Twisted Fate (Tango 1) cấp sẵn Thiêu Đốt/Giảm Hồi Máu nội tại -> giải phóng 1 slot đồ Tank/AP khỏi Giáp Lửa/Quỷ Thư." : "In the Lv 10 Ideal Form, Twisted Fate (Tango 1) grants innate Burn/Wound -> frees a tank/AP slot from Sunfire/Morello."}</li>
            </ul>
          </div>
          <div class="exp-audit-box warn">
            <h3>${isVi ? "Lưu Ý Trang Bị, Xếp Bài & Bể Tướng" : "Itemization, Positioning & Pool Hygiene"}</h3>
            <ul>
              <li>${isVi ? "Ở Form 9 (chưa có TF), bỏ Annie là mất Burn nội tại -> giữ Giáp Lửa/Bùa Đỏ/Quỷ Thư, kèm Cung Xanh trên Aphelios (0 Sunder nội tại). Ở Form 10, xếp Elise hàng 2 cạnh Tank (Mana 60/120) để kịp tung choáng." : "At Lv 9 (without TF), swapping Annie drops innate Burn -> keep Sunfire/Red Buff/Morello plus Last Whisper on Aphelios (0 innate Sunder). At Lv 10, position Elise row 2 next to Tank (60/120 Mana) so she casts her stun."}</li>
              <li>${isVi ? "Ở Lv 7–8, tránh lắp Giáp Lưới lên tướng Caster/Marksman (kẻo mở nhầm Alistar làm loãng bể 4G khi tìm Shyvana/Alune/Leona)." : "At Lv 7–8, avoid Chain Vest on Caster/Marksman so you don't accidentally unlock Alistar into your 4G pool."}</li>
            </ul>
          </div>
        </div>
        <div class="exp-sources-row">
          <span>${isVi ? "Nguồn cào live CN (18/12/2026):" : "Live CN Source (Dec 18, 2026):"}</span>
          <a class="btn" href="https://www.bilibili.com/video/BV183UbzMEvC/" target="_blank" rel="noopener">金铲铲剑神 (最新轮椅格温月男九五) ${ICO.ext}</a>
        </div>
      </section>
    </div>
  `;
}

function expSetAphTfBoardTab(id){
  if(expAphTfBoardTab === id) return;
  expAphTfBoardTab = id;
  document.querySelectorAll(".exp-aphtf-tab").forEach(b => b.classList.toggle("active", b.dataset.aphtftab === id));
  const preset = APH_TF_BOARD_PRESETS.find(p => p.id === id) || APH_TF_BOARD_PRESETS[3];
  const panel = $("#expAphTfBoardPanel");
  if(panel) panel.innerHTML = renderExpHexBoard(preset);
}

function renderApheliosChoreoTfRoute(){
  const isVi = lang === "vi";
  const activePreset = APH_TF_BOARD_PRESETS.find(p => p.id === expAphTfBoardTab) || APH_TF_BOARD_PRESETS[3];
  const unlocks = isVi ? [
    { step: "1", unit: "Ashe", gate: "Vòng quái Stage 1 • Cho tướng Beach Pop cầm 2 trang bị -> shop 2-1 ra thẳng Ashe (0g roll)" },
    { step: "2", unit: "Alune", gate: "Vòng Sói 3-7 (Lv 7) • Đặt 4 tướng Heartsteel/Prodigy vào round quái -> mở ở 4-1 không mất máu" },
    { step: "3", unit: "Aphelios", gate: "Cấp 8 (4-1/4-2) • Nâng Alune 2★ hoặc Yone 2★ (bỏ qua hoàn toàn nhiệm vụ Lulu & Alistar!)" }
  ] : [
    { step: "1", unit: "Ashe", gate: "Stage 1 PvE • Equip 2 items on a Beach Pop unit -> guaranteed Ashe in 2-1 shop (0g rolled)" },
    { step: "2", unit: "Alune", gate: "Stage 3-7 Wolves (Lv 7) • Field 4 Heartsteel/Prodigy on PvE round -> 4-1 unlock, 0 HP lost" },
    { step: "3", unit: "Aphelios", gate: "Lv 8 (4-1/4-2) • Hit Alune 2★ or Yone 2★ (skips Lulu 10-cast & Alistar Chain Vest gates!)" }
  ];

  return `
    <div class="exp-article-stack">
      <!-- 1. 3-Pillar Synergy Engine (No Lulu Needed) -->
      <section class="exp-section">
        <div class="exp-hero-grid">
          <div class="exp-pillar-card">
            <div class="exp-pillar-top">
              <img class="exp-pillar-ico cost-5" src="${EXP_UNITS.TwistedFate.icon}" alt="Twisted Fate">
              <div>
                <div class="exp-pillar-kicker">${isVi ? "Thay Thế Lulu #1 • 5 Vàng Mở Sẵn" : "Lulu Replacement #1 • Base 5-Cost"}</div>
                <h2>Twisted Fate <span class="exp-cost-tag">Tango • Trickshot</span></h2>
              </div>
            </div>
            <div class="exp-stat-pills">
              <span>Mana 0/50</span>
              <span class="exp-plat-pill">${isVi ? "Tango: +15% AS & 1% Burn / 33% Wound" : "Tango: +15% AS & 1% Burn / 33% Wound"}</span>
              <span>${isVi ? "In Vàng / Hộp Bí Ẩn mỗi lượt roll" : "Gold / Mystery Box on Shop Refresh"}</span>
            </div>
            <p class="exp-muted">${isVi
              ? "Đặt sát Aphelios để đánh dấu Bạn Nhảy Tango: vừa buff Tốc Đánh, vừa gắn sẵn Thiêu Đốt + Giảm Hồi Máu lên toàn bộ đạn của Aphelios (giải phóng Garen khỏi Giáp Lửa!), đồng thời rút bài in tiền/tướng mỗi round có roll."
              : "Placed next to Aphelios as Tango Partner: grants +15% AS plus innate 1% Burn & 33% Wound on Aphelios's barrage (freeing Garen from Sunfire!), while printing gold/units every round you refresh shop."}</p>
          </div>

          <div class="exp-pillar-card">
            <div class="exp-pillar-top">
              <img class="exp-pillar-ico cost-5" src="${EXP_UNITS.Nunu.icon}" alt="Nunu & Willump">
              <div>
                <div class="exp-pillar-kicker">${isVi ? "Thay Thế Lulu #2 • Động Cơ Tốc Đánh" : "Lulu Replacement #2 • Team AS Engine"}</div>
                <h2>Nunu & Willump <span class="exp-cost-tag">Disco • Frontman</span></h2>
              </div>
            </div>
            <div class="exp-stat-pills">
              <span class="exp-plat-pill">${isVi ? "Disco Fever: +125% AS Toàn Đội" : "Disco Fever: +125% Team AS"}</span>
              <span>${isVi ? "Hồi 0.8% Máu/giây" : "0.8% Max HP/s Team Heal"}</span>
              <span>${isVi ? "+30% Cỡ & Đam cầu mỗi lần cast" : "+30% Ball Size & Dmg per Cast"}</span>
            </div>
            <p class="exp-muted">${isVi
              ? "Sau 6 lần tung chiêu của cả đội, Disco Fever bùng nổ +125% Tốc Đánh toàn sân giúp Aphelios tích thẳng lên 15 Thăng Hoa Luân. Mẹo xếp bài CN: đặt Nunu xuất phát ở Hàng 4 để hưởng vĩnh viễn Khuếch Đại Sát Thương của Biên Đạo trước khi lăn cầu lên tuyến đầu!"
              : "After 6 team casts, Disco Fever grants +125% teamwide Attack Speed so Aphelios hits 15 Chakrams almost instantly. CN positioning tech: start Nunu in Row 4 to snapshot Choreographer's Damage Amp before rolling forward!"}</p>
          </div>

          <div class="exp-pillar-card">
            <div class="exp-pillar-top">
              <img class="exp-pillar-ico cost-5" src="${EXP_UNITS.Aphelios.icon}" alt="Aphelios">
              <div>
                <div class="exp-pillar-kicker">${isVi ? "Chủ Lực Tầm Vô Hạn • 5 Vàng" : "Infinite-Range Carry • 5-Cost"}</div>
                <h2>Aphelios <span class="exp-cost-tag">Cuồng Đao + Thủy Ngân</span></h2>
              </div>
            </div>
            <div class="exp-stat-pills">
              <span>${isVi ? "Thủy Ngân: 18s Miễn Khống + 3% AS/giây" : "QSS: 18s Unstoppable + 3% AS/s"}</span>
              <span class="exp-sona-pill">
                <img src="${EXP_UNITS.DrMundo.icon}" alt="Dr. Mundo">
                ${isVi ? "Mundo (+5% Amp) + 3 Manager" : "Mundo (+5% Amp) + 3 Manager"}
              </span>
            </div>
            <p class="exp-muted">${isVi
              ? "Giáo án 编舞月卡九五 đổi Vô Cực sang Áo Choàng Thủy Ngân (15% AS gốc + 3% AS mỗi giây = +69% AS, 20% Chí mạng, 18s miễn khống chế) để không một chiêu CC lẻ nào ngắt được chuỗi tích 15 Phi Luân đầu giao tranh."
              : "The CN 编舞月卡九五 formula swaps IE for Quicksilver (15% base AS + 3%/s stacking = +69% AS, 20% Crit, 18s Unstoppable) so mini-CC never interrupts his opening ramp to 15 Chakrams."}</p>
          </div>
        </div>
      </section>

      <!-- 2. Interactive 4x7 Visual Boards -->
      <section class="exp-section">
        <div class="exp-sec-head">
          <div>
            <h2>${isVi ? "Bàn Đấu & Xếp Bài Trực Quan Theo Lộ Trình Không Lulu (4×7 Hex)" : "Interactive 4×7 Hex Boards — No-Lulu Choreographer TF Route"}</h2>
            <p class="exp-muted">${isVi ? "Giải mã trực tiếp từ sơ đồ gốc của 洛城烟雨楼 (BV17GCSz8Eem) & kiểm định qua tft19_cli.py." : "Decoded directly from 洛城烟雨楼's original CN comp charts (BV17GCSz8Eem) and verified via tft19_cli.py."}</p>
          </div>
        </div>
        <div class="exp-mode-tabs">
          ${APH_TF_BOARD_PRESETS.map(p => `
            <button type="button" class="pill exp-aphtf-tab ${p.id === activePreset.id ? "active" : ""}" data-aphtftab="${p.id}" onclick="expSetAphTfBoardTab('${p.id}')">
              ${esc(isVi ? p.tab_vi : p.tab_en)}
            </button>
          `).join("")}
        </div>
        <div class="exp-board-panel" id="expAphTfBoardPanel">
          ${renderExpHexBoard(activePreset)}
        </div>
      </section>

      <!-- 2b. Item-Holder Matrix -->
      <section class="exp-section">
        <div class="exp-sec-head">
          <div>
            <h2>${isVi ? "Chuỗi Cầm Đồ & Chuyển Bài Mượt Không Cần Hyperpop" : "Seamless Item-Holder Chain (Beach Pop Ashe → Aphelios)"}</h2>
            <p class="exp-muted">${isVi ? "Không tốn 8 vàng roll Seraphine ở Stage 2, không lo thiếu Nước Mắt cho Lulu." : "Zero 8g Stage 2 Seraphine roll tax and zero Tear dependency."}</p>
          </div>
        </div>
        <div class="exp-holder-grid">
          <div class="exp-holder-card">
            <div class="exp-holder-head">
              <strong>${isVi ? "Bộ Đồ Aphelios (Chuẩn CN + Xuyên Giáp)" : "Aphelios Items (CN Core + Sunder)"}</strong>
              <div class="exp-it-row">
                <span class="exp-it"><img src="${EXP_ITEMS.Guinsoo.icon}" alt=""></span>
                <span class="exp-it"><img src="${EXP_ITEMS.Quicksilver.icon}" alt=""></span>
                <span class="exp-it"><img src="${EXP_ITEMS.LastWhisper.icon}" alt=""></span>
              </div>
            </div>
            <div class="exp-holder-chain">
              <span>${EXP_UNITS.Taric ? `<img src="${EXP_UNITS.Taric.icon}" alt="">` : ""}<b>Beach Pop</b> (1-3 PvE)</span>
              <span class="exp-arrow">→</span>
              <span>${EXP_UNITS.Ashe ? `<img src="${EXP_UNITS.Ashe.icon}" alt="">` : ""}<b>Ashe 2★</b> (2-1 → 4-1)</span>
              <span class="exp-arrow">→</span>
              <span>${EXP_UNITS.Aphelios ? `<img src="${EXP_UNITS.Aphelios.icon}" alt="">` : ""}<b>Aphelios</b> (Lv 8–10)</span>
            </div>
          </div>

          <div class="exp-holder-card">
            <div class="exp-holder-head">
              <strong>${isVi ? "Bộ Đồ Garen (3 Đồ Thủ Thuần EHP)" : "Garen Items (3 Pure EHP Tank)"}</strong>
              <div class="exp-it-row">
                <span class="exp-it"><img src="${EXP_ITEMS.Gargoyle.icon}" alt=""></span>
                <span class="exp-it"><img src="${EXP_ITEMS.Sterak.icon}" alt=""></span>
                <span class="exp-it"><img src="${EXP_ITEMS.Warmog.icon}" alt=""></span>
              </div>
            </div>
            <div class="exp-holder-chain">
              <span>${EXP_UNITS.Elise ? `<img src="${EXP_UNITS.Elise.icon}" alt="">` : ""}<b>Elise / Renekton</b> (S2–3)</span>
              <span class="exp-arrow">→</span>
              <span>${EXP_UNITS.Garen ? `<img src="${EXP_UNITS.Garen.icon}" alt="">` : ""}<b>Garen 2★</b> (${isVi ? "x2 Lá chắn Biên Đạo" : "2× Choreo Shield"})</span>
            </div>
          </div>

          <div class="exp-holder-card">
            <div class="exp-holder-head">
              <strong>${isVi ? "Đồ Phụ Đam Phép / Tiện Ích Sớm" : "Secondary AP / Early Utility"}</strong>
              <div class="exp-it-row">
                <span class="exp-it"><img src="${EXP_ITEMS.Shojin.icon}" alt=""></span>
                <span class="exp-it"><img src="${EXP_ITEMS.Archangel.icon}" alt=""></span>
                <span class="exp-it"><img src="${EXP_ITEMS.Morello.icon}" alt=""></span>
              </div>
            </div>
            <div class="exp-holder-chain">
              <span>${EXP_UNITS.Zoe ? `<img src="${EXP_UNITS.Zoe.icon}" alt="">` : ""}<b>Zoe</b> (S2–3)</span>
              <span class="exp-arrow">→</span>
              <span>${EXP_UNITS.Ahri ? `<img src="${EXP_UNITS.Ahri.icon}" alt="">` : ""}<b>Ahri 2★</b> (Lv 8)</span>
              <span class="exp-arrow">→</span>
              <span>${EXP_UNITS.TwistedFate ? `<img src="${EXP_UNITS.TwistedFate.icon}" alt="">` : ""}<b>Twisted Fate 2★</b> (Lv 9)</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. 3-Step Streamlined Unlock Chain -->
      <section class="exp-section">
        <div class="exp-sec-head">
          <h2>${isVi ? "Chuỗi Mở Khóa Rút Gọn Chỉ Còn 3 Bước (0 Vàng Lãng Phí)" : "Streamlined 3-Step Unlock Chain (Zero Wasted Gold)"}</h2>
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
          <h2>${isVi ? "Đánh Giá Phản Biện Của Agent (Giáo Án Gốc CN vs. CLI Inspect)" : "Agent Critical Audit (CN Original vs. Set 19 Engine)"}</h2>
        </div>
        <div class="exp-audit-grid">
          <div class="exp-audit-box good">
            <h3>${isVi ? "Vì Sao Giáo Án Biên Đạo TF Lên Ngôi Ở Máy Chủ CN?" : "Why CN Challengers Pivoted to Choreographer TF"}</h3>
            <ul>
              <li>${isVi ? "Giải quyết triệt để trận không có Lulu / Nước Mắt: Beach Pop Ashe + Elise giữ máu Stage 2–3 khỏe hơn hẳn khung Hyperpop 1G và không mất 8 vàng roll Seraphine sớm." : "Solves no-Lulu / zero-Tear openers: Beach Pop Ashe + Elise dominates Stage 2–3 without spending 8g rolling for Seraphine."}</li>
              <li>${isVi ? "Bù đắp tốc đánh & sát thương bằng combo 5G mở sẵn: Disco Fever (+125% AS) + Tango (+15% AS + 1% Burn + 33% Wound) + Thủy Ngân (+69% AS tối đa & 18s miễn CC) giúp Garen lên thẳng 3 đồ thủ thuần." : "Replaces Lulu via Base-Unlocked 5-costs: Disco (+125% AS) + Tango (+15% AS & innate Burn/Wound) + QSS (+69% max AS & 18s Unstoppable) frees Garen to build 3 pure tank items."}</li>
              <li>${isVi ? "Lý do CN chủ động bỏ K'Sante (2 Bodyguard): Nội tại giáp/kháng toàn đội của Bodyguard biến mất ngay khi Hộ Vệ nằm xuống; thay bằng Lá Chắn 2 hàng đầu của Biên Đạo + 2 Frontman + R&B (-6% sát thương chiêu) bền vững hơn ở late." : "Why CN drops K'Sante (2 Bodyguard): Bodyguard's team Armor/MR vanishes on death; Choreographer Shields + 2 Frontman + R&B (-6% Ability dmg) scale much better against late AoE."}</li>
              <li>${isVi ? "Ba động cơ tăng tiến vô hạn: Dr. Mundo cộng vĩnh viễn +25 Máu mỗi mạng của Aphelios, Twisted Fate in vàng/tướng/hộp mỗi lần roll (hỗ trợ lên cả 4G 3★), Nunu cầu tuyết to dần suốt giao tranh." : "Triple infinite scaling: Dr. Mundo stacks permanent +25 HP per Aphelios kill, TF prints gold/units/boxes every roll, and Nunu scales ball size/damage all fight."}</li>
            </ul>
          </div>
          <div class="exp-audit-box warn">
            <h3>${isVi ? "4 Điểm Bắt Buộc Chỉnh Sửa Khi Áp Dụng Thực Chiến" : "4 Mandatory Tactical Corrections From CLI Audit"}</h3>
            <ul>
              <li>${isVi ? "Cảnh báo thiếu Xuyên Giáp (0% Sunder): Video gốc nói món thứ 3 lắp 'đồ sát thương bất kỳ', nhưng khung bài KHÔNG có Sunder nội tại (Garen chỉ giảm 10% đam, Leona chỉ trừ phẳng Kháng Phép). Món thứ 3 của Aphelios BẮT BUỘC ưu tiên Cung Xanh (hoặc lắp Giáp Vai cho Leona/Garen)." : "0% Innate Armor Sunder trap: The CN video says 'any 3rd damage item', but CLI audit confirms 0% Sunder (Garen is Weaken, Leona is Flat MR Shred). Aphelios's 3rd slot MUST be Last Whisper (unless frontline holds Evenshroud)."}</li>
              <li>${isVi ? "Khoảng trống Giảm Hồi Máu trước khi ra TF: Tango chỉ có từ Cấp 8/9; ở Stage 3–4 nếu gặp nhiều nhà hồi máu, hãy ghép sớm Quỷ Thư cho Zoe/Ahri (tránh ghép Giáp Lửa bị trùng hiệu ứng với Tango ở late)." : "Pre-TF anti-heal gap: Tango only arrives at Lv 8/9; if Stage 3–4 lobbies are heal-heavy, slam Morello on Zoe/Ahri rather than wasting Garen's tank slot on Sunfire."}</li>
              <li>${isVi ? "Đánh đổi khi hạ 3 Heartsteel xuống 1 Heartsteel (bản 6×5G Cấp 9): Bỏ Alune + Sett để nhét đủ 6 tướng 5G ở Cấp 9 sẽ mất +5 Phi Luân khởi đầu (tốn thêm 20 đòn đánh đầu trận). Chỉ tháo Alune + Sett ở Cấp 9 khi Nidalee 2★ + Rell 2★ đã lên xong; tốt nhất đẩy Cấp 10 để giữ đủ cả hai." : "3 Heartsteel -> 1 Heartsteel tradeoff: Dropping Alune + Sett at Lv 9 for 6×5G loses the +5 starting Chakrams (20 extra attacks needed). Only drop them once Nidalee 2★ + Rell 2★ are upgraded, or push Lv 10 to keep both."}</li>
              <li>${isVi ? "Kỷ luật xếp ô Tango & Đèn Manager: Twisted Fate (ô 26) phải đứng ngay sát Aphelios (ô 27) và cách xa Ahri ít nhất 2 ô để không bị cướp mất dấu Bạn Nhảy Tango; luôn đặt Aphelios vào ô Đèn Manager + ký Hợp Đồng Mundo." : "Tango & Spotlight hex discipline: Keep TF (hex 26) adjacent to Aphelios (hex 27) with at least a 1-hex gap from Ahri so Tango never misfires; place Aphelios in Manager Spotlight + Mundo Contract."}</li>
            </ul>
          </div>
        </div>
        <div class="exp-sources-row">
          <span>${isVi ? "Nguồn giáo án gốc Trung Quốc & bản dịch đã đối chiếu:" : "Verified CN original guides & translated short:"}</span>
          <a class="btn" href="https://www.bilibili.com/video/BV17GCSz8Eem" target="_blank" rel="noopener">CN Gốc: 洛城烟雨楼 (编舞月卡九五) ${ICO.ext}</a>
          <a class="btn" href="https://www.youtube.com/watch?v=RtQChOKMs2U" target="_blank" rel="noopener">YT Mirror (編舞月卡九五) ${ICO.ext}</a>
          <a class="btn" href="https://www.bilibili.com/video/BV15UCFzXEm1" target="_blank" rel="noopener">桃子别烦我 (Không Cần Lulu) ${ICO.ext}</a>
          <a class="btn" href="https://www.bilibili.com/video/BV1DHCszjEAS" target="_blank" rel="noopener">金铲铲剑神 (编舞月男) ${ICO.ext}</a>
          <a class="btn" href="https://www.youtube.com/shorts/Awel5zryEwQ" target="_blank" rel="noopener">VN Short (GG LOLCHESS) ${ICO.ext}</a>
        </div>
      </section>
    </div>
  `;
}

function renderApheliosLuluRoute(){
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
          <a class="btn" href="https://www.bilibili.com/video/BV1wRk4zzECG" target="_blank" rel="noopener">CN Gốc: 桃子别烦我 (经钢月璐) ${ICO.ext}</a>
        </div>
      </section>
    </div>
  `;
}

function renderApheliosLuluArticleBody(){
  const isVi = lang === "vi";
  return `
    <div class="exp-article-stack">
      <section class="exp-section">
        <div class="exp-sec-head">
          <div>
            <h2>${isVi ? "Chọn Nhánh Triển Khai Aphelios 95 Theo Bài Khởi Đầu" : "Choose Your Aphelios 95 Route Based on Opener & Items"}</h2>
            <p class="exp-muted">${isVi
              ? "Không có Lulu vẫn đánh Aphelios Exodia cực mượt! Chuyển tab bên dưới để so sánh giáo án Biên Đạo + Twisted Fate (编舞月卡九五 — 6 tướng 5G) và bản Lulu Hyperpop cổ điển."
              : "Missing Lulu or Tears? Switch routes below between the CN Choreographer + Twisted Fate 6×5G Exodia (编舞月卡九五) and the classic Lulu Hyperpop On-Hit build."}</p>
          </div>
        </div>
        <div class="exp-keep-focus" style="margin-bottom:12px">
          <div class="exp-keep-focus-title">${isVi ? "Bảng Phân Nhánh Nhanh Stage 2 (Khi Nào Đánh Lulu vs. Khi Nào Đánh Biên Đạo TF?)" : "Stage 2 Fork Decision (When to Play Lulu vs. Choreographer TF Exodia)"}</div>
          <div class="exp-keep-focus-grid">
            <div class="exp-keep-tip">
              <strong>${isVi ? "Nhánh Không Lulu — Biên Đạo + TF Exodia (编舞月卡九五)" : "No-Lulu Route — Choreographer + TF Exodia (编舞月卡九五)"}</strong>
              <p>${isVi
                ? "• Khởi đầu có mảnh Cung / Găng / Áo Choàng + khung Beach Pop (mở Ashe ngay 2-1 với 0 vàng roll) + Elise.\n• Bỏ qua 10 lần cast Hyperpop & Alistar; dùng Nunu Disco (+125% AS) + TF Tango (+15% AS & Burn/Wound nội tại) + trần 6 tướng 5G."
                : "• Open Bow / Gloves / Cloak + Beach Pop (0g Ashe unlock on 2-1) + Elise winstreak.\n• Skips Hyperpop & Alistar gates; uses Disco Nunu (+125% AS) + Tango TF (+15% AS & innate Burn/Wound) + 6×5G ceiling."}</p>
            </div>
            <div class="exp-keep-tip">
              <strong>${isVi ? "Nhánh Gwen Ionic 95 (格温月男九五 — Mới)" : "Gwen Ionic 95 Route (格温月男九五 — New)"}</strong>
              <p>${isVi
                ? "• Khởi đầu ra khung Ionic Spark (Annie + 1 đồ mở Tibbers) + mảnh Cung/Gậy (hỗn hợp AD + AP).\n• Dùng Jinx + Shyvana giữ máu Lv 8, đẩy Lv 9 chốt 5 Ionic Spark + 3 Heartsteel + 3 Bodyguard."
                : "• Open Ionic Spark (Annie + 1 item unlocks Tibbers) with mixed Bow + Rod components.\n• Bridge Lv 8 with Jinx + Shyvana, then cap Lv 9 at 5 Ionic Spark + 3 Heartsteel + 3 Bodyguard."}</p>
            </div>
            <div class="exp-keep-tip">
              <strong>${isVi ? "Nhánh Có Lulu — Hyperpop On-Hit (经钢月璐)" : "With-Lulu Route — Hyperpop On-Hit (经钢月璐)"}</strong>
              <p>${isVi
                ? "• Khởi đầu dư Nước Mắt (Shojin / Bùa Xanh) + ra sớm Ziggs & Kobuko (kích Hyperpop cast đủ 10 lần ở Stage 2–3).\n• Sát thương hỗn hợp AD + Phép trên đòn đánh cực mạnh ở Stage 4 ngay khi Aphelios mới 1★, kẹp Alistar khống chế cứng."
                : "• Open surplus Tears (Shojin / Blue Buff) + early Ziggs & Kobuko (10 Hyperpop casts in Stage 2–3).\n• Mixed AD + Whimsy! magic on-hit spikes hard on Stage 4 with 1★ Aphelios + Alistar hard CC."}</p>
            </div>
          </div>
        </div>
        <div class="exp-mode-tabs">
          <button type="button" class="pill exp-tab-btn exp-aph-route-btn ${expAphRoute === "choreo_tf" ? "active" : ""}" data-aphroute="choreo_tf" onclick="expSetAphRoute('choreo_tf')">
            ${isVi ? "Nhánh 1: Không Lulu — Biên Đạo + TF Exodia (编舞月卡九五)" : "Route 1: No-Lulu — Choreographer + TF Exodia (编舞月卡九五)"}
          </button>
          <button type="button" class="pill exp-tab-btn exp-aph-route-btn ${expAphRoute === "gwen_ionic" ? "active" : ""}" data-aphroute="gwen_ionic" onclick="expSetAphRoute('gwen_ionic')">
            ${isVi ? "Nhánh 2 (Mới): Gwen Ionic + Heartsteel 95 (格温月男九五)" : "Route 2 (New): Gwen Ionic + Heartsteel 95 (格温月男九五)"}
          </button>
          <button type="button" class="pill exp-tab-btn exp-aph-route-btn ${expAphRoute === "lulu" ? "active" : ""}" data-aphroute="lulu" onclick="expSetAphRoute('lulu')">
            ${isVi ? "Nhánh 3: Có Lulu — Hyperpop On-Hit (经钢月璐)" : "Route 3: With Lulu — Hyperpop On-Hit (经钢月璐)"}
          </button>
        </div>
      </section>
      <div id="expAphRouteBody">
        ${expAphRoute === "choreo_tf"
          ? renderApheliosChoreoTfRoute()
          : (expAphRoute === "gwen_ionic" ? renderApheliosGwenRoute() : renderApheliosLuluRoute())}
      </div>
    </div>
  `;
}

let expMfBoardTab = "lv10_img";

const MF_BOARD_PRESETS = [
  {
    id: "lv6_def",
    tab_en: "1. Lv 6 Opener (AD Def)",
    tab_vi: "1. Lv 6 Def Máu Vật Lý",
    title_en: "Stage 2–3 AD Opener: Lucian + Galio + K'Sante Core",
    title_vi: "Form Def Máu Đầu/Giữa Trận: Bộ Ba Lucian + Galio + K'Sante",
    code: "024154004113FF42641C000000000000TFTSet19",
    traits_en: "3 Encore • 2 Jazz • 2 Hitmaker • 2 Heartsteel",
    traits_vi: "3 Encore • 2 Jazz • 2 Hitmaker • 2 Heartsteel",
    note_en: "Hold Miss Fortune items on Lucian, Ezreal, or Senna to preserve HP. Keep an extra Neeko copy early if possible—rolling 1-cost Neeko at Lv 9 is surprisingly awkward.",
    note_vi: "Dùng Lucian, Ezreal hoặc Senna cầm đồ hộ cho Miss Fortune để giữ máu. Nên giữ sẵn 1 Neeko từ đầu vì lên Cấp 9 roll lại tướng 1G khá khó.",
    slots: [
      { idx: 1, unit: "Galio", items: [] },
      { idx: 2, unit: "KSante", items: ["Sunfire"] },
      { idx: 21, unit: "Neeko", items: [] },
      { idx: 24, unit: "Senna", items: [] },
      { idx: 26, unit: "Ezreal", items: [] },
      { idx: 27, unit: "Lucian", items: ["Shojin", "IE", "StrikersFlail"] }
    ]
  },
  {
    id: "lv9_core",
    tab_en: "2. Lv 9 Core (9 Units)",
    tab_vi: "2. Lv 9 Chuẩn (9 Tướng)",
    title_en: "Lv 9 Standard Core (After Replacing Neeko with Smeech)",
    title_vi: "Khung Lv 9 Chuẩn (Đã Mở Smeech & Bỏ Neeko)",
    code: "0242240041141242A3FB41E41541A000TFTSet19",
    traits_en: "3 Jazz • 2 Frontman • 2 Bodyguard • 2 Manager • 2 Hitmaker • 1 R&B • 1 Heartsteel",
    traits_vi: "3 Jazz • 2 Frontman • 2 Bodyguard • 2 Manager • 2 Hitmaker • 1 R&B • 1 Heartsteel",
    note_en: "Main Tank: Dr. Mundo (Warmog + Adaptive Helm + Gargoyle) + Leona (Sunfire). Give Manager Spotlight to Nunu to dodge Alistar/CC and leave Miss Fortune safe in the opposite corner.",
    note_vi: "Tank chính: Dr. Mundo (Giáp Máu + Mũ Thích Nghi + Thú Tượng) + Leona (Giáp Lửa). Nhường ô Hào Quang cho Nunu để né trâu điên/hất tung và đặt Miss Fortune an toàn ở góc còn lại.",
    slots: [
      { idx: 0, unit: "Rell", items: [] },
      { idx: 1, unit: "Galio", items: [] },
      { idx: 2, unit: "KSante", items: [] },
      { idx: 3, unit: "Leona", items: ["Sunfire"] },
      { idx: 4, unit: "Smeech", items: ["EdgeOfNight"] },
      { idx: 5, unit: "DrMundo", items: ["Warmog", "AdaptiveHelm", "Gargoyle"] },
      { idx: 20, unit: "Nunu", items: ["ThiefsGloves"] },
      { idx: 26, unit: "Lucian", items: [] },
      { idx: 27, unit: "MissFortune", items: ["Shojin", "IE", "StrikersFlail"] }
    ]
  },
  {
    id: "lv10_img",
    tab_en: "3. Smeech / 10-Unit Setup",
    tab_vi: "3. Form 10 Tướng (Như Ảnh)",
    title_en: "10-Unit Reference Setup (Keeps Neeko for 2 Encore + 3 Jazz)",
    title_vi: "Form 10 Tướng Tham Chiếu (Giữ Neeko Kích 2 Encore + 3 Jazz)",
    code: "0242240041141242A3FB41E41C41541ATFTSet19",
    traits_en: "3 Jazz • 2 Frontman • 2 Bodyguard • 2 Manager • 2 Encore • 2 Hitmaker • 1 R&B • 1 Heartsteel",
    traits_vi: "3 Jazz • 2 Frontman • 2 Bodyguard • 2 Manager • 2 Encore • 2 Hitmaker • 1 R&B • 1 Heartsteel",
    note_en: "Heavy frontline row (6 units) forces enemy Aurora to cast on the frontline instead of Miss Fortune. Note: without Smeech, this 9-unit base hits 8/9 non-unique traits—add 1 non-unique Emblem or a temp 9th-trait unit to unlock Smeech at Lv 9+.",
    note_vi: "Hàng đầu 6 tướng khiến Aurora đối thủ tung chiêu lên tank thay vì Miss Fortune. Lưu ý mở Smeech: bỏ Smeech ra form 9 tướng còn 8/9 hệ thường -> cần +1 Ấn hệ thường hoặc kẹp tạm 1 tướng kích hệ thứ 9 ở round mở khóa rồi thay lại.",
    slots: [
      { idx: 0, unit: "Rell", items: [] },
      { idx: 1, unit: "Galio", items: [] },
      { idx: 2, unit: "KSante", items: [] },
      { idx: 3, unit: "Leona", items: ["Sunfire"] },
      { idx: 4, unit: "Smeech", items: ["EdgeOfNight"] },
      { idx: 5, unit: "DrMundo", items: ["Warmog", "AdaptiveHelm", "Gargoyle"] },
      { idx: 20, unit: "Nunu", items: ["ThiefsGloves"] },
      { idx: 22, unit: "Neeko", items: [] },
      { idx: 26, unit: "Lucian", items: [] },
      { idx: 27, unit: "MissFortune", items: ["Shojin", "IE", "StrikersFlail"] }
    ]
  },
  {
    id: "lv10_rakan",
    tab_en: "4. Lv 10 Cap (+ Rakan)",
    tab_vi: "4. Lv 10 Chốt (+ Rakan)",
    title_en: "Lv 10 Final Cap: Drop Neeko, Add Rakan (7G)",
    title_vi: "Form Cap Lv 10: Bỏ Neeko, Thêm Rakan (7G)",
    code: "0242240041141242A3FB41E41541A448TFTSet19",
    traits_en: "3 Jazz • 2 Frontman • 2 Bodyguard • 2 Manager • 2 Hitmaker • 1 R&B • 1 Heartsteel",
    traits_vi: "3 Jazz • 2 Frontman • 2 Bodyguard • 2 Manager • 2 Hitmaker • 1 R&B • 1 Heartsteel",
    note_en: "Rakan (7G) unlocks at Lv 8+ after 4 wins in a row or 3 losses in a row. If forced into a Stage 4 losestreak before stabilizing, use those 3 losses to unlock Rakan and add him at Lv 10.",
    note_vi: "Rakan (7G) mở khóa ở Cấp 8+ khi thắng 4 trận liên tiếp hoặc thua 3 trận liên tiếp. Nếu Stage 4 phải đánh chuỗi thua để giữ tiền, hãy tận dụng mốc thua 3 trận đó để mở Rakan và kẹp ở Lv 10.",
    slots: [
      { idx: 0, unit: "Rell", items: [] },
      { idx: 1, unit: "Galio", items: [] },
      { idx: 2, unit: "KSante", items: [] },
      { idx: 3, unit: "Leona", items: ["Sunfire"] },
      { idx: 4, unit: "Smeech", items: ["EdgeOfNight"] },
      { idx: 5, unit: "DrMundo", items: ["Warmog", "AdaptiveHelm", "Gargoyle"] },
      { idx: 19, unit: "Rakan", items: [] },
      { idx: 20, unit: "Nunu", items: ["ThiefsGloves"] },
      { idx: 26, unit: "Lucian", items: [] },
      { idx: 27, unit: "MissFortune", items: ["Shojin", "IE", "StrikersFlail"] }
    ]
  }
];

function expSetMfBoardTab(id){
  if(expMfBoardTab === id) return;
  expMfBoardTab = id;
  document.querySelectorAll(".exp-mf-tab").forEach(b => b.classList.toggle("active", b.dataset.mftab === id));
  const preset = MF_BOARD_PRESETS.find(p => p.id === id) || MF_BOARD_PRESETS[2];
  const panel = $("#expMfBoardPanel");
  if(panel) panel.innerHTML = renderExpHexBoard(preset);
}

function renderMfJazzExodiaArticleBody(){
  const isVi = lang === "vi";
  const activePreset = MF_BOARD_PRESETS.find(p => p.id === expMfBoardTab) || MF_BOARD_PRESETS[2];
  return `
    <div class="exp-article-stack">
      <section class="exp-section">
        <div class="exp-sec-head">
          <div>
            <h2>${isVi ? "Vì Sao Bài Này Sinh Ra? (Bối Cảnh Patch B/C & Lõi Tiền)" : "Why This Comp Exists (Post-Nerf Meta & Heavy Econ Lobbies)"}</h2>
            <p class="exp-muted">${isVi
              ? "Zeri Exodia đang yếu đi sau khi cả Zeri lẫn Smeech bị giảm sức mạnh ở các bản vá B/C. Tuy nhiên, khi game trả về toàn lõi kinh tế/tiền và ép bạn lên Cấp 9 để tối ưu tài nguyên, Miss Fortune Jazz Smeech 95 là lời giải cực ổn định (đã kiểm chứng 2 Win / 1 Lose tại rank Đại Cao Thủ)."
              : "Zeri Exodia fell off after both Zeri and Smeech were nerfed in patches B and C. However, when the game hands you Econ/gold augments that force a Fast 9, Miss Fortune Jazz Smeech 95 is a clean, low-item-greed alternative (tested 2 Wins / 1 Loss at Grandmaster+)."}</p>
          </div>
        </div>
        <div class="exp-keep-focus">
          <div class="exp-keep-focus-title">${isVi ? "4 Lý Do Đội Hình Mạnh & Dễ Triển Khai" : "4 Reasons This Comp Works & Scales"}</div>
          <div class="exp-keep-focus-grid">
            <div class="exp-keep-tip">
              <strong>${isVi ? "1. Def Máu Rẻ & Chuyển Đồ Mượt" : "1. Cheap Opener & Clean Item Handoff"}</strong>
              <p>${isVi
                ? "• Giữ máu đầu/giữa trận rất dễ nhờ bộ ba giá rẻ Lucian + Galio + K'Sante.\n• Lucian, Ezreal hoặc Senna cầm đồ vật lý hộ cực tốt trước khi chuyển sang Miss Fortune ở Cấp 8/9."
                : "• Smooth early defense around the cheap Lucian + Galio + K'Sante trio.\n• Lucian, Ezreal, or Senna carry AD/caster items cleanly until Miss Fortune arrives."}</p>
            </div>
            <div class="exp-keep-tip">
              <strong>${isVi ? "2. Sát Thương AoE Hủy Diệt Hàng Sau & Khắc Chế Aurora" : "2. Triple Backline AoE & Hard Aurora Counter"}</strong>
              <p>${isVi
                ? "• Lượng sát thương diện rộng cực lớn từ Nunu + Smeech + Miss Fortune thổi bay hàng sau đối thủ.\n• Dàn tank hàng trên đông (6 tướng) ép Aurora tung chiêu vào hàng tank thay vì Miss Fortune. Đặt Nunu vào ô Hào Quang và xếp MF ở góc còn lại để né Alistar."
                : "• Massive AoE burst from Nunu + Smeech + Miss Fortune deletes enemy backlines.\n• Packing 6 units on the frontline baited Aurora's ult onto tanks instead of MF. Put Nunu on the Manager Spotlight and keep MF in the opposite corner to dodge Alistar."}</p>
            </div>
            <div class="exp-keep-tip">
              <strong>${isVi ? "3. Xoay Mở Smeech Gọn Bằng Neeko" : "3. Fast Smeech Unlock via Neeko"}</strong>
              <p>${isVi
                ? "• Giữ Neeko từ đầu (lên Lv 9 roll lại tướng 1G rất khó hoặc đánh từ khung có Neeko lên).\n• Giữ nguyên khung + Neeko để kích mở Smeech rồi thay Smeech vào đúng vị trí Neeko."
                : "• Hold a Neeko copy early (rolling a 1-cost at Lv 9 is surprisingly painful) or build up from a Neeko opener.\n• Use Neeko in the board to unlock Smeech, then swap Smeech directly into Neeko's slot."}</p>
            </div>
            <div class="exp-keep-tip">
              <strong>${isVi ? "4. Không Đòi Hỏi Quá Nhiều Đồ (Hack 8-Bit)" : "4. Low Item Greed via 8-Bit Cashouts"}</strong>
              <p>${isVi
                ? "• Chỉ cần 1 bộ đồ Tank chính (Dr. Mundo) + 3 đồ chuẩn Miss Fortune + 2 đồ hiệu ứng.\n• Miss Fortune góp gấp 3 điểm 8-Bit, dễ dàng hack thêm trang bị ở 2 mốc 125.000 và 175.000 sát thương."
                : "• Only requires 1 main Tank set (Dr. Mundo) + BIS Miss Fortune + 2 utility items.\n• Miss Fortune contributes triple 8-Bit score, reliably printing extra items at the 125k and 175k damage thresholds."}</p>
            </div>
          </div>
        </div>
      </section>

      <section class="exp-section">
        <div class="exp-sec-head">
          <div>
            <h2>${isVi ? "Sơ Đồ Đội Hình & Mã Copy Theo Giai Đoạn" : "Interactive Board & Team Planner Codes by Stage"}</h2>
            <p class="exp-muted">${isVi
              ? "Chọn tab để xem vị trí xếp bài chi tiết (bao gồm form 10 tướng đúng như ảnh mẫu và form Lv 10 thêm Rakan) kèm nút Copy mã."
              : "Switch tabs for hex placement (including the exact 10-unit screenshot setup and Lv 10 Rakan cap) and copyable Team Planner codes."}</p>
          </div>
        </div>
        <div class="exp-mode-tabs">
          ${MF_BOARD_PRESETS.map(p => `
            <button type="button" class="pill exp-tab-btn exp-mf-tab ${expMfBoardTab === p.id ? "active" : ""}" data-mftab="${p.id}" onclick="expSetMfBoardTab('${p.id}')">
              ${esc(isVi ? p.tab_vi : p.tab_en)}
            </button>
          `).join("")}
        </div>
        <div id="expMfBoardPanel" class="exp-board-wrap">
          ${renderExpHexBoard(activePreset)}
        </div>
      </section>

      <section class="exp-section">
        <div class="exp-sec-head">
          <h2>${isVi ? "Lộ Trình Triển Khai & Điểm Yếu Cần Né" : "Gameplan & Positioning Weaknesses"}</h2>
        </div>
        <div class="exp-audit-grid">
          <div class="exp-audit-box good">
            <h3>${isVi ? "Cách Triển Khai Chuẩn Nhịp" : "Execution Flow"}</h3>
            <ul>
              <li>${isVi ? "Đầu trận: Def máu bằng form vật lý (Lucian, Ezreal, Senna) kẹp Galio + K'Sante. Ưu tiên lõi cho vàng (đặc biệt lõi cho tướng thẳng để giữ máu)." : "Early: Stabilize with an AD opener (Lucian, Ezreal, Senna) + Galio/K'Sante. Prioritize gold augments (especially ones granting free units for tempo)."}</li>
              <li>${isVi ? "Stage 4: Nếu bài chưa tròn có thể chủ động đánh chuỗi thua ngắn để tích tiền/mở Rakan, miễn đủ đỏ ở ngưỡng roll ra Tank 2★ + Miss Fortune 2★." : "Stage 4: You can afford a short Stage 4 losestreak—even from a loose opener—as long as you hit 2★ Tank + 2★ Miss Fortune on your rolldown."}</li>
              <li>${isVi ? "Cấp 9–10: Hoàn thành khung có Smeech, sau đó kẹp thêm Rakan ở Lv 10 làm trần đội hình." : "Lv 9–10: Finish the Smeech transition, then unlock and cap with Rakan at Lv 10."}</li>
            </ul>
          </div>
          <div class="exp-audit-box warn">
            <h3>${isVi ? "Điểm Yếu & Lưu Ý Xếp Bài" : "Weaknesses & Positioning Notes"}</h3>
            <ul>
              <li>${isVi ? "Bắt buộc soi bàn để né Locke (nhắm kẻ địch xa nhất trong 4 ô rồi dịch chuyển) và Alistar (hất tung 3 ô quanh mục tiêu)." : "Must scout and reposition against Locke (targets furthest enemy within 4 hexes and teleports) and Alistar (3-hex AoE knockup)."}</li>
              <li>${isVi ? "Không quá tham ô Hào Quang: nếu ô Hào Quang nằm ở góc nguy hiểm hoặc dễ dính CC, nhường nó cho Nunu và đặt Miss Fortune ở góc an toàn đối diện." : "Don't over-greed the Manager Spotlight for Miss Fortune if it exposes her—hand it to Nunu instead."}</li>
            </ul>
          </div>
        </div>
      </section>

      <section class="exp-section">
        <div class="exp-sec-head">
          <h2>${isVi ? "Kiểm Định Động Từ Engine Set 19 (CLI Audit)" : "Set 19 Engine Verification (CLI Audit)"}</h2>
        </div>
        <div class="exp-audit-grid">
          <div class="exp-audit-box good">
            <h3>${isVi ? "Chỉ Số & Tiện Ích Đã Xác Thực" : "Verified Mechanics & Utility"}</h3>
            <ul>
              <li>${isVi ? "Tuyến đầu cực dày: 7 tướng 3–7G tuyến đầu (Rell, Galio, K'Sante, Leona, Smeech, Dr. Mundo, Nunu) kèm 4 hệ phòng thủ (Frontman, Bodyguard, Manager, R&B) và 2 Hard CC (Galio, K'Sante)." : "Massive frontline: 7 frontline units (3–7G) across 4 defensive traits (Frontman, Bodyguard, Manager, R&B) plus 2 Hard CC sources (Galio, K'Sante)."}</li>
              <li>${isVi ? "Hãng Đĩa (Record Mogul) trên Dr. Mundo cho Hợp Đồng (+5% Khuếch đại sát thương) và cộng 25 Máu vĩnh viễn mỗi mạng hạ gục cho Mundo -> càng đánh càng trâu." : "Record Mogul grants Contracted allies +5% Damage Amp and Dr. Mundo +25 permanent HP per takedown."}</li>
              <li>${isVi ? "Mốc 8-Bit (125.000 & 175.000) tính gấp 3 sát thương của Miss Fortune — khớp hoàn toàn cơ chế hack trang bị của tác giả." : "8-Bit high scores (125k & 175k) count triple Miss Fortune damage—confirming the item-printing spike."}</li>
            </ul>
          </div>
          <div class="exp-audit-box warn">
            <h3>${isVi ? "2 Điểm Cần Lưu Ý Khi Thực Chiến" : "2 Practical Watchouts"}</h3>
            <ul>
              <li>${isVi ? "Mở Smeech (7G | Lv9+) đòi hỏi >= 9 hệ thường: Khung 9–10 tướng kèm Neeko (không có Smeech) đạt 8/9 hệ thường (Jazz, Frontman, Bodyguard, Manager, Encore, Hitmaker, R&B, Heartsteel). Cần có +1 Ấn hệ thường hoặc mượn tạm 1 tướng kích hệ thứ 9 (vd 3 K/DA hoặc 2 Prodigy) ở round mở Smeech rồi mới thay lại." : "Unlocking Smeech (7G | Lv9+) requires 9+ non-unique traits: the 9–10 unit board with Neeko hits 8/9 non-unique traits. Use 1 non-unique Emblem or a temporary 9th-trait unit on the unlock turn before swapping back."}</li>
              <li>${isVi ? "Thiếu Xuyên Giáp (% Sunder) nội tại cho Miss Fortune / Smeech: Giáp Lửa trên Leona đã lo Giảm hồi máu (cùng Flat Shred phép), nhưng nên ghép thêm Cung Xanh hoặc Giáp Vai Nguyệt Thần để Miss Fortune bắn xuyên dàn tank nhiều giáp." : "No innate Armor Sunder for Miss Fortune / Smeech: Sunfire on Leona covers Burn, so pair Last Whisper or Evenshroud against high-Armor frontlines."}</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  `;
}

let expYasuoRoute = "td_cashout";
let expYasuoTdTab = "td_lv9";
let expYasuoSlayerTab = "sl_lv8";

const YASUO_TD_PRESETS = [
  {
    id: "td_early",
    tab_en: "1. Stage 2–3 (B-Side)",
    tab_vi: "1. Đầu trận (Mặt B)",
    title_en: "3 True Damage B-Side Losestreak Opener (Accumulate Bling)",
    title_vi: "Mở 3 True Damage Mặt B Đánh Chuỗi Thua (Tích Bling)",
    code: "0240F421426000000000000000000000TFTSet19",
    traits_en: "3 True Damage",
    traits_vi: "3 True Damage",
    note_en: "Flip the record to B-Side immediately and stockpile star levels on Kennen, Qiyana, and Senna to unlock Yasuo right at Lv 7. Kennen is manaless (0/0) — never put mana items on him.",
    note_vi: "Lật Mặt B ngay khi có 3 True Damage và giữ sao Kennen, Qiyana, Senna để mở Yasuo đúng lúc lên Cấp 7. Lưu ý Kennen không dùng Mana (0/0) — tuyệt đối không gắn đồ hồi Mana.",
    slots: [
      { idx: 3, unit: "Kennen", items: [] },
      { idx: 21, unit: "Senna", items: [] },
      { idx: 22, unit: "Qiyana", items: [] }
    ]
  },
  {
    id: "td_lv8",
    tab_en: "2. Lv 8 Spike (4-1)",
    tab_vi: "2. Điểm gãy Lv 8 (4-1)",
    title_en: "4-1 Stabilize & Cashout: 5 True Damage + Yorick Frontline",
    title_vi: "Điểm gãy 4-1 Đổi Mặt A Nổ Hũ: 5 True Damage + Yorick",
    code: "0240F3FC42643F43D43E4123EA000000TFTSet19",
    traits_en: "5 True Damage • 2 Bodyguard • 2 Juggernaut • 2 Slayer • 1 Heartsteel",
    traits_vi: "5 True Damage • 2 Bodyguard • 2 Juggernaut • 2 Slayer • 1 Heartsteel",
    note_en: "Roll for Yasuo 2★ + Leona 2★ at 4-1, flip to A-Side and win 1–2 fights to cash out 500–600 Bling (600+ has a 25% roll for Yasuo 2★ + Yone 2★ + Radiant Sterak + HoJ + QSS). Keep K/DA Akali locked!",
    note_vi: "Xả vàng 4-1 kiếm Yasuo 2★ + Leona 2★, lật sang Mặt A thắng 1–2 vòng để nổ hũ 500–600 Bling (mốc 600+ có 25% ra Yasuo 2★ + Yone 2★ + Sterak Ánh Sáng + HoJ + QSS). Tránh vô tình mở K/DA Akali!",
    slots: [
      { idx: 0, unit: "Yorick", items: ["Evenshroud", "Gargoyle"] },
      { idx: 1, unit: "Ekko", items: [] },
      { idx: 2, unit: "Kennen", items: [] },
      { idx: 3, unit: "Yone", items: [] },
      { idx: 4, unit: "Yasuo", items: ["EdgeOfNight", "HOJ", "IE"] },
      { idx: 5, unit: "Leona", items: [] },
      { idx: 13, unit: "AkaliTD", items: ["EdgeOfNight", "JG", "RedBuff"] },
      { idx: 27, unit: "Senna", items: [] }
    ]
  },
  {
    id: "td_lv9",
    tab_en: "3. Lv 9 Final (Tencent S)",
    tab_vi: "3. Lv 9 Chốt (Tencent S)",
    title_en: "Lv 9 Final Cap: 5 True Damage • 2 Bodyguard • 2 Manager • 2 Slayer • 2 Hitmaker",
    title_vi: "Khung Lv 9 Chuẩn Tencent #3277: 5 True Damage • 2 Bodyguard • 2 Manager • 2 Slayer",
    code: "024123FC40F43E43D3FB3EA42641A000TFTSet19",
    traits_en: "5 True Damage • 2 Bodyguard • 2 Manager • 2 Slayer • 2 Hitmaker • 1 Heartsteel • 1 Record Mogul • 1 Freestyle • 1 8-Bit",
    traits_vi: "5 True Damage • 2 Bodyguard • 2 Manager • 2 Slayer • 2 Hitmaker • 1 Heartsteel • 1 Record Mogul • 1 Freestyle • 1 8-Bit",
    note_en: "Swap Yorick out for Dr. Mundo (5G) + Miss Fortune (5G). Evenshroud on Mundo covers Armor Sunder, Red Buff on TD Akali covers Wound/Burn. Flex Yasuo left/right to slice the enemy's weaker side.",
    note_vi: "Thay Yorick bằng Dr. Mundo (5G) + thêm Miss Fortune (5G). Giáp Vai trên Mundo lo Xuyên Giáp, Bùa Đỏ trên Akali TD lo Giảm Hồi Máu. Đổi cánh Yasuo linh hoạt để cắt từ bên yếu của địch.",
    slots: [
      { idx: 0, unit: "Leona", items: [] },
      { idx: 1, unit: "Ekko", items: [] },
      { idx: 2, unit: "Kennen", items: [] },
      { idx: 3, unit: "Yone", items: [] },
      { idx: 4, unit: "Yasuo", items: ["EdgeOfNight", "HOJ", "IE"] },
      { idx: 5, unit: "DrMundo", items: ["SpiritVisage", "Gargoyle", "Evenshroud"] },
      { idx: 13, unit: "AkaliTD", items: ["EdgeOfNight", "JG", "RedBuff"] },
      { idx: 21, unit: "Senna", items: [] },
      { idx: 27, unit: "MissFortune", items: [] }
    ]
  }
];

const YASUO_SLAYER_PRESETS = [
  {
    id: "sl_mid",
    tab_en: "1. Lv 6–7 Unlock Gate",
    tab_vi: "1. Lv 6–7 Mở Yasuo",
    title_en: "Slayer Star-Level Shell to Unlock Yasuo at Lv 7+",
    title_vi: "Khung Đồ Tể Gom Đủ 6 Sao Ở Lv 7+ Để Mở Yasuo",
    code: "0240E3F83F743941143D000000000000TFTSet19",
    traits_en: "5 Slayer • 2 Heartsteel",
    traits_vi: "5 Slayer • 2 Heartsteel",
    note_en: "Because this line skips True Damage, you MUST field Slayer champions (Kayn, Camille, Briar, Viego) totaling 6 unique star levels at Lv 7+ before Yasuo appears in your shop.",
    note_vi: "Vì bài này không đi qua True Damage, bạn BẮT BUỘC dùng các tướng Đồ Tể (Kayn, Camille, Briar, Viego) đạt tổng 6 cấp sao duy nhất từ Lv 7+ thì Yasuo mới mở trong cửa hàng.",
    slots: [
      { idx: 1, unit: "KSante", items: ["Evenshroud", "Sunfire"] },
      { idx: 2, unit: "Camille", items: [] },
      { idx: 3, unit: "Briar", items: [] },
      { idx: 4, unit: "Viego", items: [] },
      { idx: 5, unit: "Kayn", items: [] },
      { idx: 6, unit: "Yasuo", items: ["EdgeOfNight", "HOJ", "IE"] }
    ]
  },
  {
    id: "sl_lv8",
    tab_en: "2. Lv 8 Core (MetaTFT/CN)",
    tab_vi: "2. Lv 8 Chuẩn (MetaTFT/CN)",
    title_en: "4 Slayer • 3 Choreographer • 3 Heartsteel • 2 Bodyguard",
    title_vi: "Khung Lv 8: 4 Đồ Tể • 3 Biên Đạo • 3 Heartsteel • 2 Hộ Vệ",
    code: "023E940141140E41243943D43E000000TFTSet19",
    traits_en: "4 Slayer • 3 Choreographer • 3 Heartsteel • 2 Bodyguard • 1 Synthwave",
    traits_vi: "4 Đồ Tể • 3 Biên Đạo • 3 Heartsteel • 2 Hộ Vệ • 1 Synthwave",
    note_en: "MetaTFT 'Mosher, Yone' & Bilibili BV1pyUtzoEpk core. Duo-carry Yasuo + Yone share identical AD fighter items. Only 1 defensive trait (2 Bodyguard) at Lv 8 — slam Evenshroud + Sunfire/Red Buff and cap defensive frontline at Lv 9.",
    note_vi: "Khung chuẩn MetaTFT 'Mosher, Yone' & Bilibili BV1pyUtzoEpk. Yasuo + Yone dùng chung bộ đồ đấu sĩ AD. Lv 8 mới có 1 hệ thủ (2 Hộ Vệ) — ghép Giáp Vai + Giáp Lửa/Bùa Đỏ và kẹp thêm hệ thủ khi lên Lv 9.",
    slots: [
      { idx: 0, unit: "KSante", items: ["Sunfire"] },
      { idx: 1, unit: "Garen", items: ["Warmog", "Gargoyle", "Evenshroud"] },
      { idx: 2, unit: "Leona", items: [] },
      { idx: 3, unit: "Kayn", items: [] },
      { idx: 4, unit: "Viego", items: [] },
      { idx: 5, unit: "Yasuo", items: ["EdgeOfNight", "HOJ", "IE"] },
      { idx: 6, unit: "Yone", items: ["BT", "Sterak", "EdgeOfNight"] },
      { idx: 21, unit: "Ahri", items: [] }
    ]
  }
];

function expSetYasuoRoute(route){
  if(expYasuoRoute === route) return;
  expYasuoRoute = route;
  document.querySelectorAll(".exp-yasuo-route-btn").forEach(b => b.classList.toggle("active", b.dataset.yroute === route));
  const box = $("#expYasuoRouteBody");
  if(box) box.innerHTML = route === "td_cashout" ? renderYasuoTdRoute() : renderYasuoSlayerRoute();
}

function expSetYasuoTdTab(id){
  if(expYasuoTdTab === id) return;
  expYasuoTdTab = id;
  document.querySelectorAll(".exp-ytd-tab").forEach(b => b.classList.toggle("active", b.dataset.ytdtab === id));
  const preset = YASUO_TD_PRESETS.find(p => p.id === id) || YASUO_TD_PRESETS[2];
  const panel = $("#expYasuoTdBoardPanel");
  if(panel) panel.innerHTML = renderExpHexBoard(preset);
}

function expSetYasuoSlayerTab(id){
  if(expYasuoSlayerTab === id) return;
  expYasuoSlayerTab = id;
  document.querySelectorAll(".exp-ysl-tab").forEach(b => b.classList.toggle("active", b.dataset.ysltab === id));
  const preset = YASUO_SLAYER_PRESETS.find(p => p.id === id) || YASUO_SLAYER_PRESETS[1];
  const panel = $("#expYasuoSlBoardPanel");
  if(panel) panel.innerHTML = renderExpHexBoard(preset);
}

function renderYasuoTdRoute(){
  const isVi = lang === "vi";
  const activePreset = YASUO_TD_PRESETS.find(p => p.id === expYasuoTdTab) || YASUO_TD_PRESETS[2];
  return `
    <section class="exp-section">
      <div class="exp-sec-head">
        <div>
          <h2>${isVi ? "Lộ Trình 1: 5 True Damage Yasuo Nổ Hũ (Tencent S-Tier #3277)" : "Route 1: 5 True Damage Yasuo Cashout (Tencent S-Tier #3277)"}</h2>
          <p class="exp-muted">${isVi
            ? "Mở 3 True Damage sớm, đánh chuỗi thua Mặt B gom 500–600 Bling, rồi xả vàng ở 4-1 lật Mặt A nổ hũ."
            : "Early 3 True Damage B-Side losestreak to 500–600 Bling, then roll at 4-1 and flip to A-Side to cash out."}</p>
        </div>
      </div>
      <div class="exp-mode-tabs">
        ${YASUO_TD_PRESETS.map(p => `
          <button type="button" class="pill exp-tab-btn exp-ytd-tab ${expYasuoTdTab === p.id ? "active" : ""}" data-ytdtab="${p.id}" onclick="expSetYasuoTdTab('${p.id}')">
            ${esc(isVi ? p.tab_vi : p.tab_en)}
          </button>
        `).join("")}
      </div>
      <div id="expYasuoTdBoardPanel" class="exp-board-wrap">
        ${renderExpHexBoard(activePreset)}
      </div>
    </section>

    <section class="exp-section">
      <div class="exp-sec-head">
        <h2>${isVi ? "Mốc Nổ Hũ True Damage Đáng Căn (Client-Bin)" : "Key True Damage Cashout Tiers (Client-Bin)"}</h2>
      </div>
      <div class="exp-audit-grid">
        <div class="exp-audit-box good">
          <h3>${isVi ? "Mốc 500+ Bling (Tier 8)" : "500+ Bling (Tier 8)"}</h3>
          <ul>
            <li>${isVi ? "25%: 55 Vàng + Rương Trang Bị Ánh Sáng May Mắn" : "25%: 55g + Radiant Lucky Item Chest"}</li>
            <li>${isVi ? "25%: Vương Miện Chiến Thuật + 10 Vàng + Rương Ánh Sáng" : "25%: Tactician's Crown + 10g + Radiant Lucky Chest"}</li>
            <li>${isVi ? "25%: 2× Tướng 5G + Rương Ánh Sáng + 1 Đồ Ánh Sáng + Búa Rèn" : "25%: 2× 5-cost + Radiant Lucky Chest + Radiant Item + Reforger"}</li>
            <li>${isVi ? "25%: 2× Đe Đồ Hoàn Chỉnh + 8 Vàng + Rương Ánh Sáng" : "25%: 2× Completed Item Anvil + 8g + Radiant Lucky Chest"}</li>
          </ul>
        </div>
        <div class="exp-audit-box good">
          <h3>${isVi ? "Mốc 600+ Bling (Tier 9 — Đỉnh Chóp)" : "600+ Bling (Tier 9 — Jackpot)"}</h3>
          <ul>
            <li>${isVi ? "25%: <strong>Yasuo 2★ + Yone 2★ + Sterak Ánh Sáng + HoJ + QSS + 20G</strong>" : "25%: <strong>Yasuo 2★ + Yone 2★ + Radiant Sterak's + HoJ + QSS + 20g</strong>"}</li>
            <li>${isVi ? "25%: Akali 2★ + Vô Cực Ánh Sáng + 2× Đe Hoàn Chỉnh + 30G" : "25%: Akali 2★ + Radiant IE + 2× Completed Item Anvil + 30g"}</li>
            <li>${isVi ? "25%: Vương Miện Chiến Thuật + 25G + Rương May Mắn + Rương Ánh Sáng" : "25%: Tactician's Crown + 25g + Lucky Chest + Radiant Lucky Chest"}</li>
            <li>${isVi ? "25%: 3× Tướng 5G 2★ + 3 Đồ Hoàn Chỉnh + Rương Ánh Sáng + 10G" : "25%: 3× 5-cost 2★ + 3 Completed Items + Radiant Lucky Chest + 10g"}</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="exp-section">
      <div class="exp-sec-head">
        <h2>${isVi ? "Lịch Trình Nổ Hũ & Toán Bling (2-1 → 4-2)" : "Cashout Timeline & Bling Math (2-1 → 4-2)"}</h2>
      </div>
      <div class="exp-audit-grid">
        <div class="exp-audit-box warn">
          <h3>${isVi ? "Điều Kiện Vào Bài & Cửa Sổ PvP" : "Entry Requirement & PvP Windows"}</h3>
          <ul>
            <li>${isVi ? "<strong>Bắt buộc 3 TD từ 2-1</strong> nếu muốn đi bài 10–11 thua chạm 500–600 Bling." : "<strong>3 TD at 2-1 is required</strong> for the 10–11 loss 500–600 Bling line."}</li>
            <li>${isVi ? "<strong>Chỉ đếm round PvP:</strong> Vòng quái (2-7, 3-7, 4-7) và đi chợ (2-4, 3-4, 4-4) <em>không</em> tính vào chu kỳ 4 round." : "<strong>PvP rounds only:</strong> PvE (2-7, 3-7, 4-7) and carousels (2-4, 3-4, 4-4) do <em>not</em> count toward the 4-round window."}</li>
            <li>${isVi ? "<strong>Cửa sổ #1 (hết 2-5):</strong> Bỏ qua (Keep Rising)." : "<strong>Window #1 (end of 2-5):</strong> Keep Rising."}</li>
            <li>${isVi ? "<strong>Cửa sổ #2 (hết 3-3):</strong> Bỏ qua (Keep Rising) → thua tiếp 3-5, 3-6 (9–10 thua)." : "<strong>Window #2 (end of 3-3):</strong> Keep Rising → losses #9–#10 at 3-5/3-6."}</li>
            <li>${isVi ? "<strong>4-1 → Cửa sổ #3 (hết 4-2):</strong> Lên Cấp 8 xả vàng, lật <strong>Mặt A</strong> thắng giữ máu rồi nổ hũ <strong>500–600+</strong>." : "<strong>4-1 → Window #3 (end of 4-2):</strong> Roll down Lv 8, flip to <strong>A-Side</strong>, win to defend, and cash out <strong>500–600+</strong>."}</li>
            <li>${isVi ? "<strong>Đính chính Mặt B (live_catalog):</strong> Bản hiện tại ghi thắng nhầm trên Mặt B mất <strong>0% Bling</strong> (không phạt -50% như bản cũ), nhưng vẫn làm đứt chuỗi thua tích +4/trận." : "<strong>B-Side note (live_catalog):</strong> Current data lists winning on B-Side as losing <strong>0% Bling</strong> (not -50%), though it still breaks your +4/round loss streak."}</li>
          </ul>
        </div>
        <div class="exp-audit-box good">
          <h3>${isVi ? "Tại Sao Căn 500–600? (Bước Nhảy Giá Trị)" : "Why Aim for 500–600? (Value Jump)"}</h3>
          <ul>
            <li>${isVi ? "<strong>300+ (Tier 6 | ~26G):</strong> 2 mảnh + 10G / 1 đồ hoàn chỉnh + 10G / Ấn TD + 1 mảnh." : "<strong>300+ (Tier 6 | ~26G):</strong> 2 components + 10g / 1 item + 10g / TD Emblem + 1 component."}</li>
            <li>${isVi ? "<strong>400+ (Tier 7 | ~40G):</strong> 4 mảnh + 8G / Xẻng + Chảo + 15G / Đe Tạo Tác + 1 đồ." : "<strong>400+ (Tier 7 | ~40G):</strong> 4 components + 8g / Spat + Pan + 15g / Artifact Anvil + 1 item."}</li>
            <li>${isVi ? "<strong>500+ (Tier 8 | ~65G):</strong> Mốc đầu tiên <strong>chắc chắn</strong> có Rương Ánh Sáng May Mắn / Vương Miện." : "<strong>500+ (Tier 8 | ~65G):</strong> First tier with a <strong>guaranteed</strong> Radiant Lucky Chest / Crown."}</li>
            <li>${isVi ? "<strong>600+ (Tier 9 | ~100G):</strong> Jackpot 25% ra Yasuo 2★ + Yone 2★ + đồ ánh sáng." : "<strong>600+ (Tier 9 | ~100G):</strong> 25% jackpot for Yasuo 2★ + Yone 2★ + Radiant Sterak's."}</li>
            <li>${isVi ? "<strong>Toán chuẩn:</strong> 10 thua Mặt B = <code>400–440 Bling</code> + 1–2 thắng 5 TD Mặt A (~48/trận) → <strong>500+</strong>. Thua thêm trận #11 (462–506) + thắng 5 TD → <strong>600+</strong>." : "<strong>Math:</strong> 10 B-Side losses = <code>400–440 Bling</code> + 1–2 A-Side 5 TD wins (~48/round) → <strong>500+</strong>. An 11th loss (462–506) + win → <strong>600+</strong>."}</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="exp-section">
      <div class="exp-sec-head">
        <h2>${isVi ? "Nhánh Đảo Chiều: Đánh Chuỗi Thắng (Mặt A) → Lật Mặt B Lên Cấp 9" : "Alternative: A-Side Win Streak → Flip B-Side Fast 9"}</h2>
      </div>
      <div class="exp-audit-grid">
        <div class="exp-audit-box good">
          <h3>${isVi ? "Lộ Trình Mặt A → B (BV1Pz2wz7EJp / TFTAcademy)" : "A-Side → B-Side Line (BV1Pz2wz7EJp / TFTAcademy)"}</h3>
          <ul>
            <li>${isVi ? "Có đồ slam / tướng 2★ sớm thì <strong>không cần bán máu</strong>: chơi <strong>3 TD Mặt A</strong> (18% chuẩn, +2 Bling/mạng + 15 khi thắng ≈ 25/round)." : "With early slams/2★ upgrades, <strong>don't int HP</strong>: open <strong>3 TD A-Side</strong> (18% true dmg, +2/kill + 15/win ≈ 25/round)."}</li>
            <li>${isVi ? "Đẩy <strong>Cấp 7 sớm từ 3-2</strong> mở Yasuo kích <strong>5 TD Mặt A</strong> (30% chuẩn, +4/mạng + 20 khi thắng ≈ <strong>48 Bling/round</strong>)." : "Push <strong>Lv 7 at 3-2</strong> for Yasuo and <strong>5 TD A-Side</strong> (30% true dmg, +4/kill + 20/win ≈ <strong>48 Bling/round</strong>)."}</li>
            <li>${isVi ? "Sang <strong>Stage 4</strong> khi lobby spike: lật sang <strong>Mặt B thua 4–5 trận</strong> để ăn thêm Bling + <strong>+10 Máu & +10 XP</strong> (5 TD Mặt B), nổ hũ rồi phi thẳng <strong>Cấp 9</strong> kẹp <em>Smeech / Vi / Yasuo / TD Akali</em>." : "When the lobby spikes at <strong>Stage 4</strong>, flip to <strong>B-Side for 4–5 losses</strong> (+10 HP & +10 XP from 5 TD B-Side), cash out, and push <strong>Lv 9</strong> for <em>Smeech / Vi / Yasuo / TD Akali</em>."}</li>
          </ul>
        </div>
        <div class="exp-audit-box warn">
          <h3>${isVi ? "Chuỗi Thắng Đầu Game: Nổ 300 Hay 400?" : "Early Win Streak: Cash Out 300 or 400?"}</h3>
          <ul>
            <li>${isVi ? "<strong>Cửa sổ #2 (3-3):</strong> ~184–238 Bling → luôn bỏ qua (Keep Rising)." : "<strong>Window #2 (3-3):</strong> ~184–238 Bling → always Keep Rising."}</li>
            <li>${isVi ? "<strong>Kẹt 3 TD tới 4-2:</strong> Thắng cả 12 trận cũng chỉ ~<strong>300 Bling (Tier 6)</strong> → chốt sớm nếu máu yếu hoặc chơi Reroll (<em>Sad Senna / Renegade</em>)." : "<strong>Stuck on 3 TD at 4-2:</strong> Even 12 wins is only ~<strong>300 Bling (Tier 6)</strong> → take it if low HP or playing Reroll (<em>Sad Senna / Renegade</em>)."}</li>
            <li>${isVi ? "<strong>Lên 5 TD từ 3-2:</strong> 6w (3 TD) + 6w (5 TD) ≈ <strong>438 Bling (Tier 7)</strong> ngay ở <strong>4-2</strong>." : "<strong>5 TD online at 3-2:</strong> 6w (3 TD) + 6w (5 TD) ≈ <strong>438 Bling (Tier 7)</strong> by <strong>4-2</strong>."}</li>
            <li>${isVi ? "<strong>Máu cao + lật Mặt B ở 4-1:</strong> Đợi <strong>Cửa sổ #4 (5-1)</strong> → ~<strong>494–540 Bling</strong> (chắc kèo <strong>400+</strong>, sát luôn <strong>500+</strong>) để cap Fast 9." : "<strong>Healthy HP + flip B-Side at 4-1:</strong> Hold for <strong>Window #4 (5-1)</strong> → ~<strong>494–540 Bling</strong> (safe <strong>400+</strong>, close to <strong>500+</strong>) to cap Fast 9."}</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="exp-section">
      <div class="exp-sec-head">
        <h2>${isVi ? "Checklist Xả Vàng Thủ 4-1 / 4-2 & Cửa Thoát Hiểm" : "4-1 / 4-2 Defend Rolldown Checklist & Bailouts"}</h2>
      </div>
      <div class="exp-audit-grid">
        <div class="exp-audit-box good">
          <h3>${isVi ? "Thứ Tự Xả Vàng Cấp 8 (4-1)" : "Lv 8 Rolldown Priority (4-1)"}</h3>
          <ul>
            <li>${isVi ? "<strong>Mở sẵn Yasuo trước 3-5/3-7:</strong> Xếp <em>Kennen 2★ + Qiyana 2★ + Senna 2★</em> (= 6★) ở Cấp 7. <em>TD Akali</em> tự mở ở 320 Bling (kẹp tạm Qiyana nếu chưa ra)." : "<strong>Pre-unlock Yasuo by 3-5/3-7:</strong> Field <em>Kennen 2★ + Qiyana 2★ + Senna 2★</em> (6★) at Lv 7. <em>TD Akali</em> unlocks automatically at 320 Bling (temp Qiyana if missed)."}</li>
            <li>${isVi ? "<strong>Ưu tiên nâng 2★:</strong> Yasuo 2★ → Leona 2★ / Yorick 2★ → Yone 2★." : "<strong>2★ priority:</strong> Yasuo 2★ → Leona 2★ / Yorick 2★ → Yone 2★."}</li>
            <li>${isVi ? "<strong>Đồ giữ round 4-1/4-2:</strong> Slam <em>Áo Choàng Bóng Tối (EoN)</em> trước cho Yasuo + <em>Giáp Vai (Evenshroud)</em> + <em>Giảm hồi máu (Burn)</em>. Scout né tank chính đối thủ." : "<strong>Items for 4-1/4-2:</strong> Slam <em>Edge of Night</em> first on Yasuo + <em>Evenshroud</em> + <em>Burn/Wound</em>. Scout and swap side away from main enemy tank."}</li>
          </ul>
        </div>
        <div class="exp-audit-box warn">
          <h3>${isVi ? "Cửa Thoát Hiểm An Toàn" : "Safe Bailout Lines"}</h3>
          <ul>
            <li>${isVi ? "<strong>Máu quá thấp ở 4-2:</strong> Không cố đợi 600 — chốt luôn <strong>400+ (Tier 7)</strong> để giữ mạng và nâng khung 2★." : "<strong>Low HP at 4-2:</strong> Don't greed for 600 — cash out at <strong>400+ (Tier 7)</strong> to stabilize your board."}</li>
            <li>${isVi ? "<strong>Không có 3 TD ở 2-1:</strong> Chuyển thẳng sang <strong>Lộ Trình 2 (4 Đồ Tể — 3 Biên Đạo)</strong>, giữ kinh tế chuẩn lên Cấp 8." : "<strong>No 3 TD at 2-1:</strong> Pivot straight to <strong>Route 2 (4 Slayer — 3 Choreographer)</strong> with standard Lv 8 econ."}</li>
          </ul>
        </div>
      </div>
    </section>
  `;
}

function renderYasuoSlayerRoute(){
  const isVi = lang === "vi";
  const activePreset = YASUO_SLAYER_PRESETS.find(p => p.id === expYasuoSlayerTab) || YASUO_SLAYER_PRESETS[1];
  return `
    <section class="exp-section">
      <div class="exp-sec-head">
        <div>
          <h2>${isVi ? "Lộ Trình 2: 4 Đồ Tể — 3 Biên Đạo (MetaTFT / Bilibili 19.2B)" : "Route 2: 4 Slayer — 3 Choreographer (MetaTFT / Bilibili 19.2B)"}</h2>
          <p class="exp-muted">${isVi
            ? "Song kiếm Yasuo + Yone ăn chung đồ đấu sĩ AD, kẹp 4 Đồ Tể hút máu/tốc đánh & 3 Biên Đạo tăng sát thương hàng sau / khiên hàng trước."
            : "Yasuo + Yone duo carry sharing AD fighter items, backed by 4 Slayer (AS + Omnivamp) and 3 Choreographer (row Shield / Damage Amp)."}</p>
        </div>
      </div>
      <div class="exp-mode-tabs">
        ${YASUO_SLAYER_PRESETS.map(p => `
          <button type="button" class="pill exp-tab-btn exp-ysl-tab ${expYasuoSlayerTab === p.id ? "active" : ""}" data-ysltab="${p.id}" onclick="expSetYasuoSlayerTab('${p.id}')">
            ${esc(isVi ? p.tab_vi : p.tab_en)}
          </button>
        `).join("")}
      </div>
      <div id="expYasuoSlBoardPanel" class="exp-board-wrap">
        ${renderExpHexBoard(activePreset)}
      </div>
    </section>

    <section class="exp-section">
      <div class="exp-sec-head">
        <h2>${isVi ? "Nguồn Gốc & Mã Đội Hình Bản TQ" : "Sources & CN JinChanChan Lineup Code"}</h2>
      </div>
      <div class="exp-audit-grid">
        <div class="exp-audit-box good">
          <h3>${isVi ? "Video Tham Khảo (Bilibili 19.2B)" : "Reference Videos (Bilibili 19.2B)"}</h3>
          <ul>
            <li><strong>BV1pyUtzoEpk</strong> — 洛城烟雨楼 (${isVi ? "四舞者亚索永恩 T0" : "4 Slayer Yasuo Yone T0"})</li>
            <li><strong>BV1X1ULzqEtK</strong> — 铲铲回忆录 (${isVi ? "12K+ views, S级阵容" : "12K+ views, S-tier guide"})</li>
            <li><strong>BV14rSVzxEPJ</strong> — 云顶铲学家 (${isVi ? "Phân nhánh Viego 3★ vs Yasuo/Yone Lv8" : "Viego 3★ vs Yasuo/Yone Lv8"})</li>
          </ul>
        </div>
        <div class="exp-audit-box warn">
          <h3>${isVi ? "Mã 金铲铲 (CN) Gốc" : "Original CN 金铲铲 Code"}</h3>
          <p style="word-break:break-all;font-family:monospace;font-size:12px">MjIwMDQ2MDI3MjA4Mzk1NjkxNzk3NTA2NDA5MDUz</p>
          <p class="exp-muted">${isVi
            ? "Dùng mã Team Planner TFT ở bàn cờ phía trên khi chơi ĐTCL quốc tế."
            : "Use the TFTSet19 Team Planner code in the board panel above for international TFT."}</p>
        </div>
      </div>
    </section>
  `;
}

function renderYasuoDualArticleBody(){
  const isVi = lang === "vi";
  return `
    <div class="exp-article">
      <div class="exp-hero">
        <div class="exp-hero-text">
          <div class="exp-eyebrow">${isVi ? "GIÁO ÁN THỬ NGHIỆM • PATCH 19.2B" : "EXPERIMENTAL PLAYBOOK • PATCH 19.2B"}</div>
          <h1>${isVi
            ? "Yasuo Toàn Tập: 5 True Damage Nổ Hũ & 4 Đồ Tể Biên Đạo"
            : "Yasuo Dual Playbook: 5 True Damage Cashout & 4 Slayer Choreographer"}</h1>
          <p>${isVi
            ? "Tổng hợp và kiểm định CLI hai giáo án Yasuo (4G | True Damage, Slayer | Mana 0/30) đang thịnh hành nhất trên Tencent S19 API, Bilibili 19.2B và MetaTFT."
            : "CLI-verified breakdown of the two trending Yasuo (4G | True Damage, Slayer | 0/30 Mana) lines across Tencent S19 API, Bilibili 19.2B, and MetaTFT."}</p>
        </div>
        <div class="exp-kpis">
          <div class="exp-kpi"><span class="exp-kpi-val">6★</span><span class="exp-kpi-lbl">${isVi ? "Mở Lv7+ (TD/Slayer)" : "Lv7+ Unlock Stars"}</span></div>
          <div class="exp-kpi"><span class="exp-kpi-val">0/30</span><span class="exp-kpi-lbl">${isVi ? "Mana (Chiêu 3 hất tung)" : "Mana (3rd Cast CC)"}</span></div>
          <div class="exp-kpi"><span class="exp-kpi-val">500–600</span><span class="exp-kpi-lbl">${isVi ? "Mốc Bling Nổ Hũ" : "Bling Cashout Goal"}</span></div>
        </div>
      </div>

      <section class="exp-section">
        <div class="exp-mode-tabs">
          <button type="button" class="pill exp-tab-btn exp-yasuo-route-btn ${expYasuoRoute === "td_cashout" ? "active" : ""}" data-yroute="td_cashout" onclick="expSetYasuoRoute('td_cashout')">
            ${isVi ? "1. 5 True Damage Nổ Hũ (Tencent S)" : "1. 5 True Damage Cashout (Tencent S)"}
          </button>
          <button type="button" class="pill exp-tab-btn exp-yasuo-route-btn ${expYasuoRoute === "slayer_choreo" ? "active" : ""}" data-yroute="slayer_choreo" onclick="expSetYasuoRoute('slayer_choreo')">
            ${isVi ? "2. 4 Đồ Tể Biên Đạo (MetaTFT/CN)" : "2. 4 Slayer Choreographer (MetaTFT/CN)"}
          </button>
        </div>
        <div id="expYasuoRouteBody">
          ${expYasuoRoute === "td_cashout" ? renderYasuoTdRoute() : renderYasuoSlayerRoute()}
        </div>
      </section>

      <section class="exp-section">
        <div class="exp-sec-head">
          <h2>${isVi ? "Kiểm Định Chung Từ Engine Set 19 (CLI Audit)" : "Shared Set 19 Engine Audit"}</h2>
        </div>
        <div class="exp-audit-grid">
          <div class="exp-audit-box warn">
            <h3>${isVi ? "Tiện Ích Nội Tại & Tài Nguyên" : "Innate Utility & Resource Gates"}</h3>
            <ul>
              <li>${isVi ? "<strong>Bắt buộc ghép Burn + Sunder:</strong> Cả 2 khung tướng đều thiếu Giảm hồi máu và Xuyên giáp toàn đội (Yone chỉ có <em>Self Armor Pen</em>, Leona chỉ trừ kháng phép phẳng <em>Flat Shred</em>)." : "<strong>Must build Burn + Sunder:</strong> Both boards lack innate Wound/Burn and teamwide Armor Sunder (Yone is <em>Self Armor Pen</em> only, Leona is <em>Flat Shred</em> only)."}</li>
              <li>${isVi ? "<strong>Kennen (0/0 Mana):</strong> Không dùng Mana — cấm gắn đồ hồi Mana ở bài True Damage." : "<strong>Kennen (0/0 Mana):</strong> Manaless — never equip mana items in the True Damage line."}</li>
              <li>${isVi ? "<strong>Tránh khóa nhầm Akali:</strong> Mở K/DA Akali trước sẽ khóa vĩnh viễn True Damage Akali (320 Bling)." : "<strong>Akali Exclusivity:</strong> Unlocking K/DA Akali permanently locks out True Damage Akali (320 Bling)."}</li>
            </ul>
          </div>
          <div class="exp-audit-box good">
            <h3>${isVi ? "Bảo Vệ Bể Tướng 4G (Lv 7+)" : "4-Cost Shop Pool Hygiene (Lv 7+)"}</h3>
            <ul>
              <li>${isVi ? "Tránh vô tình mở khóa các tướng 4G ngoài bài khi đang roll Yasuo:" : "Avoid accidentally unlocking off-line 4-costs while rolling for Yasuo:"}</li>
              <li><strong>Alistar</strong> (Giáp Lưới trên Caster/Marksman), <strong>Alune</strong> (4 Heartsteel/Prodigy), <strong>Jinx</strong> (3 đồ trên Ionic Spark/Hitmaker), <strong>Kayle</strong> (4 Pentakill/Swiftstriker), <strong>Vayne</strong> (5★ Rock/Trickshot).</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  `;
}
