# TFT Set 19: Prismatic Tour — Tactical Reasoning Rules

Mọi câu trả lời tư vấn chiến thuật, cập nhật dữ liệu (`data/*.json`, `docs/*.md`) và logic code (`engine/`, `assistant/`) trong workspace này BẮT BUỘC phải tuân thủ 11 bước kiểm tra logic (Sanity Checks) dưới đây trước khi xuất kết quả:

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

## 3. Kỷ luật Mở Khóa, Bể Tướng Cá Nhân & Phân tầng Khả năng Lên bài (`Unlock, Shop Pool & Comp Feasibility`)
- **Tận dụng `Next-Shop Guarantee`:** Tướng vừa hoàn thành điều kiện mở khóa (và đạt đủ *Yêu cầu Cấp độ*) chắc chắn xuất hiện **1 bản sao ở cửa hàng kế tiếp**. Chủ động căn round hoàn thành nhiệm vụ (như lên 12 sao K/DA ở Stage 3–4 mở `Akali K/DA`, hoặc để 1 tank hàng đầu ở Lv8 mở `Vladimir`) để lấy tướng 5G/7G với 0 vàng roll.
- **Bảo vệ xác suất roll (`Shop Pool Hygiene`):** Tướng chưa mở khóa không tồn tại trong bể shop cá nhân (trong đó bậc 4G có 9/22 tướng khóa, 5G có 11/19 tướng khóa, 7G có 4/4 tướng khóa). Khi đang roll Carry ở bậc giá `C`, luôn nhắc tránh kích hoạt điều kiện mở khóa của các tướng `C` vàng ngoài đội hình để không làm loãng shop (ví dụ đánh `Zeri 5G` thì giữ nguyên bể 8 tướng 5G mở sẵn, không mở thêm trong 11 tướng 5G khóa).
- **Phân tầng Khả năng Lên bài theo điều kiện mở khóa:**
  - *Tướng mở sẵn / Mở khóa 1 bước (dễ chốt):* Như `Jinx` (Lv7 + 3 đồ), `Kayle` (Lv7 + 4 Swiftstriker/Pentakill), hoặc 4G mở sẵn (`Ahri`, `Xayah`, `Jhin`, `Graves`) -> ưu tiên chốt giữ bàn khi máu thấp hoặc cần xoay bài nhanh ở Stage 4.
  - *Tướng tích lũy từ Stage 2–3:* Như `Thresh` (275–300s *Captivated*), `Gwen` (250 *Fan Cheer*), `Teemo` (900 *Hyperpop Hype*) -> chỉ định hướng khi đã có khung mồi tích lũy từ đầu/giữa trận.
  - *Tướng nhiều tầng điều kiện (rủi ro cao):* Như `Aphelios 5G` (`Alune 2*` hoặc `Yone 2*`), `Baron Nashor 7G` (60.000 sát thương `Malzahar` + 5 nhạc cụ), `Sona 7G` (Lv10 + 15 *Inspired*) -> tuyệt đối không ép người chơi đang ít máu theo đuổi.
- **Loại trừ Akali 5G:** Khi đánh form K/DA hướng tới `Akali (K/DA)` (12 sao K/DA), luôn nhắc không được tích đủ 350 Bling của True Damage trước đó (và ngược lại), vì mở khóa một phiên bản sẽ khóa vĩnh viễn phiên bản kia trong trận đấu.

## 4. Nâng Cap Đội Hình Cấp 9 & Chống Mỏng Tank Tuyến Đầu (`Level 9 Board Cap & Frontline Integrity`)
- **Bắt buộc nâng cấp dàn chắn ở Cấp 8/9 (trừ bài Reroll 3-sao):** Không bê nguyên các tướng 1–2G máu giấy dùng để giữ máu/kích hệ đầu trận (`Annie 2G`, `Ezreal 2G`, `Jax 2G`, `Elise 1G`, `Varus 1G`) vào đội hình chốt ở Cấp 9. Khi lên Cấp 8–9, phải thay thế dần bằng các tướng chống chịu/đấu sĩ 3–5G (`Dr. Mundo 5G`, `Shyvana 4G`, `Leona 4G`, `Thresh 4G`, `Galio 3G`, `Tibbers 3G`, `Yone 4G`).
- **Cân bằng Kích Hệ Đa Tộc vs Độ Trâu Tuyến Đầu:** Khi build các bài đa hệ cho `Jazz` / `Smeech (7G)` (cần >= 8 Tộc/Hệ không phải duy nhất), không hy sinh dàn tank để nhồi tướng 1–2G lấy 9–10 hệ. Đội hình Cấp 9 chuẩn phải giữ đủ **>= 4 tướng tuyến đầu (3–5G)** và kích ít nhất **2 hệ phòng thủ/bổ trợ tuyến đầu** (`Frontman`, `Bodyguard`, `Juggernaut`, `Manager` Spotlight).
- **Quy tắc Giữ Tướng Mở Khóa (`Unlock Persistence`):** Một khi đã mở khóa tướng (ví dụ `Tibbers 3G` từ `Annie 2*` cầm 1 đồ), tướng đó đã nằm vĩnh viễn trong bể shop cá nhân. Lên Cấp 8–9 khi có `Shyvana (4G)` thì **bỏ `Annie` ra** để nâng cap mà vẫn giữ `Tibbers` trên sân.
- **Tối ưu Ấn Không Ghép Được (ví dụ `Ấn Jazz` từ `Linh Thú Vào Bếp`):** Gắn Ấn lên các tướng Tank/Đa dụng 4–5G (`Shyvana`, `Leona`, `Dr. Mundo`, `Thresh`) để kích `4 Jazz` ngay từ Cấp 8, sau đó ở Cấp 9 có thể bỏ bớt tướng Jazz yếu (`Lucian` hoặc `Bard`) nếu cần nhường slot cho tướng 4–5G nâng cap.
- **Kỷ luật K/DA Up Cấp (`10 Sao + Choreographer` > `13 Sao Thiếu Hệ`):** Khi đánh K/DA Fast 8/9, chỉ chạm `12 sao` tạm thời để mở `Akali (K/DA)`, sau đó ưu tiên chốt **`10 sao K/DA` + `2–3 Choreographer`** (`Garen 4G`, `Nidalee 5G`, `Rakan 7G`) và nâng `Dr. Mundo 2* / Akali 2*`, không giữ `Neeko/Gragas/Lillia` ở Lv9 chỉ để ép `13 sao` mà mất hệ phụ cho `Ahri`.
- **Kỷ luật Xả Vàng Stage 5-5+ (`Zero-Gold-Left End-Game`):** Từ `Stage 5-5 / Stage 6` trở đi, khi máu đã xuống ngưỡng 1–2 mạng, bắt buộc **xả cạn vàng** để nâng `2*` các tướng `1*` còn kẹt trên sân hoặc đẩy cấp (Lv9/Lv10), tuyệt đối không để bị loại khi vẫn ôm `20–40+ vàng` dư.

## 5. Kỷ luật Ghép Đồ Carry Late-Game & Phân Bổ Găng Đạo Tặc (`Carry Itemization & Thief's Gloves Discipline`)
- **Bắt buộc giữ mảnh ghép `Cuồng Đao Guinsoo` cho Carry Tốc Đánh (`Jinx`, `Zeri`, `Smeech`, `Aphelios`):** Không khuyến khích ghép bộ đồ thiếu tốc đánh tăng tiến (như `Kiếm Tử Thần + Bùa Đỏ + Diệt Khổng Lồ`) nếu mục tiêu là đánh Top 1 ở Cấp 9, vì sẽ không đủ DPS xuyên qua các dàn chắn nhiều máu/hồi phục (`6 Juggernaut`, `4/6 Bodyguard`).
- **Không gắn `Găng Đạo Tặc (Thief's Gloves)` cho Carry/Phụ Đam chủ lực (`Gwen`, `Jinx`, `Aurora`, `Smeech`):** `Thief's Gloves` có rủi ro roll ra đồ Tank ở round quyết định làm hụt sát thương; chỉ lắp lên tướng phụ/tank dự phòng ít đồ (`Leona`, `Briar`, `Yone`, `Elise`).
- **Tích hợp Kiểm tra Thực tế (Post-Game Riot API & Phân tích Qua Các Vòng Đấu):** Khi người dùng hỏi phân tích trận vừa đánh, BẮT BUỘC sử dụng `python3 assistant/tft19_cli.py history --count 1` (đã cấu hình trong `.env`) để đối chiếu trực tiếp bàn đấu, đồ, lõi, `gold_left`, `last_round` (`Stage X-Y`) và nhịp độ cả 8 nhà trong lobby với nhà Top 1 trước khi kết luận. Mọi bài phân tích sau trận phải trình bày **theo tiến trình các vòng đấu (`Stage 2 -> Stage 3 -> Stage 4 -> Stage 5+`)**: đối chiếu điểm dừng `Stage X-Y`, lượng vàng dư khi bị loại (`gold_left`), nhịp nâng cấp/xả tiền so với phần còn lại của lobby, và ghi rõ giới hạn dữ liệu (Riot TFT Match-v1 API chỉ trả snapshot cuối trận chứ không có timeline từng round, nên diễn biến Stage 2–4 được tổng hợp từ dữ liệu phiên chơi kết hợp snapshot cuối trận).

## 6. Kỷ luật Flex, Bản chất Lõi Kinh Tế (`Clear Mind`) & Đối Soát Map/Encounter
- **Cấm tự suy diễn Map / Kỳ Ngộ (`Encounter Verification`):** Nếu người chơi báo một Map/Encounter chưa có chi tiết thời điểm & phần thưởng trong `docs/` hoặc `data/`, **tuyệt đối không tự bịa cơ chế** — phải hỏi xác nhận lại. Đối với **Map Lò Rèn Trang Bị**, cơ chế chuẩn là trả **2 Mảnh Trang Bị + 2 Búa Rèn tại `3-3`** (không có đồ từ `1-1`), giúp người chơi tự tin ghép đồ tạm ở Stage 2 rồi dùng Búa Rèn ở `3-3` xoay bài Flex.
- **Hiểu đúng bản chất Lõi `Thông Thoáng (Clear Mind)` & Lõi Kinh tế/XP (`Level Up!`, `Hedge Fund`, `Upward Mobility`):**
  - Vì `Clear Mind` bắt buộc **trống hàng chờ cuối mỗi round**, người chơi không giữ được cặp để nâng `2*` đầu trận -> **`Clear Mind` KHÔNG phải lõi giữ máu**. Bản chất nó là lõi **đánh đổi máu Stage 2–3 lấy XP vượt cấp lên Cấp 8 ở `4-1`/`4-2`** rồi xả tiền xoay bàn 4–5G.
- **Chống Chốt Bài Cứng (`Anti-Tunnel-Vision & Fast-8 Flex`):**
  - Trừ khi người chơi lấy Lõi khóa bài (`Hero Augments`, `Prismatic Tour`, `Early Learnings`), **tuyệt đối không khóa cứng 1 đội hình duy nhất từ Stage 2**.
  - Ở Stage 2–3, chỉ định hướng **nhóm đồ linh hoạt** (VD: đồ AD chí mạng/tốc đánh dùng chung cho `Jinx`, `Jhin`, `Xayah`, `Zeri`, `Yasuo`, `Akali TD`).
  - Ở Stage 4 (`4-1`/`4-2`), luôn ưu tiên đưa **2–3 cửa Carry 4G dễ chốt theo shop** — shop ra con nào `2*` trước hoặc mở khóa 1 bước đơn giản (VD: 3 đồ lên tướng `Ionic Spark`/`Hitmaker` mở thẳng `Jinx 4G`) thì chốt giữ bàn ngay, **không ép người chơi đang ít máu chờ mở khóa tướng 5G nhiều tầng điều kiện** (như `Alune 2*/Yone 2* -> Aphelios 5G`).

## 7. Kỷ luật Collab Flex, Pool 40 Biến thể & Lõi Tương tác Orb (`Bonus Gifts`)
- **Collab là Flex Engine, KHÔNG phải bài chốt cứng:** Mỗi trận đấu xoay ngẫu nhiên **1 trong 40 tổ hợp định sẵn** gồm **5–6 tướng** (1G–5G) + **Sona (7G)** luôn mang tag Collab. Dùng `3 Collab` ở Stage 2–3 để lấy **+12% AD/AP** và farm stack *Inspired* (tướng Collab gây/nhận sát thương **8 lần** trong PvP -> *Inspired*; mỗi **7 lần *Inspired*** rơi 1 Loot Orb). Không giữ tướng Collab 1–2G máu giấy làm Tank Cấp 8–9 chỉ để ép `5 Collab` (+22% AD/AP).
- **Khai thác Lõi tối ưu cho Collab & Quy tắc Patch 19.1:**
  - *Lõi ưu tiên:* Nhóm Đa Hệ (`Stand United`, `Bronze for Life`, `Trait Tracker`, `Flexible`), nhóm đẩy Cấp 9/10 mở Smeech/Sona (`Level Up!`, `Invested+`/`++`, `Birthday Present`, `Subscription Service`, `Duplicator Deal`), nhóm xoay tướng/câu giờ (`Pandora's Bench`, `Booster Box`, `Cheat Code`, `Healing Orbs`). Không tồn tại lõi `Collab Crest / Collab Crown`.
  - *Quy tắc `Quà Tặng Thêm (Bonus Gifts)` (Patch 19.1):* Tuy tỉ lệ chung được buff **25% → 35%**, Riot đã **giảm tỉ lệ kích hoạt riêng đối với các Orb ngoài PvE (`non-PvE orbs` như Orb của Collab)**. Vì vậy chỉ lấy `Bonus Gifts` ở `2-1` khi có sẵn khung `3 Collab` / `Ionic Spark` để snowball tài nguyên sớm; **không ép lấy ở `3-2`/`4-2`** khi đang thiếu sức mạnh giao tranh trực tiếp.
- **Kỷ luật Khảo sát Lõi (Cross-Mechanism & Patch Verification):** Khi đánh giá lõi cho bất kỳ hệ có cơ chế đặc thù nào (như Collab đẻ Orb), BẮT BUỘC kiểm tra cả tương tác chéo với Lõi tài nguyên (`Bonus Gifts`, `Flexible`, `Invested+`, `Subscription Service`, `Pandora's Bench`) và đối soát Patch Notes mới nhất để không tư vấn dựa trên tương tác PBE đã bị nerf.

## 8. Bắt Buộc Kèm Mã Đội (`Team Planner Code`) Khi Tư Vấn Đội Hình
- **Mọi câu trả lời gợi ý đội hình, form bài, hoặc khung Cấp 8/9 BẮT BUỘC phải kèm theo Mã Team Planner Set 19 (`02...TFTSet19`)** để người chơi copy dán thẳng vào client TFT mà không cần hỏi lại.
- **Cách sinh mã chuẩn:** Luôn chạy `python3 assistant/tft19_cli.py code --comp "<tên>"` hoặc `python3 assistant/tft19_cli.py code --units "<danh sách tướng>"` (dùng `engine/tactical_engine.py`), tuyệt đối không tự bịa chuỗi hex. Nếu khung có 2 biến thể (ví dụ Cấp 8 và Cấp 9), xuất rõ mã cho khung chính (và khung mở rộng nếu khác tướng).

## 9. Minh bạch Nguồn Dữ liệu & Tách bạch Suy luận (`Source Attribution & Inference Discipline`)
- **Tách bạch Dữ kiện quan sát được vs Suy luận chiến thuật (`Observed vs Inferred`):**
  - Khi trích dẫn hoặc phân tích nguồn ngoài (`TFTAcademy`, `MetaTFT`, `Tactics.tools`, `Mobalytics`, Patch Notes) hoặc tài liệu nội bộ (`data/*.json`, `docs/*.md`), **CHỈ** gán cho nguồn đó những con số, nhận định, trang bị hoặc lý do được ghi rõ trong nội dung đã đọc.
  - **Cấm gán ý cho nguồn gốc:** Khi tự giải thích *vì sao* một guide/tác giả chọn hướng build (ví dụ: lý do ghép `Shojin` thay vì `Blue Buff`, lý do xếp bài hoặc đánh giá Tier) mà nguồn không viết ra, BẮT BUỘC phải đánh dấu rõ đó là **suy luận cá nhân** (*"Theo góc nhìn flex..."*, *"Suy luận thêm..."*), tuyệt đối không diễn đạt như thể tác giả/nguồn gốc đã nói điều đó.
  - **Minh bạch phạm vi & thời điểm số liệu:** Khi đưa số liệu thống kê (`Avg Place`, `Top 4%`, `Winrate`, `Item Delta`), luôn ghi rõ nguồn, phiên bản/thời điểm (PBE hay Live), và thừa nhận thẳng nếu chỉ số cụ thể (như `Item Delta` từng món) chưa được kiểm tra trực tiếp.

## 10. Cào Dữ Liệu Live Theo Đúng Nguồn Được Nhắc (`Targeted Live Scraping`)
- **Nhắc nguồn nào — chạy ngay tool cào đúng nguồn đó (không dùng `search_web` hay `browser` mò thủ công):** Khi người dùng nhắc tới **TFTAcademy**, **MetaTFT**, **CoachingTFT**, hoặc **DataTFT** (để tra meta, tier list, đồ, lõi, tricks/tips, hoặc cập nhật dữ liệu), BẮT BUỘC chạy ngay lệnh CLI tương ứng bằng `run_command`:
  - **TFTAcademy:** `python3 assistant/tft19_cli.py scrape --source tftacademy` -> đọc kết quả tại `data/scraped_tftacademy.json`.
  - **MetaTFT:** `python3 assistant/tft19_cli.py scrape --source metatft` -> đọc kết quả tại `data/scraped_metatft.json`.
  - **CoachingTFT:** `python3 assistant/tft19_cli.py scrape --source coachingtft` -> đọc kết quả tại `data/scraped_coachingtft.json`.
  - **DataTFT (Tricks / Tips):** `python3 assistant/tft19_cli.py scrape --source datatft` -> đọc kết quả tại `data/scraped_datatft.json`.
  - **Nhiều nguồn cùng lúc:** `--source tftacademy,metatft` hoặc `--source all` (CHỈ dùng `all` khi người dùng yêu cầu tổng hợp/đối chiếu tất cả các nguồn; nếu chỉ nhắc 1 nguồn thì tuyệt đối chỉ cào 1 nguồn đó để tối ưu tốc độ).
- Có thể truyền thêm `--json` hoặc `--top <N>` (hoặc đọc trực tiếp file `data/scraped_<source>.json` vừa xuất) để lấy chi tiết từng bài đấu, trang bị, lõi và tips/tricks trước khi trả lời.

## 11. Lộ trình Lên bài qua Các Giai đoạn (`Stage-by-Stage Progression`)
- **Stage 2 (`2-1` → `2-7`) — Định hướng đồ Flex & Mở mồi rẻ:** Không chốt cứng 1 đội hình (trừ khi lấy lõi khóa bài ở `2-1`), chỉ ghép nhóm đồ linh hoạt giữ máu và mở khóa các mảnh mồi sớm nếu khớp khung (`Kobuko`, `Ashe`, `Tibbers`, `Evelynn`, hoặc `3 Collab` farm Orb). Nếu cầm `Clear Mind`, chấp nhận mất máu nhẹ vì trống hàng chờ thay vì cố roll/giữ cặp.
- **Stage 3 (`3-1` → `3-7`) — Phân nhánh nhịp & Tích điều kiện ẩn:** Bài Reroll 1G/2G slow-roll tại Lv5/Lv6; bài Fast 8/9 giữ máu bằng khung sẵn có, không roll cạn vàng và kẹp sẵn hệ để tích tiến trình mở khóa cho Stage 4 (`Classical` -> `Thresh`, `Ionic Spark` -> `Gwen`, `Rock` -> `Vayne`).
- **Stage 4 (`4-1` → `4-7`) — Điểm gãy Cấp 7 & Chốt Carry 4G ở Cấp 8:** Cấp 7 là ngưỡng mở khóa của đa số tướng 4G — chỉ kích đúng nhiệm vụ Carry/Tank cần dùng, tránh mở nhầm 4G ngoài bài. Lên Cấp 8 (`4-1`/`4-2`), mở 2–3 cửa Carry 4G, chốt theo con ra `2*` trước hoặc mở 1 bước dễ nhất, chuyển đồ và thay dần dàn chắn 1–2G lên 3–4G.
- **Stage 5+ (`5-1` → End-game) — Nâng Cap Cấp 9 & Xả cạn vàng:** Lên Cấp 9 bổ sung 5G/7G, đảm bảo đủ >= 4 tướng tuyến đầu 3–5G (theo Mục 4), tối ưu đồ Carry tốc đánh bằng `Cuồng Đao Guinsoo` (không lắp `Thief's Gloves` cho chủ lực), và xả sạch vàng từ `5-5` / Stage 6 khi còn 1–2 mạng (`Zero-Gold-Left`).
