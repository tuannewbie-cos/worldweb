# AGENTS.md — WorldWeb Architecture & Workspace Constitution

Tài liệu này là chuẩn mực bắt buộc cho mọi phiên làm việc trên **WorldWeb**. Quy tắc chi tiết được lưu đồng bộ tại [`.agent/rules/project-rules.md`](.agent/rules/project-rules.md).

## 1. Quy Tắc An Toàn Bắt Buộc
- **Workspace Isolation:** Tuyệt đối chỉ đọc, ghi, sửa, xóa file và chạy lệnh bên trong thư mục gốc dự án hiện tại. Cấm truy cập `../` hay bất kỳ đường dẫn nào ngoài dự án.
- **Không tác động hệ thống:** Cấm `npm install -g`, `brew`, `sudo`, `git config --global`. Chỉ dùng cấu hình cục bộ (`--local`) và dependencies cục bộ trong `package.json`.
- **Không phá hủy lịch sử:** Cấm `git push --force`, `git reset --hard` khi chưa được xác nhận rõ ràng.

## 2. Tech Stack Cố Định
- **Core:** Vite + React + TypeScript (`strict: true`, tránh `any`).
- **3D Engine:** Three.js + `@react-three/fiber` + `@react-three/drei`.
- **State & UI:** Zustand + Tailwind CSS + Lucide React.
- **Assets & Audio:** Procedural low-poly / paper-craft geometry (`flatShading`) + Web Audio API tổng hợp âm thanh môi trường.

## 3. Nguyên Tắc Mở Rộng Lâu Dài
1. **Multi-World Registry (`src/worlds/registry.ts`):** Mỗi thế giới sống độc lập tại `src/worlds/<world-id>/` với cấu hình camera presets, bảng màu bầu trời theo giờ, ánh sáng và thành phần 3D riêng.
2. **Pets System (`src/features/pets/`):** Tách rõ `PetSlot`, `PetEntity`, `PetStage` và component `PetPlot` để nâng cấp trồng/nuôi Pet ở Phase 3 mà không sửa lõi thế giới.
3. **Multiplayer Co-op (`src/services/multiplayer/`):** Mọi tính năng phòng chơi tối đa 5 người đi qua interface `MultiplayerProvider`, dễ dàng thay `MockMultiplayerProvider` bằng Supabase Realtime / PartyKit / WebSocket ở Phase 4.
4. **Module nhỏ gọn:** Giữ mỗi file ưu tiên dưới 250–300 dòng, tách rõ config/registry khỏi renderer/UI.

## 4. Checklist Trước Khi Commit
- Kiểm tra `npm run build` pass hoàn toàn (0 lỗi TypeScript & Vite).
- Dùng Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).
- Không commit `node_modules`, `dist`, `.env`, `.DS_Store`.
