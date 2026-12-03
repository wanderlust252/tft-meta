# 🎵 TFT Mùa 19: Prismatic Tour — AI Meta & Companion System

Hệ thống nghiên cứu, thu thập dữ liệu đa nguồn và phân tích AI thực chiến dành riêng cho **Teamfight Tactics (TFT) Set 19: Prismatic Tour** (Khởi chạy PBE: `17/11/2026` | Live Patch 19.1: `01-02/12/2026`).

---

## 📂 Cấu trúc Kho tri thức & Dữ liệu hiện tại

1. **[docs/01-overview-and-mechanics.md](docs/01-overview-and-mechanics.md)**
   - Tổng quan chủ đề Lễ hội Âm nhạc Toàn cầu (*Prismatic Tour* — hậu duệ tinh thần của *Set 10: Remix Rumble* kết hợp cơ chế *Unlocks* của *Lore & Legends*).
   - Cơ chế cốt lõi: **Unlocks (32/94 tướng khóa đầu trận)**, **7-Cost Headliners (bỏ bậc 6 vàng)**, **Prismatic Quests** (không còn phụ thuộc vào ghép Ấn để lên mốc Kim Cương), và **Dynamic Music Layering**.
2. **[docs/02-traits-bands-and-classes.md](docs/02-traits-bands-and-classes.md)**
   - Phân tích chi tiết **14 Bands (Tộc/Nhóm nhạc)**, **14 Classes (Hệ)**, và **19 Unique Traits (Tộc/Hệ độc quyền 1 tướng)**.
   - Cơ chế vận hành đặc biệt của từng nhóm nhạc: *K/DA* (đếm tổng cấp sao thay vì số tướng), *True Damage* (đổi mặt đĩa A-Side thắng / B-Side thua tích Bling), *Heartsteel* (chọn Bias), *Illbeats* (bàn Mixer chia chỉ số Decibels), *Beach Pop* (nhạc cụ đặt trên sân), *Collab* (xoay tua tướng mỗi trận).
3. **[docs/03-champions-and-unlock-quests.md](docs/03-champions-and-unlock-quests.md)**
   - Danh sách toàn bộ **94 tướng** chia theo các bậc: 1 Vàng (15 tướng), 2 Vàng (18 tướng), 3 Vàng (16 tướng), 4 Vàng (22 tướng), 5 Vàng (19 tướng: 8 mở sẵn + 11 khóa) và 7 Vàng (4 tướng khóa).
   - Bảng tra cứu nhanh toàn bộ **32 Nhiệm vụ Mở khóa (Unlock Quests)** kèm yêu cầu Cấp độ Linh thú (Player Level) và mẹo tối ưu tempo mở khóa.
4. **[docs/04-items-emblems-and-augments.md](docs/04-items-emblems-and-augments.md)**
   - Hệ thống **Ấn (Emblems)** chia đôi giữa **Spatula (Xẻng Vàng -> Tộc/Bands)** và **Frying Pan (Chảo Vàng -> Hệ/Classes)**.
   - Cập nhật **Rework Trang bị cốt lõi** (*Crownguard* thuần chống chịu, *Rabadon's Deathcap* đại trùng tu sát thương phép, *Blue Buff* tối ưu năng lượng).
   - Cơ chế **>350 Lõi Nâng Cấp (Augments)**, đặc biệt là nhóm **Prismatic Tour Quest Augments**.
5. **[docs/05-meta-comps-and-ai-roadmap.md](docs/05-meta-comps-and-ai-roadmap.md)**
   - Phân tích 10 đội hình Meta S-Tier/A-Tier đầu mùa (Cập nhật PBE 11/24–11/25 -> Patch 19.1): *Hype Train (Hyperpop Reroll)*, *Nine at the Disco (K/DA Star-Level Reroll)*, *Classical Carnage & Jazz (Jhin/Vladimir -> Smeech 7G)*, *Ionic Icons (Fast 8/9 Jinx & Gwen)*, *Malzart / Prodigy Masterclass (Malzahar -> Baron Nashor 7G)*, *Lasers After Midnight (5 Swiftstriker Zeri & Kayle)*, *Heartsteel Aphelios*, *Beach Pop Renegade Graves*.
   - Kiến trúc kỹ thuật cho hệ thống AI & Data Pipeline của repo này (Data Scrapers, Unlock Quest Optimizer, In-game Decision Engine).
6. **[docs/06-early-def-augments-and-comp-guides.md](docs/06-early-def-augments-and-comp-guides.md)**
   - Cẩm nang thực chiến **5 Form Def đầu trận (Stage 2–3)**, **Ma trận Lõi -> Bài đấu** (5 Lõi *Prismatic Tour*, 7 Lõi *Hero Augments*, Lõi Kinh tế exploit mở khóa 5G-7G) và lộ trình xoay bài.
7. **[docs/07-reward-milestones-and-loot-tables.md](docs/07-reward-milestones-and-loot-tables.md)**
   - Bách khoa toàn thư **100% các cơ chế Mốc Quà & Bảng Nổ Hũ (Loot Tables)**: *True Damage (Bling Tier 0–11)*, *Hyperpop (16 mốc Hype từ 5 đến 3000+)*, *8-Bit Miss Fortune (8 mốc High Score)*, *Tango Twisted Fate (Wildcard Cortado & 3 Easter Eggs)*, *Indie Seraphine (Subscriber Rewards)*, *Ionic Spark (Fan Gifts)*, *K/DA (7 bài hát theo sao)*, *Manager/Composer*, *Lõi Mốc Quà (Prismatic Tour, Cheat Code, Booster Box, 7 Lõi Mảnh Đồ)* và *Kỳ Ngộ Braum Beat Drop (Mốc 40 HP)*.
8. **[data/set19_schema.json](data/set19_schema.json)**, **[data/meta_playbooks.json](data/meta_playbooks.json)** & **[data/reward_milestones.json](data/reward_milestones.json)**
   - Cơ sở dữ liệu JSON chuẩn hóa toàn bộ thông số Tộc/Hệ, 94 Tướng, 32 Điều kiện Unlock, 5 Form Def, 7 Bài Meta, Ma trận Lõi và Toàn bộ Bảng Mốc Quà / Xác suất Nổ Hũ.

---

## ⚡ Cách sử dụng Trợ lý AI Thực chiến (`assistant/tft19_cli.py`)

```bash
# 1. Ghi lại snapshot Meta PBE có sẵn trong repo
python3 scrapers/meta_aggregator.py

# 2. Xem đội hình và số liệu tham khảo từ snapshot PBE có sẵn
python3 assistant/tft19_cli.py meta

# 3. Xem 5 Form Def giữ máu & kích mở khóa sớm ở Stage 2 - Stage 3
python3 assistant/tft19_cli.py def

# 4. Nhập tình huống đầu trận (Lõi 2-1, Đồ, Tướng đang có, Tướng Collab) để AI lên phác đồ đánh
python3 assistant/tft19_cli.py advise --augment "Ionic Spark" --items "Guinsoo,Crownguard" --units "Annie,Elise,Varus" --collab "Karthus,Yuumi"

# 5. Xem lộ trình Mở khóa & Danh sách "CẤM MỞ KHÓA" (tránh làm bẩn bể tướng) cho 1 bài/tướng cụ thể
python3 assistant/tft19_cli.py unlock "Jinx"

# 6. Tính toán lợi thế xác suất Roll khi kiểm soát số tướng mở khóa ở bậc 4 vàng / 5 vàng
python3 assistant/tft19_cli.py odds --cost 4 --level 8 --unlocked 1

# 7. Tra cứu toàn bộ các cơ chế Mốc Quà & Bảng Nổ Hũ (Loot Tables & Milestones)
python3 assistant/tft19_cli.py loot
python3 assistant/tft19_cli.py loot -q "True Damage"

# 8. Sinh mã Team Planner Set 19 (02...TFTSet19) để copy dán thẳng vào client TFT
python3 assistant/tft19_cli.py code --all
python3 assistant/tft19_cli.py code "Smeech"
python3 assistant/tft19_cli.py code --units "Jhin,Thresh,Vladimir,Smeech,Lucian,Bard,Galio,Swain,Camille"
# 9. Phân tích lịch sử đấu gần nhất qua Riot API / Local LCU Client
python3 assistant/tft19_cli.py history --count 1

# 10. Cào dữ liệu live theo từng nguồn (nhắc nguồn nào cào nguồn đó)
python3 assistant/tft19_cli.py scrape --source tftacademy
python3 assistant/tft19_cli.py scrape --source metatft
python3 assistant/tft19_cli.py scrape --source coachingtft
python3 assistant/tft19_cli.py scrape --source datatft
```

## 📦 Catalog dữ liệu Set 19 (`data/pbe_19.1.0.json`)

Snapshot [PBE 19.1.0](data/pbe_19.1.0.json) dùng build `19.1.0.3BD505DA.u4b91b546` do TFTraits công bố, gồm 94 tướng, 50 tộc/hệ, 150 bản ghi đồ và 368 bản ghi lõi, dùng để tra cứu Team Planner code và ánh xạ ID từ Riot API. Có thể tải lại nếu build nguồn còn được phục vụ ([Nguồn PBE](https://www.tftraits.com/set19/)):

```bash
python3 scrapers/import_set19_pbe.py --build 19.1.0.3BD505DA.u4b91b546
```
