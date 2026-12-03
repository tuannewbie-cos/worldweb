# WorldWeb — Project Rules & Engineering Standards (30-Day PC Roadmap)

Mọi AI assistant và thành viên phát triển dự án **WorldWeb** BẮT BUỘC tuân thủ toàn bộ quy tắc dưới đây trong suốt lộ trình 30 ngày hướng tới bản **Alpha PC (`v1.0-alpha-pc`)**.

---

## 1. Khóa Phạm Vi Thư Mục & Phạm Vi Theo Ngày (Strict Scope Lock)
1. **Cô lập tuyệt đối thư mục dự án (Workspace Isolation):**
   - CHỈ đọc, tạo, sửa, xóa file và chạy lệnh terminal bên trong thư mục gốc dự án hiện tại (`worldweb`).
   - Cấm tuyệt đối tác động ra ngoài dự án: cấm `../`, Desktop, Documents, `~`, `npm install -g`, `brew`, `sudo`, `git config --global`, `git push --force`, `git reset --hard`.
2. **Khóa phạm vi theo từng ngày trong Lộ trình 30 Ngày:**
   - Mỗi ngày trong lộ trình 30 ngày **chỉ được sửa đúng các module thuộc nhiệm vụ ngày đó** và cập nhật đồng bộ **3 file hệ thống nội bộ dự án** (`.agent/rules/project-rules.md`, `AGENTS.md`, `docs/ROADMAP.md`).
   - **Tuyệt đối không xóa hoặc làm hỏng các tính năng đã ổn định từ các mốc trước** (5 đảo bay, Sảnh Lobby x2 *Pick Me Up* gồm Đại Sảnh Chủ Nhân + Cửa Hàng + Đại Sảnh Anh Hùng `HeroHall`, Tường thành Tầng 1 thích ứng 4 theme, 4 Tàu Bay độc lập + VFX + thanh chỉnh tốc độ `0.25x–5.0x`, Hệ thống 19 Anh Hùng nguyên tác *Pick Me Up* kèm khung thẻ Eolka + Giám định/Thăng Sao + năng lực Glitch của Yulnet Sid + Model 3D trên đảo, `SaveManager` v2, Trời mưa & Nhạc nền theo đảo).
   - Không làm trước tính năng của các ngày sau khi chưa có yêu cầu trực tiếp.

---

## 2. Kiến Trúc Dữ Liệu Trung Tâm & Chuẩn JSON (Ready for SaveManager & Tauri)
1. **Kiểu dữ liệu lõi dùng chung (`src/types/game.ts`):**
   - Toàn bộ thực thể cốt lõi (`PlayerIslandId`, `IslandThemeId`, `IslandFloorLevel`, `AirshipTierId`, `RarityStar`, `HeroRole`, `HeroElement`, `TalentRank`, `HeroStats`, `WalletState`, `InventoryItem`, `HeroPersistedEntry`) được định nghĩa tập trung, strict TypeScript (`strict: true`, **cấm dùng `any` / `as any`**).
2. **State thuần JSON (100% Serializable) & Lưu trữ tập trung (`SaveManager` v2):**
   - Mọi state cốt lõi (Đảo, Tàu bay, Ví tài nguyên, Túi đồ, Kho 19 Anh Hùng nguyên tác `HeroPersistedEntry[]` có `currentStar`, `talentRevealed`, `portraitUrl`, `assignedIslandId`, `showOnIsland`, Âm thanh) phải dùng cấu trúc plain JSON objects/arrays — **TUYỆT ĐỐI không lưu object Three.js, DOM node hay function trong dữ liệu cần lưu**.
   - **Cấm gọi `localStorage` phân tán trong các Zustand store:** Toàn bộ đọc/ghi lưu trữ đi qua một đầu mối duy nhất là `src/services/save/` (`SaveManager` + `ISaveStorageAdapter`, key duy nhất `worldweb_save_data`, `saveVersion = 2` kèm migration `v1 → v2` an toàn), sẵn sàng gắn `TauriFileStorageAdapter` ở Ngày 26–27.
3. **Khớp nối luồng dữ liệu duy nhất (Single Source of Truth):**
   - **Đã gỡ bỏ hoàn toàn Gacha Demo cũ:** Sử dụng hệ thống **19 Anh Hùng chuẩn nguyên tác *Pick Me Up*** (`src/features/heroes/`) với cơ chế **Giám định Thiên Phú (`D/C/B/A/S/EX`)** & **Thăng Sao theo trần Thiên Phú**, thẻ bài chuẩn phong cách Eolka hỗ trợ dán ảnh Wiki (`referrerPolicy="no-referrer"` + fallback SVG), và năng lực **Glitch Đảo/Tàu Bay của Yulnet Sid**.
   - Shop ↔ Đại Sảnh Anh Hùng (`HeroHall`) dùng chung ví (`gold`, `gems`) và vật phẩm (`Đá Giám Định Thiên Phú`, `Tinh Hoa Thăng Sao`).
   - Đổi Theme đảo đồng bộ tức thì cảnh quan + Tường thành Tầng 1 + Bến tàu đặc trưng + Nhạc nền theo đảo; Model 3D nguyên mẫu trong `src/features/heroes/models/` tách biệt khỏi logic game để sẵn sàng thay `.glb`.

---

## 3. Chuẩn Chất Lượng Code & Hiệu Năng WebGL
1. **Module nhỏ gọn:** Ưu tiên giữ mỗi file dưới **250–300 dòng**, tách rõ data/config/types khỏi renderer 3D và UI.
2. **Tối ưu GPU & Chống rò rỉ bộ nhớ:**
   - Dùng `InstancedMesh` cho biển mây, tường thành lặp lại, rừng cây, đèn đường, hạt mưa và vệt tàu bay.
   - Dùng vật liệu `emissive` thay cho nhiều `<pointLight>`; giới hạn `dpr={[1, 2]}`.
   - Đảm bảo `dispose()` sạch mọi custom `BufferGeometry` / `Material` khi đổi theme đảo hoặc đổi mốc tàu bay.
   - Khi mở Modal UI (Shop, Đại Sảnh Anh Hùng, Thế giới, Mời bạn, Lưu Game), khóa `OrbitControls` để cuộn/kéo trong modal không làm xoay/zoom camera 3D phía sau.
3. **Typography tiếng Việt:** Dùng font hỗ trợ tiếng Việt đầy đủ (`Be Vietnam Pro`, `Plus Jakarta Sans`).
4. **Tuyết tĩnh, không tuyết rơi:** Giữ nguyên mái/tường phủ tuyết tĩnh thanh lịch tại Sảnh Lobby, tuyệt đối không sinh hạt tuyết rơi.

---

## 4. Checklist Nghiệm Thu Trước Khi Commit
- Chạy `npx tsc --noEmit` và `npm run build` đạt **0 lỗi TypeScript & 0 lỗi build**.
- Kiểm thử trực quan trên trình duyệt (độ phân giải laptop `1280×720` và rộng `1920×1080`) đạt **0 lỗi console**, không clipping/chồng đè UI hay mesh 3D.
- Dùng **Conventional Commits** (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).
- Không commit `node_modules`, `dist`, `.env`, `.DS_Store`.
