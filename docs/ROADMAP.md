# WorldWeb — Lộ Trình Phát Triển (ROADMAP)

Tài liệu mô tả định hướng phát triển dài hạn của **WorldWeb** từ một hòn đảo bay thư giãn thành quần đảo 3D tương tác nhiều thế giới, nuôi Pet và co-op cùng bạn bè.

---

## Phase 1 — Thế Giới 1: Đảo Bình Yên *(Đã hoàn thành)*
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
- [x] Giao diện giấy kem tiếng Việt tối giản: đồng hồ ảo, modal chọn Thế giới, modal mời bạn (preview 1/5), dock điều khiển giờ & góc máy mượt bằng `lerp`.

---

## Phase 2 — Quần Đảo 5 Đảo Bay: Sảnh Lobby Noel & 4 Đảo Custom Theme *(Đã hoàn thành)*
- [x] Nâng cấp cảnh quan thành **Quần đảo 5 hòn đảo bay** (`src/worlds/archipelago/`) hiển thị đồng thời trong cùng 1 Scene:
  - **Sảnh Lobby Trung Tâm — Theme Tuyết & Noel** (`src/worlds/archipelago/lobby/`): vòng tường đá tròn phủ tuyết tĩnh (không tuyết rơi), hồ nước/băng xanh ngọc bên trong, 4 cổng bến hướng ra 4 đảo nhỏ, đại sảnh lâu đài mái dốc nhiều tầng phát sáng vàng ấm, nhà gỗ nhỏ, 2 thuyền buồm neo đậu và 3 cây thông Noel gắn đèn & sao đỉnh.
  - **Sinh vật bay quanh Sảnh Lobby:** 5 Tuần lộc bay low-poly (gạc tuần lộc, khăn quàng đỏ vàng Noel) lượn vòng mượt mà và 10 Tiên linh phát sáng (xanh băng & vàng ấm, đôi cánh vỗ nhẹ).
- [x] **4 Hòn Đảo Vệ Tinh tùy biến Theme độc lập** (`src/worlds/archipelago/themes/`), lưu trạng thái vào Zustand + `localStorage`:
  - `japanese` (**Nhật Bản**): Đền gỗ 2 tầng mái xanh rêu viền cam, cổng Torii đỏ, rừng tre xanh, hoa anh đào pastel, mỏm đá & đèn lồng gỗ.
  - `roman` (**La Mã**): Đền thờ đá trắng hàng cột cổ điển, mái tam giác đỏ gạch terracotta, bậc thang đá, giàn vòm cột hoa đỏ & dây leo xanh.
  - `hobbit` (**Nhà Hobbit**): Ngôi nhà gỗ sườn đồi cỏ xanh, khung vòm gỗ & cửa tròn, ống khói gạch tỏa khói nhẹ, đèn lồng & vườn lúa hoa.
  - `meadow` (**Đảo Bình Yên**): Quán trà gỗ ấm, dòng suối xanh, cầu gỗ, anh đào/lá phong/thông và ô đất Pet.
- [x] **Trạm Tàu (`StationDock.tsx`)** đặt sẵn ở mép mỗi đảo nhỏ hướng thẳng về Sảnh Lobby, tương tác click thông báo mở rộng di chuyển ở bản cập nhật sau.
- [x] Mở rộng góc máy mượt (`Toàn cảnh`, `Sảnh Lobby`, `Đảo 1`, `Đảo 2`, `Đảo 3`, `Đảo 4`), bảng **Đổi Theme Đảo** tức thì không reload trang, và tối ưu ánh sáng WebGL (`emissive` thay vì nhiều `pointLight`).
- [ ] Giai đoạn mở rộng tiếp theo: Hệ thống tàu bay di chuyển thực tế giữa 4 Trạm tàu và Sảnh Lobby; mở khóa **Thung Lũng Hoa**.

---

## Phase 3 — Hệ Thống Trồng & Nuôi Pet
- [ ] Kích hoạt tương tác trên các ô đất `PetPlot` (`src/features/pets/`).
- [ ] Vòng đời phát triển theo `PetStage`: `seed` (Hạt mầm) → `sprout` (Nảy mầm) → `baby` (Pet nhỏ) → `grown` (Trưởng thành).
- [ ] Cho ăn, tưới nước, thu hoạch tinh hoa và ngắm Pet chạy chơi quanh đảo (pathfinding đơn giản trên mặt cỏ).
- [ ] Bộ sưu tập loài Pet theo từng Thế giới (ví dụ: Cáo Lá, Mèo Mây, Rùa Suối, Tuần Lộc Nhí).

---

## Phase 4 — Co-op 4–5 Người Bạn (Realtime Multiplayer)
- [ ] Nối `MultiplayerProvider` (`src/services/multiplayer/`) với backend thực tế (**PartyKit / Supabase Realtime / WebSocket**).
- [ ] Giới hạn phòng ấm cúng tối đa **5 người chơi** (`maxPlayers: 5`), vào nhanh bằng link mời `?room=XXXX`.
- [ ] Hiển thị avatar low-poly của bạn bè đang dạo Sảnh Lobby hoặc ghé thăm 4 đảo nhỏ, thả biểu cảm nhanh (emote) và đồng bộ thời tiết/giờ trong phòng.
- [ ] Chế độ ghé thăm đảo của nhau và tưới hộ ô đất Pet cho bạn bè.
