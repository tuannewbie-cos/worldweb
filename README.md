# WorldWeb — Đảo Bình Yên 3D

**WorldWeb** là dự án web 3D tương tác phong cách **hòn đảo bay low-poly / paper-craft** ấm áp, xây dựng bằng **React, TypeScript, Three.js (@react-three/fiber)** và kiến trúc mở rộng lâu dài (chọn nhiều Thế giới kiểu Ấm Trần Ca, hệ thống trồng & nuôi Pet, co-op 4–5 người bạn).

---

## Tính Năng Phase 1 (Đảo Bình Yên)
- **Cảnh quan 3D tự sinh 100% bằng code (Zero broken assets):** Đảo bay nhiều tầng cỏ & đáy đá vát đa giác, 3 đảo vệ tinh, mây trôi, suối xanh ngọc đổ thác bọt trắng, cầu gỗ, quán trà có bàn ghế ngoài trời, anh đào hồng pastel, lá phong cam ấm, cây thông và 5 ô đất `PetPlot`.
- **Tương tác trực tiếp trên 3D (Raycast):**
  - Chạm cây anh đào / lá phong → rung nhẹ và thả cánh hoa / lá rơi.
  - Chạm thuyền giấy → nghiêng nhẹ và lướt nhanh theo dòng suối.
  - Chạm quán trà / bàn trà → bốc làn khói trà ấm từ ấm trà & ống khói.
  - Chạm 5 ô đất Pet → hiển thị gợi ý *"Khu vực trồng Pet — Sắp ra mắt"*.
- **Chu kỳ Ngày–Đêm & Thời tiết:** 4 mốc **Sáng / Trưa / Chiều / Đêm** kèm thanh trượt chỉnh giờ, nút Play/Pause, đèn quán trà & đom đóm tự sáng vào Chiều/Đêm, và chế độ **Trời mưa**.
- **Âm thanh Web Audio API:** Tự tổng hợp tiếng suối chảy và tiếng mưa rơi êm dịu, không cần tải file âm thanh ngoài.
- **Giao diện giấy kem tối giản:** Đồng hồ ảo, chọn góc máy mượt (`Toàn cảnh`, `Nhà chính`, `Thác & Cầu`, `Bãi Pet`), chế độ `Dạo quanh`, `Giấu UI`, modal `Thế giới` và modal `Mời bạn (1/5)`.

---

## Chạy Local

Yêu cầu: **Node.js 20+**

```bash
npm install
npm run dev
```

Mở trình duyệt tại địa chỉ Vite hiển thị (mặc định `http://localhost:5173`).

Kiểm tra TypeScript và đóng gói production:

```bash
npm run build
npm run preview
```

---

## Deploy Miễn Phí Trên Vercel / Render

### Vercel (Khuyên dùng)
1. Push repository lên GitHub.
2. Vào [vercel.com](https://vercel.com) → **Add New Project** → chọn repo `worldweb`.
3. Giữ cấu hình mặc định của Vite:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Nhấn **Deploy**.

### Render (Static Site)
1. Vào [render.com](https://render.com) → **New +** → **Static Site** → kết nối repo `worldweb`.
2. Cấu hình:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
3. Nhấn **Create Static Site**.

---

## Kiến Trúc & Lộ Trình
- Quy tắc dự án & cô lập workspace: [AGENTS.md](AGENTS.md) và [.agent/rules/project-rules.md](.agent/rules/project-rules.md)
- Lộ trình 4 Phase (Đảo Bình Yên → Nhiều Thế Giới → Trồng & Nuôi Pet → Co-op 4–5 bạn): [docs/ROADMAP.md](docs/ROADMAP.md)
