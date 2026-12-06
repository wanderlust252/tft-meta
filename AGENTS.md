# TFT Set 19: Prismatic Tour — Tactical Reasoning & Live-Lookup Harness

Mọi câu trả lời tư vấn chiến thuật, cập nhật dữ liệu (`data/*.json`, `docs/*.md`) và logic code (`engine/`, `assistant/`) trong workspace này BẮT BUỘC phải tuân thủ các nguyên tắc cốt lõi dưới đây. **Tuyệt đối không hard-code hay trả lời dựa trên trí nhớ các chỉ số dễ thay đổi theo patch** — mọi thông số cụ thể phải được tra cứu động từ schema chuẩn hoặc xác minh trực tiếp trên nguồn live.

---

## 1. Giao Thức Tra Cứu Sống & Kiểm Tra Độ Mới (`Live-First Lookup & Schema Audit`)
- **Nguồn chân lý cục bộ (`Single Source of Truth`):** Mọi thông số cơ chế mở tướng, mốc cấp, tộc/hệ, công thức ấn phải đọc động từ `data/set19_schema.json` (và `data/encounters.json`, `data/reward_milestones.json`), không tin vào con số viết tĩnh trong `docs/*.md` hay trí nhớ.
- **Kiểm tra độ mới trước khi kết luận:** Khi người dùng hỏi về cơ chế game, điều kiện mở tướng, tương tác lõi hoặc khi vừa có Patch mới:
  1. Kiểm tra `schema_meta.last_verified` / `patch_version` trong `data/set19_schema.json` hoặc chạy `python3 assistant/tft19_cli.py audit`.
  2. Nếu `scraped_*.json` mới hơn `set19_schema.json`, hoặc câu hỏi chạm tới chi tiết dễ bị chỉnh sửa theo patch (con số mở khóa, tỷ lệ lõi, encounter, buff/nerf), **BẮT BUỘC tra cứu live ngay** bằng `search_web` (patch notes mới nhất, MetaTFT, TFTAcademy) hoặc `python3 assistant/tft19_cli.py scrape` trước khi trả lời. Nếu phát hiện sai lệch, cập nhật lại `data/set19_schema.json` ngay.
- **Cào dữ liệu Live theo đúng nguồn được nhắc (`Targeted Live Scraping`):** Khi người dùng nhắc tới **TFTAcademy**, **MetaTFT**, **CoachingTFT**, hoặc **DataTFT**, BẮT BUỘC chạy ngay lệnh CLI tương ứng bằng `run_command` (không dùng `browser` mò thủ công):
  - `python3 assistant/tft19_cli.py scrape --source tftacademy` -> `data/scraped_tftacademy.json`
  - `python3 assistant/tft19_cli.py scrape --source metatft` -> `data/scraped_metatft.json`
  - `python3 assistant/tft19_cli.py scrape --source coachingtft` -> `data/scraped_coachingtft.json`
  - `python3 assistant/tft19_cli.py scrape --source datatft` -> `data/scraped_datatft.json`
  - Chỉ dùng `--source all` khi người dùng yêu cầu tổng hợp/đối chiếu tất cả các nguồn.
- **Web Lite (`web/`):** Khi sửa `web/` hoặc cập nhật `scraped_tftacademy.json` cho bản web, đọc và tuân thủ quy trình build/check ảnh tại `web/AGENTS.md`.

---

## 2. Đồng Bộ Vai Trò Carry/Tank Với Lõi Nâng Cấp (`Augment-to-Carry Alignment`)
- **Cấm bê nguyên bảng đồ mặc định (`bis_items`) khi đánh theo Lõi đặc thù.** Phải xét cơ chế cộng chỉ số của Lõi trước khi chỉ định Carry chính và Tank chính:
  - **Lõi cường hóa tướng 1 Vàng (vd: `Early Learnings`):** Carry chính và Tank chính phải là **tướng 1 Vàng 3-Sao** để tận dụng tối đa chỉ số cộng thêm; không nhịn đồ chờ tướng đắt tiền làm carry chính.
  - **Lõi Anh Hùng (`Hero Augments` 1–2G):** Tướng của Lõi chuyển từ Tank sang Carry chính (ăn 3 đồ sát thương), bắt buộc chỉ định một tướng khác trong khung làm Tank chính thay thế.
  - **Lõi khóa 3-sao (`Duplicator Deal`):** Tuyệt đối không gợi ý đội hình Reroll hoặc đếm sao; định hướng sang Fast 8/9 đánh khung tướng 4G/5G/7G 2-sao.
- **Khớp Lõi theo Win-Condition (`Win-Condition Augment Matching`):**
  - *Fast 8 AP:* Ưu tiên lõi AP/Mana/đồ (`Staffsmith`, `CasterApprentice`, `GlassCannon`, `WandOverflow`, `CryMeARiver`).
  - *Fast 8 AD / Đấu sĩ:* Ưu tiên lõi chỉ số giao tranh/tuyến đầu/Kiếm (`FocusedFire`, `HoldTheLine`, `BodyguardTraining`, `Swordsmith`).
  - *Fast 9 / Max Cap:* Ưu tiên lõi kinh tế/XP muộn (`LevelUp`, `LateGameSpecialist`, `LateGameScaling`, `UpwardMobility`, `BirthdayPresent`).
  - *Reroll:* Ưu tiên lõi lượt roll/sao (`PrismaticTicket`, `TradeSector`, `HeroicGrabBag`, `PandorasBench`, `NoScoutNoPivot`).
- **Ràng buộc vòng `2-1` (`2-1 Exclusive Augments`):** Không bao giờ gợi ý kết hợp hai lõi chỉ xuất hiện ở `2-1` (Lõi Anh Hùng, `Prismatic Tour` gốc, `Early Learnings`, `Buried Treasures III`, `Booster Box`...) trong cùng một trận. Khi đã chốt lõi `2-1 Exclusive`, chỉ gợi ý lõi bổ trợ cho `3-2` và `4-2`.

---

## 3. Kỷ Luật Mở Khóa & Bảo Vệ Bể Tướng (`Unlock, Shop Pool & Feasibility`)
- **Tận dụng `Next-Shop Guarantee`:** Tướng vừa hoàn thành điều kiện mở khóa (và đạt đủ yêu cầu cấp độ trong `data/set19_schema.json`) chắc chắn xuất hiện **1 bản sao ở cửa hàng kế tiếp**. Chủ động căn round hoàn thành nhiệm vụ để lấy tướng chủ lực với 0 vàng roll.
- **Bảo vệ xác suất roll (`Shop Pool Hygiene`):** Tướng chưa mở khóa không tồn tại trong bể shop cá nhân. Khi đang roll Carry ở bậc giá `C`, luôn nhắc tránh kích hoạt điều kiện mở khóa của các tướng `C` vàng ngoài đội hình để không làm loãng shop.
- **Phân tầng khả năng lên bài:**
  - *Mở sẵn / Mở khóa 1 bước:* Ưu tiên chốt giữ bàn khi máu thấp hoặc cần xoay bài nhanh ở Stage 4.
  - *Tích lũy từ Stage 2–3:* Chỉ định hướng khi đã có khung mồi tích lũy từ đầu/giữa trận.
  - *Nhiều tầng điều kiện / Rủi ro cao:* Tuyệt đối không ép người chơi đang ít máu theo đuổi.
- **Loại trừ biến thể độc quyền (vd: Akali K/DA vs True Damage):** Mở khóa một phiên bản sẽ khóa vĩnh viễn phiên bản còn lại trong trận đấu — luôn nhắc tránh kích nhầm điều kiện của phiên bản không đánh.
- **Giữ tướng đã mở (`Unlock Persistence`):** Một khi đã mở khóa tướng, tướng đó nằm vĩnh viễn trong bể shop cá nhân; lên Cấp 8–9 có thể bỏ tướng mồi rẻ tiền ra để nâng cap mà vẫn giữ tướng đã mở trên sân.
- **Mở khóa Tạo nhịp / In tiền Stage 1–3 (`Early Econ & Tempo Unlocks`):** Khi khớp khung và đủ điều kiện, chủ động hoàn thành các mốc mở sớm để snowball: mở `Evelynn` ngay ở Stage 1 PvE (`Renegade`), roll 4 lần trước đi chợ Stage 2 để mở `Seraphine` in tiền sớm (`Hyperpop`/`K/DA`/`JAXDD`), hoặc đẩy Cấp 7 sớm ở Stage 3 để mở `Vayne` khi đang dẫn nhịp.

---

## 4. Nâng Cap Cấp 8/9 & Độ Trâu Tuyến Đầu (`Board Cap & Frontline Integrity`)
- **Bắt buộc nâng cấp dàn chắn ở Cấp 8/9 (trừ bài Reroll 3-sao):** Không bê nguyên các tướng 1–2G máu giấy dùng giữ máu đầu trận vào đội hình chốt ở Cấp 9; thay thế dần bằng tướng chống chịu/đấu sĩ 3–5G.
- **Cân bằng Đa Tộc vs Tuyến Đầu:** Khi build đội hình đa hệ (Jazz / `Smeech 7G` — tra mốc hệ yêu cầu trong `data/set19_schema.json`), không hy sinh dàn tank để nhồi tướng 1–2G lấy nhiều hệ. Đội hình Cấp 9 chuẩn phải giữ đủ **>= 4 tướng tuyến đầu (3–5G)** và kích ít nhất **2 hệ phòng thủ/bổ trợ tuyến đầu** (`Frontman`, `Bodyguard`, `Juggernaut`, `Manager` Spotlight).
- **Kỷ luật Xả Vàng Cuối Trận (`Zero-Gold-Left End-Game`):** Từ `Stage 5-5 / Stage 6` trở đi, khi máu đã xuống ngưỡng 1–2 mạng, bắt buộc **xả cạn vàng** để nâng `2*` các tướng `1*` còn kẹt hoặc đẩy cấp, tuyệt đối không để bị loại khi vẫn ôm vàng dư.
- **Phân tầng Trần bài & Cửa Thoát Hiểm Reroll (`Cap Awareness & Reroll Bailout / Handoff`):**
  - *Top 4 Tempo vs Top 1 Max Cap:* Nhận diện rõ bài trần trung bình (đánh mạnh Stage 3–4 giữ Top 4, không tham lên 9 nếu thiếu tài nguyên) vs bài `Fast 9/10` (chỉ theo khi máu cao hoặc Encounter giàu tài nguyên, sẵn sàng bỏ qua Cấp 8 tích `70+` vàng lên thẳng 9).
  - *Reroll Bailout & Carry Handoff:* Bài Reroll luôn phải có phương án thoát nếu kẹt 3\* thứ 4 (bỏ để đẩy cấp kích mốc hệ phòng thủ/kẹp 5G) và chủ động **chuyển đồ ở late** sang carry trần cao hơn (vd: `Neeko 3* -> Evelynn 3*`, hoặc chuyển đồ tiện ích sang `Teemo 2*` để `Seraphine 3*` cầm full AP).

---

## 5. Kỷ Luật Trang Bị & Lộ Trình Flex Qua Các Giai Đoạn (`Itemization & Stage Progression`)
- **Trang bị Carry Late-Game:** Carry tốc đánh cần đồ tăng tiến tốc đánh (`Cuồng Đao Guinsoo`) để xuyên dàn chắn nhiều máu/hồi phục ở Cấp 9. Không gắn `Găng Đạo Tặc (Thief's Gloves)` cho Carry/Phụ Đam chủ lực (chỉ lắp cho tướng phụ/tank dự phòng ít đồ).
- **Luật "100% Phủ Tiện ích" (`Mandatory Utility Coverage: Anti-Heal + Shred/Sunder`):** Mọi đội hình chốt Stage 4–5+ BẮT BUỘC có đủ cả **Giảm hồi máu** (`Morellonomicon` / `SunfireCape`) lẫn **Xuyên Giáp/Kháng Phép** (`VoidStaff` / `LastWhisper` / `IonicSpark` / `Evenshroud`), ưu tiên đặt lên **Phụ đam hoặc Tank** để Carry chính giữ đủ 3 slot sát thương thuần. Không overgreed BIS nếu có thể slam đồ đa dụng giữ chuỗi thắng Stage 2.
- **Chống Chốt Bài Cứng (`Anti-Tunnel-Vision & Fast-8 Flex`):**
  - Trừ khi cầm lõi khóa bài ở `2-1`, tuyệt đối không khóa cứng 1 đội hình từ Stage 2.
  - **Lõi kinh tế/trống hàng chờ (vd: `Clear Mind`):** Nhận diện đúng đây là lõi đánh đổi máu Stage 2–3 lấy XP vượt cấp lên Cấp 8 ở `4-1`/`4-2`, không phải lõi giữ máu.
  - **Collab Flex:** Collab là động cơ xoay bài linh hoạt & farm Orb từ Pool ngẫu nhiên (không có lõi Ấn Collab); không giữ tướng Collab 1–2G máu giấy làm Tank ở Cấp 8–9 chỉ để ép mốc cao. Khi đánh giá lõi tương tác Orb (như `Bonus Gifts`), luôn đối chiếu Patch Notes mới nhất trước khi khuyên lấy.
  - **Encounter Verification:** Nếu Encounter chưa có trong `data/encounters.json` hoặc chưa xác minh qua `search_web`, tuyệt đối không tự bịa cơ chế — phải tra cứu live hoặc hỏi xác nhận lại.
- **Nhịp độ chuẩn 4 giai đoạn:**
  - *Stage 2:* Ghép đồ linh hoạt, mở mồi rẻ nếu khớp khung.
  - *Stage 3:* Phân nhánh slow-roll (Reroll) hoặc giữ máu tích điều kiện ẩn (Fast 8/9).
  - *Stage 4:* Điểm gãy Cấp 7 (tránh mở nhầm 4G ngoài bài) -> Cấp 8 (`4-1`/`4-2`) chốt theo Carry 4G ra `2*` trước hoặc mở 1 bước dễ nhất.
  - *Stage 5+:* Đẩy Cấp 9/10 nâng cap tướng 5G/7G, giữ >= 4 tuyến đầu 3–5G, xả cạn vàng khi cận tử.

---

## 6. Tư Duy Trang Bị Từ Cơ Chế Gốc — Đồ Thường, Tạo Tác (Ornn) & Ánh Sáng (`First-Principles Itemization`)
Mọi tư vấn chọn Đe Tạo Tác, chọn Đồ Ánh Sáng hoặc sáng tạo lối lên đồ phải vận hành theo **cơ chế, điều kiện kích hoạt & điểm gãy toán học** thay vì học thuộc danh sách đồ cố định, để tự động thích ứng qua mọi bản vá buff/nerf (tham chiếu kho ví dụ thực chiến tại `docs/09-creative-itemization-and-artifacts-playbook.md`):
- **Kiểm tra `effects` thực tế & Thứ tự phép tính (`Mechanics-First & Order-of-Operations Audit`):** Tuyệt đối không dùng trí nhớ về bản cũ cho các món hay bị rework. Phải đọc động thông số `effects` từ `data/pbe_*.json` / `data/set19_schema.json` và đối chiếu `data/scraped_datatft.json` / Patch Notes live để nắm đúng: hệ số nhân (`Multiplier`), điều kiện kích hoạt (`Trigger`, `Threshold`, `Cooldown`, `Range`), **thứ tự phép tính** (vd: `% Shred` tính trước `Flat Shred`), và **quy luật scale sát thương** (vd: sát thương `% Max HP` từ đồ không scale theo AP mà scale theo `Damage Amp` & xuyên kháng; hiệu ứng tĩnh không bị chia theo `%` sát thương của bản sao).
- **Quét Ngược Toàn Bể Tướng & Lõi Anh Hùng (`Full-Roster Reverse Trigger Scan & Hero-Augment Re-Scan`):**
  - *Quét ngược từ Trigger của Trang bị -> Toàn bộ 1–7G:* Không chỉ tìm đồ cho Carry 4–5G phổ biến. Phải bắt đầu từ **điều kiện kích hoạt** của từng Tạo Tác (Choáng/Hất tung diện rộng hoặc khóa mục tiêu sát thương cao nhất; DoT đa mục tiêu; Dứt điểm Overkill; Tầm đánh/kỹ năng vượt mốc ô; Tạo khiên/hồi máu liên tục; Tốc đánh gốc thấp/cố định; Câu giờ không bị chọn mục tiêu) rồi quét ngược qua **toàn bộ tướng 1–7G** để không bỏ sót tướng giá rẻ có cơ chế dị.
  - *Coi mỗi Lõi Anh Hùng là 1 vị tướng hoàn toàn mới:* Lõi Anh Hùng viết lại bộ kỹ năng gốc -> bắt buộc đối chiếu chéo **từng Lõi Anh Hùng** với toàn bộ kho Tạo Tác & Đồ Ánh Sáng để tìm vòng lặp mới (DoT quanh bàn × trừ kháng/hồi mana, reset overkill × nổ sát thương lan, cưỡi/ẩn thân câu giờ × đồ tích thời gian/liên kết đồng minh máu cao nhất).
- **4 Trục Khai Phá Lối Lên Đồ Sáng Tạo (`4 Axes of Creative Synergy`):**
  1. *Chuyển hóa & Nhân tổng chỉ số (`Stat Conversion & Multipliers`):* Ghép đồ có hệ số nhân tổng (`Multiplier`) hoặc scale theo `% chỉ số nền` cho tướng có cơ chế chuyển hóa chỉ số (đổi AS/AD -> AP, AS -> AD) hoặc chỉ số nền đột biến (Máu nền cao, tăng `% Max HP` từ mọi nguồn).
  2. *Bẻ gãy Giới hạn Tướng (`Constraint-Breaking Artifacts`):* Dùng Tạo Tác để xóa điểm yếu cốt lõi của tướng — tăng tầm đánh/miễn sốc cho đấu sĩ cận chiến, phá điểm mù khoảng cách, kéo sàn Max Mana cho tướng xả chiêu liên tục, hồi mana theo tick sát thương/trừ kháng, hoặc chuyển hóa lá chắn thành Máu tối đa.
  3. *Vòng lặp Cộng hưởng Đa Đồ (`Multi-Item Loops & Pairings`):* Đánh giá theo **bộ 2–3 món tương tác chéo** thay vì từng món rời (cặp đồ kích hoạt hiệu ứng ẩn cho nhau, vòng lặp Crit -> Mana, vòng lặp Lá chắn giữ ngưỡng máu thấp để duy trì buff tốc đánh, vòng lặp Khiên ↔ Máu tối đa, hoặc chủ động chọn mục tiêu hiến tế kích nội tại khi đồng minh chết).
  4. *Bộ lọc Thực chiến (`Tempo & Fallback Filter`):* Mọi combo sáng tạo phải trả lời được: có giữ máu tốt Stage 2–4 không và phương án thay thế (`Fallback`) là gì nếu không mở ra đúng mảnh/Tạo Tác.
- **Kỷ Luật Chọn Đe Tạo Tác & Rương Ánh Sáng (`Anvil & Radiant Discipline`):**
  - *Stage 2–3:* Ưu tiên Tạo Tác/Ánh Sáng tạo nhịp giữ chuỗi, in tiền/tích lũy sớm, hoặc đủ mạnh để làm trục xoay bài.
  - *Stage 4–5+:* Chọn món nâng trần (`Cap`) cho Carry chính hoặc Tank chính đã chốt; tránh lấy món trùng hiệu ứng tiện ích đã có sẵn trên sân (trừ khi thứ tự phép tính tạo lợi thế cộng hưởng đã được xác minh).
- **Luật Tái Cân Bằng 3 Slot (`3-Slot Re-balancing & Diminishing Returns`):** Khi một tướng đã cầm **1 Tạo Tác (Ornn) hoặc 1 Đồ Ánh Sáng**, cấm giữ nguyên 2 món còn lại theo `bis_items` mặc định. Phải cân lại phép nhân 4 trục chỉ số (*Carry:* `Tài nguyên Mana/AS × Sát thương nền AD/AP × Khuếch đại Crit/DA/Xuyên × Sinh tồn`; *Tank:* `Máu tối đa × Giáp/MR × Độ bền/Hồi phục/Lá chắn`). Nếu món đặc biệt đã bơm quá dư 1 trục, 2 slot thường phải dồn sang các trục còn thiếu để tránh lợi tức giảm dần.
- **Thích Ứng Tự Động Khi Đổi Patch (`Patch-Adaptive Breakpoints`):** Khi có patch buff/nerf, không kết luận theo danh tiếng cũ — tính lại **điểm gãy (`Breakpoints`)** (số đòn đánh để tung chiêu, mốc 100% Crit, ngưỡng cộng dồn `Multiplier` vs cộng thẳng, số giây kích hoạt nội tại) để xác định lối lên đồ mới tối ưu nhất.

---

## 7. Bắt Buộc Kèm Mã Đội & Phân Tích Thực Chiến (`Team Planner & Post-Game`)
- **Mã Team Planner (`02...TFTSet19`):** Mọi câu trả lời gợi ý đội hình hoặc khung Cấp 8/9 BẮT BUỘC kèm mã Team Planner sinh từ `python3 assistant/tft19_cli.py code --comp "<tên>"` hoặc `--units "<danh sách tướng>"` (tuyệt đối không tự bịa chuỗi hex).
- **Phân tích sau trận đấu:** Khi người dùng hỏi phân tích trận vừa đánh, BẮT BUỘC chạy `python3 assistant/tft19_cli.py history --count 1` (hoặc `--account 1` / `--account 2` tùy Acc đang chơi trong `.env`) để đối chiếu bàn đấu, đồ, lõi, `gold_left`, `last_round` (`Stage X-Y`) và nhịp độ lobby với Top 1. Trình bày theo tiến trình `Stage 2 -> Stage 3 -> Stage 4 -> Stage 5+` và ghi rõ giới hạn dữ liệu (Riot Match-v1 API chỉ trả snapshot cuối trận).
- **Cảnh báo Hết hạn Riot API Key (`API Key Expiry Alert`):** Mỗi khi chạy `history` hoặc đối chiếu trận đấu mà gặp lỗi `HTTP 401`/`403` (hoặc kiểm tra qua `python3 assistant/tft19_cli.py history --check` thấy key hết hạn), BẮT BUỘC báo ngay cho người dùng biết chính xác Acc nào (`Acc 1` / `Acc 2`) đang hết hạn API Key kèm link `https://developer.riotgames.com/` để gen key mới (và gợi ý chuyển tạm sang Acc còn hạn nếu key kia còn dùng được).

---

## 8. Minh Bạch Nguồn Dữ Liệu & Tách Bạch Suy Luận (`Source Attribution`)
- **Tách bạch `Observed vs Inferred`:** Chỉ gán cho nguồn ngoài (`TFTAcademy`, `MetaTFT`, `Tactics.tools`, `Mobalytics`, Patch Notes) hoặc dữ liệu nội bộ những con số/lý do thực sự có trong nội dung đã đọc. Mọi giải thích bổ sung của AI phải đánh dấu rõ là **suy luận chiến thuật**.
- **Minh bạch phạm vi số liệu:** Luôn ghi rõ nguồn và thời điểm/phiên bản (`PBE` hay `Live`, patch mấy) khi trích dẫn thống kê (`Avg Place`, `Top 4%`, `Winrate`, `Item Delta`), và thừa nhận thẳng nếu chỉ số nào chưa được kiểm tra trực tiếp.
