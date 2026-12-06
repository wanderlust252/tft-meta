# Web Lite (`TFTAcademy Lite`) — Build, Sync & Asset Rules

Hướng dẫn riêng cho `web/` (tách khỏi `AGENTS.md` gốc để tránh tốn context khi tư vấn chiến thuật).

## 1. Luồng dữ liệu & Build tĩnh (`web/dist`)
- `web/src/main.rs` đọc `data/scraped_tftacademy.json`, `data/live_catalog.json`, `data/positioning_playbook.json`, `data/scraped_datatft.json`, `data/i18n_entities_vi.json`, `data/translations_vi.json` và `assets/manifest.json` để build `web/dist/` (`index.html`, `comps.json`, `positioning.json`, `i18n_vi.json`, `assets/`).
- Deploy trên Cloudflare theo `wrangler.jsonc` (`"directory": "./web/dist"`), tự động cập nhật khi push `web/dist/` lên `main`.

## 2. Quy trình bắt buộc sau khi Sync / Scrape TFTAcademy hoặc sửa `web/`
1. Nếu có tướng/đồ/tộc mới: chạy `python3 assistant/tft19_cli.py sync` và `python3 scrapers/sync_assets.py`.
2. Export lại bản tĩnh:
   ```bash
   cd web && cargo run --release -- --export dist
   ```
3. Kiểm tra thiếu/hỏng ảnh trước khi commit/push:
   ```bash
   python3 scrapers/check_web_assets.py
   ```
   - Yêu cầu exit code `0` (`Missing icons: 0 unique champions`, `Broken files: 0`).

## 3. Xử lý khi thiếu ảnh tướng
- Nếu ảnh đã có trong `assets/champions/` nhưng `comps.json` bị `icon: null`: bổ sung alias tên tướng từ TFTAcademy vào `normalize_unit_key` trong `web/src/main.rs`, rồi export và check lại.
- Các token vật thể/triệu hồi trên bàn cờ (vd: `Demonvision_InfernalIdol`, `Maracas`, `Ukelele`) không phải tướng Set 19 và được phân loại riêng trong `NON_CHAMPION_TOKENS` của `scrapers/check_web_assets.py`.
