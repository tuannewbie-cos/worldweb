# WorldWeb — Lộ Trình Phát Triển (ROADMAP)

Tài liệu mô tả định hướng phát triển dài hạn của **WorldWeb** từ một hòn đảo bay thư giãn thành quần đảo 3D tương tác nhiều thế giới, nuôi Pet và co-op cùng bạn bè.

---

## Phase 1 — Thế Giới 1: Đảo Bình Yên *(Đã hoàn thành)*
- [x] Khởi tạo kiến trúc nền móng Vite + React + TypeScript + R3F + Tailwind CSS + Zustand.
- [x] Dựng cảnh quan low-poly / paper-craft tự sinh bằng code (đảo bay, suối thác, quán trà, anh đào/lá phong, 5 ô `PetPlot`).
- [x] Chu kỳ 4 mốc thời gian (**Sáng / Trưa / Chiều / Đêm**), bật/tắt **Trời mưa** và âm thanh môi trường Web Audio API.
- [x] Giao diện giấy kem tiếng Việt tối giản: đồng hồ ảo, modal chọn Thế giới, modal mời bạn (preview 1/5), dock điều khiển giờ & góc máy mượt bằng `lerp`.

---

## Phase 2 — Quần Đảo 5 Đảo Bay: Sảnh Lobby Noel & 4 Đảo Custom Theme *(Đã hoàn thành)*
- [x] Nâng cấp cảnh quan thành **Quần đảo 5 hòn đảo bay** (`src/worlds/archipelago/`) gồm 1 Sảnh Lobby Tuyết & Noel trung tâm + 4 đảo vệ tinh tùy biến theme độc lập (`japanese`, `roman`, `hobbit`, `meadow`), lưu vào Zustand + `localStorage`.
- [x] Bộ 6 góc máy mượt (`Toàn cảnh`, `Sảnh Lobby`, `Đảo 1`–`Đảo 4`) và bảng **Đổi Theme Đảo** tức thì không reload trang.

---

## Phase 2.5 — Quy Mô x2,5, Mây Mù & Mưa, Bến Tàu Bay, Kiến Trúc 4 Văn Minh & Nhạc Nền Theo Đảo *(Đã hoàn thành)*
- [x] **Mở rộng quy mô ~2,5 lần** cho Sảnh Lobby (`r = 27`) và cả 4 đảo vệ tinh (`r = 13.4`), giãn khoảng cách hành lang bay tàu rộng thoáng, mở rộng `camera.far = 1100` và shadow frustum chống clipping.
- [x] **Loại bỏ hoàn toàn Tuần lộc** và nâng cấp quỹ đạo bay lượn mượt mà cho đàn **18 Tiên linh phát sáng**.
- [x] **Mây mù tầng thấp & khôi phục Trời mưa:** Vành mây mù bán trong suốt ôm dưới đáy 5 đảo đồng bộ màu theo mốc giờ, nút **Trời mưa** với 520 hạt mưa `InstancedMesh` + âm thanh mưa (Sảnh Lobby giữ nguyên quy tắc **tuyết tĩnh, không tuyết rơi**).
- [x] **Nâng cấp Bến Đỗ Tàu Bay (`StationDock.tsx`)** đối xứng tại 4 cổng Sảnh Lobby và 4 đảo vệ tinh: cầu cảng gỗ-đá, vòm đón khách khung đồng, 2 trụ neo tàu bay gắn đèn tín hiệu, dải đèn đường băng, nhà chờ mái che và ống gió đung đưa.
- [x] **Làm đầy đặn kiến trúc, hồ nước & thiên nhiên cho cả 5 đảo** tối ưu draw call bằng `InstancedMesh`:
  - **Sảnh Lobby Noel x2,5:** 4 cầu đá vòm phủ tuyết, tháp đồng hồ mùa đông, quảng trường đài phun nước đóng băng, gian hàng chợ Giáng Sinh, cây thông Noel khổng lồ, 3 thuyền buồm lớn, 4 tháp canh chu vi, rừng thông tuyết & đèn đường instanced.
  - **Nhật Bản:** Hồ cá Koi có cầu vòm đỏ & cá Koi bơi, chùa 3 tầng mái xanh viền cam, trà thất Chashitsu, cổng Torii lớn + dãy Torii nhỏ, vườn đá thiền Karesansui, rừng tre & đèn đá Toro instanced.
  - **La Mã:** Đền thờ lớn mái terracotta, hồ phản chiếu & đài phun 2 tầng, cầu dẫn nước Aqueduct, hành lang vòm hoa đỏ rủ dây leo, khán đài bán nguyệt mini, hàng cây bách & ô-liu.
  - **Nhà Hobbit:** Làng 3 nhà Hobbit cửa tròn (nâu/rêu/vàng) lồng đồi cỏ xanh, ao làng + cầu gỗ + cối xay nước quay chậm, giếng đá, xe rơm, vườn bí ngô – hướng dương & hoa dại instanced.
  - **Đảo Bình Yên:** Quán trà gỗ, chòi nghỉ Gazebo ngắm **thác nước 2 tầng** bọt trắng, thuyền giấy trôi hồ, khu vực 5 ô đất Pet có hàng rào gỗ và rừng thông/anh đào/lá phong.
- [x] **Hệ thống Nhạc Nền Riêng Theo Đảo (`src/services/audio/themeMusicEngine.ts`):** 6 bản nhạc tổng hợp Web Audio API êm ấm có lọc low-pass & reverb (`Khúc Mây Trời`, `Hộp Nhạc Đêm Đông`, `Gió Rừng Tre`, `Đàn Hạc Địa Trung Hải`, `Khúc Đồng Quê Đồi Xanh`, `Trà Chiều Bình Yên`), tự động crossfade 1,75 giây khi chuyển góc máy hoặc đổi theme đảo đang xem, kèm bảng điều khiển âm thanh & thanh âm lượng.

---

## Phase 3 — Hệ Thống Tàu Bay 3 Mốc Tiến Hóa (Cảm hứng *Pick Me Up*) *(Đã hoàn thành)*
- [x] Kiến trúc tiến hóa độc lập `src/features/airship/` (`types.ts`, `registry.ts`, `store/useAirshipStore.ts`, `airshipRuntime.ts`, `AirshipActor.tsx`) chuẩn bị sẵn trường `daysActive`, `currentLevel`, `unlockMode: 'preview' | 'daily'` để mở khóa tự động theo số ngày gắn bó.
- [x] Dựng 3 mẫu Tàu Bay 3D low-poly / stylized tách module (`models/AirshipTier1.tsx`, `models/AirshipTier2.tsx`, `models/AirshipTier3.tsx`):
  - **Mốc 1 · Thuyền Bay Gỗ Nhỏ (Ngày 1):** Thân thuyền gỗ thuôn mộc mạc, cặp cánh quạt gió 2 bên, bánh lái gỗ, đèn lồng mũi & vây đuôi vải.
  - **Mốc 2 · Khinh Hạm Gỗ Đồng (Ngày 7):** Thân gỗ gia cố ốp đồng tối, cabin mái vòm đèn vàng ấm, 2 tua-bin kim loại, trụ lõi năng lượng xanh ngọc nhỏ & vây mũi.
  - **Mốc 3 · Chiến Hạm Sừng Cừu (Ngày 30):** Thân tàu bầu mũi tròn viền giáp đồng vàng, **đầu lâu cừu sừng xoắn** ở mũi, cặp cánh cân bằng trục cầu đồng + bản cánh thép xanh, **4 động cơ tua-bin hạng nặng**, **tháp lõi năng lượng lưới phát sáng xanh ngọc chóp đồng**, và **khoang chỉ huy vòm bán nguyệt** 2 tầng cửa sổ đèn ấm.
- [x] Hoạt động **bay di chuyển mượt giữa 5 Bến Đỗ Tàu Bay** theo đường cong `CatmullRomCurve3` lướt qua mây mù (nghiêng cánh ôm cua, cánh quạt tăng tốc, tránh va chạm đảo/lâu đài) + bấm trực tiếp Bến Tàu Bay để gọi tàu.
- [x] Thanh chọn nhanh 3 mốc tàu thử nghiệm (`AirshipControlBar.tsx`), điều phối bay nhanh 5 đảo và góc máy **Theo dõi Tàu (`Tàu Bay`)** bám mượt theo tàu bay vẫn cho xoay 360° & zoom cận cảnh.
- [ ] Giai đoạn mở rộng tiếp theo: Bật chế độ mở khóa tự động theo số ngày đăng nhập (`unlockMode: 'daily'`), hệ thống trồng & nuôi Pet (`src/features/pets/`: `seed` → `sprout` → `baby` → `grown`) và mở khóa **Thung Lũng Hoa**.

---

## Phase 4 — Co-op 4–5 Người Bạn (Realtime Multiplayer)
- [ ] Nối `MultiplayerProvider` (`src/services/multiplayer/`) với backend thực tế (**PartyKit / Supabase Realtime / WebSocket**).
- [ ] Phòng ấm cúng tối đa **5 người chơi** (`maxPlayers: 5`), vào nhanh bằng link mời `?room=XXXX`.
- [ ] Avatar low-poly của bạn bè dạo Sảnh Lobby, đi tàu bay ghé thăm 4 đảo của nhau, thả emote và đồng bộ thời tiết/giờ.
