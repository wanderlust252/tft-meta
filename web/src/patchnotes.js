/* Dedicated Patch Notes Blog Registry & Interactive Pattern Renderer */

const PATCH_ASSETS = {
  units: {
    Varus: { name: "Varus", cost: 1, icon: "/assets/champions/da_varus19.png" },
    Lillia: { name: "Lillia", cost: 1, icon: "/assets/champions/da_lillia19.png" },
    Neeko: { name: "Neeko", cost: 1, icon: "/assets/champions/da_neeko19.png" },
    Camille: { name: "Camille", cost: 2, icon: "/assets/champions/da_camille19.png" },
    RenataGlasc: { name: "Renata Glasc", cost: 2, icon: "/assets/champions/da_renataglasc19.png" },
    Seraphine: { name: "Seraphine", cost: 2, icon: "/assets/champions/da_seraphineindie19.png" },
    Gragas: { name: "Gragas", cost: 2, icon: "/assets/champions/da_gragas19.png" },
    Illaoi: { name: "Illaoi", cost: 2, icon: "/assets/champions/da_illaoi19.png" },
    Braum: { name: "Braum", cost: 3, icon: "/assets/champions/da_braum19.png" },
    Ekko: { name: "Ekko", cost: 3, icon: "/assets/champions/da_ekko19.png" },
    KSante: { name: "K'Sante", cost: 3, icon: "/assets/champions/da_ksante19.png" },
    KaiSa: { name: "Kai'Sa", cost: 3, icon: "/assets/champions/da_kaisa19.png" },
    Evelynn: { name: "Evelynn", cost: 1, icon: "/assets/champions/da_evelynn19.png" },
    Alistar: { name: "Alistar", cost: 4, icon: "/assets/champions/da_alistar19.png" },
    Jinx: { name: "Jinx", cost: 4, icon: "/assets/champions/da_jinx19.png" },
    Thresh: { name: "Thresh", cost: 4, icon: "/assets/champions/da_thresh19.png" },
    Vayne: { name: "Vayne", cost: 4, icon: "/assets/champions/da_vayne19.png" },
    Garen: { name: "Garen", cost: 4, icon: "/assets/champions/da_garen19.png" },
    Yone: { name: "Yone", cost: 4, icon: "/assets/champions/da_yone19.png" },
    Ahri: { name: "Ahri", cost: 4, icon: "/assets/champions/da_ahri19.png" },
    Kayle: { name: "Kayle", cost: 4, icon: "/assets/champions/da_kayle19.png" },
    DrMundo: { name: "Dr. Mundo", cost: 5, icon: "/assets/champions/da_drmundo19.png" },
    TwistedFate: { name: "Twisted Fate", cost: 5, icon: "/assets/champions/da_twistedfate19.png" },
    Smeech: { name: "Smeech", cost: 7, icon: "/assets/champions/da_smeech19.png" },
    Sona: { name: "Sona", cost: 7, icon: "/assets/champions/da_sona19.png" },
    Qiyana: { name: "Qiyana", cost: 5, icon: "/assets/champions/da_qiyana19.png" },
    Swain: { name: "Swain", cost: 3, icon: "/assets/champions/da_swain19.png" },
    Ziggs: { name: "Ziggs", cost: 1, icon: "/assets/champions/da_ziggs19.png" },
    Bard: { name: "Bard", cost: 3, icon: "/assets/champions/da_bard19.png" },
    Jax: { name: "Jax", cost: 2, icon: "/assets/champions/da_jax19.png" }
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
    id: "19.2",
    version: "19.2",
    status: "pbe",
    date: "2026-12-15 / 16",
    baseline: "19.1c",
    heroIcons: [
      "/assets/champions/da_twistedfate19.png",
      "/assets/champions/da_drmundo19.png",
      "/assets/champions/da_seraphineindie19.png",
      "/assets/champions/da_ekko19.png",
      "/assets/traits/da_arcanist19.png"
    ],
    stats: { traits: 7, champions: "16 verified / ~29 PBE", augments: "50+", items: "~12" },
    tags: ["PBE Preview", "Balance", "Set 19"],
    en: {
      title: "Patch 19.2 — First Major Set 19 Balance Pass",
      summary: "Major tuning across 7 traits, ~29 champions, 50+ augments, and the Superstar encounter ahead of TPC Cup #1. Separated cleanly from 19.1b/19.1c hotfixes.",
      highlights: ["Disco 6 → 5 casts", "Twisted Fate & Arcanist (6) buffs", "Superstar encounter 2 → 3 rounds", "Thresh 320/440/2000 → 340/475/1500"]
    },
    vi: {
      title: "Bản 19.2 — Đợt Cân Bằng Lớn Đầu Tiên Mùa 19",
      summary: "Tinh chỉnh quy mô lớn trên 7 tộc/hệ, ~29 tướng, hơn 50 lõi nâng cấp và Kỳ ngộ Siêu Sao trước thềm TPC Cup #1. Đã tách riêng khỏi các thay đổi đã lên ở 19.1b/19.1c.",
      highlights: ["Disco giảm 6 → 5 lần cast", "Buff Twisted Fate & Pháp Sư (6)", "Kỳ ngộ Siêu Sao 2 → 3 vòng", "Thresh 320/440/2000 → 340/475/1500"]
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
          key: "tr-classical", trait: "Classical", impact: "adjust", bp: "(4) / (6)",
          en: { label: "(4) Heal / (6) Bonus Stats", before: "8% HP / 35%", after: "10% HP / 38%", delta: "+25% / +8.6%" },
          vi: { label: "(4) Hồi máu / (6) Chỉ số cộng thêm", before: "8% Máu / 35%", after: "10% Máu / 38%", delta: "+25% / +8.6%" }
        }
      ],
      champions: {
        "1G": [
          {
            key: "ch-varus", unit: "Varus", impact: "buff",
            changes: [{ en: "Max Mana", vi: "Mana tối đa", before: "30 / 70", after: "30 / 65", delta: "-7.1%" }]
          },
          {
            key: "ch-lillia", unit: "Lillia", impact: "buff",
            changes: [{ en: "Ability Heal", vi: "Hồi máu kỹ năng", before: "305 / 375 / 575", after: "330 / 400 / 600", delta: "+8.2% / +6.7%" }]
          },
          {
            key: "ch-neeko", unit: "Neeko", impact: "buff",
            changes: [{ en: "Ability Damage", vi: "Sát thương kỹ năng", before: "70 / 105 / 155", after: "74 / 110 / 165", delta: "+5.7% / +6.5%" }]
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
            key: "ch-gragas", unit: "Gragas", impact: "nerf",
            changes: [{ en: "Heal / sec AP Ratio", vi: "Hệ số hồi máu/giây (SMPT)", before: "60 / 66 / 74", after: "55 / 60 / 65", delta: "-8.3% / -12.2%" }]
          },
          {
            key: "ch-seraphine", unit: "Seraphine", impact: "nerf",
            changes: [{ en: "Ability Damage", vi: "Sát thương kỹ năng", before: "550 / 825 / 1160", after: "520 / 780 / 1150", delta: "-5.5% / -0.9%" }]
          }
        ],
        "3G": [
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
          }
        ],
        "4G": [
          {
            key: "ch-alistar", unit: "Alistar", impact: "buff",
            changes: [{ en: "Base Armor & MR", vi: "Giáp & Kháng Phép", before: "60", after: "65", delta: "+8.3%" }]
          },
          {
            key: "ch-jinx", unit: "Jinx", impact: "buff",
            changes: [{ en: "Missile Damage (Ability)", vi: "Sát thương mỗi tên lửa (Kỹ năng)", before: "49 / 74", after: "51 / 77", delta: "+4.1%" }]
          },
          {
            key: "ch-kayle", unit: "Kayle", impact: "buff",
            changes: [{ en: "Sword Damage (AP)", vi: "Sát thương mỗi kiếm (SMPT)", before: "45 / 68 / 480", after: "48 / 73 / 480", delta: "+6.7% / +7.4%" }]
          },
          {
            key: "ch-thresh", unit: "Thresh", impact: "adjust",
            changes: [{ en: "Ability Heal (AP)", vi: "Hồi máu kỹ năng (SMPT)", before: "320 / 440 / 2000", after: "340 / 475 / 1500", delta: "+6.3% / +8% / -25%" }]
          }
        ],
        "5G & 7G": [
          {
            key: "ch-drmundo", unit: "DrMundo", impact: "buff",
            changes: [{ en: "Base Armor & MR", vi: "Giáp & Kháng Phép", before: "60", after: "65", delta: "+8.3%" }]
          },
          {
            key: "ch-tf", unit: "TwistedFate", impact: "buff",
            changes: [{ en: "Ability Damage", vi: "Sát thương kỹ năng", before: "110 / 165", after: "125 / 190", delta: "+13.6% / +15.2%" }]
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
          en: { name: "Arcanist Crown", before: "1 Swain", after: "1 Swain + 1 Ziggs", note: "Easier early Arcanist breakpoint." },
          vi: { name: "Vương Miện Pháp Sư", before: "1 Swain", after: "1 Swain + 1 Ziggs", note: "Dễ kẹp mốc Pháp Sư đầu/giữa trận hơn." }
        },
        {
          key: "aug-swiftstriker", impact: "buff",
          icons: ["/assets/traits/da_swiftstriker19.png", "/assets/champions/da_bard19.png", "/assets/champions/da_jax19.png"],
          en: { name: "Swiftstriker Crown", before: "1 Bard", after: "1 Bard + 1 Jax", note: "Adds frontline synergy immediately." },
          vi: { name: "Vương Miện Tốc Kích", before: "1 Bard", after: "1 Bard + 1 Jax", note: "Thêm tướng tuyến đầu đi kèm." }
        },
        {
          key: "aug-slay", impact: "adjust",
          icons: ["/assets/champions/da_kaisa19.png", "/assets/champions/da_evelynn19.png"],
          en: { name: "100% Chance of Slay", subTag: "New 3-2", before: "Not in pool", after: "Added (Gold 3-2)", note: "New 3-2 Gold augment centered around Kai'Sa & Evelynn; Superstar Power disabled." },
          vi: { name: "100% Chance of Slay", subTag: "Lõi mới", before: "Chưa có", after: "Thêm mới (Vàng 3-2)", note: "Lõi mới xoay quanh Kai'Sa & Evelynn; lõi Sức Mạnh Siêu Sao bị vô hiệu hóa." }
        }
      ],
      items: {
        icons: [
          "/assets/items/da_nashorstooth.png",
          "/assets/items/da_dragonsclaw.png",
          "/assets/items/da_artifact_seekersarmguard.png",
          "/assets/items/da_artifact_blightingjewel.png",
          "/assets/items/da_crownguardradiant.png"
        ],
        en: "~12 PBE adjustments across standard, Artifact, and Radiant items (including Nashor's Tooth, Dragon's Claw, Seeker's Armguard, Blighting Jewel, and Radiant Crownguard — awaiting final Riot release numbers).",
        vi: "Ghi nhận ~12 điều chỉnh trên PBE cho trang bị thường, Tạo Tác và Ánh Sáng (gồm Nanh Nashor, Vuốt Rồng, Giáp Tay Seeker, Đá Hắc Hóa, Vương Miện Hoàng Gia Ánh Sáng — đang chờ số liệu chốt khi lên Live)."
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
          { tier: "Light Tuning (< 6–8%)", text: "Varus, Lillia, Neeko, Camille, Jinx, Kayle (+6.7–7.4% sword dmg), and Seraphine (-5.5% early damage, still solid tempo)." },
          { tier: "Trait & Frontline Amplification", text: "Alistar, Dr. Mundo (+8.3% Armor/MR), K'Sante, and Ekko (+16.7% reversal) strengthen Stage 4–5 frontlines while Gragas & Braum stun nerfs ease early stall." },
          { tier: "Breakpoint Shifts (≥ 12–15%)", text: "Disco (6 → 5 casts) is a major tempo breakpoint; Twisted Fate (+13.6–15.2%) & Heartsteel (7) (+16.7%) raise Fast 8/9 ceilings." },
          { tier: "Indirect Meta Shift", text: "Slower Superstar encounter (2 → 3 rounds) + Seraphine nerf ease Stage 2–3 HP pressure, giving Fast 8/9 comps more breathing room." }
        ],
        vi: [
          { tier: "Tinh chỉnh nhẹ (< 6–8%)", text: "Varus, Lillia, Neeko, Camille, Jinx, Kayle (+6.7–7.4% ST kiếm) và Seraphine (mất ~5.5% sát thương đầu trận, vẫn giữ nhịp tốt)." },
          { tier: "Khuếch đại Tộc/Hệ & Tuyến đầu", text: "Alistar, Dr. Mundo (+8.3% Giáp/Kháng Phép), K'Sante và Ekko (+16.7% tua ngược) giúp dàn chắn Cấp 8–9 cứng hơn; trong khi Gragas & Braum (choáng 1.5s → 1.0s) bị kìm bớt đầu/giữa trận." },
          { tier: "Đột biến Điểm gãy (≥ 12–15%)", text: "Disco (6 → 5 lần cast) đổi hẳn nhịp kích Cơn Sốt; Twisted Fate (+13.6–15.2%) & Heartsteel (7) (+16.7%) nâng trần Fast 8/9." },
          { tier: "Dịch chuyển gián tiếp", text: "Kỳ ngộ Siêu Sao chậm lại (2 → 3 vòng) + Seraphine giảm sát thương giúp giảm áp lực máu Stage 2–3, mở đường cho bài Fast 8/9." }
        ]
      },
      editorial: {
        en: {
          kicker: "EDITOR'S META OUTLOOK",
          title: "Comps Poised to Comeback & Rise in 19.2",
          intro: "With early Stage 2–3 pressure eased (Superstar encounter 2 → 3 rounds, Seraphine & Gragas nerfs) and major buffs hitting 4–5 cost AP/AD flex lines, these compositions stand to gain the most ground:",
          picks: [
            {
              comps: [
                { slug: "set-19-r-and-b-arcanist" },
                { slug: "set-19-rock-idol" },
                { slug: "set-19-draven-kaisa" }
              ],
              name: "R&B Arcanist / Twisted Fate Flex",
              badge: "COMEBACK",
              badgeCls: "pn-pick-comeback",
              icons: ["/assets/champions/da_twistedfate19.png", "/assets/champions/da_ahri19.png", "/assets/champions/da_ekko19.png", "/assets/traits/da_arcanist19.png"],
              reason: "Arcanist (6) jumps to 35%/80% AP, Ekko (+16.7% reversal) & Alistar (+8.3% Armor/MR) reinforce the frontline, and Twisted Fate (+13.6–15.2% dmg) becomes a premier Level 8–9 AP cap across R&B Arcanist and TF flex lines. Note: Build Ionic Spark or Void Staff since Arcanist shells lack innate Shred."
            },
            {
              comps: [
                { slug: "set-19-renata-guards" },
                { slug: "set-19-classic-rock" }
              ],
              name: "Renata Guards & Classical Reroll",
              badge: "RISING",
              badgeCls: "pn-pick-rising",
              icons: ["/assets/champions/da_renataglasc19.png", "/assets/champions/da_lillia19.png", "/assets/champions/da_ksante19.png", "/assets/traits/da_virtuosos19.png"],
              reason: "Simultaneous buffs to Renata Glasc (+9.4% Toxin dmg), Lillia (+8.2% heal), K'Sante (+9.1% shield), Varus mana (70 → 65), Thresh 1★/2★ heal, and Classical (4)/(6) push both Renata Guards and Classic Rock into steady Top 4 contention. Needs Burn/Wound (Sunfire/Morello) to close out fights."
            },
            {
              comps: [
                { slug: "set-19-ionic-spazz" },
                { slug: "set-19-ionic-spark" }
              ],
              name: "Jazz Jinx / Hitmaker (4)",
              badge: "RISING",
              badgeCls: "pn-pick-rising",
              icons: ["/assets/champions/da_jinx19.png", "/assets/champions/da_drmundo19.png", "/assets/traits/da_hitmaker19.png"],
              reason: "Hitmaker (4) climbs from 40% → 45% AD alongside Jinx missile damage buffs (49/74 → 51/77 per rocket) and Dr. Mundo / Alistar frontline buffs, rewarding clean AD item slams into Fast 8 across Jinx Hitmaker variants."
            },
            {
              comps: [
                { slug: "set-19-jazz-pentakill" },
                { slug: "set-19-ap-juggs-kayle" },
                { slug: "set-19-pentakayle" }
              ],
              name: "Kayle Carry Lines (Pentakill / Swiftstriker)",
              badge: "RISING",
              badgeCls: "pn-pick-rising",
              icons: ["/assets/champions/da_kayle19.png", "/assets/traits/da_pentakill19.png", "/assets/traits/da_swiftstriker19.png", "/assets/champions/da_alistar19.png"],
              reason: "Kayle gains per-sword magic damage (45/68 → 48/73, +6.7–7.4%), synergizing with the Swiftstriker Crown buff (+Jax), Alistar/Ekko frontline buffs, and 19.1c Pentakill buffs. Lucky Kayle, AP Juggs (Kayle), and PentaKayle all spike harder in Stage 4–5."
            },
            {
              comps: [
                { slug: "set-19-heartsteel" },
                { slug: "set-19-gu-damage" },
                { slug: "set-19-senna-steel" },
                { slug: "set-19-sad-senna" }
              ],
              name: "Heartsteel (7) & True Damage Cashout",
              badge: "HIGH CAP",
              badgeCls: "pn-pick-cap",
              icons: ["/assets/traits/da_heartsteel19.png", "/assets/traits/da_truedamage19.png", "/assets/champions/da_ekko19.png"],
              reason: "Heartsteel (7) reward multiplier (120% → 140%) plus K'Sante shield buff and True Damage Side B (3) (+10% bling on loss, half bling lost on win) make all cashout and True Damage/Heartsteel hybrid lines (Heartsteel, True Damage Cashout, Senna Steel, Sad Senna) far less punishing."
            },
            {
              comps: [
                { slug: "set-19-jhin-flex" },
                { slug: "set-19-sona-max-cap" }
              ],
              name: "Fast 8/9 Disco & 5-Cost Cap",
              badge: "COMEBACK",
              badgeCls: "pn-pick-comeback",
              icons: ["/assets/traits/da_nunu19_uniquetrait.png", "/assets/champions/da_twistedfate19.png", "/assets/champions/da_drmundo19.png"],
              reason: "Disco dropping from 6 → 5 casts is a massive tempo breakpoint. Combined with slower Superstar tempo and Dr. Mundo / Twisted Fate buffs, greedy Fast 8/9 boards can stabilize reliably."
            }
          ]
        },
        vi: {
          kicker: "NHẬN ĐỊNH TỪ BIÊN TẬP VIÊN",
          title: "Các Đội Hình Sẽ Comeback & Được Ưa Chuộng Ở 19.2",
          intro: "Khi áp lực máu đầu trận giảm nhiệt (Kỳ ngộ Siêu Sao 2 → 3 vòng, Seraphine & Gragas bị nerf) và loạt buff đổ dồn vào các khung 4–5 vàng lẫn tộc/hệ đánh late, dưới đây là những đội hình hưởng lợi rõ rệt nhất:",
          picks: [
            {
              comps: [
                { slug: "set-19-r-and-b-arcanist" },
                { slug: "set-19-rock-idol" },
                { slug: "set-19-draven-kaisa" }
              ],
              name: "Pháp Sư (R&B Arcanist) & Twisted Fate Flex",
              badge: "COMEBACK",
              badgeCls: "pn-pick-comeback",
              icons: ["/assets/champions/da_twistedfate19.png", "/assets/champions/da_ahri19.png", "/assets/champions/da_ekko19.png", "/assets/traits/da_arcanist19.png"],
              reason: "Pháp Sư (6) nhảy lên 35%/80% SMPT, tuyến đầu Ekko (+16.7% tua ngược) & Alistar (+8.3% Giáp/KP) cứng hơn, còn Twisted Fate (+13.6–15.2% ST) trở thành chủ lực Cấp 8–9 cực uy tín cho cả R&B Arcanist lẫn các bài flex TF. Lưu ý: Khung Pháp Sư thiếu Shred nội tại nên cần ghép Nỏ Sét hoặc Trượng Hư Vô."
            },
            {
              comps: [
                { slug: "set-19-renata-guards" },
                { slug: "set-19-classic-rock" }
              ],
              name: "Renata Vệ Sĩ & Cổ Điển Reroll",
              badge: "ĐANG LÊN",
              badgeCls: "pn-pick-rising",
              icons: ["/assets/champions/da_renataglasc19.png", "/assets/champions/da_lillia19.png", "/assets/champions/da_ksante19.png", "/assets/traits/da_virtuosos19.png"],
              reason: "Cả bộ khung đều được buff đồng loạt: Renata (+9.4% ST độc), Lillia (+8.2% hồi máu), K'Sante (+9.1% lá chắn), Varus giảm mana (70 → 65), Thresh 1★/2★ và Cổ Điển (4)/(6) — kéo mạnh cả Renata Vệ Sĩ lẫn Classic Rock. Dễ giữ Top 4 ổn định nếu ghép đủ Giảm Hồi Máu (Giáp Lửa/Quỷ Thư)."
            },
            {
              comps: [
                { slug: "set-19-ionic-spazz" },
                { slug: "set-19-ionic-spark" }
              ],
              name: "Jazz Jinx / Hitmaker (4)",
              badge: "ĐANG LÊN",
              badgeCls: "pn-pick-rising",
              icons: ["/assets/champions/da_jinx19.png", "/assets/champions/da_drmundo19.png", "/assets/traits/da_hitmaker19.png"],
              reason: "Hitmaker (4) tăng 40% → 45% SMCK đi kèm buff sát thương tên lửa kỹ năng cho Jinx (49/74 → 51/77 mỗi quả) và dàn tank Mundo / Alistar, giúp các biến thể Jinx Hitmaker slam đồ AD sớm lên Cấp 8 mượt hơn."
            },
            {
              comps: [
                { slug: "set-19-jazz-pentakill" },
                { slug: "set-19-ap-juggs-kayle" },
                { slug: "set-19-pentakayle" }
              ],
              name: "Khung Kayle (Pentakill / Đấu Sĩ / Tốc Kích)",
              badge: "ĐANG LÊN",
              badgeCls: "pn-pick-rising",
              icons: ["/assets/champions/da_kayle19.png", "/assets/traits/da_pentakill19.png", "/assets/traits/da_swiftstriker19.png", "/assets/champions/da_alistar19.png"],
              reason: "Kayle được tăng sát thương mỗi thanh kiếm (45/68 → 48/73, +6.7–7.4%), cộng hưởng trực tiếp với buff Vương Miện Tốc Kích (+Jax), Alistar/Ekko tuyến đầu và buff Pentakill từ 19.1c. Cả Lucky Kayle, AP Juggs (Kayle) lẫn PentaKayle đều hưởng lợi rõ ở Stage 4–5."
            },
            {
              comps: [
                { slug: "set-19-heartsteel" },
                { slug: "set-19-gu-damage" },
                { slug: "set-19-senna-steel" },
                { slug: "set-19-sad-senna" }
              ],
              name: "Heartsteel (7) & True Damage Nổ Hũ",
              badge: "TRẦN CAO",
              badgeCls: "pn-pick-cap",
              icons: ["/assets/traits/da_heartsteel19.png", "/assets/traits/da_truedamage19.png", "/assets/champions/da_ekko19.png"],
              reason: "Heartsteel (7) tăng hệ số thưởng 120% → 140% cùng buff K'Sante và True Damage Mặt B (3) (+Hào Nhoáng khi thua, giảm nửa lượng mất khi thắng) giúp toàn bộ nhánh đánh chuỗi thua nổ hũ và lai True Damage/Heartsteel (Heartsteel, True Damage Nổ Hũ, Senna Steel, Sad Senna) lật kèo ít rủi ro hơn."
            },
            {
              comps: [
                { slug: "set-19-jhin-flex" },
                { slug: "set-19-sona-max-cap" }
              ],
              name: "Fast 8/9 Disco & Khung 5 Vàng",
              badge: "COMEBACK",
              badgeCls: "pn-pick-comeback",
              icons: ["/assets/traits/da_nunu19_uniquetrait.png", "/assets/champions/da_twistedfate19.png", "/assets/champions/da_drmundo19.png"],
              reason: "Disco giảm từ 6 → 5 lần tung chiêu là điểm gãy nhịp độ rất lớn. Cộng hưởng với việc Siêu Sao chậm lại và Mundo / TF được buff, các bài Fast 8/9 tham lam sẽ dễ sống sót tới ngưỡng sức mạnh."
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
