/* Dedicated Patch Notes Blog Registry & Interactive Pattern Renderer */

const PATCH_ASSETS = {
  units: {
    Elise: { name: "Elise", cost: 1, icon: "/assets/champions/da_elise19.png" },
    Varus: { name: "Varus", cost: 1, icon: "/assets/champions/da_varus19.png" },
    Lillia: { name: "Lillia", cost: 1, icon: "/assets/champions/da_lillia19.png" },
    Neeko: { name: "Neeko", cost: 1, icon: "/assets/champions/da_neeko19.png" },
    Ziggs: { name: "Ziggs", cost: 1, icon: "/assets/champions/da_ziggs19.png" },
    Annie: { name: "Annie", cost: 2, icon: "/assets/champions/da_annie19.png" },
    Camille: { name: "Camille", cost: 2, icon: "/assets/champions/da_camille19.png" },
    Jax: { name: "Jax", cost: 2, icon: "/assets/champions/da_jax19.png" },
    RenataGlasc: { name: "Renata Glasc", cost: 2, icon: "/assets/champions/da_renataglasc19.png" },
    Seraphine: { name: "Seraphine", cost: 2, icon: "/assets/champions/da_seraphineindie19.png" },
    Tristana: { name: "Tristana", cost: 2, icon: "/assets/champions/da_tristana19.png" },
    Gragas: { name: "Gragas", cost: 2, icon: "/assets/champions/da_gragas19.png" },
    Illaoi: { name: "Illaoi", cost: 2, icon: "/assets/champions/da_illaoi19.png" },
    Braum: { name: "Braum", cost: 3, icon: "/assets/champions/da_braum19.png" },
    Briar: { name: "Briar", cost: 3, icon: "/assets/champions/da_briar19.png" },
    Ekko: { name: "Ekko", cost: 3, icon: "/assets/champions/da_ekko19.png" },
    KSante: { name: "K'Sante", cost: 3, icon: "/assets/champions/da_ksante19.png" },
    KaiSa: { name: "Kai'Sa", cost: 3, icon: "/assets/champions/da_kaisa19.png" },
    Evelynn: { name: "Evelynn", cost: 3, icon: "/assets/champions/da_evelynn19.png" },
    Alistar: { name: "Alistar", cost: 4, icon: "/assets/champions/da_alistar19.png" },
    Jinx: { name: "Jinx", cost: 4, icon: "/assets/champions/da_jinx19.png" },
    Thresh: { name: "Thresh", cost: 4, icon: "/assets/champions/da_thresh19.png" },
    Vayne: { name: "Vayne", cost: 4, icon: "/assets/champions/da_vayne19.png" },
    Garen: { name: "Garen", cost: 4, icon: "/assets/champions/da_garen19.png" },
    Leona: { name: "Leona", cost: 4, icon: "/assets/champions/da_leona19.png" },
    Shyvana: { name: "Shyvana", cost: 4, icon: "/assets/champions/da_shyvana19.png" },
    Wukong: { name: "Wukong", cost: 4, icon: "/assets/champions/da_wukong19.png" },
    Yorick: { name: "Yorick", cost: 4, icon: "/assets/champions/da_yorick19.png" },
    Yuumi: { name: "Yuumi", cost: 4, icon: "/assets/champions/da_yuumi19.png" },
    Zac: { name: "Zac", cost: 4, icon: "/assets/champions/da_zac19.png" },
    Yone: { name: "Yone", cost: 4, icon: "/assets/champions/da_yone19.png" },
    Ahri: { name: "Ahri", cost: 4, icon: "/assets/champions/da_ahri19.png" },
    Kayle: { name: "Kayle", cost: 4, icon: "/assets/champions/da_kayle19.png" },
    AkaliKDA: { name: "Akali (K/DA)", cost: 5, icon: "/assets/champions/da_akalikda19.png" },
    AkaliTD: { name: "Akali (True Damage)", cost: 5, icon: "/assets/champions/da_akali_truedamage19.png" },
    Aphelios: { name: "Aphelios", cost: 5, icon: "/assets/champions/da_aphelios19.png" },
    DrMundo: { name: "Dr. Mundo", cost: 5, icon: "/assets/champions/da_drmundo19.png" },
    Gwen: { name: "Gwen", cost: 5, icon: "/assets/champions/da_gwen19.png" },
    LeeSin: { name: "Lee Sin", cost: 5, icon: "/assets/champions/da_leesin19.png" },
    Mordekaiser: { name: "Mordekaiser", cost: 5, icon: "/assets/champions/da_mordekaiser19.png" },
    Nidalee: { name: "Nidalee", cost: 5, icon: "/assets/champions/da_nidalee19.png" },
    Pyke: { name: "Pyke", cost: 5, icon: "/assets/champions/da_pyke19.png" },
    TwistedFate: { name: "Twisted Fate", cost: 5, icon: "/assets/champions/da_twistedfate19.png" },
    Vi: { name: "Vi", cost: 5, icon: "/assets/champions/da_vi19.png" },
    Vladimir: { name: "Vladimir", cost: 5, icon: "/assets/champions/da_vladimir19.png" },
    Zeri: { name: "Zeri", cost: 5, icon: "/assets/champions/da_zeri19.png" },
    Smeech: { name: "Smeech", cost: 7, icon: "/assets/champions/da_smeech19.png" },
    Sona: { name: "Sona", cost: 7, icon: "/assets/champions/da_sona19.png" },
    Qiyana: { name: "Qiyana", cost: 5, icon: "/assets/champions/da_qiyana19.png" },
    Swain: { name: "Swain", cost: 3, icon: "/assets/champions/da_swain19.png" },
    Bard: { name: "Bard", cost: 3, icon: "/assets/champions/da_bard19.png" }
  },
  traits: {
    Arcanist: { en: "Arcanist", vi: "Pháp Sư", icon: "/assets/traits/da_arcanist19.png" },
    Collab: { en: "Collab", vi: "Collab", icon: "/assets/traits/da_collab19.png" },
    Heartsteel: { en: "Heartsteel", vi: "Heartsteel", icon: "/assets/traits/da_heartsteel19.png" },
    Hitmaker: { en: "Hitmaker", vi: "Hitmaker", icon: "/assets/traits/da_hitmaker19.png" },
    Disco: { en: "Disco", vi: "Disco", icon: "/assets/traits/da_nunu19_uniquetrait.png" },
    TrueDamage: { en: "True Damage", vi: "True Damage", icon: "/assets/traits/da_truedamage19.png" },
    Classical: { en: "Classical", vi: "Cổ Điển", icon: "/assets/traits/da_virtuosos19.png" },
    Illbeats: { en: "Illbeats", vi: "Illbeats", icon: "/assets/traits/da_illbeats19.png" },
    IonicSpark: { en: "Ionic Spark", vi: "Nỏ Sét", icon: "/assets/traits/da_ionicspark19.png" },
    KDA: { en: "K/DA", vi: "K/DA", icon: "/assets/traits/da_kda19.png" },
    Pentakill: { en: "Pentakill", vi: "Pentakill", icon: "/assets/traits/da_pentakill19.png" },
    Renegade: { en: "Renegade", vi: "Ngoại Đạo", icon: "/assets/traits/da_renegade19.png" },
    Swiftstriker: { en: "Swiftstriker", vi: "Tốc Kích", icon: "/assets/traits/da_swiftstriker19.png" },
    Jazz: { en: "Jazz", vi: "Jazz", icon: "/assets/traits/da_jazz19.png" }
  },
  items: {
    Shojin: { en: "Spear of Shojin", vi: "Ngọn Giáo Shojin", icon: "/assets/items/da_spearofshojin.png" },
    BFSword: { en: "B.F. Sword", vi: "Kiếm B.F.", icon: "/assets/items/da_component_bfsword.png" },
    Deathcap: { en: "Rabadon's Deathcap", vi: "Mũ Phù Thủy Rabadon", icon: "/assets/items/da_rabadonsdeathcap.png" },
    Deathblade: { en: "Deathblade", vi: "Kiếm Tử Thần", icon: "/assets/items/da_deathblade.png" },
    Titans: { en: "Titan's Resolve", vi: "Quyền Năng Khổng Lồ", icon: "/assets/items/da_titansresolve.png" },
    Nashor: { en: "Nashor's Tooth", vi: "Nanh Nashor", icon: "/assets/items/da_nashorstooth.png" },
    DragonsClaw: { en: "Dragon's Claw", vi: "Vuốt Rồng", icon: "/assets/items/da_dragonsclaw.png" },
    Seekers: { en: "Seeker's Armguard", vi: "Giáp Tay Seeker", icon: "/assets/items/da_artifact_seekersarmguard.png" },
    Blighting: { en: "Blighting Jewel", vi: "Đá Hắc Hóa", icon: "/assets/items/da_artifact_blightingjewel.png" },
    RadiantCrownguard: { en: "Radiant Crownguard", vi: "Vương Miện Hoàng Gia Ánh Sáng", icon: "/assets/items/da_crownguardradiant.png" },
    GoldCollector: { en: "Gold Collector", vi: "Súng Hải Tặc", icon: "/assets/items/da_artifact_goldcollector.png" },
    ProdigyEmblem: { en: "Prodigy Emblem", vi: "Ấn Thần Đồng", icon: "/assets/items/da_prodigy19_emblem.png" }
  }
};

const PATCH_ARTICLES = [
  {
    id: "19.2b",
    version: "19.2b",
    status: "hotfix",
    date: "2026-12-18",
    baseline: "19.2",
    heroIcons: [
      "/assets/champions/da_annie19.png",
      "/assets/champions/da_jax19.png",
      "/assets/champions/da_smeech19.png",
      "/assets/champions/da_ashe19.png",
      "/assets/champions/da_lulu19.png"
    ],
    stats: { traits: 0, champions: "2", augments: 0, items: 0 },
    tags: ["Hotfix", "Mid-Patch", "Set 19"],
    en: {
      title: "Patch 19.2b — Holiday Mid-Patch Update (Dec 18) & Bugfix Hotfixes",
      summary: "Final small balance patch before Riot's holiday break until Jan 6. Targets dominant 2-cost reroll foundations (Annie & Jax) and records all live bug fixes & emergency exploit hotfixes (Smeech R&B unlock, Locke crash, Double Up, Hand of Justice on Renekton/Elise/Swain, Miss Fortune toggle, and Void Swarm disabled).",
      highlights: [
        "Annie Shield: 325/375/525 → 300/350/475 AP",
        "Jax Empowered Attack: 200/300/480 → 190/285/450 AP",
        "Hotfix (unofficially called 19.2c): Fixed HoJ 50% HP bug (Renekton/Elise/Swain) & Miss Fortune reward-reset toggle",
        "Disabled: Void Swarm augment temporarily disabled due to backline exploit",
        "Bugfix: Smeech R&B unlock, Locke vs Yuumi/Draven crash & Double Up prop"
      ]
    },
    vi: {
      title: "Bản 19.2b — Vá Nóng Giữa Kỳ (18/12) & Hotfix Sửa Lỗi",
      summary: "Đợt cân bằng nhỏ cuối cùng trước kỳ nghỉ lễ đến 06/01 của Riot. Giảm sức mạnh 2 tướng reroll 2 vàng quá trội (Annie & Jax) kèm toàn bộ sửa lỗi & hotfix exploit trên Live (Smeech R&B, crash Locke, Double Up, Bàn Tay Công Lý trên Renekton/Elise/Swain, toggle Miss Fortune và tạm khóa Void Swarm).",
      highlights: [
        "Annie Lá chắn: 325/375/525 → 300/350/475 SMPT",
        "Jax Đòn đánh cường hóa: 200/300/480 → 190/285/450 SMPT",
        "Hotfix (cộng đồng hay gọi 19.2c): Sửa lỗi HoJ 50% máu (Renekton/Elise/Swain) & toggle reset thưởng Miss Fortune",
        "Tạm khóa: Lõi Void Swarm do exploit xếp bài tuyến sau địch",
        "Sửa lỗi: Smeech R&B, crash Locke vs Yuumi/Draven & vật thể Double Up"
      ]
    },
    sections: {
      systems: [],
      traits: [],
      champions: {
        "2G": [
          {
            key: "ch-annie-192b",
            unit: "Annie",
            impact: "nerf",
            changes: [
              { en: "Shield (We DID Start the Fire)", vi: "Lá chắn kỹ năng", before: "325 / 375 / 525 AP", after: "300 / 350 / 475 AP", delta: "-7.7% / -6.7% / -9.5%" }
            ]
          },
          {
            key: "ch-jax-192b",
            unit: "Jax",
            impact: "nerf",
            changes: [
              { en: "Ability Empowered Attack Damage", vi: "ST đòn đánh cường hóa kỹ năng", before: "200 / 300 / 480 AP", after: "190 / 285 / 450 AP", delta: "-5.0% / -5.0% / -6.3%" }
            ]
          }
        ]
      },
      augments: [],
      items: { icons: [], en: "No changes.", vi: "Không đổi." },
      unlocks: {
        en: "No balance changes (Smeech R&B unlock counting restored under Bug Fixes).",
        vi: "Không đổi cân bằng (đã sửa lỗi tính R&B mở khóa Smeech ở mục Sửa lỗi)."
      },
      bugfixes: [
        {
          en: "[Emergency Hotfix / unofficial '19.2c'] Fixed a Hand of Justice exploit where certain units (notably Renekton, Elise, and Swain) had their health fluctuate/scale erratically after dropping below 50% HP.",
          vi: "[Hotfix khẩn cấp / cộng đồng hay gọi 19.2c] Sửa lỗi exploit Bàn Tay Công Lý khiến một số tướng (đặc biệt là Renekton, Elise, Swain) bị biến động/phình máu bất thường khi rơi xuống dưới ngưỡng 50% máu."
        },
        {
          en: "[Emergency Hotfix / unofficial '19.2c'] Miss Fortune can no longer be toggled to repeatedly reset her rewards.",
          vi: "[Hotfix khẩn cấp / cộng đồng hay gọi 19.2c] Chặn lỗi thao tác bật/tắt (toggle) Miss Fortune để reset phần thưởng lặp lại."
        },
        {
          en: "[Emergency Hotfix] Temporarily disabled the Void Swarm augment due to backline positioning exploits.",
          vi: "[Hotfix khẩn cấp] Tạm khóa lõi Void Swarm do lỗi exploit xếp bài/triệu hồi sai vào tuyến sau địch."
        },
        {
          en: "Smeech once again counts R&B towards his unlock condition (fixed shortly after 19.2 launch).",
          vi: "Smeech đã tính lại R&B vào điều kiện mở khóa (lỗi xuất hiện ngày đầu 19.2, đã được vá ngay sau đó)."
        },
        {
          en: "Fixed a server crash observed in some situations where Locke fought against Yuumi and Draven during combat.",
          vi: "Sửa lỗi crash server trong một số tình huống Locke đối đầu với Yuumi và Draven trong giao tranh."
        },
        {
          en: "Double Up: Fixed an invisible untargetable Beach Pop instrument prop spawning on the player's board after reinforcing.",
          vi: "Double Up: Sửa lỗi sinh ra vật thể nhạc cụ Beach Pop tàng hình không thể chọn mục tiêu trên bàn cờ sau khi chi viện."
        }
      ],
      editorial: {
        en: {
          kicker: "EDITORIAL TAKEAWAY",
          title: "What 19.2b Changes for the Holiday Meta",
          intro: "Because Riot won't patch again until January 6, 19.2b aims to prevent Annie/Ashe/Lulu and Jax reroll from monopolizing lobbies over the next two weeks.",
          picks: [
            {
              comps: [
                { slug: "set-19-ashe-lulu" },
                { slug: "set-19-ionic-spark" },
                { slug: "set-19-r-and-b-arcanist" }
              ],
              name: "Annie / Ashe / Lulu Reroll — Noticeable Frontline Trim",
              badge: "NERFED",
              badgeCls: "pn-pick-nerf",
              icons: ["/assets/champions/da_annie19.png", "/assets/champions/da_ashe19.png", "/assets/champions/da_lulu19.png"],
              reason: "Annie's 3★ shield drops by 50 AP (-9.5%), making her slightly less unkillable as a solo supertank in Stage 3–4. Still playable with Ionic Spark / Crownguard / Gargoyle, but front-to-back AoE carries and melee burst comps now have a fairer window to break through."
            },
            {
              comps: [
                { slug: "set-19-jaxdd" }
              ],
              name: "JAXDD (Jax Reroll) — Controlled Tap Down",
              badge: "NERFED",
              badgeCls: "pn-pick-nerf",
              icons: ["/assets/champions/da_jax19.png"],
              reason: "Following the EDM beam nerf in 19.2, Jax loses another 5–6.3% on his empowered bonk. Remains a solid top-4 tempo angle when uncontested, but no longer an auto-win 2-cost lobby staple."
            }
          ]
        },
        vi: {
          kicker: "NHẬN ĐỊNH TỪ BIÊN TẬP VIÊN",
          title: "Tác Động Của Bản 19.2b Lên Meta Nghỉ Lễ",
          intro: "Do Riot nghỉ lễ đến 06/01 mới có bản vá mới, 19.2b ra mắt để kìm 2 khung bài reroll 2 vàng thống trị nhất là Annie/Ashe/Lulu và JAXDD.",
          picks: [
            {
              comps: [
                { slug: "set-19-ashe-lulu" },
                { slug: "set-19-ionic-spark" },
                { slug: "set-19-r-and-b-arcanist" }
              ],
              name: "Annie / Ashe / Lulu Reroll — Giảm Độ Trâu Tuyến Đầu",
              badge: "GIẢM SỨC MẠNH",
              badgeCls: "pn-pick-nerf",
              icons: ["/assets/champions/da_annie19.png", "/assets/champions/da_ashe19.png", "/assets/champions/da_lulu19.png"],
              reason: "Annie 3★ mất 50 giá trị lá chắn (-9.5%), bớt tình trạng một mình tank cả thế giới ở Stage 3–4. Bài vẫn chơi được nếu ra đẹp, nhưng các carry đánh từ trước ra sau và sát thủ cận chiến đã có cửa xuyên phá hơn."
            },
            {
              comps: [
                { slug: "set-19-jaxdd" }
              ],
              name: "JAXDD (Jax Reroll) — Hạ Nhiệt Nhẹ",
              badge: "GIẢM SỨC MẠNH",
              badgeCls: "pn-pick-nerf",
              icons: ["/assets/champions/da_jax19.png"],
              reason: "Sau khi bị giảm tia EDM ở 19.2, Jax mất thêm 5–6.3% sát thương đòn đánh cường hóa. Vẫn giữ nhịp Top 4 tốt khi không bị tranh bài, nhưng không còn quá áp đảo mọi sảnh như trước."
            }
          ]
        }
      }
    }
  },
  {
    id: "19.2",
    version: "19.2",
    status: "live",
    date: "2026-12-16",
    baseline: "19.1c",
    heroIcons: [
      "/assets/champions/da_twistedfate19.png",
      "/assets/champions/da_drmundo19.png",
      "/assets/champions/da_seraphineindie19.png",
      "/assets/champions/da_ekko19.png",
      "/assets/traits/da_arcanist19.png"
    ],
    stats: { traits: 9, champions: "40", augments: "50+", items: "11" },
    tags: ["Live", "Balance", "Set 19"],
    en: {
      title: "Patch 19.2 — First Major Set 19 Balance Pass",
      summary: "Major PBE tuning (build 2026-12-15) across 9 traits, 39 champions (heavy 5-cost buffs & 4-cost 3★ nerfs), 50+ augments, 11 item updates, and the Superstar encounter. Separated cleanly from 19.1b/19.1c hotfixes.",
      highlights: ["Disco 6 → 5 casts & Jazz (4) +50% on Jazz", "5-Cost buffs: TF, Aphelios, Lee Sin, Mundo, Akali TD", "4-Cost 3★ nerfs (Garen, Leona, Thresh, Yorick, Zac)", "Superstar 2 → 3 rounds"]
    },
    vi: {
      title: "Bản 19.2 — Đợt Cân Bằng Lớn Đầu Tiên Mùa 19",
      summary: "Tinh chỉnh quy mô lớn trên PBE (build 15/12) gồm 9 tộc/hệ, 39 tướng (buff mạnh loạt 5 vàng & nerf 4 vàng 3★), hơn 50 lõi nâng cấp, 11 trang bị và Kỳ ngộ Siêu Sao. Đã tách riêng khỏi các thay đổi ở 19.1b/19.1c.",
      highlights: ["Disco 6 → 5 cast & Jazz (4) +50% cho tướng Jazz", "Buff loạt 5G: TF, Aphelios, Lee Sin, Mundo, Akali TD", "Nerf 4G 3★ (Garen, Leona, Thresh, Yorick, Zac)", "Kỳ ngộ Siêu Sao 2 → 3 vòng"]
    },
    sections: {
      systems: [
        {
          key: "sys-superstar",
          impact: "nerf",
          icon: "/assets/traits/da_seraphine19_superstartrait.png",
          en: { name: "Superstar", subTag: "Encounter", label: "Starter copy cadence", before: "Every 2 rounds", after: "Every 3 rounds", delta: "+50% slower", note: "Slows down early 3★ reroll spikes." },
          vi: { name: "Siêu Sao", subTag: "Kỳ ngộ", label: "Nhịp nhận bản sao tướng khởi đầu", before: "Mỗi 2 vòng", after: "Mỗi 3 vòng", delta: "Chậm hơn 50%", note: "Làm chậm nhịp độ lên 3★ của các bài reroll đầu trận." }
        }
      ],
      traits: [
        {
          key: "tr-disco", trait: "Disco", impact: "buff", bp: "Disco",
          en: { label: "Casts for Disco Fever", before: "6 casts", after: "5 casts", delta: "-16.7%" },
          vi: { label: "Số lần tung chiêu vào Cơn Sốt Disco", before: "6 lần", after: "5 lần", delta: "-16.7%" }
        },
        {
          key: "tr-arcanist", trait: "Arcanist", impact: "buff", bp: "(6)",
          en: { label: "Bonus AP (base / active)", before: "30% / 75% AP", after: "35% / 80% AP", delta: "+16.7% / +6.7%" },
          vi: { label: "SMPT cộng thêm (nền / kích hoạt)", before: "30% / 75% SMPT", after: "35% / 80% SMPT", delta: "+16.7% / +6.7%" }
        },
        {
          key: "tr-heartsteel", trait: "Heartsteel", impact: "buff", bp: "(7)",
          en: { label: "Reward multiplier", before: "120%", after: "140%", delta: "+16.7%" },
          vi: { label: "Hiệu ứng thưởng Heartsteel", before: "120%", after: "140%", delta: "+16.7%" }
        },
        {
          key: "tr-collab", trait: "Collab", impact: "buff", bp: "(5)",
          en: { label: "Bonus AD & AP", before: "22%", after: "25%", delta: "+13.6%" },
          vi: { label: "Chỉ số thưởng SMCK/SMPT", before: "22%", after: "25%", delta: "+13.6%" }
        },
        {
          key: "tr-hitmaker", trait: "Hitmaker", impact: "buff", bp: "(4)",
          en: { label: "Bonus Attack Damage", before: "40% AD", after: "45% AD", delta: "+12.5%" },
          vi: { label: "Sát thương vật lý cộng thêm", before: "40% SMCK", after: "45% SMCK", delta: "+12.5%" }
        },
        {
          key: "tr-truedamage", trait: "TrueDamage", impact: "buff", bp: "(3) Side B",
          en: { label: "Bling on loss / lost on win", before: "20 / -20%", after: "22 / -10%", delta: "+10% / -50% loss" },
          vi: { label: "Hào Nhoáng khi thua / mất khi thắng", before: "20 / mất 20%", after: "22 / mất 10%", delta: "+10% / giảm nửa mất" }
        },
        {
          key: "tr-illbeats", trait: "Illbeats", impact: "buff", bp: "3-Piece",
          en: { label: "Remix threshold", before: "15", after: "16", delta: "+6.7%" },
          vi: { label: "Mốc Remix 3 mảnh", before: "15", after: "16", delta: "+6.7%" }
        },
        {
          key: "tr-classical", trait: "Classical", impact: "adjust", bp: "(4) / (6)",
          en: { label: "(4) Heal / (6) Bonus Stats", before: "10% HP / 35%", after: "8% HP / 38%", delta: "-20% / +8.6%" },
          vi: { label: "(4) Hồi máu / (6) Chỉ số cộng thêm", before: "10% Máu / 35%", after: "8% Máu / 38%", delta: "-20% / +8.6%" }
        },
        {
          key: "tr-jazz", trait: "Jazz", impact: "adjust", bp: "(4)",
          en: { label: "Team HP & Amp / Jazz Unit Bonus", before: "2% HP, 1.75% Amp", after: "1.5% / 1.5% (+50% Jazz = 2.25%)", delta: "Rework" },
          vi: { label: "Máu & KĐST đội / Thưởng tướng Jazz", before: "2% Máu, 1.75% KĐST", after: "1.5% / 1.5% (+50% Jazz = 2.25%)", delta: "Chỉnh lại" }
        }
      ],
      champions: {
        "1G": [
          {
            key: "ch-elise", unit: "Elise", impact: "buff",
            changes: [
              { en: "Ability Magic Dmg", vi: "ST Phép kỹ năng", before: "325 / 487.5 / 780", after: "350 / 525 / 840", delta: "+7.7%" },
              { en: "Tank Dmg Multiplier", vi: "Hệ số ST lên Đỡ Đòn", before: "1.3x", after: "1.4x", delta: "+7.7%" }
            ]
          },
          {
            key: "ch-lillia", unit: "Lillia", impact: "buff",
            changes: [{ en: "Ability Heal", vi: "Hồi máu kỹ năng", before: "305 / 375 / 575", after: "330 / 400 / 600", delta: "+8.2% / +6.7%" }]
          },
          {
            key: "ch-neeko", unit: "Neeko", impact: "buff",
            changes: [{ en: "Ability Damage", vi: "Sát thương kỹ năng", before: "70 / 105 / 155", after: "74 / 110 / 165", delta: "+5.7% / +6.5%" }]
          },
          {
            key: "ch-varus", unit: "Varus", impact: "buff",
            changes: [{ en: "Max Mana", vi: "Mana tối đa", before: "30 / 70", after: "30 / 65", delta: "-7.1%" }]
          },
          {
            key: "ch-ziggs", unit: "Ziggs", impact: "nerf",
            changes: [{ en: "AA Magic Damage", vi: "ST Phép đòn đánh", before: "37 / 56 / 84", after: "33 / 50 / 75", delta: "-10.8%" }]
          }
        ],
        "2G": [
          {
            key: "ch-camille", unit: "Camille", impact: "buff",
            changes: [{ en: "Ability Damage", vi: "Sát thương kỹ năng", before: "240 / 360 / 585", after: "255 / 380 / 610", delta: "+6.3% / +4.3%" }]
          },
          {
            key: "ch-renata", unit: "RenataGlasc", impact: "buff",
            changes: [{ en: "Toxin Damage (AP)", vi: "Sát thương Độc Tố (SMPT)", before: "160 / 240 / 580", after: "175 / 260 / 600", delta: "+9.4% / +8.3%" }]
          },
          {
            key: "ch-tristana", unit: "Tristana", impact: "buff",
            changes: [{ en: "Final Shot %", vi: "ST Phát Bắn Cuối", before: "150/225/340 (300/450/680)", after: "155/230/345 (310/460/690)", delta: "+3.3% / +2.2%" }]
          },
          {
            key: "ch-gragas", unit: "Gragas", impact: "nerf",
            changes: [{ en: "Ability Heal (AP)", vi: "Hồi máu kỹ năng (SMPT)", before: "79 / 85 / 93", after: "74 / 79 / 84", delta: "-6.3% / -9.7%" }]
          },
          {
            key: "ch-jax", unit: "Jax", impact: "nerf",
            changes: [{ en: "EDM Magic Damage", vi: "Sát thương EDM (SMPT)", before: "50 / 75 / 115", after: "42 / 63 / 100", delta: "-16.0%" }]
          },
          {
            key: "ch-seraphine", unit: "Seraphine", impact: "nerf",
            changes: [{ en: "Ability Damage", vi: "Sát thương kỹ năng", before: "550 / 825 / 1160", after: "520 / 780 / 1150", delta: "-5.5% / -0.9%" }]
          }
        ],
        "3G": [
          {
            key: "ch-briar", unit: "Briar", impact: "buff",
            changes: [{ en: "Frenzy Damage (AD)", vi: "Sát thương Cuồng Huyết (SMCK)", before: "80 / 120 / 190", after: "83 / 125 / 210", delta: "+3.8% / +10.5%" }]
          },
          {
            key: "ch-ekko", unit: "Ekko", impact: "buff",
            changes: [{ en: "Damage Reversal %", vi: "Tỷ lệ tua ngược sát thương", before: "30%", after: "35%", delta: "+16.7%" }]
          },
          {
            key: "ch-ksante", unit: "KSante", impact: "buff",
            changes: [{ en: "Ability Shield", vi: "Lá chắn kỹ năng", before: "550 / 650 / 800", after: "600 / 700 / 850", delta: "+9.1% / +7.7%" }]
          },
          {
            key: "ch-braum", unit: "Braum", impact: "nerf",
            changes: [{ en: "Stun Duration", vi: "Thời gian Làm Choáng", before: "1.5s", after: "1.0s", delta: "-33.3%" }]
          },
          {
            key: "ch-evelynn", unit: "Evelynn", impact: "nerf",
            changes: [{ en: "MR Ignore %", vi: "Bỏ qua Kháng Phép", before: "40%", after: "35%", delta: "-12.5%" }]
          }
        ],
        "4G": [
          {
            key: "ch-jinx", unit: "Jinx", impact: "buff",
            changes: [{ en: "Missile Damage (AD)", vi: "ST mỗi tên lửa (SMCK)", before: "49 / 74", after: "51 / 77", delta: "+4.1%" }]
          },
          {
            key: "ch-wukong", unit: "Wukong", impact: "buff",
            changes: [{ en: "Ability Heal (AP)", vi: "Hồi máu kỹ năng (SMPT)", before: "483 / 558", after: "508 / 608", delta: "+5.2% / +9.0%" }]
          },
          {
            key: "ch-yuumi", unit: "Yuumi", impact: "buff",
            changes: [
              { en: "DoT Damage (AP)", vi: "Sát thương theo thời gian", before: "195 / 295", after: "200 / 300", delta: "+2.6% / +1.7%" },
              { en: "Popped DoT %", vi: "Tỷ lệ nổ sát thương", before: "40%", after: "45%", delta: "+12.5%" }
            ]
          },
          {
            key: "ch-thresh", unit: "Thresh", impact: "adjust",
            changes: [{ en: "Ability Heal (AP)", vi: "Hồi máu kỹ năng (SMPT)", before: "320 / 440 / 2000", after: "340 / 475 / 1500", delta: "+6.3% / +8% / -25%" }]
          },
          {
            key: "ch-shyvana", unit: "Shyvana", impact: "adjust",
            changes: [{ en: "Dragon HP (3★ / 4★)", vi: "Máu Rồng (3★ / 4★)", before: "3000 / 2000", after: "2000 / 3000", delta: "Swap fix" }]
          },
          {
            key: "ch-garen", unit: "Garen", impact: "nerf",
            changes: [
              { en: "3★ Ability Heal", vi: "Hồi máu 3★", before: "2556", after: "1656", delta: "-35.2%" },
              { en: "3★ Ability Damage", vi: "Sát thương 3★", before: "2800", after: "1500", delta: "-46.4%" }
            ]
          },
          {
            key: "ch-leona", unit: "Leona", impact: "nerf",
            changes: [{ en: "3★ Shield (AP)", vi: "Lá chắn 3★ (SMPT)", before: "2000", after: "1500", delta: "-25.0%" }]
          },
          {
            key: "ch-yorick", unit: "Yorick", impact: "nerf",
            changes: [{ en: "3★ Heal (AP)", vi: "Hồi máu 3★ (SMPT)", before: "2104", after: "1604", delta: "-23.8%" }]
          },
          {
            key: "ch-zac", unit: "Zac", impact: "nerf",
            changes: [{ en: "3★ Heal (AP)", vi: "Hồi máu 3★ (SMPT)", before: "2656", after: "1656", delta: "-37.7%" }]
          },
          {
            key: "ch-vayne", unit: "Vayne", impact: "nerf",
            changes: [{ en: "Tumble Duration", vi: "Thời gian Nhào Lộn", before: "2.0s", after: "1.8s", delta: "-10.0%" }]
          }
        ],
        "5G & 7G": [
          {
            key: "ch-akalitd", unit: "AkaliTD", impact: "buff",
            changes: [
              { en: "Slash Total Damage", vi: "Tổng sát thương Chém", before: "520 / 780", after: "550 / 835", delta: "+5.8% / +7.1%" },
              { en: "Shroud Durability", vi: "Chống chịu Bom Khói", before: "25%", after: "30%", delta: "+20.0%" }
            ]
          },
          {
            key: "ch-aphelios", unit: "Aphelios", impact: "buff",
            changes: [
              { en: "Base AD / Initial Mana", vi: "SMCK gốc / Mana đầu", before: "60 / 40", after: "65 / 50", delta: "+8.3% / +25%" },
              { en: "Heartsteel Stan AD / 3★", vi: "ST phụ Heartsteel / 3★", before: "8 / 12 (3300%)", after: "9 / 14 (8300%)", delta: "+12.5% / +151%" }
            ]
          },
          {
            key: "ch-drmundo", unit: "DrMundo", impact: "buff",
            changes: [
              { en: "Base Armor & MR", vi: "Giáp & Kháng Phép", before: "60", after: "65", delta: "+8.3%" },
              { en: "Flat Healing", vi: "Hồi máu cơ bản", before: "555 / 605", after: "606 / 706", delta: "+9.2% / +16.7%" }
            ]
          },
          {
            key: "ch-gwen", unit: "Gwen", impact: "buff",
            changes: [{ en: "Split Damage (AP)", vi: "Sát thương chia (SMPT)", before: "830 / 1300", after: "870 / 1375", delta: "+4.8% / +5.8%" }]
          },
          {
            key: "ch-leesin", unit: "LeeSin", impact: "buff",
            changes: [
              { en: "Base HP", vi: "Máu cơ bản", before: "1200", after: "1300", delta: "+8.3%" },
              { en: "Punch / Spin %", vi: "ST Đấm / Xoay", before: "190/300 / 256.5/405", after: "215/340 / 290.25/459", delta: "+13.2% / +13.3%" }
            ]
          },
          {
            key: "ch-mordekaiser", unit: "Mordekaiser", impact: "buff",
            changes: [
              { en: "Base HP", vi: "Máu cơ bản", before: "1200", after: "1250", delta: "+4.2%" },
              { en: "Slam Damage", vi: "Sát thương Đập", before: "300 / 480", after: "315 / 500", delta: "+5.0% / +4.2%" }
            ]
          },
          {
            key: "ch-smeech", unit: "Smeech", impact: "buff",
            changes: [
              { en: "Shield (AP)", vi: "Lá chắn (SMPT)", before: "200 / 300", after: "250 / 325", delta: "+25% / +8.3%" },
              { en: "3★ AoE Damage", vi: "ST Diện rộng 3★", before: "4000", after: "6600", delta: "+65.0%" }
            ]
          },
          {
            key: "ch-tf", unit: "TwistedFate", impact: "buff",
            changes: [{ en: "Ability Damage", vi: "Sát thương kỹ năng", before: "110 / 165", after: "125 / 190", delta: "+13.6% / +15.2%" }]
          },
          {
            key: "ch-akalikda", unit: "AkaliKDA", impact: "nerf",
            changes: [{ en: "Vulnerable %", vi: "Tỷ lệ suy yếu", before: "10%", after: "8%", delta: "-20.0%" }]
          },
          {
            key: "ch-zeri", unit: "Zeri", impact: "nerf",
            changes: [{ en: "Armor Pen %", vi: "Xuyên Giáp", before: "40%", after: "35%", delta: "-12.5%" }]
          },
          {
            key: "ch-nidalee", unit: "Nidalee", impact: "buff",
            changes: [{ en: "3★ Spear / Pounce", vi: "ST Lao / Vồ 3★", before: "3000 / 2000", after: "8000 / 4000", delta: "+167% / +100%" }]
          },
          {
            key: "ch-pyke", unit: "Pyke", impact: "buff",
            changes: [{ en: "3★ Big Boom / Dash", vi: "ST Nổ / Lướt 3★", before: "4000 / 800", after: "8000 / 1000", delta: "+100% / +25%" }]
          },
          {
            key: "ch-vi", unit: "Vi", impact: "buff",
            changes: [{ en: "3★ Target AD Dmg", vi: "ST Mục tiêu 3★", before: "1500", after: "8000", delta: "+433%" }]
          },
          {
            key: "ch-vladimir", unit: "Vladimir", impact: "buff",
            changes: [{ en: "3★ Ability Damage", vi: "ST Kỹ năng 3★", before: "999", after: "1500", delta: "+50.2%" }]
          }
        ]
      },
      augments: [
        {
          key: "aug-illbeats", impact: "nerf",
          icons: ["/assets/traits/da_illbeats19.png", "/assets/items/da_spearofshojin.png", "/assets/items/da_component_bfsword.png"],
          en: { name: "Illbeats Crown", before: "Spear of Shojin", after: "B.F. Sword", note: "Lowers immediate mana-cast spike from the Crown." },
          vi: { name: "Vương Miện Illbeats", before: "Ngọn Giáo Shojin", after: "Kiếm B.F.", note: "Giảm đột biến tung chiêu sớm từ Vương Miện." }
        },
        {
          key: "aug-kda", impact: "buff",
          icons: ["/assets/traits/da_kda19.png", "/assets/champions/da_neeko19.png", "/assets/champions/da_gragas19.png"],
          en: { name: "K/DA Crown", before: "1 Neeko", after: "1 Neeko + 1 Gragas", note: "Extra frontline unit on pickup." },
          vi: { name: "Vương Miện K/DA", before: "1 Neeko", after: "1 Neeko + 1 Gragas", note: "Bổ sung thêm chống chịu ngay khi chọn lõi." }
        },
        {
          key: "aug-renegade", impact: "buff",
          icons: ["/assets/traits/da_renegade19.png", "/assets/champions/da_qiyana19.png"],
          en: { name: "Renegade Crown", before: "1 Qiyana", after: "2 Qiyana", note: "Faster 2★ 5-cost Renegade spike." },
          vi: { name: "Vương Miện Ngoại Đạo", before: "1 Qiyana", after: "2 Qiyana", note: "Tăng tốc độ lên Qiyana 2★." }
        },
        {
          key: "aug-arcanist", impact: "buff",
          icons: ["/assets/traits/da_arcanist19.png", "/assets/champions/da_swain19.png", "/assets/champions/da_ziggs19.png"],
          en: { name: "Arcanist Crown", before: "1 Swain", after: "1 Swain + 1 Ziggs", note: "Easier early Arcanist breakpoint (Circlet also swaps Swain → Karthus)." },
          vi: { name: "Vương Miện Pháp Sư", before: "1 Swain", after: "1 Swain + 1 Ziggs", note: "Dễ kẹp mốc Pháp Sư đầu trận (Ấn Bạc đổi Swain → Karthus)." }
        },
        {
          key: "aug-swiftstriker", impact: "buff",
          icons: ["/assets/traits/da_swiftstriker19.png", "/assets/champions/da_bard19.png", "/assets/champions/da_jax19.png"],
          en: { name: "Swiftstriker Crown", before: "1 Bard", after: "1 Bard + 1 Jax", note: "Adds frontline synergy immediately (plus Circlet/Crown updates across Hitmaker, Heartsteel, Jazz, True Damage)." },
          vi: { name: "Vương Miện Tốc Kích", before: "1 Bard", after: "1 Bard + 1 Jax", note: "Thêm tướng tuyến đầu đi kèm (cùng loạt nâng cấp Vương Miện/Ấn Hitmaker, Heartsteel, Jazz, True Damage)." }
        },
        {
          key: "aug-slay", impact: "adjust",
          icons: ["/assets/champions/da_kaisa19.png", "/assets/champions/da_evelynn19.png"],
          en: { name: "100% Chance of Slay", subTag: "New 3-2", before: "Not in pool", after: "Added (Gold 3-2)", note: "New 3-2 Gold augment centered around Kai'Sa & Evelynn; Star Power disabled." },
          vi: { name: "100% Chance of Slay", subTag: "Lõi mới", before: "Chưa có", after: "Thêm mới (Vàng 3-2)", note: "Lõi mới xoay quanh Kai'Sa & Evelynn; lõi Sức Mạnh Sao bị tạm gỡ." }
        },
        {
          key: "aug-levelup", impact: "nerf",
          icons: ["/assets/augments/da_levelup.png"],
          en: { name: "Level Up!", before: "10 Instant XP", after: "8 Instant XP", note: "Slightly slows the initial Fast 8/9 XP jump." },
          vi: { name: "Thăng Cấp!", before: "10 XP ngay", after: "8 XP ngay", note: "Giảm nhẹ lượng XP khởi đầu khi chọn lõi lên cấp." }
        },
        {
          key: "aug-epoch", impact: "buff",
          icons: ["/assets/augments/da_epoch.png"],
          en: { name: "Epoch / Epoch+", before: "2 Rerolls / stage", after: "3 Rerolls / stage", note: "More free rolls to stabilize Stage 3–4." },
          vi: { name: "Kỷ Nguyên / Kỷ Nguyên+", before: "2 lượt roll/vòng", after: "3 lượt roll/vòng", note: "Thêm lượt roll miễn phí giữ máu Stage 3–4." }
        },
        {
          key: "aug-cognitive", impact: "buff",
          icons: ["/assets/augments/da_cognitiveoverload.png"],
          en: { name: "Cognitive Overload", before: "7 Gold", after: "11 Gold", note: "Bigger instant economy spike." },
          vi: { name: "Quá Tải Nhận Thức", before: "7 Vàng", after: "11 Vàng", note: "Bơm thêm 4 vàng tức thì." }
        },
        {
          key: "aug-madscience", impact: "nerf",
          icons: ["/assets/augments/da_madscience.png"],
          en: { name: "Mad Science", before: "Huge 20% AD/AP, Tiny 20% AS", after: "16% AD/AP, 16% AS", note: "Trims combat stat ceiling." },
          vi: { name: "Khoa Học Điên", before: "Khổng Lồ 20% AD/AP, Tí Hon 20% AS", after: "16% AD/AP, 16% AS", note: "Giảm bớt trần chỉ số giao tranh." }
        },
        {
          key: "aug-pyramid", impact: "nerf",
          icons: ["/assets/augments/da_19_pyramidscheme.png"],
          en: { name: "Pyramid Scheme (Lv1 & Lv2)", before: "Steal 3 / 2 Gold", after: "Steal 1 / 1 Gold", note: "Curbs runaway gold stealing." },
          vi: { name: "Mô Hình Đa Cấp (Bậc 1 & 2)", before: "Cướp 3 / 2 Vàng", after: "Cướp 1 / 1 Vàng", note: "Hạn chế lượng vàng cướp quá lớn." }
        },
        {
          key: "aug-promised", impact: "nerf",
          icons: ["/assets/augments/da_promisedprotection.png"],
          en: { name: "Promised Protection", before: "20% Mana Increase", after: "15% Mana Increase", note: "Trims mana generation." },
          vi: { name: "Lời Hứa Bảo Hộ", before: "Tăng 20% Mana nhận", after: "Tăng 15% Mana nhận", note: "Giảm tốc độ hồi mana cộng thêm." }
        },
        {
          key: "aug-submit", impact: "nerf",
          icons: ["/assets/augments/da_submittothepit.png"],
          en: { name: "Submit to the Pit", before: "3% AD/AP per sec", after: "2.5% AD/AP per sec", note: "Slower scaling in long fights." },
          vi: { name: "Khuất Phục Hố Sâu", before: "3% AD/AP mỗi giây", after: "2.5% AD/AP mỗi giây", note: "Giảm tốc độ tăng tiến theo thời gian giao tranh." }
        },
        {
          key: "aug-cuts", impact: "nerf",
          icons: ["/assets/traits/da_swiftstriker19.png"],
          en: { name: "Death by a Thousand Cuts", before: "12 Gold / cashout", after: "7 Gold / cashout", note: "Significantly lowers Swiftstriker gold payout." },
          vi: { name: "Ngàn Nhát Chém", before: "12 Vàng / lần nổ", after: "7 Vàng / lần nổ", note: "Giảm mạnh lượng vàng thưởng Tốc Kích." }
        },
        {
          key: "aug-dig", impact: "buff",
          icons: ["/assets/traits/da_jazz19.png"],
          en: { name: "Dig on This", before: "1.5x Bonus", after: "2.2x Bonus", note: "Big Jazz augment buff." },
          vi: { name: "Đào Sâu Nhịp Điệu", before: "Thưởng 1.5x", after: "Thưởng 2.2x", note: "Buff mạnh lõi riêng của Jazz." }
        },
        {
          key: "aug-dummify", impact: "buff",
          icons: ["/assets/augments/da_dummify.png"],
          en: { name: "Dummify", before: "60% Combined HP", after: "75% Combined HP", note: "Much tankier Target Dummy." },
          vi: { name: "Hình Nhân Thế Mạng", before: "60% tổng Máu", after: "75% tổng Máu", note: "Hình nhân trâu hơn đáng kể." }
        },
        {
          key: "aug-gathering", impact: "nerf",
          icons: ["/assets/augments/da_pentakill19_gatheringstorm.png"],
          en: { name: "Gathering Storm", before: "8 HP / summon", after: "6 HP / summon", note: "Trims Pentakill Ghoul HP scaling." },
          vi: { name: "Cơn Bão Tụ Hội", before: "8 Máu / triệu hồi", after: "6 Máu / triệu hồi", note: "Giảm lượng máu cộng dồn từ Ma Sương Pentakill." }
        },
        {
          key: "aug-smallsquad", impact: "buff",
          icons: ["/assets/augments/da_augment19_heartsteel_smallsquad.png"],
          en: { name: "Small Squad", before: "1.25x Bonus", after: "1.4x Bonus", note: "Stronger Heartsteel early-board augment." },
          vi: { name: "Đội Hình Nhỏ", before: "Thưởng 1.25x", after: "Thưởng 1.4x", note: "Tăng sức mạnh lõi Heartsteel." }
        },
        {
          key: "aug-aimhigh", impact: "buff",
          icons: ["/assets/augments/da_19_aimhigh.png"],
          en: { name: "Aim High", before: "Recommended item only", after: "Item + 7 Gold", note: "Rewards unlocking 5-cost champions with extra economy." },
          vi: { name: "Nhắm Tới Đỉnh Cao", before: "Chỉ nhận trang bị", after: "Trang bị + 7 Vàng", note: "Thưởng thêm vàng khi mở khóa tướng 5 tiền." }
        }
      ],
      items: {
        icons: [
          "/assets/items/da_adaptivehelm.png",
          "/assets/items/da_dragonsclaw.png",
          "/assets/items/da_nashorstooth.png",
          "/assets/items/da_randuinsomen.png",
          "/assets/items/da_artifact_seekersarmguard.png",
          "/assets/items/da_artifact_blightingjewel.png",
          "/assets/items/da_artifact_forbiddenidol.png",
          "/assets/items/da_artifact_rapidfirecannon.png"
        ],
        en: "11 PBE item updates: Buffs to Adaptive Helm & Radiant Adaptive Helm (Tank/Fighter Armor 80 → 85), Dragon's Claw (Max HP mult 6% → 9%), Nashor's Tooth (Base AS 10% → 15%), Randuin's Omen (Ally Resists 33 → 40), Forbidden Idol (Shield Conv. 40% → 50%), Rapid Firecannon (Damage Amp 5% → 8%), and Seeker's Armguard (Armor/MR 10 → 15, Omnivamp 20% → 25%). Nerf: Blighting Jewel (MR Shred 3 → 2).",
        vi: "11 chỉnh sửa trang bị trên PBE: Buff Mũ Thích Nghi & Ánh Sáng (Giáp Đỡ Đòn/Đấu Sĩ 80 → 85), Vuốt Rồng (Máu tối đa 6% → 9%), Nanh Nashor (Tốc đánh nền 10% → 15%), Khiên Băng Randuin (Giáp/KP đồng minh 33 → 40), Bùa Nguyền (Chuyển hóa lá chắn 40% → 50%), Đại Bác Liên Thanh (Khuếch đại ST 5% → 8%), và Giáp Tay Seeker (Giáp/KP 10 → 15, Hút máu 20% → 25%). Nerf: Đá Hắc Hóa (Giảm KP mỗi cộng dồn 3 → 2)."
      },
      unlocks: {
        en: "No changes to champion unlock conditions.",
        vi: "Không đổi — chưa ghi nhận thay đổi điều kiện mở khóa tướng."
      },
      bugfixes: [
        {
          en: "Restored Arena Intro previews (delayed since the 19.1 Unreal Engine update).",
          vi: "Khôi phục tính năng xem trước Hiệu ứng mở đầu sàn đấu (Arena Intros) vốn tạm ẩn từ 19.1."
        },
        {
          en: "Improved Mobile sell-zone visual indicator when dragging units.",
          vi: "Bổ sung chỉ báo trực quan rõ ràng hơn khi kéo tướng vào ô bán trên Mobile."
        }
      ],
      metaImpact: {
        en: [
          { tier: "Light Tuning (< 6–8%)", text: "Elise (+7.7%), Varus, Lillia, Neeko, Camille, Tristana, Briar, Jinx, Wukong, Yuumi, Gwen (+4.8–5.8%), Mordekaiser (+4.2–5%), and Seraphine (-5.5%)." },
          { tier: "Frontline & Reroll Rebalance", text: "Dr. Mundo (+8.3% Armor/MR & +9–17% heal), K'Sante, Ekko (+16.7% reversal), and Tank items (D-Claw, Adaptive Helm) reinforce Stage 4–5 tanks, while Gragas, Jax (-16%), Ziggs (-10.8%), Braum stun (1.5s → 1s), and 4-cost 3★ caps are toned down." },
          { tier: "Breakpoint & 5-Cost Shifts (≥ 12–15%)", text: "Disco (6 → 5 casts) is a massive tempo breakpoint; Twisted Fate (+13.6–15.2%), Aphelios (+25% initial mana, +8.3% AD), Lee Sin (+13.2%), Akali TD (+20% shroud), and Heartsteel (7) (+16.7%) elevate Level 8–9 boards." },
          { tier: "Indirect Meta Shift", text: "Slower Superstar encounter (2 → 3 rounds) + Level Up! trim + early reroll nerfs ease Stage 2–3 bleed while Jazz (4) now funnels +50% extra stats (2.25%) directly onto Jazz carries." }
        ],
        vi: [
          { tier: "Tinh chỉnh nhẹ (< 6–8%)", text: "Elise (+7.7%), Varus, Lillia, Neeko, Camille, Tristana, Briar, Jinx, Wukong, Yuumi, Gwen (+4.8–5.8%), Mordekaiser (+4.2–5%) và Seraphine (-5.5%)." },
          { tier: "Tái cân bằng Tuyến đầu & Reroll", text: "Dr. Mundo (+8.3% Giáp/KP & +9–17% hồi máu), K'Sante, Ekko (+16.7% tua ngược) và đồ Tank (Vuốt Rồng, Mũ Thích Nghi) giúp dàn chắn Stage 4–5 cứng hơn; trong khi Gragas, Jax (-16%), Ziggs (-10.8%), choáng Braum (1.5s → 1s) và trần 4G 3★ đồng loạt bị giảm." },
          { tier: "Đột biến Điểm gãy & Tướng 5G (≥ 12–15%)", text: "Disco (6 → 5 lần cast) đổi hẳn nhịp kích Cơn Sốt; Twisted Fate (+13.6–15.2%), Aphelios (+25% mana đầu, +8.3% SMCK), Lee Sin (+13.2%), Akali TD (+20% chống chịu) và Heartsteel (7) (+16.7%) nâng trần Cấp 8–9." },
          { tier: "Dịch chuyển gián tiếp", text: "Siêu Sao chậm lại (2 → 3 vòng) + nerf dàn bài reroll đầu trận giúp giữ máu dễ hơn lên Cấp 8–9, còn Jazz (4) chuyển trọng tâm dồn +50% chỉ số (2.25%) trực tiếp lên tướng Jazz." }
        ]
      },
      editorial: {
        en: {
          kicker: "EDITOR'S META OUTLOOK",
          title: "Comps Poised to Comeback & Rise in 19.2",
          intro: "With Stage 2–3 pressure eased (Superstar 2 → 3 rounds; Seraphine, Gragas, Jax, Ziggs nerfed) and substantial buffs landing on 5-cost carries, Jazz (4), Arcanist (6), and tank items, these lines gain the most ground:",
          picks: [
            {
              comps: [
                { slug: "set-19-r-and-b-arcanist" },
                { slug: "set-19-rock-idol" },
                { slug: "set-19-draven-kaisa" },
                { slug: "set-19-ionic-spark" }
              ],
              name: "R&B Arcanist / Twisted Fate & Gwen Flex",
              badge: "COMEBACK",
              badgeCls: "pn-pick-comeback",
              icons: ["/assets/champions/da_twistedfate19.png", "/assets/champions/da_gwen19.png", "/assets/champions/da_ekko19.png", "/assets/traits/da_arcanist19.png"],
              reason: "Arcanist (6) jumps to 35%/80% AP, Ekko (+16.7% reversal) reinforces the frontline, and both Twisted Fate (+13.6–15.2%) and Gwen (+4.8–5.8%) get buffed alongside Nashor's Tooth (+5% base AS). Note: Arcanist shells still lack innate Shred — prioritize Ionic Spark or Void Staff."
            },
            {
              comps: [
                { slug: "set-19-jhin-flex" },
                { slug: "set-19-ionic-spazz" },
                { slug: "set-19-jazz-vayne" },
                { slug: "set-19-goth-baddie" },
                { slug: "set-19-vlad-romance" }
              ],
              name: "Jazz (4) Rework & Jinx / Smeech Caps",
              badge: "RISING",
              badgeCls: "pn-pick-rising",
              icons: ["/assets/traits/da_jazz19.png", "/assets/champions/da_jinx19.png", "/assets/champions/da_smeech19.png", "/assets/traits/da_hitmaker19.png"],
              reason: "Jazz (4) now grants 2.25% HP & Amp to Jazz units (Jinx, Smeech, Bard, Lucian) and Dig on This jumps 1.5x → 2.2x. Combined with Hitmaker (4) (40% → 45% AD), Jinx missile buffs, and Smeech Shield buffs (+25%), Jazz-centric boards and Goth/Smeech variants spike cleanly despite Zeri losing 5% Armor Pen."
            },
            {
              comps: [
                { slug: "set-19-heartsteel" },
                { slug: "set-19-gu-damage" },
                { slug: "set-19-senna-steel" },
                { slug: "set-19-sad-senna" }
              ],
              name: "Heartsteel (7), Aphelios & True Damage Cashout",
              badge: "HIGH CAP",
              badgeCls: "pn-pick-cap",
              icons: ["/assets/traits/da_heartsteel19.png", "/assets/champions/da_aphelios19.png", "/assets/champions/da_akali_truedamage19.png", "/assets/traits/da_truedamage19.png"],
              reason: "Heartsteel (7) climbs to 140% rewards alongside Small Squad (1.25x → 1.4x) and major Aphelios buffs (+5 AD, 40 → 50 initial Mana). Meanwhile True Damage Side B (3) (+10% bling on loss, half lost on win) and Akali True Damage buffs (+5.8–7.1% slash, 30% shroud) make cashout pivots far safer."
            },
            {
              comps: [
                { slug: "set-19-renata-guards" },
                { slug: "set-19-classic-rock" },
                { slug: "set-19-beach-rock" },
                { slug: "set-19-ap-juggs-yuumi" }
              ],
              name: "Renata Guards, Yuumi & Classical (6)",
              badge: "ADJUSTED",
              badgeCls: "pn-pick-rising",
              icons: ["/assets/champions/da_renataglasc19.png", "/assets/champions/da_yuumi19.png", "/assets/champions/da_wukong19.png", "/assets/traits/da_virtuosos19.png"],
              reason: "Classical (4) heal dips 10% → 8%, but Classical (6) rises to 38% and core units get buffed: Renata (+9.4% Toxin), Lillia, K'Sante, Varus (70 → 65 Mana), Thresh 1★/2★, Wukong (+5–9% heal), and Yuumi (+12.5% popped DoT). Remember Burn/Wound since these comps lack innate anti-heal."
            },
            {
              comps: [
                { slug: "set-19-sona-max-cap" },
                { slug: "set-19-gu-feng" },
                { slug: "set-19-pentakayle" }
              ],
              name: "Disco & 5-Cost Max Cap (Mundo / Lee Sin / Morde)",
              badge: "COMEBACK",
              badgeCls: "pn-pick-comeback",
              icons: ["/assets/traits/da_nunu19_uniquetrait.png", "/assets/champions/da_drmundo19.png", "/assets/champions/da_leesin19.png", "/assets/champions/da_mordekaiser19.png"],
              reason: "Disco dropping 6 → 5 casts is a huge tempo breakpoint, and 5-cost frontliners Dr. Mundo (+8.3% Armor/MR, +9–17% heal), Lee Sin (+100 HP, +13.2% skill dmg), and Mordekaiser (+50 HP, +5% slam) all get stronger, rewarding greedy Fast 9 boards and PentaKayle's late cap."
            },
            {
              comps: [
                { slug: "set-19-hyperpop-reroll" },
                { slug: "set-19-slayer-viego" },
                { slug: "set-19-kaynarina" },
                { slug: "set-19-bite-marks-elise" }
              ],
              name: "Elise / Briar / Tristana Reroll Alternatives",
              badge: "RISING",
              badgeCls: "pn-pick-rising",
              icons: ["/assets/champions/da_elise19.png", "/assets/champions/da_tristana19.png", "/assets/champions/da_briar19.png"],
              reason: "With Jax (-16%), Ziggs (-10.8%), and Seraphine/Gragas toned down, untouched or newly buffed reroll angles like Elise (+7.7% dmg & 1.4x tank mult), Tristana, and Briar (+3.8–10.5% Frenzy) gain breathing room in Stage 2–3."
            }
          ]
        },
        vi: {
          kicker: "NHẬN ĐỊNH TỪ BIÊN TẬP VIÊN",
          title: "Các Đội Hình Sẽ Comeback & Được Ưa Chuộng Ở 19.2",
          intro: "Khi áp lực máu đầu trận hạ nhiệt (Siêu Sao 2 → 3 vòng; Seraphine, Gragas, Jax, Ziggs bị nerf) và loạt buff đổ dồn vào tướng 5 vàng, Jazz (4), Pháp Sư (6) cùng đồ chống chịu, đây là các khung bài hưởng lợi rõ rệt nhất:",
          picks: [
            {
              comps: [
                { slug: "set-19-r-and-b-arcanist" },
                { slug: "set-19-rock-idol" },
                { slug: "set-19-draven-kaisa" },
                { slug: "set-19-ionic-spark" }
              ],
              name: "Pháp Sư (R&B Arcanist) & Twisted Fate / Gwen Flex",
              badge: "COMEBACK",
              badgeCls: "pn-pick-comeback",
              icons: ["/assets/champions/da_twistedfate19.png", "/assets/champions/da_gwen19.png", "/assets/champions/da_ekko19.png", "/assets/traits/da_arcanist19.png"],
              reason: "Pháp Sư (6) lên 35%/80% SMPT, Ekko (+16.7% tua ngược) giữ tuyến đầu tốt hơn, còn cả Twisted Fate (+13.6–15.2%) lẫn Gwen (+4.8–5.8%) đều được buff đi kèm Nanh Nashor (+5% TĐĐ nền). Lưu ý: Khung Pháp Sư thiếu Shred nội tại nên vẫn cần Nỏ Sét hoặc Trượng Hư Vô."
            },
            {
              comps: [
                { slug: "set-19-jhin-flex" },
                { slug: "set-19-ionic-spazz" },
                { slug: "set-19-jazz-vayne" },
                { slug: "set-19-goth-baddie" },
                { slug: "set-19-vlad-romance" }
              ],
              name: "Jazz (4) Chỉnh Sửa & Khung Jinx / Smeech",
              badge: "ĐANG LÊN",
              badgeCls: "pn-pick-rising",
              icons: ["/assets/traits/da_jazz19.png", "/assets/champions/da_jinx19.png", "/assets/champions/da_smeech19.png", "/assets/traits/da_hitmaker19.png"],
              reason: "Jazz (4) chuyển sang cộng 2.25% Máu & KĐST cho tướng Jazz (Jinx, Smeech, Bard, Lucian) và lõi Dig on This nhảy vọt 1.5x → 2.2x. Cộng hưởng với Hitmaker (4) (40% → 45% SMCK), buff tên lửa Jinx và Lá chắn Smeech (+25%), nhóm bài Jazz & Goth Baddie/Vladdies leo hạng mạnh dù Zeri giảm 5% xuyên giáp."
            },
            {
              comps: [
                { slug: "set-19-heartsteel" },
                { slug: "set-19-gu-damage" },
                { slug: "set-19-senna-steel" },
                { slug: "set-19-sad-senna" }
              ],
              name: "Heartsteel (7), Aphelios & True Damage Nổ Hũ",
              badge: "TRẦN CAO",
              badgeCls: "pn-pick-cap",
              icons: ["/assets/traits/da_heartsteel19.png", "/assets/champions/da_aphelios19.png", "/assets/champions/da_akali_truedamage19.png", "/assets/traits/da_truedamage19.png"],
              reason: "Heartsteel (7) tăng hệ số thưởng 120% → 140% cùng lõi Small Squad (1.25x → 1.4x) và buff lớn cho Aphelios (+5 SMCK, 40 → 50 Mana đầu). Bên cạnh đó, True Damage Mặt B (3) và Akali True Damage (+5.8–7.1% ST, 30% chống chịu) giúp các bài nổ hũ xoay kèo an toàn hơn hẳn."
            },
            {
              comps: [
                { slug: "set-19-renata-guards" },
                { slug: "set-19-classic-rock" },
                { slug: "set-19-beach-rock" },
                { slug: "set-19-ap-juggs-yuumi" }
              ],
              name: "Renata Vệ Sĩ, Yuumi & Cổ Điển (6)",
              badge: "ĐIỀU CHỈNH",
              badgeCls: "pn-pick-rising",
              icons: ["/assets/champions/da_renataglasc19.png", "/assets/champions/da_yuumi19.png", "/assets/champions/da_wukong19.png", "/assets/traits/da_virtuosos19.png"],
              reason: "Dù Cổ Điển (4) giảm hồi máu 10% → 8%, mốc (6) tăng lên 38% và dàn tướng nòng cốt đều được buff: Renata (+9.4% ST độc), Lillia, K'Sante, Varus (70 → 65 Mana), Thresh 1★/2★, Wukong (+5–9% hồi máu) và Yuumi (+12.5% nổ DoT). Nhớ ghép Giảm Hồi Máu vì khung này thiếu hiệu ứng nội tại."
            },
            {
              comps: [
                { slug: "set-19-sona-max-cap" },
                { slug: "set-19-gu-feng" },
                { slug: "set-19-pentakayle" }
              ],
              name: "Disco & Khung 5 Vàng (Mundo / Lee Sin / Morde)",
              badge: "COMEBACK",
              badgeCls: "pn-pick-comeback",
              icons: ["/assets/traits/da_nunu19_uniquetrait.png", "/assets/champions/da_drmundo19.png", "/assets/champions/da_leesin19.png", "/assets/champions/da_mordekaiser19.png"],
              reason: "Disco giảm 6 → 5 lần cast là điểm gãy nhịp độ rất lớn, kết hợp dàn tướng 5G tuyến đầu Dr. Mundo (+8.3% Giáp/KP, +9–17% hồi máu), Lee Sin (+100 Máu, +13.2% ST) và Mordekaiser (+50 Máu, +5% Đập) đồng loạt được buff, giúp các bài Fast 9 và trần late của PentaKayle cực kỳ uy tín."
            },
            {
              comps: [
                { slug: "set-19-hyperpop-reroll" },
                { slug: "set-19-slayer-viego" },
                { slug: "set-19-kaynarina" },
                { slug: "set-19-bite-marks-elise" }
              ],
              name: "Phương án Reroll mới: Elise / Briar / Tristana",
              badge: "ĐANG LÊN",
              badgeCls: "pn-pick-rising",
              icons: ["/assets/champions/da_elise19.png", "/assets/champions/da_tristana19.png", "/assets/champions/da_briar19.png"],
              reason: "Khi Jax (-16%), Ziggs (-10.8%) và Seraphine/Gragas bị kìm lại, các bài reroll giá rẻ vừa được buff như Elise (+7.7% ST & hệ số 1.4x Tank), Tristana và Briar (+3.8–10.5% Cuồng Huyết) có thêm khoảng trống giữ nhịp Stage 2–3."
            }
          ]
        }
      }
    }
  },
  {
    id: "19.1c",
    version: "19.1c",
    status: "live",
    date: "2026-12-08",
    baseline: "19.1b",
    heroIcons: [
      "/assets/champions/da_smeech19.png",
      "/assets/champions/da_vayne19.png",
      "/assets/champions/da_illaoi19.png",
      "/assets/traits/da_illbeats19.png",
      "/assets/traits/da_pentakill19.png"
    ],
    stats: { traits: 4, champions: "6", augments: 0, items: 2 },
    tags: ["Live", "Micropatch", "Tournament"],
    en: {
      title: "Patch 19.1c — Convergence Fest Micropatch",
      summary: "Curbed dominant late-game carries (Smeech, Vayne, Garen) and Illbeats while buffing Illaoi Fame generation, Kai'Sa, Yone, and Pentakill.",
      highlights: ["Smeech AoE 315/475 → 225/350", "Illaoi Fame 2 → 3 & threshold 185 → 175", "Illbeats 4-piece 65% → 50%", "Pentakill (6/7) buffed"]
    },
    vi: {
      title: "Bản 19.1c — Micropatch Trước Thềm Convergence Fest",
      summary: "Kiềm chế các chủ lực late-game quá mạnh (Smeech, Vayne, Garen) và Illbeats; đồng thời buff Illaoi tích Danh Vọng, Kai'Sa, Yone và Pentakill.",
      highlights: ["Smeech AoE 315/475 → 225/350", "Illaoi Danh Vọng 2 → 3, mốc 185 → 175", "Illbeats 4 mảnh 65% → 50%", "Buff Pentakill & Nỏ Sét (5)"]
    },
    sections: {
      systems: [],
      traits: [
        { key: "tr-illbeats", trait: "Illbeats", impact: "nerf", bp: "4-Piece", en: { label: "Enhanced Mix Bonus", before: "65%", after: "50%", delta: "-23.1%" }, vi: { label: "Thưởng Mix cường hóa 4 mảnh", before: "65%", after: "50%", delta: "-23.1%" } },
        { key: "tr-ionic", trait: "IonicSpark", impact: "buff", bp: "(5)", en: { label: "Bonus AD / AP", before: "22%", after: "25%", delta: "+13.6%" }, vi: { label: "SMCK / SMPT mốc 5", before: "22%", after: "25%", delta: "+13.6%" } },
        { key: "tr-kda", trait: "KDA", impact: "nerf", bp: "3★", en: { label: "Mana cost reduction", before: "10%", after: "8%", delta: "-20%" }, vi: { label: "Giảm tiêu hao Mana 3★", before: "10%", after: "8%", delta: "-20%" } },
        { key: "tr-pentakill", trait: "Pentakill", impact: "buff", bp: "Mid/High", en: { label: "Bonus AD / AP", before: "15 / 30 / 35%", after: "15 / 35 / 40%", delta: "+16.7% / +14.3%" }, vi: { label: "SMCK / SMPT cộng thêm", before: "15 / 30 / 35%", after: "15 / 35 / 40%", delta: "+16.7% / +14.3%" } }
      ],
      champions: {
        "2G": [
          { key: "ch-illaoi", unit: "Illaoi", impact: "buff", changes: [{ en: "Fame per cast / Platinum", vi: "Danh Vọng / Mốc Bạch Kim", before: "2 / 185", after: "3 / 175", delta: "+50% / -5.4%" }] }
        ],
        "3G": [
          { key: "ch-kaisa", unit: "KaiSa", impact: "buff", changes: [{ en: "Ability Damage", vi: "Sát thương kỹ năng", before: "33 / 50 / 80 AD", after: "35 / 53 / 85 AD", delta: "+6.1%" }] }
        ],
        "4G": [
          { key: "ch-garen", unit: "Garen", impact: "nerf", changes: [{ en: "Synthwave Shield / Dur.", vi: "Lá chắn / Thời gian", before: "50% / 6s", after: "40% / 4s", delta: "-20% / -33%" }] },
          { key: "ch-vayne", unit: "Vayne", impact: "nerf", changes: [{ en: "Tumble Damage Reduction", vi: "Giảm sát thương Nhào Lộn", before: "50%", after: "40%", delta: "-20%" }] },
          { key: "ch-yone", unit: "Yone", impact: "buff", changes: [{ en: "Final Strike / Armor Pen", vi: "Đòn cuối / Xuyên giáp", before: "200/300 / 25%", after: "235/350 / 30%", delta: "+17.5% / +20%" }] }
        ],
        "5G & 7G": [
          { key: "ch-smeech", unit: "Smeech", impact: "nerf", changes: [{ en: "AoE / Single Target AD", vi: "Sát thương AoE / Đơn", before: "315/475 / 215/325", after: "225/350 / 200/300", delta: "-28.6% AoE" }] }
        ]
      },
      augments: [],
      items: {
        icons: ["/assets/items/da_artifact_goldcollector.png", "/assets/items/da_prodigy19_emblem.png"],
        en: "Gold Collector execution gold chance 33% → 25%; Prodigy Emblem HP gain 1% per 10 Mana → per 15 Mana.",
        vi: "Súng Hải Tặc giảm tỉ lệ rơi vàng 33% → 25%; Ấn Thần Đồng đổi mốc máu từ 10 Mana → 15 Mana mỗi 1% Máu tối đa."
      },
      unlocks: { en: "No changes.", vi: "Không đổi." },
      bugfixes: []
    }
  },
  {
    id: "19.1b",
    version: "19.1b",
    status: "hotfix",
    date: "2026-12-02",
    baseline: "19.1",
    heroIcons: [
      "/assets/champions/da_sona19.png",
      "/assets/champions/da_ahri19.png",
      "/assets/champions/da_yone19.png",
      "/assets/champions/da_kayle19.png",
      "/assets/traits/da_collab19.png"
    ],
    stats: { traits: 1, champions: "5", augments: 0, items: 0 },
    tags: ["Hotfix", "Launch"],
    en: {
      title: "Patch 19.1b — Launch Week Hotfix",
      summary: "First post-launch micropatch tuning Collab stage rewards, K/DA Sona mana, Ahri, and Seraphine 3★ while buffing Kayle and Yone.",
      highlights: ["Collab Stage 3–5 value lowered", "Sona (K/DA) Mana 220 → 240", "Yone & Kayle buffed"]
    },
    vi: {
      title: "Bản 19.1b — Bản Vá Nóng Tuần Ra Mắt",
      summary: "Đợt vá nóng đầu tiên giảm giá trị thưởng Collab Stage 3–5, Sona K/DA, Ahri và Seraphine 3★; đồng thời buff Kayle và Yone.",
      highlights: ["Giảm thưởng Collab Stage 3–5", "Sona K/DA Mana 220 → 240", "Buff Yone & Kayle"]
    },
    sections: {
      systems: [],
      traits: [
        { key: "tr-collab-191b", trait: "Collab", impact: "nerf", bp: "Stage 3–5", en: { label: "Orb value & 3-cost odds", before: "19.1 Stage 3–5 table", after: "Lowered orb value & 3G odds", delta: "Nerf" }, vi: { label: "Giá trị Orb & tỉ lệ tướng 3G", before: "Bảng thưởng 19.1", after: "Giảm giá trị Orb & tỉ lệ 3G", delta: "Nerf" } }
      ],
      champions: {
        "2G": [
          { key: "ch-sera-191b", unit: "Seraphine", impact: "nerf", changes: [{ en: "3★ Ability Damage", vi: "Sát thương 3★", before: "1240 AP", after: "1160 AP", delta: "-6.5%" }] }
        ],
        "4G": [
          { key: "ch-ahri-191b", unit: "Ahri", impact: "nerf", changes: [{ en: "Foxfire Damage", vi: "Sát thương Lửa Hồ Ly", before: "28 / 42 AP", after: "27 / 40 AP", delta: "-4.8%" }] },
          { key: "ch-kayle-191b", unit: "Kayle", impact: "buff", changes: [{ en: "Bonus Damage / Sword", vi: "Sát thương mỗi kiếm", before: "42 / 63 AP", after: "45 / 68 AP", delta: "+7.1% / +7.9%" }] },
          { key: "ch-yone-191b", unit: "Yone", impact: "buff", changes: [{ en: "Primary % / Damage", vi: "Tỉ lệ mục tiêu chính / ST", before: "50% / 185/280", after: "60% / 200/300", delta: "+20% / +8.1%" }] }
        ],
        "5G & 7G": [
          { key: "ch-sona-191b", unit: "Sona", impact: "nerf", changes: [{ en: "K/DA Mana Regen / Max", vi: "Hồi Mana / Tổng Mana K/DA", before: "30 / 220", after: "22 / 240", delta: "-26.7% / +9.1%" }] }
        ]
      },
      augments: [],
      items: { icons: [], en: "No changes.", vi: "Không đổi." },
      unlocks: { en: "No changes.", vi: "Không đổi." },
      bugfixes: [
        { en: "Thresh passive now properly captivates enemies; fixed Vayne visual linger & Ghoul stun stutter.", vi: "Sửa lỗi nội tại Thresh, hiệu ứng đòn đánh Vayne và hoạt ảnh Ghoul khi bị choáng." }
      ]
    }
  }
];

let patchCategoryFilter = "all";
let patchImpactFilter = "all";
let PATCH_TILE_REGISTRY = {};

function patchStatusBadge(status){
  if(status === "pbe") return `<span class="pn-status pn-status-pbe">${lang === "vi" ? "PBE • SẮP RA MẮT" : "PBE PREVIEW"}</span>`;
  if(status === "live") return `<span class="pn-status pn-status-live">LIVE</span>`;
  return `<span class="pn-status pn-status-hotfix">HOTFIX</span>`;
}

function patchImpactBadge(impact){
  const map = {
    buff: { en: "BUFF", vi: "TĂNG", cls: "pn-imp-buff" },
    nerf: { en: "NERF", vi: "GIẢM", cls: "pn-imp-nerf" },
    adjust: { en: "ADJUST", vi: "ĐIỀU CHỈNH", cls: "pn-imp-adj" }
  };
  const m = map[impact] || map.adjust;
  return `<span class="pn-imp ${m.cls}">${lang === "vi" ? m.vi : m.en}</span>`;
}

function setPatchFilter(kind, value){
  if(kind === "cat") patchCategoryFilter = value;
  else if(kind === "imp") patchImpactFilter = value;
  const body = $("#patchBody");
  const bar = $("#patchFilterBar");
  const article = PATCH_ARTICLES.find(a => a.id === activePatchSlug);
  if(bar){
    bar.querySelectorAll("[data-pcat]").forEach(b => b.classList.toggle("active", b.dataset.pcat === patchCategoryFilter));
    bar.querySelectorAll("[data-pimp]").forEach(b => b.classList.toggle("active", b.dataset.pimp === patchImpactFilter));
  }
  if(body && article) body.innerHTML = renderPatchArticleBody(article);
}

function collectPatchBoardItems(article){
  const s = article.sections;
  const vi = lang === "vi";
  const groups = { buff: [], nerf: [], adjust: [] };
  PATCH_TILE_REGISTRY = {};
  const add = (impact, item) => {
    const bucket = groups[impact] || groups.adjust;
    bucket.push(item);
    PATCH_TILE_REGISTRY[item.key] = item;
  };

  Object.entries(s.champions || {}).forEach(([tier, list]) => {
    (list || []).forEach(u => {
      const info = PATCH_ASSETS.units[u.unit] || {};
      add(u.impact, {
        key: u.key,
        kind: "champion",
        cost: info.cost || 1,
        impact: u.impact,
        name: info.name || u.unit,
        subTag: tier,
        icon: info.icon || "",
        isTrait: false,
        rows: u.changes.map(c => ({ label: vi ? c.vi : c.en, before: c.before, after: c.after, delta: c.delta }))
      });
    });
  });

  (s.traits || []).forEach(t => {
    const tr = PATCH_ASSETS.traits[t.trait] || {};
    const d = vi ? t.vi : t.en;
    add(t.impact, {
      key: t.key,
      kind: "trait",
      impact: t.impact,
      name: vi ? (tr.vi || t.trait) : (tr.en || t.trait),
      subTag: t.bp,
      icon: tr.icon || "",
      isTrait: true,
      rows: [{ label: d.label, before: d.before, after: d.after, delta: d.delta }]
    });
  });

  (s.augments || []).forEach(a => {
    const d = vi ? a.vi : a.en;
    add(a.impact, {
      key: a.key,
      kind: "augment",
      impact: a.impact,
      name: d.name,
      subTag: d.subTag || (vi ? "Lõi" : "Augment"),
      icon: (a.icons && a.icons[0]) || "",
      isTrait: (a.icons && a.icons[0] || "").includes("/traits/"),
      rows: [{ label: vi ? "Hiệu ứng" : "Change", before: d.before, after: d.after, delta: "" }],
      note: d.note
    });
  });

  (s.systems || []).forEach(sys => {
    const d = vi ? sys.vi : sys.en;
    add(sys.impact, {
      key: sys.key,
      kind: "system",
      impact: sys.impact,
      name: d.name,
      subTag: d.subTag || (vi ? "Kỳ ngộ" : "System"),
      icon: sys.icon || "",
      isTrait: true,
      rows: [{ label: d.label, before: d.before, after: d.after, delta: d.delta }],
      note: d.note
    });
  });

  return groups;
}

function renderPatchMatrixBoard(article){
  const vi = lang === "vi";
  const groups = collectPatchBoardItems(article);
  const rows = [
    { id: "buff", label: "BUFF", cls: "pn-band-buff", items: groups.buff },
    { id: "nerf", label: "NERF", cls: "pn-band-nerf", items: groups.nerf },
    { id: "adjust", label: vi ? "ĐIỀU CHỈNH" : "ADJUST", cls: "pn-band-adj", items: groups.adjust }
  ].filter(r => r.items.length > 0);

  if(!rows.length) return "";
  return `
    <section class="pn-matrix-wrap">
      <div class="pn-matrix-head">
        <div>
          <span class="pn-matrix-kicker">${vi ? "BẢNG TÓM TẮT TƯƠNG TÁC" : "INTERACTIVE SUMMARY BOARD"}</span>
          <h2>${vi ? "Tổng quan Buff • Nerf • Điều chỉnh" : "Buff • Nerf • Adjust Overview"}</h2>
        </div>
        <span class="pn-matrix-hint">${vi ? "Trỏ chuột vào icon để xem số liệu • Nhấn để nhảy tới chi tiết" : "Hover any icon for exact stats • Click to jump to details"}</span>
      </div>
      <div class="pn-matrix-bands">
        ${rows.map(r => `
          <div class="pn-band ${r.cls}">
            <div class="pn-band-side">
              <strong>${esc(r.label)}</strong>
              <span>${r.items.length} ${vi ? "MỤC" : "ITEMS"}</span>
            </div>
            <div class="pn-band-grid">
              ${r.items.map((it, idx) => `
                <button type="button" class="pn-tile ${it.kind === "champion" ? `cost-${it.cost}` : ""}"
                  style="animation-delay:${idx * 24}ms"
                  data-pnkey="${esc(it.key)}"
                  onmouseenter="showPatchTip(this, '${esc(it.key)}')"
                  onmouseleave="hidePatchTip()"
                  onfocus="showPatchTip(this, '${esc(it.key)}')"
                  onblur="hidePatchTip()"
                  onclick="jumpToPatchCard('${esc(it.key)}')">
                  <span class="pn-tile-frame ${it.isTrait ? "is-trait" : ""} ${it.kind === "champion" ? `cost-${it.cost}` : ""}">
                    ${it.icon ? `<img src="${esc(it.icon)}" alt="${esc(it.name)}" loading="lazy">` : ""}
                  </span>
                  <span class="pn-tile-name">${esc(it.name)}</span>
                  ${it.subTag && it.kind !== "champion" ? `<span class="pn-tile-sub">${esc(it.subTag)}</span>` : ""}
                </button>`).join("")}
            </div>
          </div>`).join("")}
      </div>
      <div class="pn-tooltip" id="pnTooltip" role="tooltip" aria-hidden="true"></div>
    </section>
  `;
}

function showPatchTip(el, key){
  const tip = $("#pnTooltip");
  const item = PATCH_TILE_REGISTRY[key];
  if(!tip || !item) return;
  const vi = lang === "vi";
  const kindLbl = item.kind === "champion" ? `${vi ? "Tướng" : "Champion"} ${item.cost}G`
    : item.kind === "trait" ? `${vi ? "Tộc/Hệ" : "Trait"} ${item.subTag || ""}`
    : item.kind === "augment" ? (vi ? "Lõi Nâng Cấp" : "Augment")
    : (vi ? "Hệ thống / Kỳ ngộ" : "System / Encounter");

  tip.innerHTML = `
    <div class="pn-tt-head">
      <img class="pn-tt-ico ${item.isTrait ? "is-trait" : ""}" src="${esc(item.icon)}" alt="">
      <div>
        <div class="pn-tt-name">${esc(item.name)}</div>
        <div class="pn-tt-kind">${esc(kindLbl.trim())}</div>
      </div>
      ${patchImpactBadge(item.impact)}
    </div>
    <div class="pn-tt-rows">
      ${item.rows.map(r => `
        <div class="pn-tt-row">
          <span class="pn-tt-lbl">${esc(r.label)}</span>
          <div class="pn-delta-vals">
            <span class="pn-old">${esc(r.before)}</span>
            <span class="pn-arrow">→</span>
            <span class="pn-new">${esc(r.after)}</span>
            ${r.delta ? `<span class="pn-pct">${esc(r.delta)}</span>` : ""}
          </div>
        </div>`).join("")}
    </div>
    ${item.note ? `<div class="pn-tt-note">${esc(item.note)}</div>` : ""}
    <div class="pn-tt-foot">${vi ? "Nhấn để nhảy tới thẻ chi tiết ↓" : "Click to jump to detailed card ↓"}</div>
  `;

  tip.classList.add("show");
  tip.setAttribute("aria-hidden", "false");
  const rect = el.getBoundingClientRect();
  const tw = Math.min(320, window.innerWidth - 24);
  tip.style.width = `${tw}px`;
  const th = tip.offsetHeight || 130;
  let left = rect.left + rect.width / 2 - tw / 2;
  left = Math.max(12, Math.min(left, window.innerWidth - tw - 12));
  let top = rect.top - th - 12;
  if(top < 12) top = rect.bottom + 12;
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}

function hidePatchTip(){
  const tip = $("#pnTooltip");
  if(tip){
    tip.classList.remove("show");
    tip.setAttribute("aria-hidden", "true");
  }
}

function jumpToPatchCard(key){
  hidePatchTip();
  if(patchCategoryFilter !== "all" || patchImpactFilter !== "all"){
    patchCategoryFilter = "all";
    patchImpactFilter = "all";
    setPatchFilter("cat", "all");
  }
  const target = document.getElementById(`pn-card-${key}`);
  if(!target) return;
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  target.classList.remove("pn-card-flash");
  void target.offsetWidth;
  target.classList.add("pn-card-flash");
  setTimeout(() => target.classList.remove("pn-card-flash"), 1600);
}

function renderPatchHubHtml(articles, filtered){
  if(!filtered.length) return `<div class="empty">${esc(tUI("patchEmpty"))}</div>`;
  const [featured, ...rest] = filtered;
  const fLoc = lang === "vi" ? featured.vi : featured.en;
  const featHtml = `
    <article class="pn-featured-card" onclick="openPatchArticle('${esc(featured.id)}')">
      <div class="pn-featured-glow" aria-hidden="true"></div>
      <div class="pn-featured-main">
        <div class="pn-meta-row">
          <span class="pn-ver-pill">PATCH ${esc(featured.version)}</span>
          ${patchStatusBadge(featured.status)}
          <span class="pn-date">${esc(featured.date)}</span>
        </div>
        <h2 class="pn-featured-title">${esc(fLoc.title)}</h2>
        <p class="pn-featured-sub">${esc(fLoc.summary)}</p>
        <div class="pn-highlights">
          ${fLoc.highlights.map(h => `<span class="pn-hl-chip">${esc(h)}</span>`).join("")}
        </div>
        <div class="pn-featured-foot">
          <div class="pn-stat-pills">
            <span>${esc(featured.stats.traits)} ${lang === "vi" ? "Tộc/Hệ" : "Traits"}</span>
            <span>${esc(featured.stats.champions)} ${lang === "vi" ? "Tướng" : "Champions"}</span>
            ${featured.stats.augments ? `<span>${esc(featured.stats.augments)} ${lang === "vi" ? "Lõi" : "Augments"}</span>` : ""}
          </div>
          <span class="pn-cta">${lang === "vi" ? "Đọc chi tiết" : "Read patch notes"} ${ICO.chev}</span>
        </div>
      </div>
      <div class="pn-featured-visual">
        <div class="pn-orbit-cluster">
          ${featured.heroIcons.map((src, idx) => `<img class="pn-orbit-ico pn-orbit-${idx}" src="${esc(src)}" alt="" loading="lazy">`).join("")}
        </div>
      </div>
    </article>`;

  const archiveHtml = rest.length ? `
    <div class="pn-archive-head">${lang === "vi" ? "Lịch sử các bản vá gần đây" : "Recent Patch Archive"}</div>
    <div class="pn-archive-grid">
      ${rest.map((a, idx) => {
        const loc = lang === "vi" ? a.vi : a.en;
        return `
          <article class="pn-archive-card" style="animation-delay:${idx * 55}ms" onclick="openPatchArticle('${esc(a.id)}')">
            <div class="pn-meta-row">
              <span class="pn-ver-pill pn-ver-sm">${esc(a.version)}</span>
              ${patchStatusBadge(a.status)}
              <span class="pn-date">${esc(a.date)}</span>
            </div>
            <h3>${esc(loc.title)}</h3>
            <p>${esc(loc.summary)}</p>
            <div class="pn-archive-foot">
              <div class="pn-mini-strip">
                ${a.heroIcons.map(src => `<img src="${esc(src)}" alt="" loading="lazy">`).join("")}
              </div>
              <span class="pn-cta">${lang === "vi" ? "Xem" : "Open"} ${ICO.chev}</span>
            </div>
          </article>`;
      }).join("")}
    </div>` : "";

  return featHtml + archiveHtml;
}

function renderPatchArticleHtml(article){
  const loc = lang === "vi" ? article.vi : article.en;
  const cats = [
    { id: "all", en: "All", vi: "Tất cả" },
    { id: "systems", en: "Systems", vi: "Hệ thống" },
    { id: "traits", en: "Traits", vi: "Tộc / Hệ" },
    { id: "champions", en: "Champions", vi: "Tướng" },
    { id: "augments", en: "Augments", vi: "Lõi" },
    { id: "items", en: "Items", vi: "Trang bị" },
    { id: "unlocks", en: "Unlocks", vi: "Mở khóa" },
    { id: "bugfixes", en: "Bug Fixes", vi: "Sửa lỗi" },
    ...((article.editorial || article.sections?.editorial) ? [{ id: "editorial", en: "Commentary", vi: "Nhận xét" }] : [])
  ];
  const imps = [
    { id: "all", en: "All Impacts", vi: "Mọi thay đổi" },
    { id: "buff", en: "Buffs", vi: "Tăng (Buff)" },
    { id: "nerf", en: "Nerfs", vi: "Giảm (Nerf)" },
    { id: "adjust", en: "Adjust", vi: "Điều chỉnh" }
  ];

  return `
    <div class="pn-article-hero">
      <div class="pn-article-hero-bg" aria-hidden="true"></div>
      <div class="pn-article-hero-top">
        <button type="button" class="btn" onclick="setPage('patch', { slug: null })">${ICO.back}<span>${esc(tUI("patchBackHub"))}</span></button>
        <div class="pn-meta-row">
          <span class="pn-ver-pill">PATCH ${esc(article.version)}</span>
          ${patchStatusBadge(article.status)}
          <span class="pn-date">${esc(article.date)} • ${lang === "vi" ? "So với bản" : "Baseline"}: ${esc(article.baseline)}</span>
        </div>
      </div>
      <div class="pn-article-hero-grid">
        <div>
          <h1 class="pn-article-title">${esc(loc.title)}</h1>
          <p class="pn-article-summary">${esc(loc.summary)}</p>
          <div class="pn-highlights" style="margin-top:12px">
            ${loc.highlights.map(h => `<span class="pn-hl-chip">${esc(h)}</span>`).join("")}
          </div>
        </div>
        <div class="pn-hero-portraits">
          ${article.heroIcons.map((src, i) => `<img class="pn-hero-img pn-float-${i}" src="${esc(src)}" alt="" loading="lazy">`).join("")}
        </div>
      </div>
    </div>

    ${renderPatchMatrixBoard(article)}

    <div class="pn-filter-bar" id="patchFilterBar">
      <div class="pn-filter-group">
        ${cats.map(c => `<button type="button" class="pill${patchCategoryFilter === c.id ? " active" : ""}" data-pcat="${c.id}" onclick="setPatchFilter('cat','${c.id}')">${esc(lang === "vi" ? c.vi : c.en)}</button>`).join("")}
      </div>
      <div class="pn-filter-group">
        ${imps.map(m => `<button type="button" class="pill pn-imp-pill${patchImpactFilter === m.id ? " active" : ""}" data-pimp="${m.id}" onclick="setPatchFilter('imp','${m.id}')">${esc(lang === "vi" ? m.vi : m.en)}</button>`).join("")}
      </div>
    </div>

    <div id="patchBody">${renderPatchArticleBody(article)}</div>
  `;
}

function matchImp(impact){
  return patchImpactFilter === "all" || impact === patchImpactFilter;
}
function showCat(cat){
  return patchCategoryFilter === "all" || patchCategoryFilter === cat;
}

function renderPatchArticleBody(article){
  const s = article.sections;
  const vi = lang === "vi";
  let html = "";

  if(showCat("systems")){
    const items = (s.systems || []).filter(x => matchImp(x.impact));
    html += `
      <section class="pn-sec">
        <div class="pn-sec-head"><span class="pn-sec-num">01</span><h2>${vi ? "Hệ thống & Kỳ ngộ" : "Systems & Encounters"}</h2></div>
        ${items.length ? `<div class="pn-row-grid">${items.map(x => {
          const d = vi ? x.vi : x.en;
          return `
            <div class="pn-delta-card" id="pn-card-${esc(x.key)}">
              <div class="pn-delta-top">
                <img class="pn-sq-ico pn-trait-ico" src="${esc(x.icon)}" alt="" loading="lazy">
                <div><div class="pn-delta-name">${esc(d.name)}</div><div class="pn-delta-sub">${esc(d.label)}</div></div>
                ${patchImpactBadge(x.impact)}
              </div>
              <div class="pn-delta-vals">
                <span class="pn-old">${esc(d.before)}</span>
                <span class="pn-arrow">→</span>
                <span class="pn-new">${esc(d.after)}</span>
                <span class="pn-pct">${esc(d.delta)}</span>
              </div>
              ${d.note ? `<div class="pn-delta-note">${esc(d.note)}</div>` : ""}
            </div>`;
        }).join("")}</div>` : `<div class="pn-nochange">${vi ? "Không đổi" : "No changes"}</div>`}
      </section>`;
  }

  if(showCat("traits")){
    const items = (s.traits || []).filter(x => matchImp(x.impact));
    html += `
      <section class="pn-sec">
        <div class="pn-sec-head"><span class="pn-sec-num">02</span><h2>${vi ? "Tộc / Hệ" : "Traits"}</h2></div>
        ${items.length ? `<div class="pn-row-grid">${items.map((x, idx) => {
          const tr = PATCH_ASSETS.traits[x.trait] || {};
          const d = vi ? x.vi : x.en;
          return `
            <div class="pn-delta-card" id="pn-card-${esc(x.key)}" style="animation-delay:${idx * 35}ms">
              <div class="pn-delta-top">
                ${tr.icon ? `<img class="pn-sq-ico pn-trait-ico" src="${esc(tr.icon)}" alt="" loading="lazy">` : ""}
                <div>
                  <div class="pn-delta-name">${esc(vi ? (tr.vi || x.trait) : (tr.en || x.trait))} <span class="pn-bp-tag">${esc(x.bp)}</span></div>
                  <div class="pn-delta-sub">${esc(d.label)}</div>
                </div>
                ${patchImpactBadge(x.impact)}
              </div>
              <div class="pn-delta-vals">
                <span class="pn-old">${esc(d.before)}</span>
                <span class="pn-arrow">→</span>
                <span class="pn-new">${esc(d.after)}</span>
                <span class="pn-pct">${esc(d.delta)}</span>
              </div>
            </div>`;
        }).join("")}</div>` : `<div class="pn-nochange">${vi ? "Không đổi" : "No changes"}</div>`}
      </section>`;
  }

  if(showCat("champions")){
    const tiers = ["1G", "2G", "3G", "4G", "5G & 7G"];
    const tiersHtml = tiers.map(tier => {
      const units = (s.champions?.[tier] || []).filter(u => matchImp(u.impact));
      return `
        <div class="pn-tier-block">
          <div class="pn-tier-label">${esc(tier)}</div>
          ${units.length ? `<div class="pn-champ-grid">${units.map((u, idx) => {
            const info = PATCH_ASSETS.units[u.unit] || {};
            return `
              <div class="pn-champ-card cost-${info.cost || 1}" id="pn-card-${esc(u.key)}" style="animation-delay:${idx * 30}ms">
                <div class="pn-champ-top">
                  <img class="pn-champ-ico cost-${info.cost || 1}" src="${esc(info.icon || "")}" alt="${esc(info.name || u.unit)}" loading="lazy">
                  <div class="pn-champ-name">${esc(info.name || u.unit)}</div>
                  ${patchImpactBadge(u.impact)}
                </div>
                <div class="pn-champ-rows">
                  ${u.changes.map(ch => `
                    <div class="pn-champ-row">
                      <span class="pn-cr-lbl">${esc(vi ? ch.vi : ch.en)}</span>
                      <div class="pn-delta-vals">
                        <span class="pn-old">${esc(ch.before)}</span>
                        <span class="pn-arrow">→</span>
                        <span class="pn-new">${esc(ch.after)}</span>
                        <span class="pn-pct">${esc(ch.delta)}</span>
                      </div>
                    </div>`).join("")}
                </div>
              </div>`;
          }).join("")}</div>` : `<div class="pn-nochange">${vi ? "Không đổi (hoặc không khớp bộ lọc)" : "No changes"}</div>`}
        </div>`;
    }).join("");
    html += `<section class="pn-sec"><div class="pn-sec-head"><span class="pn-sec-num">03</span><h2>${vi ? "Tướng theo bậc giá" : "Champions by Cost Tier"}</h2></div>${tiersHtml}</section>`;
  }

  if(showCat("augments")){
    const augs = (s.augments || []).filter(x => matchImp(x.impact));
    html += `
      <section class="pn-sec">
        <div class="pn-sec-head"><span class="pn-sec-num">04</span><h2>${vi ? "Lõi Nâng Cấp" : "Augments"}</h2></div>
        ${augs.length ? `<div class="pn-row-grid">${augs.map(x => {
          const d = vi ? x.vi : x.en;
          return `
            <div class="pn-delta-card" id="pn-card-${esc(x.key)}">
              <div class="pn-delta-top">
                <div class="pn-aug-icons">${(x.icons || []).map(src => `<img src="${esc(src)}" alt="" loading="lazy">`).join("")}</div>
                <div class="pn-delta-name">${esc(d.name)}</div>
                ${patchImpactBadge(x.impact)}
              </div>
              <div class="pn-delta-vals">
                <span class="pn-old">${esc(d.before)}</span>
                <span class="pn-arrow">→</span>
                <span class="pn-new">${esc(d.after)}</span>
              </div>
              ${d.note ? `<div class="pn-delta-note">${esc(d.note)}</div>` : ""}
            </div>`;
        }).join("")}</div>` : `<div class="pn-nochange">${vi ? "Không đổi" : "No changes"}</div>`}
      </section>`;
  }

  if(showCat("items") && patchImpactFilter === "all"){
    const it = s.items || {};
    html += `
      <section class="pn-sec">
        <div class="pn-sec-head"><span class="pn-sec-num">05</span><h2>${vi ? "Trang Bị, Tạo Tác & Đồ Ánh Sáng" : "Items, Artifacts & Radiant"}</h2></div>
        <div class="pn-summary-box">
          ${(it.icons || []).length ? `<div class="pn-aug-icons">${it.icons.map(src => `<img src="${esc(src)}" alt="" loading="lazy">`).join("")}</div>` : ""}
          <p>${esc(vi ? it.vi : it.en)}</p>
        </div>
      </section>`;
  }

  if(showCat("unlocks") && patchImpactFilter === "all"){
    const un = s.unlocks || {};
    html += `
      <section class="pn-sec">
        <div class="pn-sec-head"><span class="pn-sec-num">06</span><h2>${vi ? "Cơ chế Mở khóa" : "Unlock Conditions"}</h2></div>
        <div class="pn-nochange">${esc(vi ? un.vi : un.en)}</div>
      </section>`;
  }

  if(showCat("bugfixes") && patchImpactFilter === "all"){
    const bf = s.bugfixes || [];
    html += `
      <section class="pn-sec">
        <div class="pn-sec-head"><span class="pn-sec-num">07</span><h2>${vi ? "Sửa lỗi & Cải thiện" : "Bug Fixes & QoL"}</h2></div>
        ${bf.length ? `<ul class="pn-bug-list">${bf.map(b => `<li>${esc(vi ? b.vi : b.en)}</li>`).join("")}</ul>` : `<div class="pn-nochange">${vi ? "Không có" : "None"}</div>`}
      </section>`;
  }

  if(patchCategoryFilter === "all" && patchImpactFilter === "all" && article.metaImpact){
    const mi = vi ? article.metaImpact.vi : article.metaImpact.en;
    html += `
      <section class="pn-sec pn-meta-callout">
        <div class="pn-sec-head"><span class="pn-sec-num">★</span><h2>${vi ? "Đánh giá Tác động Meta" : "Meta Impact Breakdown"}</h2></div>
        <div class="pn-meta-grid">
          ${mi.map(m => `<div class="pn-meta-item"><h4>${esc(m.tier)}</h4><p>${esc(m.text)}</p></div>`).join("")}
        </div>
      </section>`;
  }

  const edObj = article.editorial || s.editorial;
  if(showCat("editorial") && patchImpactFilter === "all" && edObj){
    const ed = vi ? edObj.vi : edObj.en;
    html += `
      <section class="pn-sec pn-editorial-sec">
        <div class="pn-editorial-head">
          <span class="pn-editorial-kicker">${esc(ed.kicker)}</span>
          <h2>${esc(ed.title)}</h2>
          <p class="pn-editorial-intro">${esc(ed.intro)}</p>
        </div>
        <div class="pn-picks-grid">
          ${ed.picks.map((p, idx) => {
            const rawComps = Array.isArray(p.comps) ? p.comps : (p.slug ? [{ slug: p.slug }] : []);
            const linkedComps = typeof ALL_COMPS !== "undefined"
              ? rawComps.map(item => {
                  const found = ALL_COMPS.find(c => c.slug === item.slug);
                  return found ? { slug: found.slug, label: item.label || compChipName(found.slug, found.name) } : null;
                }).filter(Boolean)
              : [];
            return `
              <article class="pn-pick-card" style="animation-delay:${idx * 45}ms">
                <div class="pn-pick-top">
                  <div class="pn-pick-icons">
                    ${p.icons.map(src => `<img class="${src.includes("/traits/") ? "is-trait" : ""}" src="${esc(src)}" alt="" loading="lazy">`).join("")}
                  </div>
                  <span class="pn-pick-badge ${esc(p.badgeCls || "")}">${esc(p.badge)}</span>
                </div>
                <h3 class="pn-pick-title">${esc(p.name)}</h3>
                <p class="pn-pick-reason">${esc(p.reason)}</p>
                ${linkedComps.length ? `<div class="pn-pick-foot"><div class="pn-pick-links">${linkedComps.map(c => `<button type="button" class="pn-pick-btn" onclick="openModal('${esc(c.slug)}')"><span>${esc(c.label)}</span>${ICO.chev}</button>`).join("")}</div></div>` : ""}
              </article>`;
          }).join("")}
        </div>
      </section>`;
  }

  return html || `<div class="empty">${esc(tUI("patchEmpty"))}</div>`;
}
