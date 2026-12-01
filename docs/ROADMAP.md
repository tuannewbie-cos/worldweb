# WorldWeb — Lộ Trình Phát Triển (ROADMAP)

Tài liệu mô tả định hướng phát triển dài hạn của **WorldWeb** từ một hòn đảo bay thư giãn thành không gian 3D tương tác nhiều thế giới, nuôi Pet và co-op cùng bạn bè.

---

## Phase 1 — Thế Giới 1: Đảo Bình Yên *(Hiện tại)*
- [x] Khởi tạo kiến trúc nền móng Vite + React + TypeScript + R3F + Tailwind CSS + Zustand.
- [x] Dựng cảnh quan low-poly / paper-craft tự sinh bằng code:
  - Đảo bay chính nhiều tầng cỏ & đáy đá vát đa giác, đảo vệ tinh và mây trôi.
  - Suối xanh ngọc uốn lượn, thác nước bọt trắng, cầu gỗ nhỏ và thuyền giấy.
  - Quán trà gỗ ấm cúng có bàn ghế ngoài trời và ánh đèn tự sáng vào Chiều/Đêm.
  - Cây thông, anh đào hồng pastel, lá phong cam ấm, bụi hoa, đá cuội.
  - 5 ô đất `PetPlot` đặt sẵn ven lối mòn.
- [x] Tương tác trực tiếp 3D (Raycast): rung cây rơi cánh hoa, lắc thuyền giấy, khói ấm quán trà, tooltip khu vực Pet.
- [x] Chu kỳ 4 mốc thời gian (**Sáng / Trưa / Chiều / Đêm**) chuyển mượt bầu trời, ánh sáng, sương mù, đèn nhà và đom đóm; bật/tắt **Trời mưa**.
- [x] Âm thanh môi trường tự tổng hợp bằng Web Audio API (tiếng suối chảy & tiếng mưa rơi).
- [x] Giao diện giấy kem tiếng Việt tối giản: đồng hồ ảo, modal chọn Thế giới (preview), modal mời bạn (preview 1/5), dock điều khiển giờ & góc máy mượt bằng `lerp`.

---

## Phase 2 — Hệ Thống Chọn Nhiều Thế Giới (Kiểu Ấm Trần Ca)
- [ ] Mở khóa **Thế giới 2: Đảo Tuyết** (`src/worlds/snow-sanctuary/`) — suối nước nóng, nhà gỗ tuyết phủ, đèn lồng tuyết rơi.
- [ ] Mở khóa **Thế giới 3: Thung Lũng Hoa** (`src/worlds/blossom-valley/`) — đồi hoa oải hương/anh đào, cối xay gió nhỏ, cầu đá.
- [ ] Hiệu ứng chuyển cảnh mượt (cloud transition / fade) khi đổi thế giới qua `src/worlds/registry.ts`.
- [ ] Lưu thế giới yêu thích, góc máy và thời tiết mặc định vào `localStorage` / hồ sơ người dùng.

---

## Phase 3 — Hệ Thống Trồng & Nuôi Pet
- [ ] Kích hoạt tương tác trên 5 ô đất `PetPlot` (`src/features/pets/`).
- [ ] Vòng đời phát triển theo `PetStage`: `seed` (Hạt mầm) → `sprout` (Nảy mầm) → `baby` (Pet nhỏ) → `grown` (Trưởng thành).
- [ ] Cho ăn, tưới nước, thu hoạch tinh hoa và ngắm Pet chạy chơi quanh đảo (pathfinding đơn giản trên mặt cỏ).
- [ ] Bộ sưu tập loài Pet theo từng Thế giới (ví dụ: Cáo Lá, Mèo Mây, Rùa Suối).

---

## Phase 4 — Co-op 4–5 Người Bạn (Realtime Multiplayer)
- [ ] Nối `MultiplayerProvider` (`src/services/multiplayer/`) với backend thực tế (**PartyKit / Supabase Realtime / WebSocket**).
- [ ] Giới hạn phòng ấm cúng tối đa **5 người chơi** (`maxPlayers: 5`), vào nhanh bằng link mời `?room=XXXX`.
- [ ] Hiển thị avatar low-poly của bạn bè đang ngồi uống trà, dạo đảo, thả biểu cảm nhanh (emote) và đồng bộ thời tiết/giờ trong phòng.
- [ ] Chế độ ghé thăm đảo của nhau và tưới hộ ô đất Pet cho bạn bè.
