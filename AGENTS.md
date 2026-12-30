# TFT Set 19: Prismatic Tour — Tactical Reasoning & Live-Lookup Harness

Mọi câu trả lời tư vấn chiến thuật, đánh giá đội hình/trang bị, cập nhật dữ liệu (`data/*.json`, `docs/*.md`) và logic code (`engine/`, `assistant/`) trong workspace này BẮT BUỘC phải tuân thủ các nguyên tắc cốt lõi dưới đây. **Tuyệt đối không hard-code, không đếm hệ nhẩm và không trả lời dựa trên trí nhớ (kể cả ký ức từ các mùa TFT cũ)** — mọi thông số, kỹ năng, điều kiện mở khóa và tương tác cơ chế phải được kiểm định động từ dữ liệu chuẩn hoặc nguồn live.

---

## 1. Giao Thức Tra Cứu Sống, Kiểm Định CLI & Báo Cáo Patch (`Live-First Lookup & CLI Verification Gate`)
- **Hệ thống Nguồn chân lý cục bộ (`Single Source of Truth`):**
  - `data/live_catalog.json`: Hợp nhất đa nguồn (**TFTFlow Live Client Bin** + **MetaTFT EN/VI** + **Riot Data Dragon `vi_VN`** + **TFTraits HP Cross-fill** + **Hotfix Overrides**) gồm chỉ số gốc (`initialMana/mana`, `is_manaless`, `uses_ammo`), kỹ năng EN/VI + `extra_abilities` (Lõi Anh Hùng/đa dạng), `utility_tags`, tộc/hệ, trang bị/tạo tác/ánh sáng (`stat_line`), lõi nâng cấp (`rounds`: `2-1`, `3-2`, `4-2`), 25 Kỳ Ngộ, 30 `roles` hệ thống và 24 `armory_items`.
  - `data/live_mechanics.json` (`scrapers/sync_mechanics_data.py`): Toàn bộ **50 bảng Loot & Minigame client-bin (`DT_*`)** (gồm đủ 3 bậc `Cheat Code I/II/III` & mọi chuỗi Stage 2–6+, `Booster Box/Pack`, `Call To Chaos`, `Golden Egg`, `True Damage`, `Hyperpop`, `8-Bit`, `Tango`, `Indie`, `Gu Feng`, `Beach Pop`, `Collab`...), 5 nhiệm vụ Prismatic Quest, bảng Decibel `Illbeats`, 8 Special Armory/Selector Slots, cùng **Augment & Item Tier Lists Live** từ TFTAcademy & CoachingTFT.
  - `data/set19_schema.json`, `data/hotfix_overrides.json`, `data/encounters.json`, `data/reward_milestones.json`, `data/positioning_playbook.json`: Chuỗi nhiệm vụ mở khóa, lớp vá nóng hotfix/micropatch (`sync` tự động áp lên `live_catalog.json`), mốc cấp, công thức ấn, bảng thưởng nổ hũ và nguyên tắc xếp bài.
  - **Quy trình tự động trọn gói (`Automated Full Pipeline`):** Khi người dùng yêu cầu **"sync data"**, **"sync lại"**, hoặc **"sync web lite"** (nếu không nói rõ chỉ sync catalog), BẮT BUỘC chạy trọn gói `python3 assistant/tft19_cli.py pipeline` (tự động cào 4 nguồn meta gồm TFTAcademy + đồng bộ `live_catalog.json` & `live_mechanics.json` + kiểm tra dịch tiếng Việt + sync icon + export `web/dist/` + check `--all` + audit). Không chạy mỗi `tft19_cli.py sync` lẻ làm bỏ sót thay đổi tên/đội hình bên TFTAcademy hay Web Lite. Nếu `translate_comps_vi.py` báo còn `Missing > 0` (vd do chưa có `GEMINI_API_KEY`), BẮT BUỘC tự dịch bổ sung đầy đủ vào `data/translations_vi.json` rồi export lại `web/dist/` trước khi kết thúc (chỉ dùng `tft19_cli.py sync` khi chỉ định riêng đồng bộ catalog/mechanics).
  - **Cấm tin mù vào văn bản tĩnh:** Không lấy ghi chú cũ trong `docs/*.md` hay `data/meta_playbooks.json` làm căn cứ nếu chưa đối chiếu với `live_catalog.json` / `set19_schema.json`.
- **Cổng Kiểm Định CLI Bắt Buộc (`Zero-Assumption CLI Gate`):**
  1. **Kiểm định Đội hình / Mã Team Planner:** Khi giải mã mã `02...TFTSet19`, nhận xét bài người chơi gửi, hoặc **trước khi xuất bất kỳ gợi ý khung đội hình / tướng kẹp thêm (splash unit) nào**, BẮT BUỘC chạy `python3 assistant/tft19_cli.py inspect "<02...TFTSet19 | danh sách tướng>"` (hoặc `python3 assistant/tft19_cli.py code --units "..."` — tự động in cảnh báo kiểm định) và đọc kỹ kết quả kiểm tra Cổng Mở Khóa, Tuyến đầu và Tiện ích nội tại trước khi viết câu trả lời.
  2. **Tra cứu Thực thể Tức thì:** Khi cần xác minh kỹ năng tướng, cờ `MANALESS`/`AMMO`, hiệu ứng trang bị/tạo tác, vòng xuất hiện lõi (`rounds`), hoặc Kỳ Ngộ, chạy `python3 assistant/tft19_cli.py lookup "<tên>"`.
  3. **Kiểm tra Độ mới (`Freshness Audit` & Hotfix Cross-Check):** Khi hỏi về cơ chế dễ biến động hoặc vừa có bản vá mới, chạy `python3 assistant/tft19_cli.py audit` (và `sync` nếu catalog cũ). Không mặc định tin 100% vào `live_catalog.json` ngay cả khi vừa `sync` nếu câu hỏi đi sâu vào **ngưỡng nhiệm vụ, mana, hoặc chỉ số của 1 tướng/lõi cụ thể** (vì feed lookup MetaTFT có thể trễ sau micropatch/hotfix). Khi phát hiện buff/nerf mới nhất đã xác minh chưa có trong feed gốc, **BẮT BUỘC tra cứu live** qua `search_web` hoặc `scrape`, cập nhật `data/hotfix_overrides.json` và chạy lại `sync`.
- **Cào dữ liệu Live theo đúng nguồn được nhắc (`Targeted Live Scraping`):** Khi người dùng nhắc tới **TFTAcademy**, **MetaTFT**, **CoachingTFT**, hoặc **DataTFT**, BẮT BUỘC chạy ngay lệnh CLI tương ứng bằng `run_command` (không dùng `browser` mò thủ công):
  - `python3 assistant/tft19_cli.py scrape --source tftacademy` -> `data/scraped_tftacademy.json`
  - `python3 assistant/tft19_cli.py scrape --source metatft` -> `data/scraped_metatft.json`
  - `python3 assistant/tft19_cli.py scrape --source coachingtft` -> `data/scraped_coachingtft.json`
  - `python3 assistant/tft19_cli.py scrape --source datatft` -> `data/scraped_datatft.json`
  - Chỉ dùng `--source all` khi người dùng yêu cầu tổng hợp/đối chiếu tất cả các nguồn.
- **Học lỏm Giáo án Trung Quốc / Hàn Quốc (`CN/KR Zero-Token Video & Guide Extraction`):** Khi người dùng yêu cầu tìm/học lỏm giáo án từ video Short hoặc cao thủ Trung Quốc (`洛城烟雨楼`, `桃子别烦我`, `金铲铲剑神`, `曉星鏟鏟食堂`... đã đăng ký tại `data/cn_sources.json`), **TUYỆT ĐỐI KHÔNG** mở trình duyệt hoặc đọc video thủ công bằng vision token:
  1. Tra `data/cn_sources.json` và API đội hình S19 Tencent (`lineup_detail_total.json`), hoặc truy vấn `api.bilibili.com/x/web-interface/search/type` (kèm cookie trang chủ) + parse `window.__INITIAL_STATE__` trên `bilibili.com/video/<BVID>/` để lấy mô tả chứa mã đội hình và các video gốc liên quan.
  2. Với video YouTube: dùng Innertube `player` API / channel RSS (`videos.xml`) lấy phụ đề XML; nếu video không có phụ đề, tải `playerStoryboardSpecRenderer` và chạy **Apple Vision OCR (`VNRecognizeTextRequest`)** + **khớp mẫu icon `numpy`** đối chiếu trực tiếp với `assets/champions/*.png` để đọc chính xác tướng và vị trí 4×7 hex.
  3. **Kiểm định chuyển hệ ĐTCL (`CLI Audit Gate`):** Vì giáo án CN thường chơi trên *Đấu Trường Chân Lý Mobile TQ (金铲铲之战)* có thể khác ĐTCL ở vài chi tiết (vd thứ tự tính Flat Shred), mọi khung đội hình trích ra BẮT BUỘC chạy qua `tft19_cli.py inspect` / `code` để kiểm tra Cổng Mở Khóa, Tuyến đầu, Sunder/Burn và lưu nguồn đối chiếu vào `artifacts/video-notes/<id>/notes.md`.
- **Web Lite (`web/`):** Khi sửa `web/` hoặc cập nhật `scraped_tftacademy.json` cho bản web, đọc và tuân thủ quy trình build/check ảnh tại `web/AGENTS.md`.
- **Chuẩn báo cáo & Định lượng Patch Notes mới (`Structured Patch Summary & Quantitative Delta`):**
  - **Kiểm chứng Baseline & Công Cụ Diff Bắt Buộc (`Patch Baseline Verification & Zero-Miss CLI Diff`):** Feed `TFTSet19_latest_en_us.json` của MetaTFT có thể đóng băng ở bản đầu mùa (vd `19.1`, `rls-19.1.0`) và chậm hơn các micropatch/hotfix giữa kỳ (`19.1b`, `19.1c`). Khi phân tích bản vá sắp ra mắt (`PBE` -> Live) hoặc kiểm tra buff/nerf của một tướng/bài đấu:
    1. **BẮT BUỘC chạy `python3 assistant/tft19_cli.py patch-diff [--query "<tên1,tên2>"]`** (`scrapers/patch_diff.py`) — công cụ này quét đủ toàn bộ **5 lớp dữ liệu** (`stats`, `ability.attributeValues`, `ability.variables`, `curveValues`, `traits/items/augments/encounters`) và tự động kiểm tra độ lệch `_metadata.release` so với `set19_schema.json` / `hotfix_overrides.json`. **Cấm viết script diff chay một phần** (vd chỉ đọc `stats` hay `ability.variables` vốn rỗng ở Set 19).
    2. Nếu `latest` cũ hơn bản Live hiện tại (đối chiếu `set19_schema.json`, `hotfix_overrides.json` và `search_web` tìm Patch Notes micropatch gần nhất), BẮT BUỘC **tách riêng và loại trừ** toàn bộ thay đổi đã lên ở các micropatch trung gian (`19.1b`, `19.1c`) trước khi liệt kê. **Lưu ý lỗi bỏ sót tướng buff/nerf lặp lại:** Không được bỏ qua một tướng chỉ vì tên tướng đó từng xuất hiện ở micropatch trước — phải so sánh **chỉ số thực tế** (`vd: Kayle 42/63 [19.1] → 45/68 [19.1b] → 48/73 [19.2]`).
    3. Đối chiếu chéo với nguồn **Patch Rundown / Infographic đã chốt** (Riot official, `doihinhtft.vn`, `metatft.gg`, `tftactics.gg`) để xác nhận danh sách cuối cùng; **không phụ thuộc duy nhất vào `TFTSet19_pbe_en_us.json`** (vì feed lookup PBE có thể trễ hơn các ngày PBE cuối); đồng thời **cấm suy diễn** bài trở lại meta dựa trên buff của bản vá cũ.
    4. **Chiến lược `search_web` Đa Luồng khi kiểm tra Patch / Hotfix / Bugfix (`Multi-Track Hotfix Search Gate`):** **Cấm chỉ chạy 1 query gộp rộng** kiểu `"TFT" "19.2c" OR "19.2b" patch notes` (sẽ bị lệch về trang Patch Notes chính thức và bỏ sót hotfix sửa lỗi khẩn cấp không đánh số). Khi được hỏi có bản vá/hotfix mới không, BẮT BUỘC bắn song song ít nhất **2–3 luồng query tách biệt**:
       - *Luồng Chính thức:* `TFT "<major.minor>" mid-patch OR patch notes "<tháng năm>"` (kiểm tra bản cân bằng có đánh số).
       - *Luồng Hotfix / Bugfix / Exploit cộng đồng:* `site:reddit.com/r/TeamfightTactics OR site:reddit.com/r/CompetitiveTFT hotfix OR bugfix OR exploit OR disabled "<major.minor>"` (bắt các đợt vá lỗi server-side không có bài Patch Notes riêng).
       - *Luồng Thực thể (nếu người dùng nhắc tên tướng/đồ/lõi):* tra trực tiếp `"TFT" "<tên EN>" hotfix OR bug OR exploit OR disabled`.
       - *Lưu ý:* **`patch-diff` không đổi stat KHÔNG đồng nghĩa không có hotfix** (các bản sửa lỗi logic/exploit như HoJ hay toggle phần thưởng không đổi dữ liệu số trong JSON). Khi báo cáo, luôn tách rõ **bản cân bằng có đánh số** (`19.2b`) vs **hotfix sửa lỗi khẩn cấp** (dù cộng đồng có gọi không chính thức là `19.2c`).
  - Khi người dùng hỏi nội dung một bản vá/patch mới (Live, Mid-Patch, Hotfix hay PBE), BẮT BUỘC đối chiếu chỉ số cũ trong `data/live_catalog.json` / `data/set19_schema.json` và trình bày đủ **7 hạng mục chuẩn** theo đúng thứ tự — **hạng mục nào không có thay đổi vẫn phải liệt kê và ghi rõ `Không đổi`**:
    1. **Hệ thống & Kỳ ngộ (`Systems & Encounters`)**
    2. **Tộc / Hệ (`Traits`)**
    3. **Tướng (`Champions`)** — tách rõ theo từng bậc giá (`1G`, `2G`, `3G`, `4G`, `5G & 7G`); bậc nào không chỉnh sửa phải ghi `Không đổi`.
    4. **Lõi Nâng Cấp (`Augments`)**
    5. **Trang Bị, Tạo Tác & Đồ Ánh Sáng (`Items, Artifacts & Radiant`)**
    6. **Cơ chế Mở khóa (`Unlock Conditions`)**
    7. **Sửa lỗi (`Bug Fixes`)**
  - Khi đánh giá tác động của bản vá lên Meta: tính **% biên độ thay đổi tương đối (`% Relative Delta`)** trên DPS/EHP/Mana/Kinh tế kết hợp thống kê trước vá (`Avg Place`, `Top 4%`, `Winrate`, `Pick Rate`), phân tầng rõ: *Tinh chỉnh nhẹ (`< 6–8%`)*, *Khuếch đại Tộc/Hệ*, và *Đột biến Điểm gãy / Kinh tế (`>= 12–15%` hoặc đổi mốc mana/nổ hũ)*, đồng thời phân tích cả **dịch chuyển gián tiếp** (bài giữ nguyên sức mạnh nhưng tăng hạng nhờ các đối thủ đầu bảng bị nerf, hoặc biến thể nhánh khác của cùng carry hưởng lợi).

---

## 2. Đồng Bộ Vai Trò Carry/Tank & Ràng Buộc Lõi Nâng Cấp (`Augment-to-Carry & Stage Gate`)
- **Cấm bê nguyên bảng đồ mặc định (`bis_items`) khi đánh theo Lõi đặc thù.** Phải xét cơ chế cộng chỉ số của Lõi trước khi chỉ định Carry chính và Tank chính:
  - **Lõi cường hóa tướng 1 Vàng (vd: `Early Learnings`):** Carry chính và Tank chính phải là **tướng 1 Vàng 3-Sao** để tận dụng tối đa chỉ số cộng thêm; không nhịn đồ chờ tướng đắt tiền làm carry chính.
  - **Lõi Anh Hùng (`Hero Augments` 1–2G):** Tướng của Lõi chuyển từ Tank sang Carry chính (ăn 3 đồ sát thương), bắt buộc chỉ định một tướng khác trong khung làm Tank chính thay thế.
  - **Lõi khóa 3-sao (`Duplicator Deal`):** Tuyệt đối không gợi ý đội hình Reroll hoặc đếm sao; định hướng sang Fast 8/9 đánh khung tướng 4G/5G/7G 2-sao.
- **Khớp Lõi theo Win-Condition (`Win-Condition Augment Matching`):**
  - *Fast 8 AP:* Ưu tiên lõi AP/Mana/đồ (`Staffsmith`, `CasterApprentice`, `GlassCannon`, `WandOverflow`, `CryMeARiver`).
  - *Fast 8 AD / Đấu sĩ:* Ưu tiên lõi chỉ số giao tranh/tuyến đầu/Kiếm (`FocusedFire`, `HoldTheLine`, `BodyguardTraining`, `Swordsmith`).
  - *Fast 9 / Max Cap:* Ưu tiên lõi kinh tế/XP muộn (`LevelUp`, `LateGameSpecialist`, `LateGameScaling`, `UpwardMobility`, `BirthdayPresent`).
  - *Reroll:* Ưu tiên lõi lượt roll/sao (`PrismaticTicket`, `TradeSector`, `HeroicGrabBag`, `PandorasBench`, `NoScoutNoPivot`).
- **Ràng buộc Vòng xuất hiện & Điều kiện Lõi (`Augment Round & Trait Compatibility Gate`):** Luôn tra `rounds` (`2-1`, `3-2`, `4-2`), `associated_traits`, `incompatible_traits` và tag máu (`NoLowHealth`) trong `live_catalog.json` qua `tft19_cli.py lookup`. Tuyệt đối không ghép hai lõi cùng chỉ xuất hiện ở `2-1` (Lõi Anh Hùng, `Prismatic Tour` nhiệm vụ tộc, `Early Learnings`, `Buried Treasures III`, `Booster Box`, `Advanced Loan`...) trong một trận, và không gợi ý lõi khóa vòng ở vòng không hợp lệ.

---

## 3. Kỷ Luật Cổng Mở Khóa, Tướng Mồi & Bảo Vệ Bể Tướng (`Unlock Gate, Holders & Shop Pool Hygiene`)
- **Kiểm tra Cổng Mở Khóa Thực Chiến (`Unlock Gate Check — Cấm Gợi Ý Kẹp Dạo Tướng Khóa Ngoài Bài`):** Trước khi đề xuất bất kỳ tướng nào vào khung (đặc biệt là tướng kẹp thêm 4G/5G/7G ở Cấp 8–9), BẮT BUỘC phân loại tướng đó theo 4 nhóm từ `set19_schema.json` / `inspect`:
  1. *Base Unlocked (Mở sẵn trong shop):* Được phép kẹp linh hoạt vào mọi đội hình để kích hệ/nâng cap.
  2. *In-Line Unlock (Mở tự nhiên từ chính tướng/tộc trong lộ trình của bài):* Hợp lệ; chỉ rõ mốc Stage/Cấp mở khóa.
  3. *Generic / Econ-Tempo Unlock (Mở theo mốc vàng, cấp, chuỗi hoặc điều kiện xếp sân chung không khóa tộc):* Chỉ gợi ý kèm điều kiện trận đấu cụ thể (vd: phải đang giàu/dư vàng mới mở được tướng yêu cầu mốc vàng cao).
  4. *Off-Trait / Anchor-Locked (Đòi hỏi triển khai tướng mồi đặc thù hoặc tích lũy mốc sao/điểm của tộc ngoài bài):* **CẤM TUYỆT ĐỐI gợi ý kẹp lẻ hoặc xoay ngang ở cuối trận** nếu đội hình không đi qua khung tộc/tướng mồi đó.
- **Xác minh Tướng Cầm Đồ Hộ & Tướng Kích Mở Khóa (`Item-Holder Trait Verification`):** Mọi tướng đầu/giữa trận được chỉ định giữ máu, cầm đồ hộ hoặc kích điều kiện mở khóa phải được kiểm chứng đúng tộc/hệ và vai trò sát thương trong `live_catalog.json` — tuyệt đối không gán nhầm tộc/hệ giữa các tướng cùng bậc giá.
- **Tận dụng `Next-Shop Guarantee`:** Tướng vừa hoàn thành điều kiện mở khóa (và đạt đủ `min_level` trong `data/set19_schema.json`) chắc chắn xuất hiện **1 bản sao ở cửa hàng kế tiếp**. Chủ động căn round hoàn thành nhiệm vụ để lấy tướng chủ lực với 0 vàng roll.
- **Bảo vệ xác suất roll (`Shop Pool Hygiene`):** Tướng chưa mở khóa không tồn tại trong bể shop cá nhân. Khi đang roll Carry ở bậc giá `C`, luôn nhắc tránh kích hoạt điều kiện mở khóa của các tướng `C` vàng ngoài đội hình để không làm loãng shop.
- **Phân tầng khả năng lên bài theo Máu & Nhịp trận:**
  - *Mở sẵn / Mở khóa 1 bước:* Ưu tiên chốt giữ bàn khi máu thấp hoặc cần xoay bài nhanh ở Stage 4.
  - *Tích lũy từ Stage 2–3:* Chỉ định hướng khi đã có khung mồi tích lũy từ đầu/giữa trận.
  - *Nhiều tầng điều kiện / Rủi ro cao:* Tuyệt đối không ép người chơi đang ít máu theo đuổi.
- **Loại trừ biến thể độc quyền & Giữ tướng đã mở (`Exclusivity & Persistence`):**
  - Mở khóa một phiên bản độc quyền (vd: `K/DA Akali` vs `True Damage Akali`) sẽ khóa vĩnh viễn phiên bản còn lại — luôn nhắc tránh kích nhầm phiên bản không đánh.
  - Một khi đã mở khóa tướng, tướng đó nằm vĩnh viễn trong bể shop cá nhân; lên Cấp 8–9 có thể bán/bỏ tướng mồi rẻ tiền ra để nâng cap tuyến đầu mà vẫn giữ tướng đã mở trên sân.
- **Mở khóa Tạo nhịp / In tiền Stage 1–3 (`Early Econ & Tempo Unlocks`):** Khi khớp khung và đủ điều kiện, chủ động hoàn thành các mốc mở sớm để snowball (mở `Evelynn` từ Stage 1 PvE, roll 4 lần trước đi chợ Stage 2 mở `Seraphine`, đẩy Cấp 7 sớm Stage 3 mở `Vayne` khi dẫn nhịp).

---

## 4. Nâng Cap Cấp 8/9, Độ Trâu Tuyến Đầu & Kỷ Luật Xếp Bài (`Board Cap, Frontline & Positioning`)
- **Bắt buộc nâng cấp dàn chắn ở Cấp 8/9 (trừ bài Reroll 3-sao):** Không giữ tướng 1–2G máu giấy vô tác dụng ở Cấp 9; ưu tiên thay thế bằng tướng chống chịu/đấu sĩ 3–5G mở sẵn hoặc mở tự nhiên trong khung.
- **Cân bằng Đa Tộc vs Tuyến Đầu:** Đội hình Cấp 9 chuẩn phải giữ đủ **>= 4 tướng tuyến đầu (3–5G)** và kích ít nhất **2 hệ phòng thủ/bổ trợ tuyến đầu** (`Frontman`, `Bodyguard`, `Juggernaut`, `Manager` Spotlight, `R&B`). Không hy sinh dàn tank nhồi rác 1–2G chỉ để đếm hệ.
- **Kỷ luật Xếp bài Bảo toàn Cơ chế & Ô Đặc Biệt (`Cast-Survival & Hex Positioning` — tham chiếu `data/positioning_playbook.json`):**
  - *Bảo kê tướng 1–2G giữ tiện ích quan trọng:* Nếu chủ động giữ lại một tướng giá rẻ ở Stage 5+ vì bộ kỹ năng/kích hệ thiết yếu (Thiêu đốt, Giảm hồi máu, Choáng, Khống chế), bắt buộc xét `initialMana / mana` và nhắc **xếp lệch tâm hoặc hàng 2 ngay cạnh Tank chính** để không bị sốc chết trước khi kịp tung chiêu đầu tiên.
  - *Tối ưu Ô & Hàng đặc thù:* Đặt đúng chủ lực/đấu sĩ vào `Manager` Spotlight, nhạc cụ `Beach Pop`, hoặc hàng đầu/hàng sau theo điều kiện của Lõi (`Boxing Lessons`, `Hold the Line`) và tránh xếp tụm cụm trước kỹ năng diện rộng/đột kích tuyến sau.
- **Kỷ luật Xả Vàng Cuối Trận (`Zero-Gold-Left End-Game`):** Từ `Stage 5-5 / Stage 6` trở đi, khi máu xuống ngưỡng 1–2 mạng, bắt buộc **xả cạn vàng** để nâng `2*` các tướng `1*` còn kẹt hoặc đẩy cấp, tuyệt đối không để bị loại khi vẫn ôm vàng dư.
- **Phân tầng Trần bài & Cửa Thoát Hiểm Reroll (`Cap Awareness & Reroll Bailout / Handoff`):**
  - *Top 4 Tempo vs Top 1 Max Cap:* Nhận diện rõ bài đánh nhịp giữa trận giữ Top 4 vs bài `Fast 9/10` (chỉ theo khi máu cao hoặc Kỳ Ngộ giàu tài nguyên).
  - *Reroll Bailout & Carry Handoff:* Có phương án bỏ qua tướng 3\* phụ đang kẹt để đẩy cấp kích hệ phòng thủ, và chủ động chuyển đồ ở late sang carry trần cao hơn.

---

## 5. Kỷ Luật Trang Bị, Kiểm Toán Tiện Ích Nội Tại & Lộ Trình Flex (`Itemization & Innate Utility Audit`)
- **Kiểm Toán Kỹ Năng & Tài Nguyên Tướng Trước Khi Lên Đồ (`Innate Kit & Resource Audit — Bắt Buộc`):**
  1. **Đối chiếu Tiện ích Nội tại trước khi ghép Đồ Tiện ích:** Mọi đội hình Stage 4–5+ bắt buộc phủ đủ **Giảm hồi máu (`Burn`/`Wound`)** và **Xuyên Giáp/Kháng (`Sunder`/`Shred`)** khớp với nguồn sát thương của bài, NHƯNG phải kiểm tra `utility_tags` của toàn bộ tướng & tộc/hệ trên sân (qua `inspect` / `lookup`) **TRƯỚC** khi khuyên ghép đồ:
     - *Nếu đội hình ĐÃ CÓ SẴN hiệu ứng nội tại tương ứng đủ tin cậy:* **KHÔNG ép ghép trùng** `Giáp Lửa` / `Quỷ Thư` / `Cung Xanh` / `Giáp Vai` / `Nỏ Sét` / `Trượng Hư Vô` — giải phóng slot đó cho đồ Chống chịu thuần hoặc Sát thương thuần, đồng thời ghi chú rõ điều kiện kích hoạt/vị trí để tướng giữ hiệu ứng tung được chiêu.
     - *Phân biệt 3 bản chất Xuyên Giáp/Kháng:*
       - `% Sunder / % Shred toàn đội`: Đủ chuẩn xuyên kháng cho mọi carry cùng loại sát thương.
       - `Flat Sunder / Flat Shred (trừ phẳng)`: Đứng riêng lẻ **không đủ** xuyên Tank 150–250+ Giáp/Kháng ở late, nhưng **cộng hưởng cực mạnh khi đi kèm `% Sunder/% Shred`** (vì `%` tính trước, trừ phẳng tính sau).
       - `Self Armor/Magic Pen (chỉ bỏ qua giáp/kháng cho đòn của chính tướng đó)`: **Không** cung cấp xuyên giáp/kháng cho các carry khác trong đội.
  2. **Cổng Tài Nguyên Tướng (`Manaless & Ammo/Fixed-AS Gate`):**
     - Tướng có cờ `is_manaless: true` (hoặc không có thanh Mana): **CẤM TUYỆT ĐỐI** gắn trang bị/lõi hồi Mana (`Bùa Xanh`, `Shojin`, `Mũ Thích Nghi`, `Lời Thề Hộ Vệ`...).
     - Tướng có cờ `uses_ammo: true` hoặc tốc đánh cố định/chuyển hóa: Phải đọc mô tả kỹ năng trong `live_catalog.json` để xác minh quy luật nạp đạn/chuyển hóa chỉ số trước khi gắn đồ tốc đánh như `Cuồng Đao`.
- **Trang bị Carry Late-Game:** Carry đánh tay tiêu chuẩn cần đồ tăng tiến tốc đánh (`Cuồng Đao Guinsoo`) để xuyên dàn chắn nhiều máu ở Cấp 9. Không gắn `Găng Đạo Tặc (Thief's Gloves)` cho Carry/Phụ Đam chủ lực (chỉ lắp cho tướng phụ/tank dự phòng ít đồ). Không overgreed BIS nếu có thể slam đồ đa dụng giữ chuỗi thắng Stage 2.
- **Chống Chốt Bài Cứng (`Anti-Tunnel-Vision & Fast-8 Flex`):**
  - Trừ khi cầm lõi khóa bài ở `2-1`, tuyệt đối không khóa cứng 1 đội hình từ Stage 2.
  - **Lõi kinh tế/trống hàng chờ (vd: `Clear Mind`):** Nhận diện đúng đây là lõi đánh đổi máu Stage 2–3 lấy XP vượt cấp lên Cấp 8 ở `4-1`/`4-2`, không phải lõi giữ máu.
  - **Collab Flex:** Collab là động cơ xoay bài linh hoạt & farm Orb từ Pool ngẫu nhiên (không có lõi Ấn Collab); không giữ tướng Collab 1–2G máu giấy làm Tank ở Cấp 8–9 chỉ để ép mốc cao.
  - **Encounter Verification:** Luôn tra cứu trong `data/encounters.json` / `tft19_cli.py lookup` (đã đồng bộ đủ 25 Kỳ Ngộ chính thức EN/VI); nếu người dùng mô tả tên tắt mơ hồ trùng nhiều Kỳ Ngộ, hỏi xác nhận lại thay vì đoán mò.
- **Nhịp độ chuẩn 4 giai đoạn:**
  - *Stage 2:* Ghép đồ linh hoạt, mở mồi rẻ nếu khớp khung.
  - *Stage 3:* Phân nhánh slow-roll (Reroll) hoặc giữ máu tích điều kiện ẩn (Fast 8/9).
  - *Stage 4:* Điểm gãy Cấp 7 (tránh mở nhầm 4G ngoài bài) -> Cấp 8 (`4-1`/`4-2`) chốt theo Carry 4G ra `2*` trước hoặc mở 1 bước dễ nhất.
  - *Stage 5+:* Đẩy Cấp 9/10 nâng cap tướng 5G/7G mở sẵn hoặc mở đúng tuyến, giữ >= 4 tuyến đầu 3–5G, xả cạn vàng khi cận tử.

---

## 6. Tư Duy Trang Bị Từ Cơ Chế Gốc — Đồ Thường, Tạo Tác (Ornn) & Ánh Sáng (`First-Principles Itemization`)
Mọi tư vấn chọn Đe Tạo Tác, chọn Đồ Ánh Sáng hoặc sáng tạo lối lên đồ phải vận hành theo **cơ chế, điều kiện kích hoạt & điểm gãy toán học** thay vì học thuộc danh sách đồ cố định, để tự động thích ứng qua mọi bản vá buff/nerf (tham chiếu kho ví dụ thực chiến tại `docs/09-creative-itemization-and-artifacts-playbook.md`):
- **Kiểm tra `effects` thực tế & Thứ tự phép tính (`Mechanics-First & Order-of-Operations Audit`):** Tuyệt đối không dùng trí nhớ về bản cũ cho các món hay bị rework. Phải đọc động thông số `effects` / `description` từ `data/live_catalog.json` (`tft19_cli.py lookup`) và đối chiếu `data/scraped_datatft.json` / Patch Notes live để nắm đúng: hệ số nhân (`Multiplier`), điều kiện kích hoạt (`Trigger`, `Threshold`, `Cooldown`, `Range`), **thứ tự phép tính** (vd: `% Shred` tính trước `Flat Shred`), và **quy luật scale sát thương** (vd: sát thương `% Max HP` từ đồ không scale theo AP mà scale theo `Damage Amp` & xuyên kháng; hiệu ứng tĩnh không bị chia theo `%` sát thương của bản sao).
- **Quét Ngược Toàn Bể Tướng & Lõi Anh Hùng (`Full-Roster Reverse Trigger Scan & Hero-Augment Re-Scan`):**
  - *Quét ngược từ Trigger của Trang bị -> Toàn bộ 1–7G:* Bắt đầu từ **điều kiện kích hoạt** của từng Tạo Tác rồi quét ngược qua toàn bộ tướng 1–7G trong `live_catalog.json` để không bỏ sót tướng giá rẻ có cơ chế dị.
  - *Coi mỗi Lõi Anh Hùng là 1 vị tướng hoàn toàn mới:* Lõi Anh Hùng viết lại bộ kỹ năng gốc -> bắt buộc đọc mô tả lõi và `extra_abilities` trong `live_catalog.json` để đối chiếu chéo với kho Tạo Tác & Đồ Ánh Sáng.
- **4 Trục Khai Phá Lối Lên Đồ Sáng Tạo (`4 Axes of Creative Synergy`):**
  1. *Chuyển hóa & Nhân tổng chỉ số (`Stat Conversion & Multipliers`):* Ghép đồ có hệ số nhân tổng (`Multiplier`) hoặc scale theo `% chỉ số nền` cho tướng có cơ chế chuyển hóa chỉ số hoặc chỉ số nền đột biến.
  2. *Bẻ gãy Giới hạn Tướng (`Constraint-Breaking Artifacts`):* Dùng Tạo Tác để xóa điểm yếu cốt lõi của tướng (tầm đánh, miễn sốc, kéo sàn Max Mana, hồi mana theo tick, chuyển lá chắn thành Máu tối đa).
  3. *Vòng lặp Cộng hưởng Đa Đồ (`Multi-Item Loops & Pairings`):* Đánh giá theo **bộ 2–3 món tương tác chéo** thay vì từng món rời.
  4. *Bộ lọc Thực chiến (`Tempo & Fallback Filter`):* Mọi combo sáng tạo phải trả lời được khả năng giữ máu Stage 2–4 và phương án thay thế (`Fallback`) nếu không mở ra đúng Tạo Tác.
- **Kỷ Luật Chọn Đe Tạo Tác & Rương Ánh Sáng (`Anvil & Radiant Discipline`):**
  - *Stage 2–3:* Ưu tiên Tạo Tác/Ánh Sáng tạo nhịp giữ chuỗi, in tiền/tích lũy sớm, hoặc đủ mạnh để làm trục xoay bài.
  - *Stage 4–5+:* Chọn món nâng trần (`Cap`) cho Carry chính hoặc Tank chính đã chốt; tránh lấy món trùng hiệu ứng tiện ích đã có sẵn trên sân.
- **Luật Tái Cân Bằng 3 Slot (`3-Slot Re-balancing & Diminishing Returns`):** Khi một tướng đã cầm **1 Tạo Tác (Ornn) hoặc 1 Đồ Ánh Sáng**, cấm giữ nguyên 2 món còn lại theo `bis_items` mặc định. Phải cân lại phép nhân 4 trục chỉ số (*Carry:* `Tài nguyên Mana/AS × Sát thương nền AD/AP × Khuếch đại Crit/DA/Xuyên × Sinh tồn`; *Tank:* `Máu tối đa × Giáp/MR × Độ bền/Hồi phục/Lá chắn`).
- **Thích Ứng Tự Động Khi Đổi Patch (`Patch-Adaptive Breakpoints`):** Khi có patch buff/nerf, không kết luận theo danh tiếng cũ — tính lại **điểm gãy (`Breakpoints`)** dựa trên `initialMana`, `mana`, `attackSpeed`, hệ số kỹ năng mới để xác định lối lên đồ tối ưu nhất.

---

## 7. Bắt Buộc Kèm Mã Đội & Phân Tích Thực Chiến (`Team Planner & Post-Game`)
- **Mã Team Planner (`02...TFTSet19`):** Mọi câu trả lời gợi ý đội hình hoặc khung Cấp 8/9 BẮT BUỘC kèm mã Team Planner sinh từ `python3 assistant/tft19_cli.py code --comp "<tên>"` hoặc `--units "<danh sách tướng>"` (tuyệt đối không tự bịa chuỗi hex, và bắt buộc xử lý mọi cảnh báo `🚨` / `⚠️` mà lệnh `code` hoặc `inspect` in ra trước khi trả lời).
- **Phân tích sau trận đấu:** Khi người dùng hỏi phân tích trận vừa đánh, BẮT BUỘC chạy `python3 assistant/tft19_cli.py history --count 1` (hoặc `--account 1` / `--account 2` tùy Acc đang chơi trong `.env`) để đối chiếu bàn đấu, đồ, lõi, `gold_left`, `last_round` (`Stage X-Y`) và nhịp độ lobby với Top 1. Trình bày theo tiến trình `Stage 2 -> Stage 3 -> Stage 4 -> Stage 5+` và ghi rõ giới hạn dữ liệu (Riot Match-v1 API chỉ trả snapshot cuối trận).
- **Cảnh báo Hết hạn Riot API Key (`API Key Expiry Alert`):** Mỗi khi chạy `history` hoặc đối chiếu trận đấu mà gặp lỗi `HTTP 401`/`403` (hoặc kiểm tra qua `python3 assistant/tft19_cli.py history --check` thấy key hết hạn), BẮT BUỘC báo ngay cho người dùng biết chính xác Acc nào (`Acc 1` / `Acc 2`) đang hết hạn API Key kèm link `https://developer.riotgames.com/` để gen key mới (và gợi ý chuyển tạm sang Acc còn hạn nếu key kia còn dùng được).

---

## 8. Minh Bạch Nguồn Dữ Liệu & Tách Bạch Suy Luận (`Source Attribution`)
- **Tách bạch `Observed vs Inferred`:** Chỉ gán cho nguồn ngoài (`TFTAcademy`, `MetaTFT`, `Tactics.tools`, `Mobalytics`, Patch Notes) hoặc dữ liệu nội bộ những con số/lý do thực sự có trong nội dung đã đọc. Mọi giải thích bổ sung của AI phải đánh dấu rõ là **suy luận chiến thuật**.
- **Minh bạch phạm vi số liệu:** Luôn ghi rõ nguồn và thời điểm/phiên bản (`PBE` hay `Live`, patch mấy) khi trích dẫn thống kê (`Avg Place`, `Top 4%`, `Winrate`, `Item Delta`), và thừa nhận thẳng nếu chỉ số nào chưa được kiểm tra trực tiếp.
