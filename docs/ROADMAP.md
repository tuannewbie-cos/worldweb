# WorldWeb — Lộ Trình 30 Ngày Làm Game PC Phong Cách *Pick Me Up* (`v1.0-alpha-pc`)

Tài liệu theo dõi tiến độ chính thức của **WorldWeb** từ nền móng quần đảo 3D (Ngày 0) đến bản phát hành **Alpha PC (`v1.0-alpha-pc`)** đóng gói bằng Tauri sau 30 ngày.

---

## Ngày 0 — Nền Móng 3D, Quần Đảo *Pick Me Up*, 4 Tàu Bay, Shop & Gacha *(Đã hoàn thành)*
- [x] **Kiến trúc nền & Chu kỳ thời gian:** Vite + React + TypeScript strict + Three.js (`@react-three/fiber`, `@react-three/drei`) + Zustand + Tailwind CSS; chu kỳ Sáng/Trưa/Chiều/Đêm, Trời mưa instanced + âm thanh môi trường & 6 bản nhạc nền Web Audio API tự crossfade theo đảo.
- [x] **Sảnh Lobby *Pick Me Up* x2 & Đại dương mây:** Mở rộng Sảnh Lobby lên bán kính `54.0` (Đại Sảnh Chủ Nhân, Cửa Hàng 3D, Sảnh Triệu Hồi Gacha 3D, Bảng Nhiệm Vụ, 4 Bến Lệnh 4 màu tinh thể, tuyết phủ tĩnh — không tuyết rơi), đẩy 4 Đảo Người Chơi ra `(±106, ±106)`, `camera.far = 3800` và biển mây 3 tầng `InstancedMesh`.
- [x] **4 Đảo Người Chơi Tầng 1:** Tường thành Tầng 1 (`IslandFloorWall.tsx`) và Bến tàu đặc trưng lớn (`IslandThemedDock.tsx`) tự đổi theo 4 theme (`Nhật Bản`, `La Mã`, `Nhà Hobbit`, `Đảo Bình Yên`).
- [x] **Hạm đội 4 Tàu Bay độc lập:** Mỗi đảo spawn sẵn 1 tàu bay riêng (Mốc 1 / 2 / 3), chống chồng lấn thông minh khi đậu chung bến, VFX luồng đẩy + vệt mây/hạt năng lượng (`AirshipVfx.tsx`) và thanh chỉnh tốc độ bay `0.25x`–`5.0x`.
- [x] **Cửa Hàng Demo & Sảnh Gacha 1★–6★:** Ví tài nguyên + nút nạp Dev, Túi đồ mini, 22 nhân vật demo đủ 1★–6★ với chân dung SVG, hiệu ứng quay phân cấp (6★ SSR+ rung màn hình + vết nứt không gian cầu vồng + Skip) và **Bảng Chỉnh Tỉ Lệ Admin** 6 thanh trượt chuẩn hóa 100%.

---

## Tuần 1 (Ngày 1 – Ngày 7) — Nền Tảng State, Lưu Game, Kinh Tế & Anh Hùng 3D trên Đảo
- [x] **Ngày 1 — Kiểm toán, sửa lỗi nền Ngày 0 & Đồng bộ hóa State trung tâm** *(Đã hoàn thành)*
  - Khóa 3 file quản trị dự án (`.agent/rules/project-rules.md`, `AGENTS.md`, `docs/ROADMAP.md`).
  - Kiểm toán & sửa clipping 3D (thác nước Đảo Bình Yên chảy qua cổng vòm tường thành ra mép vách, loại bỏ overlap merlon/tháp canh & bảng tên đảo, khóa `OrbitControls` khi mở modal).
  - Chuẩn hóa `src/types/game.ts` & các store thuần JSON (`WalletState`, `InventoryItem`, `HeroEntity` có `instanceId` + `assignedIslandId`), đồng bộ chặt chẽ Shop ↔ Gacha ↔ Kho Anh Hùng ↔ Đảo.
- [x] **Ngày 2 — Hệ thống Lưu Game trung tâm (`SaveManager`), Phiên bản hóa & Export/Import `.json`** *(Đã hoàn thành)*
  - Xây dựng module độc lập `src/services/save/` (`types.ts`, `defaults.ts`, `storageAdapter.ts`, `migrations.ts`, `saveManager.ts`, `saveIO.ts`) với `CURRENT_SAVE_VERSION = 1`, `ISaveStorageAdapter` (`LocalStorageAdapter` dùng 1 key duy nhất `worldweb_save_data`, sẵn sàng gắn `TauriFileStorageAdapter` ở Ngày 27).
  - Loại bỏ toàn bộ `localStorage` phân tán ở 4 Zustand stores (`useWorldStore`, `useAirshipStore`, `useEconomyStore`, `useGachaStore`), gom về `SaveManager` duy nhất với auto-save thông minh (`debounce` + `beforeunload` / `visibilitychange`) và neo tàu đang bay gọn về bến đích khi tải lại.
  - Bổ sung `validateAndMigrateSave` (safe merge tương thích ngược + từ chối file hỏng an toàn), xuất/nhập file `worldweb-save-v1-YYYYMMDD-HHmm.json`, nút `Lưu Game` trên TopHud và `SaveManagerModal` phong cách giấy kem có xác nhận 2 bước khi Đặt lại dữ liệu gốc.
- [x] **Bản cập nhật Trọng tâm — Hệ thống 19 Anh Hùng Nguyên Tác *Pick Me Up*, Thẻ bài Eolka, Năng lực Glitch Yulnet Sid & Model 3D Low-Poly** *(Đã hoàn thành)*
  - Gỡ bỏ hoàn toàn hệ thống Gacha Demo cũ (`src/features/gacha/`, nút Gacha HUD, Vé Triệu Hồi trong Shop), chuyển đổi công trình 3D trên Sảnh Lobby x2 thành **Đại Sảnh Anh Hùng (`HeroHall`)** và bổ sung **Đá Giám Định Thiên Phú** & **Tinh Hoa Thăng Sao** trong Shop.
  - Xây dựng module `src/features/heroes/` với đủ **19 nhân vật chuẩn nguyên tác** (3 trụ cột Eolka 3★ / Nihaku 6★ / Yulnet 6★, 10 nhân vật 1★ ẩn Thiên phú `?`, 3 nhân vật 2★, 3 nhân vật 3★ bổ sung) cùng hệ thống **Giám định Thiên Phú (`D → EX`)** & **Thăng Sao theo trần sao (`2★–6★`)**.
  - Thiết kế thẻ bài dọc tỷ lệ `2:3` chuẩn phong cách **Eolka Rivel Strashur** (`HeroCard.tsx`) phân cấp 1★–6★, hỗ trợ dán trực tiếp link ảnh Fandom Wiki (`referrerPolicy="no-referrer"` + fallback SVG cách điệu) và lưu bền vững qua `SaveManager` nâng cấp lên **`v2`** (tự động migrate sạch dữ liệu `v1`).
  - Tích hợp 2 năng lực đặc trưng của **Yulnet Sid** vào cảnh 3D: **Gián đoạn Đoàn Tàu Bay (10s)** (tia sét Lôi + glitch cubes + khựng tốc độ/khóa xuất kích) và **Gây Glitch Hệ Thống Đảo (15s)** (wireframe cyan/magenta + tia sét quanh tường thành + cảnh báo `[SYSTEM ERROR]` + nút khôi phục ngay).
  - Dựng nguyên mẫu **Model 3D Low-Poly** (`EolkaModel`, `NihakuModel`, `YulnetModel`, `HanIslatModel`, `GenericRoleModel`) đi tuần tra trong Tường thành Tầng 1 và click raycast mở ngay thẻ bài chi tiết.
- [ ] **Ngày 3:** Vòng lặp tài nguyên cơ bản (`gold`, `gems`, `materials`, `food`), sản xuất theo thời gian trên 4 đảo.
- [ ] **Ngày 4:** Nâng cấp Tầng 2 trên Đảo Người Chơi & mở rộng công trình kinh tế.
- [ ] **Ngày 5:** Mở rộng hành vi AI, tương tác đội hình và nâng cấp hiển thị Anh Hùng 3D trên cả 4 đảo.
- [ ] **Ngày 6:** Huấn luyện & Lên cấp Anh Hùng (`level`, `exp`, tăng chỉ số `ATK/HP/DEF`).
- [ ] **Ngày 7:** Tổng kiểm tra Tuần 1, cân bằng UI/hiệu năng & tối ưu FPS.

---

## Tuần 2 (Ngày 8 – Ngày 14) — Chiến Đấu Tháp Thử Thách & Nhiệm Vụ *Pick Me Up*
- [ ] **Ngày 8:** Hệ thống lập Tổ đội (Party 4–5 Anh Hùng) & xếp đội hình tuyến trước/sau.
- [ ] **Ngày 9:** Bảng Nhiệm Vụ (Quest Board) trên Sảnh Lobby & tiến trình nhiệm vụ ngày.
- [ ] **Ngày 10:** Lõi Combat tự động theo lượt/thời gian thực (Auto-Battle Tower Floor 1–5).
- [ ] **Ngày 11:** Hiệu ứng kỹ năng chiến đấu 3D/2.5D, sát thương & thanh máu trực quan.
- [ ] **Ngày 12:** Hệ thống Trang bị (Vũ khí/Giáp từ Cửa Hàng gắn trực tiếp lên `HeroEntity`).
- [ ] **Ngày 13:** Boss Tầng 5 & cơ chế phần thưởng rơi đồ / nguyên liệu nâng cấp tàu.
- [ ] **Ngày 14:** Tổng kiểm tra Tuần 2, cân bằng độ khó & sửa lỗi combat.

---

## Tuần 3 (Ngày 15 – Ngày 21) — Chuyến Bay Thám Hiểm, Nuôi Pet & Xây Dựng Sâu
- [ ] **Ngày 15:** Nhiệm vụ vận chuyển & thám hiểm bằng 4 Tàu Bay (chở tài nguyên/đội hình giữa Đảo & Lobby).
- [ ] **Ngày 16:** Tiến hóa Tàu Bay theo tài nguyên & ngày gắn bó (`unlockMode: 'daily'` song song preview).
- [ ] **Ngày 17:** Kích hoạt 5 ô `PetPlot` (`seed` → `sprout` → `baby` → `grown`) buff chỉ số cho đảo.
- [ ] **Ngày 18:** Xây dựng & trang trí tự do theo ô (Placement Grid cơ bản trên Đảo Người Chơi).
- [ ] **Ngày 19:** Sự kiện thời tiết & chu kỳ ngày-đêm ảnh hưởng gameplay (buff ban đêm, sự kiện mưa).
- [ ] **Ngày 20:** Hệ thống Thành tựu (Achievements) & Sổ tay bộ sưu tập (Codex).
- [ ] **Ngày 21:** Tổng kiểm tra Tuần 3 & tối ưu tải tài nguyên.

---

## Tuần 4 (Ngày 22 – Ngày 30) — Đánh Bóng PC, Co-op Preview, Đóng Gói Tauri & Alpha Release
- [ ] **Ngày 22:** Tinh chỉnh âm thanh SFX (UI click, mua hàng, quay Gacha, combat, động cơ tàu bay).
- [ ] **Ngày 23:** Phím tắt PC (`ESC`, `1–4`, `Tab`, `Space`), cài đặt đồ họa (Low/Med/High, Shadow, FPS counter).
- [ ] **Ngày 24:** Nâng cấp Co-op Lobby Preview & chuẩn bị kết nối `MultiplayerProvider` realtime.
- [ ] **Ngày 25:** Đánh bóng UI/UX toàn diện (onboarding hướng dẫn tân thủ, tooltip, responsiveness).
- [ ] **Ngày 26:** Tích hợp **Tauri** đóng gói ứng dụng PC native & lưu file save cục bộ.
- [ ] **Ngày 27:** Kiểm thử build Desktop PC (Windows/macOS), tối ưu dung lượng & khởi động.
- [ ] **Ngày 28:** Stress test toàn hệ thống (memory leak, 4 tàu bay, combat, save/load, Gacha).
- [ ] **Ngày 29:** Sửa toàn bộ lỗi tồn đọng & hoàn thiện tài liệu phát hành.
- [ ] **Ngày 30:** Phát hành mốc **`v1.0-alpha-pc`**!
