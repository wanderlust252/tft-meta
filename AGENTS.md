# TFT Set 19: Prismatic Tour — Tactical Reasoning Rules

Mọi câu trả lời tư vấn chiến thuật, cập nhật dữ liệu (`data/*.json`, `docs/*.md`) và logic code (`engine/`, `assistant/`) trong workspace này BẮT BUỘC phải tuân thủ 5 bước kiểm tra logic (Sanity Checks) dưới đây trước khi xuất kết quả:

## 1. Đồng bộ Vai trò Carry/Tank với Lõi Nâng Cấp (Augment-to-Carry Alignment)
- **Cấm bê nguyên bảng đồ mặc định (`bis_items`) của đội hình khi đang đánh theo Lõi đặc thù.** Trước khi chỉ định Carry chính (ăn 3 đồ công đầu tiên) và Tank chính (ăn 3 đồ thủ đầu tiên), phải xét cơ chế cộng chỉ số của Lõi:
  - **Lõi nhân đôi/cường hóa tướng 1 Vàng (điển hình: `Bài Học Sơ Khai / Early Learnings`):** BẮT BUỘC **Carry Chính và Tank Chính phải là Tướng 1 Vàng 3-Sao** để tận dụng 100% hiệu ứng x2 AD/AP (~40%–50% AD/AP). Tuyệt đối không nhịn đồ chờ tướng 2G–5G làm carry chính:
    - *Form K/DA (`Nine at the Disco`):* Carry chính `Lillia 3* (1G)` + Tank chính `Neeko 3* (1G)`. (`Akali K/DA 5G` mở ở 12 sao chỉ là Phụ Đam cầm đồ dư từ Stage 4+).
    - *Form Hyperpop (`Hype Train`):* Carry chính `Ziggs 3* (1G)` + Tank chính `Kobuko 3* (1G)`. (`Lulu 2G`, `Tristana 2G`, `Teemo 5G` chỉ cầm đồ phụ/hiệu ứng).
    - *Form AD 1-Cost Reroll:* Carry chính `Varus 3* / Yunara 3* (1G)` + Tank chính `Elise 3* (1G)`; hoặc Carry chính `Kayn 3* / Katarina 3* (1G)` + Tank chính `Kennen 3* (1G)`.
  - **Lõi Anh Hùng (`Hero Augments` 1–2G ở `2-1`):** Tướng của Lõi chuyển từ Tank sang Carry chính (ăn 3 đồ sát thương), nên BẮT BUỘC phải chỉ định một tướng khác trong khung làm Tank chính cầm 3 đồ thủ thay thế.
  - **Lõi khóa 3-sao (`Duplicator Deal`):** Tuyệt đối không gợi ý đội hình Reroll hoặc K/DA đếm sao; bắt buộc định hướng sang Fast 8/9 (`Heartsteel Aphelios`, tướng 5G/7G 2-sao).

## 2. Ràng buộc Loại trừ Vòng Lõi `2-1` (`2-1 Exclusive Augments`)
- Các lõi có `offered_stages = ["2-1"]` — bao gồm **toàn bộ 7 Lõi Anh Hùng (1–2G)**, **5 Lõi Nhiệm vụ `Prismatic Tour` gốc**, **`Bài Học Sơ Khai (Early Learnings)`**, `Buried Treasures III`, `Booster Box` — CHỈ xuất hiện duy nhất ở vòng `2-1`.
- **Không bao giờ** gợi ý kết hợp hai lõi cùng thuộc nhóm `2-1 Exclusive` trong một trận đấu. Khi người chơi đã chốt một lõi `2-1 Exclusive`, chỉ gợi ý các lõi bổ trợ có thể xuất hiện ở `3-2` và `4-2` (lõi lượt roll, kinh tế, trang bị, ấn tộc/hệ, lõi giao tranh tổng).

## 3. Kỷ luật Mở Khóa & Bể Tướng Cá Nhân (`Unlock & Shop Pool Hygiene`)
- **Bảo vệ xác suất roll:** Khi người chơi đang roll Carry ở bậc giá `C`, luôn nhắc tránh kích hoạt điều kiện mở khóa của các tướng `C` vàng ngoài đội hình để không làm loãng bể shop cá nhân.
- **Loại trừ Akali 5G:** Khi đánh form K/DA hướng tới `Akali (K/DA)` (12 sao K/DA), luôn nhắc không được tích đủ 350 Bling của True Damage trước đó (và ngược lại), vì mở khóa một phiên bản sẽ khóa vĩnh viễn phiên bản kia trong trận đấu.

## 4. Nâng Cap Đội Hình Cấp 9 & Chống Mỏng Tank Tuyến Đầu (`Level 9 Board Cap & Frontline Integrity`)
- **Bắt buộc nâng cấp dàn chắn ở Cấp 8/9 (trừ bài Reroll 3-sao):** Không bê nguyên các tướng 1–2G máu giấy dùng để giữ máu/kích hệ đầu trận (`Annie 2G`, `Ezreal 2G`, `Jax 2G`, `Elise 1G`, `Varus 1G`) vào đội hình chốt ở Cấp 9. Khi lên Cấp 8–9, phải thay thế dần bằng các tướng chống chịu/đấu sĩ 3–5G (`Dr. Mundo 5G`, `Shyvana 4G`, `Leona 4G`, `Thresh 4G`, `Galio 3G`, `Tibbers 3G`, `Yone 4G`).
- **Cân bằng Kích Hệ Đa Tộc vs Độ Trâu Tuyến Đầu:** Khi build các bài đa hệ cho `Jazz` / `Smeech (7G)` (cần >= 8 Tộc/Hệ không phải duy nhất), không hy sinh dàn tank để nhồi tướng 1–2G lấy 9–10 hệ. Đội hình Cấp 9 chuẩn phải giữ đủ **>= 4 tướng tuyến đầu (3–5G)** và kích ít nhất **2 hệ phòng thủ/bổ trợ tuyến đầu** (`Frontman`, `Bodyguard`, `Juggernaut`, `Manager` Spotlight).
- **Quy tắc Giữ Tướng Mở Khóa (`Unlock Persistence`):** Một khi đã mở khóa tướng (ví dụ `Tibbers 3G` từ `Annie 2*` cầm 1 đồ), tướng đó đã nằm vĩnh viễn trong bể shop cá nhân. Lên Cấp 8–9 khi có `Shyvana (4G)` thì **bỏ `Annie` ra** để nâng cap mà vẫn giữ `Tibbers` trên sân.
- **Tối ưu Ấn Không Ghép Được (ví dụ `Ấn Jazz` từ `Linh Thú Vào Bếp`):** Gắn Ấn lên các tướng Tank/Đa dụng 4–5G (`Shyvana`, `Leona`, `Dr. Mundo`, `Thresh`) để kích `4 Jazz` ngay từ Cấp 8, sau đó ở Cấp 9 có thể bỏ bớt tướng Jazz yếu (`Lucian` hoặc `Bard`) nếu cần nhường slot cho tướng 4–5G nâng cap.

## 5. Kỷ luật Ghép Đồ Carry Late-Game & Phân Bổ Găng Đạo Tặc (`Carry Itemization & Thief's Gloves Discipline`)
- **Bắt buộc giữ mảnh ghép `Cuồng Đao Guinsoo` cho Carry Tốc Đánh (`Jinx`, `Zeri`, `Smeech`, `Aphelios`):** Không khuyến khích ghép bộ đồ thiếu tốc đánh tăng tiến (như `Kiếm Tử Thần + Bùa Đỏ + Diệt Khổng Lồ`) nếu mục tiêu là đánh Top 1 ở Cấp 9, vì sẽ không đủ DPS xuyên qua các dàn chắn nhiều máu/hồi phục (`6 Juggernaut`, `4/6 Bodyguard`).
- **Không gắn `Găng Đạo Tặc (Thief's Gloves)` cho Carry/Phụ Đam chủ lực (`Gwen`, `Jinx`, `Aurora`, `Smeech`):** `Thief's Gloves` có rủi ro roll ra đồ Tank ở round quyết định làm hụt sát thương; chỉ lắp lên tướng phụ/tank dự phòng ít đồ (`Leona`, `Briar`, `Yone`, `Elise`).
- **Tích hợp Kiểm tra Thực tế (Post-Game Riot API):** Khi người dùng hỏi phân tích trận vừa đánh, sử dụng `python3 assistant/tft19_cli.py history --count 1` (đã cấu hình trong `.env`) để đối chiếu trực tiếp bàn đấu, đồ và lõi với nhà Top 1 trước khi kết luận.
