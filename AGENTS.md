# AGENTS.md — WorldWeb Architecture & 30-Day PC Game Constitution

Tài liệu này là "Hiến pháp" bắt buộc cho mọi phiên làm việc trên **WorldWeb** trong lộ trình 30 ngày tiến tới bản Alpha PC (`v1.0-alpha-pc`). Quy tắc chi tiết được lưu đồng bộ tại [`.agent/rules/project-rules.md`](.agent/rules/project-rules.md).

## 1. Quy Tắc An Toàn & Khóa Phạm Vi Bắt Buộc
- **Workspace Isolation:** Tuyệt đối chỉ đọc, ghi, sửa, xóa file và chạy lệnh bên trong thư mục gốc dự án hiện tại (`worldweb`). Cấm truy cập `../` hay bất kỳ đường dẫn nào ngoài dự án.
- **Không tác động hệ thống:** Cấm `npm install -g`, `brew`, `sudo`, `git config --global`. Chỉ dùng cấu hình cục bộ (`--local`) và dependencies cục bộ trong `package.json`.
- **Không phá hủy lịch sử:** Cấm `git push --force`, `git reset --hard` khi chưa được xác nhận rõ ràng.
- **Khóa phạm vi theo ngày (30-Day Scope Lock):** Mỗi ngày chỉ sửa đúng các module thuộc nhiệm vụ ngày đó + cập nhật 3 file hệ thống nội bộ (`.agent/rules/project-rules.md`, `AGENTS.md`, `docs/ROADMAP.md`). Giữ nguyên toàn bộ tính năng ổn định của Ngày 0 và các ngày trước; không làm vượt tiến độ sang ngày sau.

## 2. Tech Stack Cố Định
- **Core:** Vite + React + TypeScript (`strict: true`, cấm `any` / `as any`).
- **3D Engine:** Three.js + `@react-three/fiber` + `@react-three/drei`.
- **State & UI:** Zustand + Tailwind CSS + Lucide React.
- **Assets & Audio:** Procedural low-poly / paper-craft geometry (`flatShading`, `InstancedMesh`, `emissive`) + Web Audio API tổng hợp âm thanh môi trường & nhạc nền theo đảo.
- **Desktop Target (Ngày 26–27):** Tauri PC build.

## 3. Kiến Trúc Dữ Liệu & Mở Rộng Lâu Dài
1. **Core Game Types (`src/types/game.ts`):** Định nghĩa kiểu dữ liệu lõi dùng chung (`PlayerIslandId`, `IslandThemeId`, `IslandFloorLevel`, `AirshipTierId`, `RarityStar`, `HeroRole`, `HeroElement`, `TalentRank`, `HeroStats`, `WalletState`, `InventoryItem`, `HeroPersistedEntry`).
2. **Pure-JSON Stores & Centralized `SaveManager` (`src/services/save/`):** Mọi state cốt lõi (Đảo, Tàu bay, Ví tài nguyên, Túi đồ, Kho 19 Anh Hùng nguyên tác *Pick Me Up* `HeroPersistedEntry[]`, Âm thanh) có cấu trúc thuần JSON (serializable), không chứa object Three.js hay hàm bên trong dữ liệu cần lưu. Mọi thao tác đọc/ghi bền vững đi duy nhất qua `SaveManager` (`ISaveStorageAdapter`, key `worldweb_save_data`, `saveVersion = 2` kèm migration `v1 → v2` gỡ bỏ Gacha demo cũ, auto-save debounce + Export/Import `.json`), cấm gọi `localStorage` phân tán trong từng store — sẵn sàng cắm `TauriFileStorageAdapter` ở Ngày 26–27.
3. **Canon Heroes & 3D Prototypes (`src/features/heroes/`):** Hệ thống 19 Anh Hùng chuẩn nguyên tác (Eolka, Nihaku, Yulnet, Han Islat, Aaron, Jenna...) kèm thẻ bài kiểu Eolka dán ảnh Wiki, Giám định Thiên Phú & Thăng Sao, năng lực Glitch Đảo/Tàu Bay của Yulnet Sid và các Model 3D Low-Poly tách rời trong `src/features/heroes/models/` sẵn sàng thay `.glb`.
4. **Multi-World Registry (`src/worlds/registry.ts`):** Mỗi thế giới độc lập tại `src/worlds/<world-id>/`; 4 Đảo Người Chơi mang metadata `ownerLabel` & `floorLevel` sẵn sàng xây chồng tầng.
5. **Module nhỏ gọn & WebGL sạch:** Giữ mỗi file ưu tiên dưới 250–300 dòng, dùng `InstancedMesh` + `emissive`, giới hạn `dpr={[1, 2]}`, `dispose()` sạch khi đổi theme/mốc tàu, khóa `OrbitControls` khi mở modal.

## 4. Checklist Trước Khi Commit
- Kiểm tra `npx tsc --noEmit` và `npm run build` pass hoàn toàn (0 lỗi TypeScript & Vite).
- Kiểm tra trực quan trên trình duyệt đạt **0 lỗi console**.
- Cập nhật tiến độ tại `docs/ROADMAP.md` và dùng Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).
- Không commit `node_modules`, `dist`, `.env`, `.DS_Store`.
