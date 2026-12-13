# Web Lite (`TFTAcademy Lite`) — Build, Sync & Asset Rules

Hướng dẫn riêng cho `web/` (tách khỏi `AGENTS.md` gốc để tránh tốn context khi tư vấn chiến thuật).

## 1. Luồng dữ liệu & Build tĩnh (`web/dist`)
- `web/src/main.rs` đọc `data/scraped_tftacademy.json`, `data/live_catalog.json`, `data/positioning_playbook.json`, `data/scraped_datatft.json`, `data/i18n_entities_vi.json`, `data/translations_vi.json` và `assets/manifest.json` để build `web/dist/` (`index.html`, `comps.json`, `positioning.json`, `i18n_vi.json`, `assets/`).
- Deploy trên Cloudflare theo `wrangler.jsonc` (`"directory": "./web/dist"`), tự động cập nhật khi push `web/dist/` lên `main`.

## 2. Quy trình bắt buộc sau khi Sync / Scrape TFTAcademy hoặc sửa `web/`
- **Chạy trọn gói tự động (Khuyên dùng):** `python3 assistant/tft19_cli.py pipeline` (tự động chạy đủ 6 bước từ đồng bộ Catalog/Mechanics -> Scrape -> Dịch -> Sync Assets đa nguồn -> Export `web/dist` -> Check Assets & Audit).
- **Hoặc chạy lẻ từng bước:**
  1. Nếu có tướng/vật thể/đồ/tộc/lõi mới (hoặc chạy trên worktree mới chưa có `/assets/`): BẮT BUỘC chạy `python3 assistant/tft19_cli.py sync` và `python3 scrapers/sync_assets.py`.
  2. Export lại bản tĩnh (`main.rs` sẽ từ chối export nếu thiếu `assets/manifest.json`):
     ```bash
     cd web && cargo run --release -- --export dist
     ```
  3. Kiểm tra **Zero-Missing-Icon Gate** trước khi commit/push:
     ```bash
     python3 scrapers/check_web_assets.py --all
     ```
     - Yêu cầu exit code `0`: **`0` missing icons ở TẤT CẢ hạng mục** (`unique units & board tokens`, `items`, `traits`, `augments`, `tip labels`) và **`0` broken files** (bao gồm cả mọi đường dẫn `/assets/...` nhúng trực tiếp trong `web/dist/index.html` / `experiments.js`).

## 3. Xử lý khi thiếu ảnh & Bài học Rút Kinh Nghiệm (`Zero-Missing-Icon Postmortem Rules`)
- **Tuyệt đối không dùng danh sách miễn trừ (`NON_CHAMPION_TOKENS`) để lờ đi vật thể trên bàn cờ:** Mọi token xuất hiện trong `final_comp` hay `positioning.json` (vd: `Demonvision_InfernalIdol`, `Maracas`, `Ukelele`, nhạc cụ Beach Pop / Composer, vật triệu hồi) đều hiển thị trực tiếp trên thẻ bài và bàn cờ của người dùng -> bắt buộc phải tải icon thật (ưu tiên `assets.tftacademy.com/champions/champion_icons/<apiName>.webp` convert sang PNG qua `sync_assets.py`) và ánh xạ qua `non_shop_units` trong `web/src/main.rs` (với `cost: 0`, không cộng vào mã Team Planner hay đếm Tộc/Hệ).
- **Ưu tiên nguồn ảnh Live chính thức (`Riot Data Dragon` > `TFTAcademy CDN` > `TFTraits` > `MetaTFT CDN` > `CDragon`):** Không để cache ảnh placeholder PBE cũ đè lên bản Live và không gán nhầm hậu tố bậc lõi (`Silver`/`Gold`/`Prismatic`) sang cùng một icon.
- **Cấm export `web/dist` trong worktree thiếu `/assets/`:** Vì `/assets/` nằm trong `.gitignore`, mọi subagent/worktree tách nhánh khi sửa `web/` BẮT BUỘC phải có `assets/manifest.json` đầy đủ (chạy `python3 scrapers/sync_assets.py`) trước khi chạy `--export dist`.
- **Quét cả ảnh nhúng tĩnh trong JS/HTML:** Khi thêm ảnh vào `web/src/experiments.js` hoặc HTML, `copy_referenced_assets` trong `main.rs` và `check_web_assets.py` đều tự động quét `/assets/...` trong `index.html` — luôn chạy `check_web_assets.py` sau mỗi lần sửa bài viết.
- Nếu ảnh tướng đã có trong `assets/champions/` nhưng `comps.json` bị `icon: null`: bổ sung alias vào `normalize_unit_key` trong `web/src/main.rs`, rồi export và check lại.

## 4. Kiến Trúc Module & Design Pattern (`web/src/`)
`web/src/main.rs` dùng `include_str!` gộp các module nguồn thành 1 file `web/dist/index.html` duy nhất (giữ 0 dependency JS và 1 HTTP request HTML duy nhất). Khi thêm tính năng mới, **bắt buộc đặt code đúng module**:
- `web/src/index.html`: Khung HTML shell (`<header>`, `#grid`, `#pageView`, `#modalBg`, `#toast`) và placeholder `/*__APP_CSS__*/`, `/*__APP_JS__*/`.
- `web/src/styles.css`: Toàn bộ CSS, biến theme, responsive breakpoints.
- `web/src/core.js`: State toàn cục (`ALL_COMPS`, `POS_DATA`, `activePage`, `lang`...), DOM helper (`$`, `esc`), `ICO`, `showToast`, `copyCode`.
- `web/src/i18n.js`: Từ điển `I18N` EN/VI và helper dịch (`tUI`, `tMap`, `tEnt`, `tComp`, `ensureViData`, `compChipName`).
- `web/src/board.js`: Render bàn cờ (`unitPortraitHtml`, `renderTacticalBoard`) và logic đảo bàn cờ cục bộ (`toggleCompMirror`, `togglePosMirror`).
- `web/src/pages.js`: Trang danh sách bài (`buildCompsGrid`, `render`), trang phụ (`renderPositioningPage`, `renderGeneralTipsPage`), điều hướng trang (`setPage`, `syncPageChrome`).
- `web/src/modals.js`: Stack điều hướng modal (`navigateTo`, `goBackModal`, `closeModal`) và render nội dung modal (`renderCompModal`, `renderPosHubModal`, `renderPosDetailModal`).
- `web/src/app.js`: `buildFilters`, `syncLangUI`, `setLang`, `loadData` và gắn event listeners khởi chạy app.

## 5. Kỷ luật Render & Tối ưu DOM (Zero-Flicker UI Rules)
- **Không `innerHTML` vùng cha khi chỉ đổi vùng con:**
  - Khi lọc hoặc tìm kiếm danh sách bài (`#grid`), chỉ dựng DOM một lần (`buildCompsGrid`) và bật/tắt `style.display` trên các `.card` có sẵn.
  - Ở các trang phụ (`positioning`, `tips`), giữ cố định header và thanh tab, chỉ cập nhật `#pageBody`.
  - Khi đổi trạng thái trong modal (vd: lật bàn cờ, đổi tab nhỏ), chỉ cập nhật đúng vùng DOM và nút bấm liên quan — tuyệt đối không thay toàn bộ `$("#modal").innerHTML`.
- **Di chuyển DOM node thay vì vẽ lại khi đảo/sắp xếp `<img>`:** Dùng `parent.append(...nodes)` (như `toggleCompMirror`) để trình duyệt giữ nguyên thẻ `<img>` đang có, không hủy và decode lại ảnh.
- **Tách animation mở màn khỏi thao tác lọc:** Chỉ chạy `cardIn` ở lần tải đầu tiên (giữ `#grid.no-anim` cho các lần lọc/đổi ngôn ngữ/reload sau) để tránh danh sách nháy từ `opacity: 0`.
- **Kiểm chứng Render Thực Tế (`Runtime Render Verification — Cấm Chỉ Kiểm Tra Chuỗi Tĩnh`):**
  - Khi thêm/sửa một mục UI, trang blog (`patchnotes.js`, `experiments.js`, `pages.js`) hoặc thuộc tính tùy chọn trên object dữ liệu (`article.editorial`, `article.sections.*`), **TUYỆT ĐỐI KHÔNG** chỉ kiểm tra sự tồn tại của chuỗi text trong `web/dist/index.html` hay chạy `node --check` (vì code sai tầng object vẫn hợp lệ về cú pháp và vẫn chứa chuỗi trong source JS, nhưng điều kiện `if (obj.field)` sẽ âm thầm trả về `undefined` lúc chạy).
  - Bắt buộc **thực thi hàm render thực tế** (bằng `node -e` nạp script từ `web/dist/index.html` hoặc kiểm tra trên trình duyệt) để xác nhận HTML đầu ra thực sự chứa đủ tab lọc, section và nội dung mong muốn.
- **Kỷ luật Liên kết Đa Đội hình trong Nhận xét Patch (`1-to-Many Editorial Comp Coverage Gate`):**
  - Khi viết mục `editorial.picks` trong `web/src/patchnotes.js`, **TUYỆT ĐỐI KHÔNG** chỉ gắn 1 `slug` đại diện nếu buff/nerf đó tác động tới nhiều đội hình trong `data/scraped_tftacademy.json` (vd: buff `Heartsteel (7)` & `True Damage Mặt B (3)` tác động cả `Heartsteel`, `True Damage Cashout`, `Senna Steel`, `Sad Senna`; buff `Kayle` tác động cả `Lucky Kayle`, `AP Juggs (Kayle)`, `PentaKayle`).
  - Bắt buộc quét toàn bộ danh sách `comps` trong `scraped_tftacademy.json` theo từng tướng/tộc được buff mạnh ở bản mới để: (1) không bỏ sót nhóm bài của carry vừa được buff (như Kayle), và (2) gắn đủ các `comps: [{ slug }]` liên quan trên từng thẻ nhận xét.


## 6. Add-on “Mẹo Nói Chung”: biên tập theo giá trị ra quyết định
- `data/addon_tips.json` là nội dung tự biên soạn theo yêu cầu người dùng, tách khỏi mẹo cào DataTFT. Không sinh hàng loạt một mẹo cho mỗi tộc, tướng, lõi hoặc bảng loot.
- Agent phải tự đánh giá từng ứng viên: người đọc biết thêm điều gì ngoài tooltip, và thông tin đó thay đổi lựa chọn/thao tác/căn mốc nào? Mỗi mẹo giữ lại phải có `value_added` cùng nội dung `note_vi`/`note` cụ thể.
- Bỏ mẹo chỉ chép mô tả, mốc kích hệ, điều kiện mở tướng, quà khởi đầu đã rõ hoặc “nhận mảnh ngẫu nhiên”. Ví dụ Caretaker’s Favor không cần một mẹo chỉ lặp lại phần quà của lõi.
- Giữ các cơ cấu thưởng ẩn giúp so kịch bản (Booster Pack), mốc nổ hũ (True Damage), quy tắc thao tác dễ sai (Cheat Code), hoặc tương tác đã kiểm chứng tạo khác biệt khi chơi. Mở đầu bằng ý nghĩa thực chiến; mô tả gốc/bảng thưởng làm bằng chứng trong chi tiết.
- Không coi danh sách đồ khuyên dùng là bảng quà. Không xuất xác suất từ bảng có tổng bất hợp lý hoặc không rõ các nhánh độc lập/điều kiện. Ghi các ứng viên chưa đủ bằng chứng trong `deferred`, không tự sửa tỷ lệ cho khớp 100%.
- Phân biệt dữ kiện với suy luận chiến thuật. Thông số tiếp tục đọc động từ nguồn chung; không chép số cân bằng vào lời khuyên tĩnh. Các gói tướng nâng sao chưa rõ cách đếm không được dùng tính số tướng hoặc tổng vàng thực nhận.
- Khi rà soát, kiểm tra trùng lặp cả với mẹo DataTFT. Không cố giữ số lượng mẹo cũ hoặc phủ đủ mọi thực thể: chỉ thêm khi có giá trị mới có thể giải thích được.

- Các phiên bản cùng một họ lõi (Cheat Code, Booster Pack, Reunion Show…) phải nằm trong một thẻ mẹo; so sánh bậc, vòng và quà trong chi tiết. Không tách thẻ chỉ vì khác bậc hoặc hậu tố +/++.

- Thẻ add-on chỉ hiện tên, tóm tắt ngắn và link “Xem chi tiết” tới `#tips/<id>`. Bảng so sánh, quà và bộ chọn phiên bản/mốc nằm trong trang bài viết riêng. Giữ tìm kiếm khi quay lại, hỗ trợ mở link trực tiếp và Back/Forward.

- Trang mẹo ưu tiên ảnh đại diện thật từ manifest, ô thưởng có ảnh/số lượng, bộ chọn phiên bản/mốc và thông tin ngắn. Dùng SVG biểu tượng cho vàng/XP/pool ngẫu nhiên, không lấy ảnh một tướng cụ thể đại diện phần quà ngẫu nhiên.
- Nội dung giải thích dài đặt trong phần mở rộng. Khi đổi mốc/phiên bản, chỉ cập nhật `#addonInteractive`; giữ nguyên hero và bộ chọn ảnh. Motion nhẹ, hỗ trợ `prefers-reduced-motion`.
- Ảnh add-on phải được export và kiểm tra cùng asset gate; không chỉ bổ sung đường dẫn vào JSON mà quên copy ảnh.

- Trang blog là tài liệu đọc nhanh: không thêm mini-game, luyện thao tác hoặc bấm hoàn thành từng bước. Giữ tab lọc Stage và bộ chọn bậc lõi. Cheat Code hiện sẵn mọi chuỗi của Stage được chọn, dùng nhãn đầy đủ “Mua tướng / Mua XP / Đổi cửa hàng / Bán tướng”; icon chỉ hỗ trợ, không thay tên thao tác.
