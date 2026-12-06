# 09. Cẩm Nang Tư Duy Sáng Tạo Trang Bị: Tạo Tác (Ornn), Đồ Thường & Đồ Ánh Sáng — TFT Set 19

> **Phiên bản dữ liệu:** Patch `19.1.0` | **Nguồn đối chiếu:** `data/pbe_19.1.0.json` (33 Tạo Tác, 39 Đồ ghép thường, 36 Đồ Ánh Sáng, 94 tướng), `data/scraped_datatft.json`, `data/scraped_metatft.json`, `data/scraped_tftacademy.json`.
>
> **Minh bạch nguồn:** Các chỉ số trang bị, kỹ năng tướng và tương tác bug/cơ chế là **Observed** từ dữ liệu game & DataTFT. Các lối lên đồ phá cách và đánh giá chiến thuật là **Suy luận chiến thuật** theo nguyên tắc *First-Principles Itemization* trong `AGENTS.md` (Mục 6).

---

## Mục Lục
1. [Các Điểm Gãy Cơ Chế Patch 19.1 (Nền tảng để sáng tạo)](#1-các-điểm-gãy-cơ-chế-patch-191)
2. [Ma Trận Toàn Bộ 7 Lõi Anh Hùng (Hero Augments) × Tạo Tác Ornn](#2-ma-trận-toàn-bộ-7-lõi-anh-hùng-hero-augments--tạo-tác-ornn)
3. [Cẩm Nang Toàn Diện: Kính Nhắm Ma Pháp (`Horizon Focus`)](#3-cẩm-nang-toàn-diện-kính-nhắm-ma-pháp-horizon-focus)
4. [Cẩm Nang Toàn Diện: Kính Nhắm Thiện Xạ (`Sniper's Focus`)](#4-cẩm-nang-toàn-diện-kính-nhắm-thiện-xạ-snipers-focus)
5. [Lối Lên Đồ Sáng Tạo Theo Chuyển Hóa & Nhân Tổng Chỉ Số](#5-lối-lên-đồ-sáng-tạo-theo-chuyển-hóa--nhân-tổng-chỉ-số)
6. [Vòng Lặp Cộng Hưởng Đa Đồ (Ornn × Ornn & Đồ Thường Phá Chuẩn)](#6-vòng-lặp-cộng-hưởng-đa-đồ-ornn--ornn--đồ-thường-phá-chuẩn)
7. [Nhóm Tạo Tác Snowball & In Tiền Sớm (Stage 2–3)](#7-nhóm-tạo-tác-snowball--in-tiền-sớm-stage-23)
8. [Top Đồ Ánh Sáng (`Radiant Items`) Đột Biến Chỉ Số Nhất Patch 19.1](#8-top-đồ-ánh-sáng-radiant-items-đột-biến-chỉ-số-nhất-patch-191)
9. [Quy Trình 4 Bước Tự Sáng Tạo & Thích Ứng Khi Đổi Patch](#9-quy-trình-4-bước-tự-sáng-tạo--thích-ứng-khi-đổi-patch)

---

## 1. Các Điểm Gãy Cơ Chế Patch 19.1
*(Observed từ `data/pbe_19.1.0.json` & `data/scraped_datatft.json`)*

| Trang bị | Cơ chế thực tế Patch 19.1 | Hệ quả sáng tạo |
| :--- | :--- | :--- |
| **Nanh Nashor (`Nashor's Tooth`)** | `+2 Mana/đòn`, **`+2 Mana thêm khi Chí Mạng` (= +4 Mana/đòn)**, `+20% Crit`, `+10% AS`, `+15% AP` | Biến thành **động cơ Crit-Mana** khi ghép đủ 100% Crit (`JG + Striker's Flail`), thay thế hoàn hảo Shojin. |
| **Chùy Xuyên Phá (`Striker's Flail`)** | `+20% Crit`, `+10% AS`, `+10%` DA gốc + tối đa `+20%` cộng dồn = **`30% Damage Amp`** (đã fix bug stack nhiều cái) | Vừa cấp Crit cho vòng lặp Nashor, vừa cấp nguồn Damage Amp cao nhất đồ thường. |
| **Mũ Phù Thủy (`Rabadon`) & Kiếm Tử Thần (`Deathblade`)** | `+60% AP/AD` **+ hệ số nhân tổng `×1.15`** (`APMultiplier` / `ADMultiplier: 1.15`) | Cực mạnh khi đi cùng nguồn chuyển hóa/tích lũy chỉ số lớn (`Sona`, `Jhin`, `Archangel`, `Cappa Juice`, `Seeker's`). |
| **Vương Miện Hoàng Gia (`Crownguard`)** | Khiên `20% Max HP` + **`+25% hiệu lực Hồi máu & Lá chắn`** (`Prismatic`: `30%` khiên + `+50%` hiệu lực) | Kích hoạt vòng lặp hàm mũ với `Forbidden Idol`, `Garen`, `Sterak's Gage`, `Protector's Vow`, `Spirit Visage`. |
| **Mũ Thích Nghi (`Adaptive Helm`)** | `+3 Mana/s` + **`+15%` Mana từ MỌI nguồn** (`Radiant`: `+6 Mana/s` + `+30%` mọi nguồn) | Nhân cả mana nội tại không cần đánh thường (`Sona`, `Blue Buff`, `Eternal Pact`, `Sniper's Focus`). |
| **Cặp `Aegis of Dawn` + `Aegis of Dusk`** | Khi dùng chung, chu kỳ cướp Giáp/MR giảm từ **`2.5s` -> `1.25s`** (tốc độ gấp đôi!) | Phá vỡ định kiến không ghép 2 đồ tank Ornn lên cùng 1 tướng. |
| **Xương Cá (`Fishbones`)** | **`+2 tầm đánh`**, `+25% AS`, `+25% AD`, bắn ngẫu nhiên trong tầm | Phá điểm mù 3 ô của `Sniper's Focus` và biến đấu sĩ cận chiến thành xạ thủ ám sát tuyến sau. |
| **`Blighting Jewel` + `Void Staff` / `Ionic Spark`** | Trên TFT PC, **`% Shred` tính TRƯỚC, `Flat Shred` (-3 MR/hit) tính SAU** (DataTFT) | Phá luật "không stack xuyên kháng": giúp kéo MR địch về `0` nhanh hơn ~30% để kích in `+2 Mana/hit` vô hạn. |

---

## 2. Ma Trận Toàn Bộ 7 Lõi Anh Hùng (Hero Augments) × Tạo Tác Ornn

Set 19 có đúng **7 Lõi Anh Hùng** (chỉ xuất hiện ở vòng `2-1`), mỗi lõi viết lại hoàn toàn bộ kỹ năng tướng 1–2 vàng -> mở ra các tương tác Tạo Tác mà bộ kỹ năng gốc không có:

### 2.1. **Annie** — Lõi `Tibbers! I Can't See the Stage` (2G Vàng)
> *Cơ chế lõi:* Nhận Annie & mở khóa Tibbers. Annie trở thành Pháp sư và **nhảy lên cưỡi lưng Tibbers** đầu trận (không thể bị chọn làm mục tiêu khi Tibbers còn sống).

| Combo Tạo Tác / Đồ | Cơ chế cộng hưởng | 2 Slot thường bổ trợ & Lưu ý |
| :--- | :--- | :--- |
| **`Eternal Pact` (Giao Ước Vĩnh Cửu)** trên Annie *(+ `Forbidden Idol` trên Tibbers)* | Tibbers là đồng minh **Máu cao nhất sân** -> `Eternal Pact` tự liên kết thẳng với Tibbers. Khi Tibbers sống: mỗi 6s Annie bơm **khiên `200% AP`** cho Tibbers (nếu Tibbers cầm `Forbidden Idol`, 40% khiên đó thành Máu tối đa vĩnh viễn!) + mỗi lần Tibbers cast, Annie hồi `+10 Mana`. Khi Tibbers ngã xuống: Annie vừa đáp đất lập tức nhận **`+10 Mana/s` + `+40% AP`** dọn bàn! | `Jeweled Gauntlet` + `Rabadon` (tăng AP tối đa để vừa to sát thương vừa dày khiên 200% AP cho Tibbers). |
| **`Talisman of Ascension` (Bùa Thăng Hoa)** trên Annie | Nhờ cưỡi trên lưng Tibbers an toàn tuyệt đối đầu trận, Annie gần như **100% sống qua mốc `22 giây`** để nhận **`×2 HP` + `+120% Damage Amp`**. | `Spear of Shojin` / `Blue Buff` + `Hextech Gunblade` (hồi máu ngược cho Tibbers kéo dài giao tranh qua 22s). |
| **`Sniper's Focus` (Kính Nhắm Thiện Xạ)** | Đứng trên lưng Tibbers phóng kỹ năng vào tuyến sau địch `>= 4 ô` nhận `+40% Damage Amp` + `+3 Mana/s`. | `Jeweled Gauntlet` + `Hextech Gunblade` / `Rabadon`. |
| **`Blighting Jewel` / `Dawncore` / `Manazane`** | Xả chiêu liên thanh khi Tibbers giữ chân dàn chắn; `Manazane` nổ 110 mana ngay sau chiêu đầu. | `Jeweled Gauntlet` + `Hextech Gunblade`. |
| **`Cappa Juice`** | Annie khó chết nhất sàn (do cưỡi Tibbers) -> cực kỳ ít bị mất `20%` stack khi chết, tích AD/AP snowball từ Stage 2 đến cuối trận. | `Spear of Shojin` + `Jeweled Gauntlet`. |

---

### 2.2. **Elise** — Lõi `Bite Marks` (1G Bạc)
> *Cơ chế lõi:* Elise thành Sát Thủ Phép, cắn đơn mục tiêu cực đau (tăng mạnh lên Tank). **Nếu hạ gục mục tiêu**, bay lên trời (không thể bị chọn mục tiêu) rồi rơi xuống cắn tiếp kẻ địch thấp máu nhất trong 4 ô.

| Combo Tạo Tác / Đồ | Cơ chế cộng hưởng | 2 Slot thường bổ trợ & Lưu ý |
| :--- | :--- | :--- |
| **`Luden's Tempest` (Bão Tố Luden)** | **Chuỗi Domino Quét Bàn:** Cú cắn đơn mục tiêu cực đau (đặc biệt lên Tank) tạo lượng sát thương dư thừa lớn -> `Luden` nổ **`100% Overkill + 130`** sang 2 kẻ địch gần nhất làm tụt máu chúng -> Elise bay lên trời đáp xuống đúng kẻ địch thấp máu đó -> cắn chết tiếp -> lại nổ `Luden` liên hoàn trong trạng thái bất tử trên không! | `Jeweled Gauntlet` + `Rabadon` / `Hand of Justice` (tối đa hóa sát thương dứt điểm 1 phát để kích chuỗi reset). |
| **`Seeker's Armguard` (Giáp Tay Seeker)** | Mỗi pha cắn hạ gục cộng **`+20 Giáp, +20 MR, +20% AP`** + `20% Omnivamp` -> Elise càng cắn nhiều càng bất tử và càng dễ 1-shot mục tiêu kế tiếp. | `Jeweled Gauntlet` + `Hand of Justice` / `Crownguard`. |
| **`Zhonya's Paradox` / `Death's Defiance`** | Kết hợp thời gian bất tử trên không của `Bite Marks` + 3 giây bất tử của `Zhonya` (hoặc giảm sốc 50% của `Death's Defiance`) để sống sót chờ cú cắn reset tiếp theo. | `Jeweled Gauntlet` + `Hand of Justice`. |
| **`Lich Bane`** | `Bite Marks` tung chiêu liên tục theo chuỗi hạ gục -> sau mỗi cú cắn đòn đánh kế tiếp nổ `250+` sát thương phép giúp dứt điểm mục tiêu còn ít máu để kích reset. | `Jeweled Gauntlet` + `Hand of Justice`. |
| **`Cappa Juice`** | Sát thủ 1G 3-sao snowball mạng hạ gục từ Stage 2 -> tích cực nhanh chỉ số AD/AP vĩnh viễn. | `Jeweled Gauntlet` + `Hand of Justice`. |

---

### 2.3. **Kennen** — Lõi `He's Electric` (1G Bạc)
> *Cơ chế lõi:* Nội tại **giảm sát thương phẳng nhận vào (scale theo AP)** + **giật điện AOE mỗi giây** lên kẻ địch xung quanh. Lõi biến Kennen thành Sát Thủ Phép và **cộng vĩnh viễn Sát Thương Chuẩn vào kỹ năng mỗi khi hạ gục**.

| Combo Tạo Tác / Đồ | Cơ chế cộng hưởng | 2 Slot thường bổ trợ & Lưu ý |
| :--- | :--- | :--- |
| **`Seeker's Armguard`** | **Vòng lặp Bất Tử:** Mỗi mạng hạ gục/tham gia hạ gục cộng `+20 Giáp/MR` và **`+20% AP`**. AP tăng -> **giảm sát thương phẳng nội tại của Kennen càng tăng** -> đòn đánh thường và DoT của địch gần như đánh `0` sát thương -> Kennen đứng giữa đội hình địch farm Sát Thương Chuẩn vĩnh viễn! | `Ionic Spark` (trừ 30% MR xung quanh) + `Crownguard` / `Hextech Gunblade` / `Rabadon`. |
| **`Blighting Jewel`** | Kennen giật điện AOE **mỗi giây** quanh người -> trừ MR toàn bộ kẻ địch xung quanh siêu tốc, khuếch đại sát thương phép để ăn mạng farm Sát Thương Chuẩn sớm. | `Rabadon` (đẩy AP tăng giảm sát thương phẳng) + `Hand of Justice` / `Bloodthirster`. |
| **`Cappa Juice`** | Cộng vĩnh viễn AP mỗi mạng hạ gục -> đồng bộ 100% với cơ chế farm mạng vĩnh viễn của `He's Electric` (vừa tăng Sát Thương Chuẩn, vừa tăng AP giảm sát thương phẳng). | `Ionic Spark` + `Bloodthirster` / `Hand of Justice`. |
| **`Zhonya's Paradox` / `Void Gauntlet` / `Talisman of Ascension`** | Câu giờ tối đa để vòng giật điện AOE mỗi giây tích sát thương và hạ gục toàn bộ tuyến đầu địch. | `Rabadon` + `Ionic Spark` / `Bloodthirster`. |

---

### 2.4. **Lillia** — Lõi `Dancin' n' Prancin'` (1G Bạc)
> *Cơ chế lõi:* Lillia thành Đấu Sĩ Phép, vừa hồi máu vừa chạy nhún nhảy quanh bàn và gây **sát thương phép cộng dồn theo thời gian (DoT)**.

| Combo Tạo Tác / Đồ | Cơ chế cộng hưởng | 2 Slot thường bổ trợ & Lưu ý |
| :--- | :--- | :--- |
| **`Blighting Jewel`** | DoT sát thương phép liên tục quanh bàn -> kích trừ `3 MR` liên tục và hồi **`+2 Mana`** mỗi `0.5s` (`DOTCooldown: 0.5`) giúp Lillia xả chiêu hồi máu không ngừng. | `Bloodthirster` / `Hextech Gunblade` + `Crownguard` / `Titan's Resolve`. |
| **`Mittens` (Găng Tay Tí Hon)** | Tăng tốc chạy cực lớn (`MovementSpeedIncrease: 1500`), `+65% AS`, `+15% Damage Amp` -> Lillia chạy quanh bàn rải DoT cực nhanh và né kỹ năng định hướng. | `Bloodthirster` + `Jeweled Gauntlet` / `Titan's Resolve`. |
| **`Seeker's Armguard` / `Zhonya's Paradox` / `Death's Defiance`** | Biến đấu sĩ 1G 3-sao thành cỗ máy bất tử càng đánh lâu càng mạnh (cộng hưởng với DoT cộng dồn theo thời gian). | `Bloodthirster` + `Jeweled Gauntlet` / `Archangel's Staff`. |
| **`Talisman of Ascension`** | Lillia tự hồi máu + giảm Damage Amp địch (`Weaken 10%`) -> rất dễ kéo giao tranh qua mốc `22 giây` để hóa khổng lồ `×2 HP` + `+120% Damage Amp`. | `Archangel's Staff` + `Bloodthirster` / `Ionic Spark`. |

---

### 2.5. **Olaf** — Lõi `Axe Crescendo` (1G Bạc)
> *Cơ chế lõi:* Olaf biến thành **Xạ Thủ Tầm Xa (Attack Marksman)**, ném rìu lửa trong 3 đòn đánh kế tiếp; **mỗi lần tung chiêu cộng thêm +1 rìu ném** cho đến hết giao tranh.

| Combo Tạo Tác / Đồ | Cơ chế cộng hưởng | 2 Slot thường bổ trợ & Lưu ý |
| :--- | :--- | :--- |
| **`Flickerblades`** | Nâng cấp hoàn hảo của Guinsoo: cộng dồn cả `AS` (`+4%/đòn`) lẫn `AD/AP` (`+2%` mỗi 3 đòn) để Olaf ném rìu càng về cuối càng nhanh và càng đau. | `Kraken's Fury` + `Infinity Edge` / `Last Whisper`. |
| **`Fishbones` (Xương Cá)** | `+2 tầm đánh`, ném rìu lửa xuyên thẳng tuyến sau địch (bỏ qua dàn tank!). | `Guinsoo's Rageblade` + `Deathblade` / `Infinity Edge`. |
| **`Manazane` / `Dawncore`** | Ép Olaf tung chiêu cực nhanh ngay đầu trận để sớm cộng dồn số lượng rìu ném (`+1` rìu mỗi lần cast). | `Guinsoo's Rageblade` + `Kraken's Fury` / `Deathblade`. |
| **`Sniper's Focus` / `Gambler's Blade` / `Gold Collector`** | `Sniper's Focus` (`+40% DA` + `+3 Mana/s`) giúp vừa ném rìu đau vừa tích số rìu nhanh; `Gambler's Blade`/`Gold Collector` in tiền ở Stage 2–3 để roll Olaf 3-sao sớm. | `Guinsoo's Rageblade` + `Last Whisper` / `Infinity Edge`. |

---

### 2.6. **Renekton** — Lõi `Lifeguard on Duty` (2G Vàng)
> *Cơ chế lõi:* Đầu trận Renekton **ngồi tắm nắng** (không bị đánh, **tích AD mỗi giây**). Khi có đồng minh tụt dưới `60% HP`, Renekton tạo khiên cho họ rồi nhảy vào giao chiến.

| Combo Tạo Tác / Đồ | Cơ chế cộng hưởng | 2 Slot thường bổ trợ & Lưu ý |
| :--- | :--- | :--- |
| **`Talisman of Ascension` (Bùa Thăng Hoa)** | **Khai thác cơ chế Tắm Nắng:** Thời gian ngồi tắm nắng đầu trận vẫn tính vào đồng hồ `22 giây` của `Talisman` mà Renekton không mất 1 giọt máu nào -> chạm mốc `22s` dễ nhất game, nhận `×2 HP` + `+120% Damage Amp` đúng lúc lượng AD tích lũy đã khổng lồ! | `Deathblade` (nhân `×1.15` toàn bộ lượng AD tích được!) + `Bloodthirster` / `Sterak's Gage`. |
| **`Death's Defiance` (Vũ Điệu Tử Thần)** | Vì Renekton tích sẵn AD khổng lồ khi tắm nắng, thứ duy nhất hắn cần lúc nhảy vào là **không bị sốc chết** -> `Death's Defiance` trì hoãn 50% sát thương + `25% Omnivamp` giúp 1v9 cực ổn định. | `Infinity Edge` / `Sterak's Gage` + `Last Whisper` / `Hand of Justice`. |
| **`Silvermere Dawn`** | Sau khi tắm nắng tích AD, `+150% AD` + `30% Omnivamp` + `Stun 0.8s` mỗi đòn biến Renekton thành quái vật 1-shot không thể bị khống chế. | `Sterak's Gage` + `Deathblade` / `Infinity Edge`. |
| **`Hellfire Hatchet` + `Sterak's Gage`** | Nhảy vào giao tranh, tụt dưới 40% HP bật khiên `Sterak` -> duy trì `+90% AS` từ `Hellfire Hatchet` + `20% Omnivamp` + sát thương `3% Max HP`. | `Sterak's Gage` + `Deathblade` / `Quicksilver`. |
| **`Fishbones` / `Rapid Firecannon`** | Nhảy vào xong đứng chém từ tầm xa (2–3 ô), né toàn bộ khống chế tuyến đầu và chặt thẳng tuyến sau. | `Infinity Edge` + `Bloodthirster` / `Hand of Justice`. |

---

### 2.7. **Sett** — Lõi `Punch Line` (1G Bạc)
> *Cơ chế lõi:* Nội tại **tăng `+30% Máu tối đa từ MỌI nguồn`**. Chiêu hồi máu theo HP/AP, đấm liên hoàn tối đa 3 mục tiêu và **kết liễu kẻ địch dưới `14% HP`**, hất văng vào kẻ địch phía sau.

| Combo Tạo Tác / Đồ | Cơ chế cộng hưởng | 2 Slot thường bổ trợ & Lưu ý |
| :--- | :--- | :--- |
| **`Titanic Hydra` / `Hellfire Hatchet`** | Nội tại Sett nhân thêm **`×1.3` toàn bộ Máu** từ Tạo Tác và `Warmog` -> Sett 3-sao dễ đạt 5000–6500 HP -> `Titanic Hydra` (`2% Max HP` lan) hoặc `Hellfire Hatchet` (`3% Max HP` + `1.5% AS` mỗi `1%` máu mất) gây sát thương khổng lồ. | `Warmog's Armor` (`×1.18` HP × `1.3` nội tại Sett!) + `Sterak's Gage` (khiên `40% Max HP`). |
| **`Gold Collector` (Súng Hải Tặc)** | Kết hợp ngưỡng kết liễu **`12%`** + **`14%`** của `Punch Line` để ăn mạng liên tục và in vàng từ Stage 2. | `Sterak's Gage` + `Bloodthirster` / `Infinity Edge`. |
| **`Talisman of Ascension`** | Sau `22 giây` nhân đôi lượng Máu tối đa vốn đã được `+30%` từ nội tại Sett + `+120% Damage Amp`. | `Warmog's Armor` + `Bloodthirster` / `Sterak's Gage`. |
| **`Silvermere Dawn` / `The Indomitable` / `Death's Defiance`** | Biến Sett thành đấu sĩ tuyến đầu miễn khống chế, không thể bị đẩy lùi/sốc chết để tung đấm kết liễu liên tục. | `Sterak's Gage` + `Bloodthirster` / `Titan's Resolve`. |

---

## 3. Cẩm Nang Toàn Diện: Kính Nhắm Ma Pháp (`Horizon Focus`)
> *Thông số Patch 19.1:* `+250 HP`, `+20 Giáp`, `+20 MR`, `+2 Mana/s`. **Khi làm choáng / hất tung kẻ địch, sét đánh gây `30% Máu tối đa` thành sát thương phép.**

### Bảng phân tầng toàn bộ tướng & combo kích hoạt `Horizon Focus`
| Tầng | Tướng / Combo | Cơ chế kích hoạt | 2 Đồ thường đi kèm tối ưu |
| :--- | :--- | :--- | :--- |
| **S+ (Trấn phái)** | **`Amumu (3G)`** | Quăng băng gạc **choáng 4 kẻ địch gần nhất** (`1.25–1.75s`) -> 4 tia sét `30% Max HP` mỗi lần cast. | `Protector's Vow` + `Ionic Spark` *(hoặc `Adaptive Helm`)* |
| **S+ (Trấn phái)** | **`Alistar (4G)`** | Hất tung **bán kính 3 ô** (gần như toàn bàn địch!). | `Protector's Vow` + `Adaptive Helm` *(hoặc `Ionic Spark`)* |
| **S+ (Bắn tỉa dị)** | **`Galio (3G)`** | Tự khóa mục tiêu và **choáng `1s` kẻ địch gây nhiều sát thương nhất** (không bị tank chặn!) -> giật `30% Max HP` thẳng lên đầu Carry địch! | `Protector's Vow` + `Adaptive Helm` / `Blue Buff` |
| **S (Giây thứ 0)** | **`Janna (5G)`** | Thả lốc **hất tung ngay giây thứ 0** đầu trận -> nổ `30% Max HP` lập tức khi chưa ai kịp đánh. | `Sniper's Focus` *(nếu có 2 Ornn)* / `Blue Buff` + `Void Staff` |
| **S (Toàn bàn)** | **`Sona (7G)` / `Baron Nashor (7G)`** | Choáng / Hất tung **TOÀN BỘ BÀN ĐỊCH** -> 1 chiêu bốc hơi `30% Max HP` cả đội hình địch. | *Sona:* `Adaptive Helm` + `Sniper's Focus`/`Blue Buff` · *Baron:* `Silvermere Dawn` + `Sterak`/`Warmog` |
| **A+ (Combo 2 Ornn)** | **`Silvermere Dawn` + `Horizon Focus`** | Mỗi đòn đánh thường làm choáng `0.8s` -> **MỖI 1 đòn đánh giật `30% Max HP`**! Mạnh nhất trên **`Baron` (`0.55 AS`)** hoặc **`Graves` (`0.60 AS`)**. | `Sterak's Gage` / `Warmog` / `Ionic Spark` |
| **A+ (Tank AOE)** | **`Braum (3G)` / `Zac (4G)`** | Đập choáng / nhảy hất tung diện rộng xung quanh + tạo khiên/hồi máu sống xả nhiều lần chiêu. | `Protector's Vow` + `Ionic Spark` / `Warmog` |
| **A (Đấu sĩ / Pháp sư)** | **`Taliyah (5G)` / `Yasuo (4G)` / `Lee Sin (5G)` / `Rakan (7G)`** | Taliyah (`40` Mana) & Yasuo (`30` Mana) hất tung mỗi chiêu thứ 3; Rakan hất tung bán kính 2 ô; Lee Sin hất tung theo chuỗi combo. | Đồ Mana (`Blue Buff`/`Dawncore`) + Xuyên kháng/Sống sót |
| **A (Giữ đồ sớm)** | **`Elise (1G)`** *(không lõi Hero)* | Quăng kén choáng `1.5s` hướng về kẻ địch gây sát thương cao nhất vòng -> giữ máu cực tốt Stage 2–3 trước khi chuyển sang `Amumu`/`Alistar`. | `Protector's Vow` + `Ionic Spark` |
| **Cần test patch** | **`Mordekaiser (5G)`** / **`The Indomitable`** | Mordekaiser kéo 4 kẻ địch gần nhất; `The Indomitable` kéo mục tiêu mới vào tầm cận chiến *(kiểm tra in-game xem kéo/displacement có kích sét ở bản hiện tại không)*. | `Ionic Spark` + `Crownguard` / `Protector's Vow` |

> **Nguyên tắc vàng 2 slot thường cho `Horizon Focus`:** Sét `30% Max HP` **KHÔNG scale theo AP** -> đừng lắp `Rabadon`! Chỉ ưu tiên: **(1) Mana tung chiêu nhanh** (`Protector's Vow`, `Adaptive Helm`, `Blue Buff`, `Manazane`) và **(2) Trừ MR / Damage Amp** (`Ionic Spark`, `Void Staff`, `Giant Slayer`, `Sniper's Focus`, `Blighting Jewel`).

---

## 4. Cẩm Nang Toàn Diện: Kính Nhắm Thiện Xạ (`Sniper's Focus`)
> *Thông số Patch 19.1:* `+20% AD`, `+20% AP`, `+20% AS`, **`+3 Mana/s`**, **`AttackRange: 0`** (không còn cộng tầm đánh!), **`+40% Damage Amp` lên mục tiêu cách `>= 4 ô`**.

1. **Combo `Sniper's Focus` + `Fishbones` *(hoặc `Rapid Firecannon`)* — Phá điểm mù 3 ô:**
   - Tướng tầm 4 đứng hàng 4 bắn Tank hàng 1 chỉ cách **3 ô** -> mất trắng `40% Damage Amp`. Ghép cùng `Fishbones` (`+2` tầm, bắn ngẫu nhiên) giúp mọi phát bắn bay xa 5–7 ô thẳng tuyến sau và luôn kích `40% Damage Amp`.
2. **`Sona (7G — Tầm 10)` + `Sniper's Focus`:**
   - Sona chuyển `20% AD + 20% AS` thành AP -> riêng `Sniper's Focus` cho **`+60 AP` quy đổi + `+3 Mana/s` + `+40% Damage Amp` toàn bàn** (vì Sona đứng góc luôn cách >= 4 ô).
3. **`Nidalee (5G — Tầm 6)` / `Locke (4G)` + `Sniper's Focus`:**
   - Dù mang mác `APFighter`/`APReaper`, **Nidalee** có tầm đánh gốc `6` (dạng Người ném lao + hoa nổ siêu xa) và **Locke** ném đinh vào **kẻ địch xa nhất** -> ăn trọn `40% Damage Amp` + `3 Mana/s`.
4. **`Jhin (4G)` / `Aphelios (5G)` / `Vayne (4G)` / `Kai'Sa (3G)` (Tầm gốc `>= 5`):**
   - Tầm 5 trở lên (Jhin & Aphelios còn lên **tầm vô hạn**) luôn kích `40% Damage Amp` ngay cả khi bắn Tank tuyến đầu.

---

## 5. Lối Lên Đồ Sáng Tạo Theo Chuyển Hóa & Nhân Tổng Chỉ Số

### 5.1. **Sona (7G) — "Pháo Đài Chuyển Hóa AD/AS Thành AP"**
- *Cơ chế:* Sona không đánh thường được (Shojin vô dụng!), chuyển **100% Bonus AD & Bonus AS thành AP**.
- **Ornn dị nhất:** `Sniper's Focus` (`+60 AP` quy đổi + `3 Mana/s` + `40% DA`), `Mittens` (`+65 AP` quy đổi + `15% DA`), `Gambler's Blade` (lên tới **`+85 AP`** quy đổi!), `Rapid Firecannon` (`+55 AP` quy đổi + `5% DA`).
- **Đồ thường dị nhất:** **`Deathblade`** (`+60% AD` -> AP) + **`Rabadon's Deathcap`** (`+60% AP` + **`×1.15` tổng AP**) + **`Adaptive Helm`** (`+3 Mana/s` + **`+15%` mọi nguồn mana**).

### 5.2. **Garen (4G Synthwave) — "Vòng Lặp Hàm Mũ Khiên ↔ Máu Tối Đa"**
- *Cơ chế:* Chiêu Garen tạo khiên tỉ lệ thuận với **tổng Hồi máu & Lá chắn đã nhận trong giao tranh**.
- **Combo tối thượng:** **`Forbidden Idol`** (đổi `40%` khiên thành Máu tối đa vĩnh viễn) + **`Crownguard`** (khiên `20% Max HP` + **`+25%` toàn bộ Hồi máu/Lá chắn**; bản Ánh Sáng `+50%`!) + **`Sterak's Gage`** (khiên `40% Max HP`) *(hoặc `Protector's Vow`)* -> tạo vòng lặp tăng trưởng Máu & Khiên theo cấp số nhân.

### 5.3. **Jhin (4G) — "Đại Bác Nhân Tổng AD"**
- *Cơ chế:* Chuyển `1% Bonus AS -> 0.8% AD`; từ loạt đòn thứ 4 tầm vô hạn + bắn xuyên.
- **Combo:** **`Deathblade`** (`+60% AD` + **`×1.15` toàn bộ AD chuyển hóa!**) + **`Infinity Edge`** + **`Sniper's Focus`** *(hoặc `Mittens` `+52% AD` + `15% DA`, hoặc `Luden's Tempest` nổ 100% overkill phát thứ 4)*.

### 5.4. **Rell (5G Beat Master) — "Tanker Cướp Giáp/MR Hóa Carry Đường Thẳng"**
- *Cơ chế:* Khi lên ngựa, mỗi đòn đánh thứ 3 gây sát thương phép theo đường thẳng **tỉ lệ theo tổng Giáp + Kháng Phép**.
- **Combo:** **`Aegis of Dawn`** + **`Aegis of Dusk`** (chu kỳ `1.25s`, hút liên tục Giáp/MR) + **`Lightshield Crest`** (`+55 Giáp/MR` + bơm khiên đồng minh bằng **`70%` tổng Giáp + MR** mỗi 3 giây).

### 5.5. **Baron Nashor (7G — `2500 HP` gốc, `0.55 AS`)**
- **Hướng 1 (Quái vật % Máu):** `Titanic Hydra` (`2% Max HP` lan) + `Warmog's Armor` (`×1.18` HP) + `Sterak's Gage` (khiên `40% Max HP`).
- **Hướng 2 (Bẫy Máu Thấp):** `Hellfire Hatchet` (`3% Max HP` + `1.5% AS` mỗi `1%` máu mất) + `Sterak's Gage` (bật khiên 40% giữ nguyên vùng máu thấp để duy trì `+90% AS`!) + `Bloodthirster` / `Warmog`.
- **Hướng 3 (Sấm Sét Toàn Bàn):** `Silvermere Dawn` (gần như không lỗ AS vì gốc `0.55`!) + `Horizon Focus` (mỗi đòn đánh + chiêu hất tung toàn bàn đều giật `30% Max HP`).

---

## 6. Vòng Lặp Cộng Hưởng Đa Đồ (Ornn × Ornn & Đồ Thường Phá Chuẩn)

1. **Động Cơ Crit-Mana 100% (100% Đồ Thường — Thay Shojin):**
   - **`Nashor's Tooth` + `Jeweled Gauntlet` + `Striker's Flail`** = `100% Crit` -> mỗi đòn đánh luôn trả **`+4 Mana`** + `+20% AS` + `100% Crit kỹ năng` + **`30% Damage Amp`**.
   - *Hợp nhất:* **`Ahri (30 Mana)`**, **`Gwen (5G)`**, **`Yuumi (20 Mana)`**, **`Taliyah (40 Mana)`**, **`Mel (40 Mana)`**.
2. **Tech "Hiến Tế Mồi" `Eternal Pact` (`+11 Mana/s` + `+75% AP` trong 1 ô đồ):**
   - Lắp **`Eternal Pact`** cho Carry (`Sona 7G`, `Ahri`, `Yuumi`, `Zeri`, `Aphelios`), đồng thời đặt **1 tướng `1*` máu cao nhất sân** (vd: `Alistar 1*` 1400 HP + `Warmog`, không giáp) đứng solo hàng 1 cho chết trong 2–3 giây đầu -> Carry lập tức nhận **`+10 Mana/s` + `+40% AP`** cho cả trận (ngang `Radiant Blue Buff` + `Rabadon` trong 1 ô!).
3. **Máy Xả Đĩa 15 Mana Vô Hạn (`Yuumi 4G` / `Lucian 2G` / `Senna 3G`):**
   - **`Dawncore`** (kéo Mana từ `20` xuống thẳng sàn **`15`**) + **`Lich Bane`** -> vòng lặp `1 Đòn đánh (Lich Bane 250+ dmg) -> 1 Chiêu -> 1 Đòn đánh (Lich Bane)` không có đòn thừa.
   - Hoặc **`Dawncore` + `Blighting Jewel` + `Void Staff`** trên **Yuumi / Malzahar** (tận dụng thứ tự tính `% Shred` trước, `Flat Shred` sau của TFT PC để in mana vô hạn sớm hơn ~30%).
4. **Smeech (7G) — Bỏ Guinsoo, In Ấn 15 Beats Siêu Tốc:**
   - **`Flickerblades`** (scale cả AS, AD lẫn AP cho khiên 4s!) + **`Death's Defiance`** (trì hoãn 50% sát thương để kịp bật khiên chu kỳ 4s) + **`Forbidden Idol`** (hóa 40% khiên mỗi 4s thành Máu tối đa!).
   - Hoặc **`Fishbones` / `Rapid Firecannon`** (tích 15 Beats từ xa cực nhanh ngay 10 giây đầu, né khống chế tuyến đầu).
5. **Rakan (7G Boy Band) — Nhân 3 Hiệu Ứng Tĩnh Bằng Bản Sao:**
   - 2 bản sao chỉ gây `30%` sát thương nhưng sao chép nguyên vẹn Đồ ghép thường, Đồ Ánh Sáng và Ấn -> lắp **`Ionic Spark`** (giật `150%` mana địch ×3), **`Crownguard`**, **`Protector's Vow`**, **`Thief's Gloves`** (roll thêm 4–6 đồ miễn phí!), hoặc **Đồ Ánh Sáng** cho giá trị cao gấp nhiều lần đồ sát thương thuần.
6. **Cặp Khiên Đôi `Aegis of Dawn` + `Aegis of Dusk` + `Crownguard`:**
   - Chu kỳ cướp Giáp/MR rút từ `2.5s` xuống **`1.25s`**, ghép trên **`Zac`**, **`Dr. Mundo`**, **`Leona`**, **`Alistar`**, **`Rell`** để vừa bất tử vừa làm tan chảy dàn chắn địch.

---

## 7. Nhóm Tạo Tác Snowball & In Tiền Sớm (Stage 2–3)

| Tạo Tác | Cơ chế | Tướng cầm tối ưu đầu trận |
| :--- | :--- | :--- |
| **`Gambler's Blade`** | `+55% AS` + tối đa `+30% AS` theo vàng, `6%` rơi vàng mỗi đòn | `Yunara`, `Ashe`, `Ziggs`, `Kai'Sa`, `Olaf (Hero)` -> Late chuyển `Sona` (+85 AP quy đổi!) hoặc Carry tốc đánh. |
| **`Mogul's Mail`** | Cộng dồn Giáp/MR/HP khi bị đánh, đủ 35 stack in vàng mỗi `11s` | Solo Tanker hàng 1 có hồi phục/khiên (`Taric`, `Kobuko`, `Illaoi`, `Nasus`, `Leona`, `Zac`). |
| **`Gold Collector`** | Kết liễu `12% HP` + `33%` rơi vàng | `Varus`, `Ezreal`, `Lucian`, `Samira`, `Sett (Hero)` -> Late chuyển `Jhin`, `Vayne`, `Aphelios`. |
| **`Cappa Juice`** | Cộng vĩnh viễn `+1% AD/AP` mỗi mạng hạ gục (mất 20% khi chết) | Carry tuyến sau ít chết (`Annie Hero`, `Jhin`, `Yuumi`, `Ahri`, `Ziggs`, `Vayne`). |

---

## 8. Top Đồ Ánh Sáng (`Radiant Items`) Đột Biến Chỉ Số Nhất Patch 19.1
*(Observed từ `data/pbe_19.1.0.json` — những món có bước nhảy cơ chế vượt xa bản thường)*

1. **`Prismatic Crownguard`:** Khiên `30% Max HP` + **`+50%` toàn bộ Hồi máu & Lá chắn** (bản thường chỉ `+25%`) -> mạnh điên cuồng trên **`Garen`**, **`Zac`**, **`Dr. Mundo`**, **`Alistar`**, **`Smeech`**.
2. **`Radiant Adaptive Helm`:** `+6 Mana/s` + **`+30%` Mana từ mọi nguồn** + **`+80 Giáp / +80 MR`** cho Tank/Đấu sĩ -> vừa là đồ Tank siêu cấp, vừa là động cơ mana khủng nhất cho **`Sona`**, **`Alistar`**, **`Amumu`**, **`Ahri`**.
3. **`Radiant Sterak's Gage`:** `+90% AD`, `+600 HP`, tạo lá chắn **`80% Máu tối đa`** trong 6 giây -> ghép với **`Garen`**, **`Baron`**, **`Sett`**, **`Hellfire Hatchet`** gần như bất tử.
4. **`Radiant Striker's Flail`:** `+40% Crit` + `+20% AS` + tối đa **`60% Damage Amp`** -> kết hợp `Nashor's Tooth` + `JG` biến mọi Carry thành quái vật 100% Crit.
5. **`Radiant Deathblade` / `Radiant Rabadon`:** `+100% AD` (`×1.30` tổng AD) / `+115% AP` (`×1.30` tổng AP) -> nâng trần sát thương cao nhất cho **`Jhin`**, **`Sona`**, **`Ahri`**, **`Renekton (Hero)`**.
6. **`Radiant Warmog's Armor`:** `+1200 HP` + **`×1.36` tổng Máu tối đa** -> ghép với **`Baron Nashor`**, **`Sett (Hero)`**, **`Titanic Hydra`**, **`Hellfire Hatchet`**, **`Garen`**.
7. **`Radiant Protector's Vow`:** `+40` Mana khởi đầu + `+50 Giáp/MR` + khi tụt 40% HP hồi `30` Mana và tạo khiên **`50% Max HP`** -> món trấn phái số 1 đi kèm **`Horizon Focus`** trên **`Amumu` / `Alistar` / `Galio`**.

---

## 9. Quy Trình 4 Bước Tự Sáng Tạo & Thích Ứng Khi Đổi Patch
*(Đồng bộ với `AGENTS.md` — Mục 6)*

1. **Kiểm tra `effects` thực tế (`Mechanics-First Audit`):** Đọc thông số mới nhất trong `data/pbe_*.json`, `data/scraped_datatft.json` và Patch Notes để phát hiện đồ vừa được thêm `Multiplier`, đổi điều kiện kích hoạt hoặc sửa bug cộng dồn.
2. **Quét 4 Trục Synergy:**
   - *Chuyển hóa & Nhân tổng* (tướng đổi chỉ số / chỉ số nền dị × đồ `Multiplier` hoặc `% Max HP`).
   - *Bẻ gãy Giới hạn* (Artifact xóa điểm yếu chí mạng về tầm đánh, mana, sốc sát thương, hoặc biến kỹ năng CC/khiên thành sát thương/máu).
   - *Vòng lặp Đa Đồ* (đánh giá theo bộ 2–3 món tương tác chéo nhau).
   - *Biến thể Lõi Anh Hùng* (kiểm tra lại toàn bộ kỹ năng sau khi Lõi Anh Hùng viết lại bộ chiêu).
3. **Tái Cân Bằng 3 Slot (`3-Slot Re-balancing`):** Khi đã cầm 1 Tạo Tác / Đồ Ánh Sáng, không giữ 2 món thường theo `BiS` cũ — bù vào 2 trục đang thiếu trong phép nhân (`Mana/AS × AD/AP × Crit/DA/Xuyên × Sinh tồn`).
4. **Tính lại Điểm Gãy (`Patch-Adaptive Breakpoints`):** Khi patch mới buff/nerf, tính lại số đòn đánh để ra chiêu, mốc 100% Crit, và ngưỡng `Multiplier` vs cộng thẳng để tự động cập nhật lối lên đồ tối ưu.
