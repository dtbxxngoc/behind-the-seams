# Behind the Seams · Website cho buổi bảo vệ

## Cập nhật 30/12/2026, 12:40 (đã đưa lên link chính)
- Mockup Instagram đặt ở trang Poster & mạng xã hội (#instagram), kèm @behindtheseams và một mã giả không quét được. Ghi chú rõ: tài khoản chưa hoạt động, các con số trong ảnh chỉ là minh hoạ.
- Áo trong các đồ hoạ số liệu dùng shape S05 trong bộ elements thay cho áo vẽ tay.
- Số liệu và câu hỏi lớn trước đây dùng Georgia: số đổi sang DFVN, câu chữ đổi sang Redaction 50 (tiếng Việt dùng Be Vietnam Pro). Mũi tên → vẽ bằng CSS vì hai font này không có ký tự mũi tên.
- Bỏ viền đen ở các hình tròn (hai vòng tròn giao nhau trên The Future, lưới chấm trên The Illusion).
- Tăng khoảng cách dòng cho các con số lớn (56.2% → 2.5%, 2.5 million…).
- Ảnh sách trên web dựng lại từ bản đọc mới nhất (BTS_BOOK_READING_PROOF_v2). Ảnh bìa đổi thành bìa đóng và mở (mô phỏng).
- Bỏ thẻ "Covers / Click another spread… / Enlarge" ở chồng sách. Bấm một trang để đưa lên trên, bấm lần nữa để phóng to.
- Bỏ dòng "Graduation project by…" ở footer.
- Nút chuyển look ở hero chuyển xuống dưới hai nút hành động, không còn đè lên chữ.


- **Nhánh:** `defence-review` (repo dtbxxngoc/behind-the-seams)
- **Bản xem trước (Vercel):** https://behind-the-seams-git-defence-review-bao-ngoc1.vercel.app/
  - Phải đăng nhập Vercel bằng tài khoản của bạn mới mở được.
- **Bản chính thức:** https://behind-the-seams-sigma.vercel.app/ (đã gộp nhánh vào `main` ngày 30/12/2026).
- **Môi trường kiểm tra:** Chromium 145 (Playwright), máy chủ local, ngày 30/12/2026.
  - Font Attribute Text lấy từ Typekit bị chặn trong môi trường này, nên chữ thân bài hiển thị bằng font dự phòng.
  - Font trên bản Vercel chưa được kiểm tra.

## Đã sửa

### Toàn site (EN và VI)
- **Thanh điều hướng:** Follow the shirt · Posters & social · Book · Take action · About.
  - Tiếng Việt: Theo dấu chiếc áo · Poster & mạng xã hội · Sách · Thử ngay · Giới thiệu.
  - RE:WEAR nằm dưới Take action trong menu, vẫn giữ URL riêng.
- **Nhãn 199K trên header:** giờ là một link thật, bấm được bằng bàn phím, có tên cho trình đọc màn hình. Ở trang Home nó dẫn tới `#opening`, ở các trang khác dẫn tới `index.html#opening`.
- **Footer:** rút gọn. Bỏ đoạn kết lặp lại và logo khổ lớn. Các link Sources, Credits, Contact trỏ đúng tới `about.html#sources`, `#credits`, `#contact`.
- **Tiêu đề lớn:** bỏ `nowrap` để chữ tự xuống dòng, không bị cắt.

### Home
- **Hero:**
  - Dòng mở đầu mới: "A campaign about what fast fashion leaves outside the frame." Bản VI: "Một chiến dịch về những gì thời trang nhanh để ngoài khung hình."
  - Một nút chính "Turn the 199K tag" và một link phụ nhẹ hơn "View 16 posters".
  - Bản VI đổi tiêu đề thành "199K. Ai trả phần còn lại?". Phần mác giá đổi thành "Điều gì không có trên hoá đơn?".
  - Khối chữ và người mẫu giờ có vùng riêng. Chú thích giá và look được dời ra khỏi tay áo.
  - Đã kiểm tra cả 5 look ở 1363 px, bản VI.
- **Mác giá và hoá đơn:**
  - Cột chữ co giãn được, cột hoá đơn có chỗ riêng tối đa 380 px.
  - Khi lật, mác giá thu lại thành nút "Turn back" nằm trên hoá đơn, không còn đè lên hoá đơn.
  - Mọi con số và dòng ghi chú về giá minh hoạ vẫn hiện sau khi chuyển động dừng.
- **Hướng dẫn 4 bước:** dời ra sau phần mở khung hình.
- **Mở khung hình:** thêm nút "Reset image" sau khi mở hết ảnh. Chữ trên phần ảnh tối dưới đáy rõ hơn.
- **Đoạn trả lời mới sau khi mở khung hình:**
  - Một số liệu có nguồn: 2,700 lít nước cho bông của một áo thun (Thomas 2019, tr. 7, dẫn theo WWF; trong sách: The Inside, trang 44–45).
  - Hai lối đi tiếp: Follow the shirt và Calculate cost per wear.
- **Phần kết lặp lại** ("Keep it. Mend it. Pass it on.") đã bỏ.

### Poster & social (Campaign)
- Tiêu đề rút thành "16 posters. / What do you see?". Bản VI: "16 poster. / Bạn thấy gì?".
- Bộ lọc và hàng poster đầu tiên giờ nằm trong màn hình đầu ở 1363 × 936.
- Mở một poster qua link trực tiếp sẽ tự bỏ bộ lọc nếu poster đó đang bị ẩn.

### Take action (Resistance)
- **Bốn thẻ hành động:** chia 2 × 2 trên laptop, chỉ dùng 4 cột khi màn hình từ 1500 px, 1 cột trên điện thoại.
  - Rewear có link tới công cụ tính giá mỗi lần mặc, Repair có link tới hướng dẫn mũi khâu.
- **Công cụ tính giá mỗi lần mặc dạng hình, mỗi hình là một lần mặc:**
  - 50 hình S01–S06 của bạn. Từ 51 lần mặc trở lên, mỗi hình đại diện nhiều lần mặc và có chú giải rõ.
  - Giữ ô giá sửa được, giới hạn 1–200 lần và các thuộc tính truy cập như bản cũ.
  - Nút chọn nhanh 1, 5, 25 và 50 lần. Số lần mặc được tăng dần trong khoảng 550 ms. Số hình sáng, chi phí và thanh so sánh đều tính từ cùng một số nguyên.
  - Kéo thanh trượt thì cập nhật ngay. Thanh so sánh ghi là tỉ lệ so với chi phí của một lần mặc, không quy ra phần trăm môi trường.
  - Định dạng tiền theo ngôn ngữ: 39,800 (EN) / 39.800 (VI).
- Dòng ghi chú nội bộ "prototype" ở phần sửa đồ đã bỏ.

### Sách (Book)
- Bỏ 4 khối PLACEHOLDER. Thay bằng mục lục 7 trang đôi đánh số, có ghi rõ đây là ảnh dàn trang kỹ thuật số.
- Thêm bước tiếp theo từ tấm gương tới công cụ tính giá mỗi lần mặc.

### Giới thiệu (About)
- Bỏ khối "Marked for review before publishing" khỏi trang công khai. Vẫn giữ phần giới hạn của số liệu và ghi chú về ảnh dàn dựng.

### Theo dấu chiếc áo (Investigation)
- Bỏ câu về dopamine vì chưa có nguồn.
- Bỏ 2 khối chờ ảnh: ảnh cánh đồng và thẻ nhắc nhở.

### RE:WEAR
- **Trạng thái:** chỉ còn một câu: "The swap is a proposal. You can make a tag today."
- **Đã bỏ:** khối token, khối gian hàng, ngày, địa điểm, đăng ký và ghi chú sản xuất nội bộ.
- **Story Tag đưa lên ngay sau phần giới thiệu:**
  - 4 ô nhập, có thẻ xem trước cập nhật trực tiếp.
  - Nút Xoá, In và Tải PNG.
  - Nội dung chỉ nằm trong bộ nhớ của tab, không gửi đi, không lưu.
- **Năm bước đổi đồ:** gọn lại thành danh sách đánh số, kèm trang 92–93 của sách. Cuối phần có link tới hướng dẫn sửa đồ và công cụ tính giá.
- Chữ script trên nền xám đổi sang Deep Red.

## Kiểm tra đã chạy

| Hạng mục | EN | VI | Ghi chú |
|---|---|---|---|
| Không có phần tử con tràn ra ngoài, 1363 px, cả 7 trang | Đạt | Đạt | Riêng dải social trên Campaign cuộn ngang có chủ đích |
| Hoá đơn lúc đóng và lúc mở, 1363 px | Đạt | Đạt | Ảnh chụp đính kèm |
| 5 look của hero, bản VI, 1363 px | Chưa chạy | Đạt | Ảnh chụp đính kèm |
| Tiêu đề Campaign | Đạt | Đạt | |
| Thẻ hành động thứ tư trên Take action | Đạt | Đạt | |
| Tính giá: 5 lần ra 39,800; 50 lần ra 3,980, sáng đủ 50 hình | Đạt | Đạt | 1 lần: 199,000 · 25 lần: 7,960 · 200 lần: 995 |
| Tính giá: ô trống, −3, 0, 2.5 | Đạt | Đạt | Báo lỗi, không hiện số |
| Story Tag: 120 ký tự có dấu, ô xem trước và file PNG | Chưa chạy | Đạt | Chữ xuống dòng, không bị cắt |
| Không có phần tử con tràn ra ngoài ở 320, 360, 390, 768, 1024, 1280, 1440 px | Đạt | Đạt | Sau khi sửa header VI và tiêu đề "Shared responsibility" ở 320 px. Bảng nguồn trên About cuộn ngang trong khung riêng |
| Phóng to 200% (khung 682 px), Home, Take action, RE:WEAR | Đạt | Chưa chạy | Giả lập bằng cách thu khung nhìn |
| Lỗi JavaScript khi tải trang | Đạt | Đạt | Không có lỗi |
| Điều hướng bằng bàn phím, Escape với ảnh phóng to, chạm, giảm chuyển động, tương phản trên ảnh, link nội bộ | Chưa chạy | Chưa chạy | Chưa kiểm tra có hệ thống |
| Font trên bản Vercel | Chưa chạy | Chưa chạy | Typekit bị chặn trong môi trường kiểm tra |

## Chưa làm (cần đợt tiếp theo)
- **Bốn cảnh motion còn lại trong brief:**
  - Sợi chỉ đỏ qua 6 chương trên Follow the shirt.
  - Mặt nạ "What I see / What I miss" trên The Illusion.
  - Ba ô chi tiết của chiếc áo trên The Inside.
  - Biểu đồ cột trên The Rise. Cần chuỗi số liệu so sánh được, lấy từ sách.
- **Thanh chỉ chương thu gọn** (nhảy chương, chương trước, chương sau) cho trang Investigation dài khoảng 38.900 px. Hiện vẫn dùng 6 link chương có sẵn.
- **Câu về vật liệu thay thế trên Investigation:** chưa đối chiếu với sách. Mình chỉ mới bỏ ghi chú nội bộ.
- **QR cho triển lãm:** chưa tạo, vì URL chính thức chưa được xác nhận lại.
- **Tên tài khoản Instagram** chưa được xác minh.

## Tài nguyên còn thiếu (danh sách riêng)
- Ảnh chụp sách in và ảnh bao bì cho phần The Object.
- Ảnh cánh đồng bông cho chuỗi 8 công đoạn.
- Thiết kế thẻ nhắc nhở cho quy tắc 48 giờ.
- Thiết kế Story Tag chính thức. Hiện dùng thẻ prototype.
- Ảnh chi tiết riêng (vải, đường may, mác) cho cảnh The Inside.
