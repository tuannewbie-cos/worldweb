# WorldWeb — Project Rules & Engineering Standards

Mọi AI assistant và thành viên phát triển dự án **WorldWeb** BẮT BUỘC tuân thủ toàn bộ quy tắc dưới đây trong suốt vòng đời dự án.

---

## 1. Khóa Phạm Vi Thư Mục (Workspace Isolation — Tuyệt Đối)
1. **Chỉ thao tác trong thư mục gốc dự án hiện tại (Current Workspace Root).**
2. **Cấm tuyệt đối tác động ra bên ngoài:**
   - Không đọc, tạo, sửa, di chuyển hoặc xóa bất kỳ file/thư mục nào ngoài workspace (cấm `../`, Desktop, Documents, `~`, hay repo khác).
   - Không cài đặt gói toàn cục (`npm install -g`, `brew`, `sudo`, ...). Chỉ cài gói cục bộ vào `package.json`.
   - Không sửa cấu hình toàn cục (`git config --global`, `.zshrc`, `.bashrc`, `.gitconfig` toàn cục). Nếu cần cấu hình Git, chỉ dùng `--local`.
   - Không chạy lệnh phá hủy lịch sử (`git push --force`, `git reset --hard`) hoặc xóa rộng khi chưa có xác nhận trực tiếp.

---

## 2. Nguyên Tắc Kiến Trúc & Bảo Trì Lâu Dài
1. **Tách biệt Dữ liệu (Config / Registry) khỏi Hiển thị (Renderer / UI):**
   - Mỗi thế giới 3D được khai báo qua `src/worlds/registry.ts` và cô lập hoàn toàn trong `src/worlds/<world-id>/`.
   - Thêm thế giới mới hoặc loài Pet mới chỉ cần mở rộng registry/data, không sửa đè core renderer.
2. **Chia nhỏ module theo trách nhiệm:**
   - Ưu tiên giữ mỗi file dưới **250–300 dòng**.
   - Tách riêng cảnh quan 3D (terrain, water, architecture, foliage, atmosphere, props) thay vì gom vào một file khổng lồ.
3. **TypeScript nghiêm ngặt:**
   - Bật `strict: true`, hạn chế tối đa `any` (không dùng `as any`).
   - Đặt các interfaces/types dùng chung tại `src/types/` hoặc `types.ts` trong từng domain (`features/pets`, `services/multiplayer`).
4. **Zero Broken Assets & Hiệu năng WebGL:**
   - Ưu tiên Procedural Geometry low-poly / paper-craft (`flatShading`), vật liệu nhẹ, không phụ thuộc asset dễ gãy link.
   - Giới hạn `dpr={[1, 2]}`, giới hạn góc xoay/zoom của `OrbitControls` để không lật đáy đảo, tương thích desktop & mobile.
   - Luôn có fallback/mock provider cục bộ cho các hệ thống chưa nối backend (Multiplayer, Pets).
5. **Typography tiếng Việt:**
   - Sử dụng font hỗ trợ tiếng Việt đầy đủ (`Be Vietnam Pro`, `Plus Jakarta Sans`).

---

## 3. Cấu Trúc Thư Mục Chuẩn

```text
├── .agent/rules/project-rules.md   # Quy tắc dự án cho AI Agent
├── AGENTS.md                       # Tài liệu hiến pháp dự án ở root
├── docs/ROADMAP.md                 # Lộ trình phát triển 4 Phase
├── src/
│   ├── types/                      # Shared TypeScript interfaces
│   ├── store/                      # Zustand global stores (useWorldStore)
│   ├── worlds/
│   │   ├── registry.ts             # Đăng ký danh sách thế giới & nội suy màu trời
│   │   └── island-meadow/          # Thế giới 1: Đảo Bình Yên
│   ├── features/
│   │   └── pets/                   # Types, store, PetPlot 3D (nền móng Phase 3)
│   ├── services/
│   │   ├── audio/                  # Web Audio API tổng hợp âm thanh suối & mưa
│   │   └── multiplayer/            # Interface RoomState, PlayerPresence & MockProvider (max 5)
│   └── components/
│       ├── scene/                  # Canvas, CameraRig, Sky/Lighting controller
│       └── ui/                     # HUD, TimeDock, WorldSelectorModal, InviteModal, Toast
```

---

## 4. Quy Chuẩn Git & Kiểm Thử Trước Khi Commit
- Dùng **Conventional Commits**: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`.
- Đảm bảo `.gitignore` chặn `node_modules`, `dist`, `.env`, `.DS_Store`.
- Bắt buộc chạy `npm run build` đạt **0 lỗi TypeScript và 0 lỗi bundler** trước khi commit/push.
