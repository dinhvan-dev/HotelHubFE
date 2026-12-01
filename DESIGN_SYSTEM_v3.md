# BOOKING WEBSITE — UI/UX DESIGN SYSTEM

> Quy tắc bắt buộc dành cho AI lập trình giao diện website khách sạn. Phong cách tham chiếu: Mandala Hospitality Group — Luxury Hospitality, Minimalist Editorial. Các thông số là đề xuất dựa trên ảnh tham chiếu, không phải CSS chính thức của Mandala.

## 1. Vai trò và nguyên tắc

Đóng vai Senior UI/UX Designer và Senior Frontend Developer. Xây dựng giao diện sang trọng, tinh tế, hiện đại, ưu tiên ảnh nghỉ dưỡng thực tế, khoảng trắng và phân cấp thị giác. Không dùng phong cách dashboard, SaaS hoặc template AI đại trà. Không sao chép logo của thương hiệu tham chiếu nếu dự án có thương hiệu riêng.

## 2. Design tokens

Khai báo tập trung và tái sử dụng toàn bộ biến sau:

```css
:root {
  --color-primary: #896146;
  --color-primary-hover: #704C35;
  --color-secondary: #A17C58;
  --bg-primary: #FFFFFF;
  --bg-secondary: #F8F4F0;
  --bg-dark: #2D2F31;
  --text-primary: #333333;
  --text-secondary: #777777;
  --text-light: #FFFFFF;
  --border-color: #E5E0D9;
  --color-success: #387A50;
  --color-error: #B83C3C;
  --font-heading: 'Lora', serif;
  --font-body: 'Be Vietnam Pro', sans-serif;
  --font-script: 'Dancing Script', cursive;
  --container-width: 1280px;
  --section-spacing: 90px;
  --grid-gap: 16px;
  --radius-sm: 4px;
  --transition: 250ms ease;
}
```

Trắng và kem là nền chủ đạo; nâu đồng là màu nhấn duy nhất. Màu trạng thái chỉ dùng cho thông báo. Kiểm tra độ tương phản WCAG AA; dùng màu chữ tối hơn nếu token mặc định không đủ tương phản.

## 3. Typography

| Thành phần | Kích thước desktop | Weight |
|---|---|---|
| Hero | 56–64px | 500–600 |
| H1 | 48px | 500–600 |
| H2 | 36px | 500 |
| H3 | 24px | 500–600 |
| Card title | 20–24px | 500 |
| Body | 16px | 400 |
| Navigation / Button | 15–16px | 500–600 |
| Caption | 13–14px | 400 |

Heading dùng Lora hoặc Playfair Display; body dùng Be Vietnam Pro; Dancing Script chỉ dành cho tiêu đề nghệ thuật. Font phải hỗ trợ tiếng Việt. Body line-height 1.6–1.8; heading 1.2–1.3. Không lạm dụng chữ đậm và in hoa.

## 4. Background

- Header trong suốt trên hero; nền trắng khi cuộn (đề xuất).
- Hero: ảnh hoặc video toàn màn hình, overlay tối đảm bảo chữ dễ đọc.
- Giới thiệu: nền kem `--bg-secondary`.
- Dịch vụ, ưu đãi, khách sạn, bài viết, thư viện: nền trắng.
- CTA đăng ký: ảnh kết hợp overlay tối.
- Footer: nền `--bg-dark`.
- Không dùng gradient trang trí; chỉ dùng gradient tối làm overlay ảnh.

## 5. Layout và spacing

Dùng CSS Grid và Flexbox, grid 12 cột, container tối đa 1280px căn giữa, gap 16–24px. Section padding desktop 80–100px, tablet 60px, mobile 40px. Khoảng cách tiêu đề và mô tả 12px; từ heading đến nội dung 32px. Spacing theo bội số 4 hoặc 8px. Hero, CTA và footer tràn chiều rộng; nội dung còn lại nằm trong container.

```css
.container {
  width: calc(100% - 48px);
  max-width: var(--container-width);
  margin-inline: auto;
}
.section { padding-block: var(--section-spacing); }
.section-heading { max-width: 800px; margin: 0 auto 32px; text-align: center; }
.grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--grid-gap); }
```

## 6. Header và navigation

Cao 72–80px. Logo trái, menu giữa, đăng nhập, ngôn ngữ và đặt phòng bên phải. Header trong suốt dùng chữ/logo trắng; khi cuộn chuyển nền trắng chữ tối. Dropdown nền trắng, viền nhẹ. Mobile dùng hamburger. Có thể dùng sticky/fixed để giữ CTA đặt phòng dễ tiếp cận; không che nội dung hoặc focus.

## 7. Hero banner

Chiều cao 90–100vh, ảnh/video object-fit: cover, tiêu đề Serif và mô tả căn giữa, overlay tối. Không thêm quá nhiều CTA. Tối ưu media, dùng poster cho video, hỗ trợ giảm chuyển động.

## 8. Cấu trúc homepage

1. Header.
2. Hero banner.
3. Giới thiệu thương hiệu: nền kem, ba cột gồm văn bản và hai ảnh dọc đặt lệch chiều cao.
4. Trải nghiệm đặc biệt: bento grid, hàng đầu hai ảnh tỷ lệ 60/40 (hội nghị, spa), hàng dưới ba ảnh bằng nhau (nhà hàng, gym, vui chơi).
5. Ưu đãi: ba cột, nút xem thêm căn giữa.
6. Hệ thống khách sạn: carousel ba thẻ, điều hướng mũi tên tròn.
7. Bài viết nổi bật: ba cột, ảnh trên và nội dung dưới.
8. Nguồn cảm hứng: dải ảnh vuông, mạng xã hội.
9. CTA đăng ký nhận ưu đãi: ảnh nền, chữ trắng, nút trắng.
10. Footer.

## 9. Button system

| Loại | Quy tắc |
|---|---|
| Primary | Nền #896146, chữ trắng, radius 4px, hover #704C35 |
| Outline | Nền trong suốt, viền 1px nâu, chữ nâu, radius 50px; hover nền nâu chữ trắng |
| White | Nền trắng, chữ #333333, dùng trên hero/header |
| Image overlay | Viền và chữ trắng, nền trong suốt, dạng pill |
| Carousel | Hình tròn 44–48px, mũi tên nét mảnh |

```css
.btn {
  display: inline-flex; align-items: center; justify-content: center;
  gap: 10px; min-height: 46px; padding: 12px 28px;
  font: 500 15px var(--font-body); border: 1px solid transparent;
  border-radius: var(--radius-sm); cursor: pointer;
  transition: background var(--transition), color var(--transition), border-color var(--transition);
}
.btn-primary { background: var(--color-primary); color: #fff; }
.btn-primary:hover { background: var(--color-primary-hover); }
.btn-outline { background: transparent; border-color: var(--color-primary); color: var(--color-primary); border-radius: 50px; }
.btn-outline:hover { background: var(--color-primary); color: #fff; }
.btn:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
.btn:disabled { opacity: .55; cursor: not-allowed; }
```

Mọi nút phải có trạng thái hover, active, focus-visible, loading, disabled phù hợp.

## 10. Card system

Không shadow lớn, radius ảnh 0–4px. Ảnh cùng section phải đồng nhất tỷ lệ, object-fit: cover. Khách sạn: tỷ lệ 16:10, tên và nút khám phá căn giữa trên ảnh. Dịch vụ: tiêu đề trái dưới, mũi tên phải dưới. Ưu đãi: ảnh 4:3, nhãn khách sạn phía trên, tiêu đề dưới. Bài viết: ảnh 4:3, tiêu đề và mô tả bên dưới, line-clamp hợp lý.

```css
.image-card { position: relative; overflow: hidden; border-radius: 0; box-shadow: none; }
.image-card img { width: 100%; height: 100%; object-fit: cover; transition: transform .5s ease; }
.image-card:hover img { transform: scale(1.04); }
.image-card::after { content: ''; position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,.65), transparent 75%); pointer-events: none; }
.image-card-content { position: absolute; bottom: 20px; left: 20px; right: 20px; z-index: 1; color: #fff; }
```

## 11. Booking form và input

Đây là phần mở rộng đề xuất vì ảnh tham chiếu không thể hiện form chi tiết.

- Input cao 48–52px, radius 4px, viền 1px, nền trắng, label phía trên.
- Focus dùng viền màu primary và chỉ báo focus rõ ràng; không glow.
- Trường khách sạn, ngày nhận phòng, ngày trả phòng, số khách, số phòng.
- Hiển thị ngày dd/MM/yyyy; ngày trả phòng sau ngày nhận phòng; không đặt ngày quá khứ.
- Validation cụ thể, không chỉ dùng màu để báo lỗi; không dùng placeholder thay label.
- Desktop bố cục ngang, tablet hai cột, mobile dọc.
- Không tự thay đổi quy tắc nghiệp vụ hoặc API đặt phòng hiện có.

## 12. Footer

Nền #2D2F31, chữ trắng/xám sáng. Dải logo thương hiệu phía trên nếu có; đường phân cách mảnh; 4–5 cột thông tin doanh nghiệp, liên hệ, giới thiệu, điều khoản, chính sách và mạng xã hội. Copyright cuối trang. Không bọc từng cột trong card.

## 13. Icon và animation

Dùng Lucide Icons, outline, stroke 1.5–2px, kích thước 20–24px. Button transition 200–250ms; dropdown 200ms; ảnh 400–500ms; zoom tối đa 1.04–1.05; scroll fade-in nhẹ với translateY 12px. Hỗ trợ prefers-reduced-motion. Không emoji, bounce, neon, glassmorphism, hiệu ứng 3D hoặc animation liên tục.

## 14. Responsive

| Thành phần | Desktop | Tablet | Mobile |
|---|---|---|---|
| Grid khách sạn / bài viết / ưu đãi | 3 cột | 2 cột | 1 cột |
| Dịch vụ | Bento | 2 cột | 1 cột |
| Hero title | 60px | 44px | 32px |
| Section title | 36px | 30px | 26px |
| Section padding | 90px | 60px | 40px |
| Header | Full menu | Hamburger | Hamburger |
| Footer | 4–5 cột | 2 cột | 1 cột |
| Booking form | Ngang | 2 cột | Dọc |

Breakpoint: desktop >=1200px; laptop 992–1199px; tablet 768–991px; mobile <768px. Mobile padding 16–20px. Không cuộn ngang ngoài carousel có chủ đích. Vùng tương tác tối thiểu 44px.

```css
@media (max-width: 991px) {
  :root { --section-spacing: 60px; }
  .grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 767px) {
  :root { --section-spacing: 40px; }
  .container { width: calc(100% - 32px); }
  .grid-3 { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
}
```

## 15. Code quality và quy trình AI

- Đọc cấu trúc dự án trước khi sửa; giữ framework hiện tại.
- Tách component tái sử dụng, dùng chung design tokens, không hardcode màu rải rác.
- Không CSS trùng lặp, hạn chế inline CSS và !important.
- Semantic HTML, keyboard navigation, alt ảnh, focus rõ ràng, WCAG AA.
- Lazy-load ảnh ngoài màn hình đầu; không lazy-load hero quan trọng.
- Không thay đổi API, database, authentication hoặc nghiệp vụ khi chỉ sửa UI.
- Không thay dữ liệu thật bằng dữ liệu giả; không làm mất chức năng hiện tại.
- Kiểm tra ở 390px, 768px, 1024px, 1440px và 1920px.
- Trước khi triển khai: xác định file/component cần sửa. Sau khi triển khai: kiểm tra responsive, chức năng và báo cáo file thay đổi cùng các vấn đề chưa kiểm chứng.

## 16. Những điều tuyệt đối không làm

- Không biến trang khách hàng thành dashboard.
- Không dùng card bo góc lớn hàng loạt, shadow đậm, gradient tím/xanh/hồng.
- Không thêm icon trang trí vào mọi tiêu đề, badge tràn lan hoặc viền quanh mọi section.
- Không dùng nhiều màu thương hiệu, hiệu ứng rối mắt, template AI đại trà.
- Không tự ý thay đổi nội dung hoặc nghiệp vụ.

## 17. Tiêu chí nghiệm thu

- [ ] Màu, font, button, input, icon và spacing đồng nhất.
- [ ] Hình ảnh là trọng tâm, bố cục thoáng, phân cấp rõ ràng.
- [ ] Header, hero, bento grid, carousel và footer đúng phong cách quy định.
- [ ] Giao diện responsive, không tràn ngang, tiếng Việt hiển thị đúng.
- [ ] Các trạng thái tương tác và validation hoạt động.
- [ ] Độ tương phản, keyboard navigation và reduced motion được kiểm tra.
- [ ] Không làm mất chức năng hoặc thay đổi nghiệp vụ ngoài phạm vi.
- [ ] Báo cáo những kiểm tra chưa thực hiện; không tuyên bố đã kiểm thử nếu chưa chạy.

Sản phẩm cuối cùng phải mang cảm giác website khách sạn cao cấp được thiết kế chuyên nghiệp, không phải giao diện tạo tự động từ template.

---

## 18. Hotel Detail Page — Trang chi tiết khách sạn

Phần này mở rộng Design System chung theo 7 ảnh tham chiếu của trang Mandala Retreats Kim Bôi. Các quy tắc riêng dưới đây được ưu tiên trên trang chi tiết; không thay đổi bố cục trang chủ. Màu, font, button, container và component dùng chung phải kế thừa token ở các phần trước.

### 18.1. Thứ tự section

Header → Hotel Hero → Hotel Introduction → Room Types → Services & Amenities → Featured Articles → Social Gallery → Newsletter CTA → Hotel Footer.

### 18.2. Hotel Hero

- Ảnh toàn cảnh khách sạn tràn chiều rộng, cao 90–100svh trên desktop; `object-fit: cover`, chọn điểm crop giữ kiến trúc chính.
- Header trong suốt nằm trên ảnh, dùng chung component trang chủ. Thêm lớp phủ nhẹ phía trên nếu ảnh sáng làm chữ trắng khó đọc.
- Không đặt tiêu đề quảng cáo lớn ở giữa ảnh như homepage. Giữ vùng trung tâm thoáng để nổi bật phong cảnh.
- Dải thông tin ở đáy hero: logo khách sạn bên trái, khoảng trống linh hoạt, tên và địa chỉ khách sạn kèm liên kết bản đồ, email/hotline, nhóm social icon ở bên phải.
- Dải thông tin rộng toàn hero, padding ngang 32–56px, padding đáy 24–40px. Tiêu đề nhóm Serif 24px, nội dung 14px, chữ trắng; social icon dạng tròn viền trắng 40–44px.
- Overlay tối tăng dần về đáy, không đặt thông tin trong các card nền đặc. Email dùng mailto, hotline dùng tel, bản đồ và social dùng URL thực tế của dự án.
- Mobile: giảm chiều cao ảnh hợp lý, chuyển dải thông tin sang bố cục 1–2 cột hoặc vùng nội dung tối liền kề ảnh nếu không đủ chỗ; không chồng chữ lên nhau.

### 18.3. Hotel Introduction

- Nền `var(--bg-secondary)`, container chung, padding dọc 90–110px.
- Desktop: 3 cột gần bằng nhau, gap 24–32px. Cột trái gồm tên khách sạn bằng font script màu primary (40–52px) và 2–3 đoạn giới thiệu; cột giữa và phải là ảnh chân dung tỷ lệ khoảng 3:4.
- Hai ảnh cạnh vuông, không shadow. Ảnh phải dịch xuống khoảng 100–140px tạo bố cục editorial bất đối xứng; đảm bảo section bao trọn cả hai ảnh.
- Nội dung 16px, line-height 1.7–1.85; ưu tiên căn trái dễ đọc, không kéo giãn khoảng trắng giữa từ quá mức.
- Tablet: văn bản toàn hàng và hai ảnh bên dưới; mobile: bỏ độ lệch lớn, ảnh xếp dọc hoặc hai cột khi đủ không gian.

### 18.4. Room Types — Danh sách các hạng phòng

- Nền trắng; tiêu đề Serif 36px căn giữa, cách grid 24–32px.
- Grid desktop 3 cột, tablet 2 cột, mobile 1 cột; gap 16px. Không thêm khung bao quanh section.
- Ban đầu hiển thị tối đa 6 hạng phòng (2 hàng desktop). Nút text `Xem thêm` + chevron-down màu primary ở giữa phía dưới; khi mở rộng hiển thị phần còn lại và đổi thành `Thu gọn` + chevron-up. Ẩn nút nếu không có thêm phòng.
- Mở rộng tại chỗ, giữ nguyên thứ tự dữ liệu; không tự chuyển trang hoặc cuộn về đầu. Nút có `aria-expanded`, `aria-controls`; khi thu gọn đảm bảo focus không bị mất.
- Lấy dữ liệu phòng theo khách sạn hiện tại, không trộn phòng của khách sạn khác. Không hardcode giá, phòng hoặc tình trạng còn phòng từ ảnh mẫu.

### 18.5. Room Card

- Ảnh tỷ lệ 4:3, `object-fit: cover`, không bo góc và không shadow.
- Overlay gradient đen tăng về phía dưới để giữ ảnh sáng tự nhiên và chữ dễ đọc.
- Nội dung đặt trên ảnh, cách đáy và hai bên 16px. Bên trái: giá phía trên (14–16px), tên hạng phòng phía dưới (Sans-serif 20px, weight 600). Bên phải: nút `Đặt phòng` màu primary, chữ trắng, bo 4px, cao tối thiểu 44px, padding ngang 16px.
- Giá định dạng vi-VN bằng `Intl.NumberFormat` với VND. Chỉ ghi đơn vị `/đêm`, thuế/phí hoặc `Giá từ` nếu dữ liệu thực tế xác nhận ý nghĩa đó; không tự suy ra từ ảnh.
- Tên dài có thể ellipsis hoặc tối đa 2 dòng; vẫn cung cấp tên đầy đủ qua accessible name/trang chi tiết. Không để nút bị co hoặc đè lên tên phòng.
- Nút đặt phòng phải sử dụng đúng hotelId và roomTypeId qua luồng booking sẵn có. Nếu chưa có ngày lưu trú, chuyển sang bước chọn ngày hiện có; không tự xác nhận còn phòng.
- Link xem chi tiết phòng chỉ thêm khi dự án có route phù hợp; không lồng button vào link hoặc tạo click giả. Hover ảnh scale 1.04, focus-visible rõ ràng.
- Nếu mobile hẹp, cho nội dung và CTA xuống hai hàng trong overlay hoặc dưới ảnh để bảo đảm khả năng đọc.

```css
.room-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--grid-gap, 16px);
}
.room-card { position: relative; aspect-ratio: 4 / 3; overflow: hidden; isolation: isolate; }
.room-card img { width: 100%; height: 100%; object-fit: cover; transition: transform .5s ease; }
.room-card::after { content: ''; position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,.78), transparent 75%); pointer-events: none; }
.room-card__content { position: absolute; z-index: 1; inset: auto 16px 16px; display: flex; align-items: flex-end; gap: 12px; color: var(--text-light); }
.room-card__info { flex: 1; min-width: 0; }
.room-card__name { font-family: var(--font-body); font-size: 20px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin: 4px 0 0; }
.room-card__book { flex-shrink: 0; min-height: 44px; }
@media (hover: hover) { .room-card:hover img { transform: scale(1.04); } }
@media (max-width: 991px) { .room-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 767px) { .room-grid { grid-template-columns: minmax(0, 1fr); } }
@media (prefers-reduced-motion: reduce) { .room-card img { transition: none; } .room-card:hover img { transform: none; } }
```

### 18.6. Services & Amenities

- Khác homepage dùng Bento Grid, trang khách sạn dùng carousel các card đồng kích thước 4:3, 3 card trên desktop, 2 tablet, 1 mobile.
- Tiêu đề section căn giữa. Card ảnh góc vuông, gradient tối ở đáy, tên dịch vụ Serif 24px bên trái, mũi tên bên phải.
- Hai nút điều hướng tròn 44–48px nằm giữa phía dưới, màu primary/secondary; trạng thái active, disabled, focus rõ ràng; hỗ trợ swipe và keyboard. Không ép autoplay.
- Chỉ hiển thị dịch vụ có ở khách sạn hiện tại. Dùng route thực tế nếu có trang chi tiết dịch vụ.

### 18.7. Articles, Social Gallery và Newsletter

- Tái sử dụng component từ homepage; bài viết 3 cột desktop, ảnh 4:3, tiêu đề và mô tả bên dưới, nút xem thêm căn giữa.
- Social Gallery: khoảng 7 ảnh vuông trên desktop, gap 16px, icon nền ảnh ở góc dưới; mobile dùng carousel hoặc scroll ngang có chủ đích bên trong component, không tràn toàn trang.
- CTA cuối trang tràn chiều rộng, ảnh phủ tối chuyển dần sang màu footer, tiêu đề trắng Serif 24–28px và nút đăng ký trắng căn giữa.

### 18.8. Hotel Footer

- Dùng cùng footer component và token nền tối của homepage. Dải logo các khách sạn ở trên nếu dự án có hệ thống thương hiệu; divider mảnh.
- Trang chi tiết có thể dùng 4 cột: thông tin doanh nghiệp, giới thiệu, điều khoản, thông tin pháp lý riêng của khách sạn (cột cuối rộng hơn).
- Chỉ hiển thị giấy phép, chứng nhận an ninh, PCCC và logo thông báo Bộ Công Thương nếu dự án cung cấp dữ liệu thật; không sao chép thông tin pháp lý trong ảnh mẫu.
- Copyright và thông tin doanh nghiệp ở đáy; chữ đủ tương phản. Tablet 2 cột, mobile 1 cột.

### 18.9. Component reuse và kiểm tra

- Ưu tiên các component dùng chung: Header, SectionHeading, ImageCard, CarouselControls, ArticleGrid, SocialGallery, NewsletterCTA, Footer; bổ sung HotelHero, HotelIntroduction, RoomGrid, RoomCard.
- Phân biệt biến thể homepage và hotel-detail bằng props/class modifier; không nhân bản toàn bộ CSS hoặc thay token toàn cục để chỉnh riêng một trang.
- Có trạng thái loading, danh sách trống, ảnh lỗi và lỗi tải dữ liệu phù hợp. Không hiển thị giá 0 hoặc xác nhận đặt phòng giả khi thiếu dữ liệu.
- Kiểm tra: 6 phòng ban đầu, mở rộng/thu gọn, tên dài, giá dài, booking đúng phòng/khách sạn, carousel, responsive 390/768/1024/1440/1920px, contrast và keyboard.
- Không thay đổi backend hoặc luồng booking ngoài phạm vi UI; báo cáo nếu API hiện tại thiếu trường cần thiết.

**Phạm vi nguồn:** thứ tự section, hero đáy ảnh, intro ba cột lệch ảnh, grid phòng 3 cột, xem thêm/thu gọn, carousel dịch vụ và footer riêng được quan sát từ ảnh. Kích thước CSS, breakpoint, accessibility, xử lý dữ liệu và tương tác booking là quy tắc triển khai đề xuất; chưa xác minh mã nguồn hoặc hành vi thực tế của website tham chiếu.

## 19. Booking Flow — Tìm phòng, chọn phòng, thông tin khách hàng, thanh toán và xác nhận

> Nguồn: 5 ảnh tham chiếu luồng đặt phòng Mandala. Các màn hình tìm/chọn phòng, bộ lọc, giỏ phòng, thông tin khách hàng và thanh toán QR được quan sát trực tiếp. Popup chọn khách, chi tiết phòng, nội dung chuyển khoản/thẻ và màn hình xác nhận chưa được cung cấp đầy đủ; các quy tắc tương ứng bên dưới là đề xuất triển khai, không phải bản sao đã xác minh. Không sử dụng thông tin cá nhân, giá phòng, mã QR hay tài khoản ngân hàng trong ảnh làm dữ liệu thật.

### 19.1. Định hướng và phạm vi

- Giữ nhận diện Luxury Hospitality nhưng ưu tiên thao tác, khả năng đọc và minh bạch giá hơn tính trang trí. Booking là giao diện giao dịch, không phải trang quảng bá hay dashboard quản trị.
- Dùng nền xám sáng, panel trắng, tiêu đề Serif, nội dung Sans-serif, màu nâu đồng của hệ thống. Đây là ngoại lệ có chủ đích đối với nền trắng/kem và card góc vuông của trang marketing.
- Tái sử dụng header, typography, button, input và icon; không thay đổi token marketing để phục vụ checkout.
- Luồng: trang chi tiết khách sạn → tìm phòng theo ngày và số khách → lọc/chọn hạng phòng, số lượng → điều chỉnh khách từng phòng → thông tin khách hàng và mã giảm giá → thanh toán → xác nhận.
- Stepper trong ảnh chỉ bắt đầu tại màn hình thông tin khách hàng: 1 Đặt phòng → 2 Thanh toán → 3 Xác nhận. Không thêm bước tìm phòng vào stepper này nếu không có yêu cầu nghiệp vụ.

### 19.2. Design tokens riêng cho giao dịch

Khai báo bổ sung trong file token dùng chung; không ghi đè biến toàn cục:

```css
:root {
  --booking-bg: #F1F1F1;
  --booking-surface: #FFFFFF;
  --booking-inset: #F2F2F2;
  --booking-border: #D5D5D5;
  --booking-muted: #666666;
  --booking-active: var(--color-primary);
  --booking-step-pending: #E9E3D7;
  --booking-success-bg: #E5F4E9;
  --booking-radius: 8px;
  --booking-radius-lg: 16px;
  --booking-width: 1760px;
  --booking-gap: 24px;
}
```

| Thành phần | Quy tắc desktop đề xuất |
|---|---|
| Header giao dịch | Nền trắng, logo màu gốc, chữ tối, cao 64–72px |
| Tiêu đề panel | Serif 26–28px, weight 500–600 |
| Tiêu đề phòng | Serif 20–23px, weight 500 |
| Label, mô tả | 14–16px, line-height 1.5 |
| Giá phòng | Sans-serif 20–24px, weight 600 |
| Tổng thanh toán | Sans-serif 24–28px, weight 600, màu primary |
| Panel | Trắng, padding 16–24px, radius 8–16px, không shadow đậm |
| Input / dropdown | Cao 44–48px, viền xám mảnh, radius 4px |
| CTA chính | Nâu đồng, chữ trắng, cao 48–52px, radius 4px |
| Divider | 1px, xám nhạt |

Màu và kích thước là thông số đề xuất từ ảnh. Chữ thường phải đạt tương phản WCAG AA; dùng màu tối hơn khi cần, đặc biệt với chữ giá, thông báo lỗi và chữ phụ.

### 19.3. Trang tìm và chọn phòng (Room Selection)

- Header trắng, logo bên trái, menu giữa, ngôn ngữ và đăng nhập bên phải. Không dùng header trong suốt trên luồng giao dịch. Không cần nút Đặt phòng trùng lặp nếu đang ở trang chọn phòng.
- Banner ảnh khách sạn tràn chiều rộng, cao khoảng 420–480px desktop hoặc `clamp(220px, 28vw, 480px)`, `object-fit: cover`. Không thêm tiêu đề lớn nếu ảnh mẫu không có.
- Thanh tìm kiếm nền trắng đặt chồng lên ranh giới banner và nền xám khoảng 36–40px. Container rộng khoảng 90–92% viewport, khác container marketing 1280px.
- Thanh gồm ba vùng: Khách sạn, Ngày nhận - trả phòng, Số khách; nút Tìm kiếm ở cuối. Mỗi vùng có icon nâu, label xám ở trên, giá trị đậm ở dưới; chia vùng bằng divider dọc. Không chia thành nhiều card rời.
- Dưới thanh tìm kiếm là layout 2 cột, danh sách phòng 68–70%, tóm tắt đặt phòng 30–32%; gap 16–24px; align-items: start. Khoảng cách từ thanh tìm kiếm xuống nội dung khoảng 40–48px.
- Cột trái: tiêu đề “Chọn phòng của bạn”, dòng mô tả ngắn, bộ lọc, danh sách phòng dạng hàng ngang. Cột phải: panel “Đặt phòng của bạn”.
- Trạng thái chưa chọn phòng: sidebar vẫn hiển thị ngày và số đêm; tổng phòng bằng 0; vùng trống có icon giường nhỏ và nội dung “Chưa có thông tin đặt phòng”. Không hiển thị giá hoặc nút tiếp tục có thể bấm khi chưa chọn phòng.
- Loading: skeleton theo kích thước card, thông báo truy vấn; no availability: thông báo không có phòng phù hợp và cho phép đổi ngày/số khách; error: nút thử lại. Phân biệt trạng thái chưa tìm, đang tải, không có kết quả và lỗi.

```css
.booking-page { background: var(--booking-bg); min-height: 100vh; }
.booking-container { width: min(91%, var(--booking-width)); margin-inline: auto; }
.booking-hero { height: clamp(220px, 28vw, 480px); overflow: hidden; }
.booking-hero img { width: 100%; height: 100%; object-fit: cover; }
.booking-search { position: relative; margin-top: -40px; display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) auto; align-items: center;
  background: var(--booking-surface); border-radius: var(--booking-radius);
  padding: 12px; gap: 0; }
.booking-search__field { min-width: 0; padding: 8px 20px; border-inline-end: 1px solid var(--border-color); }
.booking-search__field:nth-child(3) { border-inline-end: 0; }
.booking-layout { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 3fr);
  gap: var(--booking-gap); align-items: start; padding-block: 44px 32px; }
.booking-panel { background: var(--booking-surface); border-radius: var(--booking-radius); padding: 20px; min-width: 0; }
```

### 19.4. Thanh tìm kiếm và chọn số khách

Các popup không được chụp chi tiết; triển khai theo những quy tắc đề xuất sau:

- Khách sạn: dropdown có tìm kiếm nếu hệ thống có nhiều khách sạn; dùng ID thật, hiển thị tên, không hardcode một khách sạn.
- Ngày: date-range picker, định dạng `dd/MM/yyyy`, chọn ngày đến trước rồi ngày đi, hiển thị số đêm; ngày đến không trước ngày hiện tại theo múi giờ khách sạn, ngày đi sau ngày đến. Không tính số đêm bằng phép chia mili giây đơn giản khi có thay đổi múi giờ.
- Số khách: popover có hàng Người lớn, Trẻ em, nút trừ/cộng, số lượng hiện tại và nút xác nhận. Nếu chính sách giá phụ thuộc tuổi trẻ em, yêu cầu tuổi từng trẻ theo dữ liệu backend; không tự suy đoán mức tuổi hoặc phụ thu.
- Có ít nhất một người lớn theo chính sách đặt phòng thực tế; số khách và số phòng tối đa theo sức chứa/API. Không cho giá trị âm. Nút cộng/trừ disabled khi đạt giới hạn.
- Tìm kiếm chỉ chạy với dữ liệu hợp lệ. Giữ tiêu chí đã chọn khi cuộn, mở bộ lọc, quay lại hoặc khi truy vấn lỗi.
- Khi đổi khách sạn/ngày/số khách, kiểm tra lại khả dụng và giá của các phòng đã chọn; cảnh báo rõ trước khi bỏ lựa chọn không còn hợp lệ. Không giữ giá cũ như giá đã được đảm bảo.
- Dropdown/popover có focus, Escape, đóng khi click ngoài, không cắt bởi overflow của cha. Mobile sử dụng bottom sheet hoặc dialog phù hợp, không tràn viewport.

### 19.5. Bộ lọc hạng phòng và sắp xếp

- Hai nút viền xám nền trắng đặt cạnh nhau: “Hạng phòng” và “Giá tiền: Giá thấp đến cao”, có chevron nhỏ.
- Bộ lọc hạng phòng mở panel trắng ngay dưới thanh lọc, phủ chiều rộng danh sách (không phủ sidebar). Panel có tiêu đề, checkbox “Chọn tất cả” ở phải, danh sách checkbox hai cột, divider giữa cột nếu cần.
- Đáy panel có đường phân cách và hai nút căn phải: “Thiết lập lại” (outline) và “Áp dụng” (primary). Trên mobile danh sách một cột, CTA dễ thao tác.
- Phân biệt lựa chọn tạm thời và bộ lọc đã áp dụng; reset đưa lựa chọn tạm về mặc định, áp dụng mới cập nhật danh sách. Chọn tất cả hỗ trợ trạng thái indeterminate. Quy ước trạng thái không chọn là không giới hạn hạng phòng; thể hiện rõ trong UI.
- Sắp xếp giá thấp đến cao / cao đến thấp theo giá thực tế có thể so sánh trên cùng kỳ lưu trú và điều kiện giá, không sắp xếp theo chuỗi định dạng tiền.
- Lọc không xóa các phòng đã chọn hợp lệ chỉ vì chúng tạm bị ẩn. Sidebar giữ lựa chọn; thông báo khi không còn kết quả.

### 19.6. Booking Room Card — thẻ phòng giao dịch

Khác `RoomCard` dạng overlay ở mục 18, sử dụng component riêng `BookingRoomCard`.

- Card trắng góc 4–8px, không shadow đậm, ảnh 4:3 bên trái rộng khoảng 24% card (240–280px ở màn hình lớn); phần nội dung bên phải.
- Tên phòng Serif 20–23px; dòng diện tích m², sức chứa người lớn/trẻ em, icon tiện ích nhỏ 18–24px; liên kết gạch chân “Xem chi tiết”. Không lạm dụng icon trang trí.
- Divider mảnh tách thông tin và giá. Giá chữ đậm ở trái, cảnh báo số phòng còn lại màu đỏ nhạt nếu backend xác nhận. Không tạo thông báo khan hiếm giả.
- Quantity stepper bên phải, nền xám sáng dạng pill, gồm `−`, số lượng, `+`; kích thước khoảng 96–112px, vùng tương tác mỗi nút tối thiểu 44px hoặc vùng hit đủ lớn không chồng lấn. Số lượng 0 cho phép thêm, số lượng tối đa theo tồn phòng thực tế và điều kiện khách.
- Nút thêm/trừ cập nhật giỏ phòng, không reload toàn trang. Chặn click lặp khi request đang xử lý nếu cần; khi lỗi khôi phục giá trị đã xác nhận và báo lỗi.
- Card không biến toàn bộ bề mặt thành nút nếu chứa stepper/link riêng. Tên phòng dài phải xuống dòng hoặc có cách xem đầy đủ, không làm mất thông tin.
- “Xem chi tiết” có thể mở modal gồm ảnh, mô tả, diện tích, loại giường, sức chứa, tiện ích và chính sách; đây là đề xuất vì ảnh không thể hiện modal. Không bịa tiện ích.

```css
.booking-room-card { display: grid; grid-template-columns: minmax(0, 24%) minmax(0, 1fr);
  background: var(--booking-surface); border-radius: 6px; overflow: hidden; }
.booking-room-card__image { width: 100%; height: 100%; min-height: 180px; object-fit: cover; }
.booking-room-card__body { padding: 16px; min-width: 0; }
.booking-room-card__bottom { display: flex; justify-content: space-between; align-items: center;
  gap: 12px; border-top: 1px solid var(--border-color); padding-top: 12px; margin-top: 12px; }
.booking-room-card__price { font-size: 22px; font-weight: 600; font-variant-numeric: tabular-nums; }
.quantity-stepper { display: inline-flex; align-items: center; border-radius: 999px; background: var(--booking-inset); }
.quantity-stepper button { min-width: 44px; min-height: 44px; border: 0; background: transparent; color: inherit; }
.quantity-stepper button:disabled { opacity: .4; cursor: not-allowed; }
```

### 19.7. Booking Summary — tóm tắt đặt phòng

- Dùng chung `BookingSummary` ở màn chọn phòng, thông tin khách và thanh toán; thay đổi phần nội dung theo bước, không viết lại CSS và logic tính giá.
- Tiêu đề Serif “Đặt phòng của bạn”; khối ngày nhận/trả nền xám nhạt, radius 6px, padding 14px. Ngày nhận bên trái, ngày trả bên phải, đường nối ở giữa; label, ngày đậm, giờ nhận/trả lấy từ chính sách khách sạn. Dưới divider là tổng số đêm và số phòng, căn hai phía.
- Khi đã chọn: mỗi phòng là một item viền xám, góc 8px, thumbnail nhỏ, “Phòng 1”, “Phòng 2”, tên hạng phòng, giá, số khách đã phân bổ, sức chứa tối đa, nút xóa và link “Chỉnh sửa”. Không chỉ lưu tổng số phòng; giữ định danh từng phòng đã chọn để chỉnh riêng số khách.
- Popup chỉnh khách từng phòng phải kiểm tra sức chứa, phân bổ người lớn/trẻ em, đồng bộ với tổng khách theo chính sách nghiệp vụ. Không âm thầm tăng số khách hoặc đặt vượt sức chứa.
- Xóa phòng cập nhật số phòng, số khách, giá, giảm giá; giữ focus hợp lý. Khi xóa hết, trở về empty state và không thể tiếp tục.
- Phần “Thông tin thanh toán”: tiền phòng, giảm giá (nếu có), thuế/phí (nếu có), tổng cộng. Giá trị căn phải, dùng tabular numbers, divider trước tổng. Tổng màu nâu, ghi rõ đã/chưa gồm thuế và phí theo dữ liệu thật; ghi chú phụ thu nếu có.
- Nút “Tiếp tục” full-width ở bước chọn phòng. Có thể dùng sidebar sticky trên desktop nếu không che nội dung, không tạo vùng scroll lồng khó dùng; đây là đề xuất, chưa xác nhận từ ảnh.
- Giá do backend xác thực; frontend chỉ trình bày/tính tạm theo báo giá. Không dùng số thực dấu phẩy động để tính tiền, ưu tiên đơn vị tiền nguyên hoặc decimal chính xác. Nếu có thay đổi giá/phòng, thông báo và yêu cầu người dùng chấp nhận trước khi thanh toán.
- Định dạng tiền bằng `Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })` hoặc formatter chung của dự án. Luôn nêu rõ giá theo đêm hay tổng kỳ ở nơi có thể gây nhầm lẫn.

### 19.8. Checkout Stepper

- Nằm trên nền trắng dưới header; 3 bước căn giữa theo chiều ngang, đường nối xám mảnh. Chiều cao thanh 56–64px.
- Bước hiện tại: vòng tròn 32–36px nền primary, số trắng. Bước chưa tới: nền kem nhạt, số nâu. Bước hoàn tất: vòng xanh lá với icon check trắng (quan sát ở màn thanh toán).
- Label: Đặt phòng / Thanh toán / Xác nhận, Sans-serif 15–16px, weight 500–600.
- Cập nhật theo trạng thái workflow thực tế, không chỉ theo URL. Dùng `aria-current="step"` cho bước hiện tại; không chỉ dùng màu để phân biệt trạng thái.
- Link “Quay lại” màu nâu có chevron trái, trên nội dung. Không cho nhảy đến thanh toán/xác nhận khi bước trước chưa hợp lệ. Sau khi thanh toán thành công, không cho quay lại để tạo thanh toán trùng.
- Màn checkout bỏ banner lớn, giữ header và stepper, nền xám sáng, nội dung 2 cột khoảng 66/34, panel trắng. Khoảng trống dưới form là bình thường; không thêm nội dung quảng cáo để lấp chỗ trống.

### 19.9. Bước 1 — Thông tin khách hàng

- Panel trắng radius 12–16px; tiêu đề “Thông tin khách hàng”. Cột trái là form, cột phải `BookingSummary` với ngày/phòng, mã giảm giá và thanh toán.
- Trường theo ảnh: Danh xưng (radio Ông/Bà), Họ và tên (full width), Số điện thoại và Email (hai cột bằng nhau), checkbox đồng ý điều khoản, nút “Tiếp tục” full-width.
- Label đặt trên input, đánh dấu trường bắt buộc bằng dấu `*` đỏ và thuộc tính required. Input trắng viền xám, radius 4px, padding 12px. Radio/checkbox sử dụng màu primary. Label có liên kết thật đến điều khoản; không mặc định đồng ý nếu cần sự chấp thuận chủ động (đề xuất UX).
- Không giới hạn tên theo ASCII; chấp nhận tiếng Việt, khoảng trắng, ký tự tên hợp lệ. Email dùng type=email và kiểm tra server; số điện thoại dùng type=tel, không dùng type=number, giữ số 0 đầu và hỗ trợ mã quốc gia theo phạm vi hệ thống.
- Hiển thị lỗi ngay dưới trường, viền đỏ, nội dung tiếng Việt cụ thể; aria-invalid và aria-describedby; focus trường lỗi đầu tiên khi submit. Giữ dữ liệu nhập khi lỗi hoặc quay lại; không tự điền dữ liệu cá nhân từ ảnh mẫu.
- Chỉ chuyển bước sau khi thông tin, điều khoản, giỏ phòng, giá và khả dụng được kiểm tra. Disable/loading trong lúc gửi; tránh submit trùng. Không lưu thông tin nhạy cảm vào URL, log hoặc localStorage không cần thiết.

### 19.10. Mã giảm giá (Voucher)

- Nằm trong sidebar ở bước thông tin khách hàng: heading Serif 20–24px, input “Nhập mã giảm giá”, nút “Áp dụng” bên cạnh; disabled nếu chưa nhập hoặc đang xử lý.
- Xác thực qua API hiện có. Thể hiện các trạng thái đang kiểm tra, áp dụng thành công, không hợp lệ, hết hạn, không đủ điều kiện, lỗi mạng. Cho xóa mã đã áp dụng nếu nghiệp vụ hỗ trợ.
- Cập nhật tiền giảm và tổng từ báo giá server. Kiểm tra lại khi thay đổi phòng/ngày/số khách; không áp dụng giảm giá nhiều lần hoặc cho tổng âm.

### 19.11. Bước 2 — Phương thức thanh toán

- Cột trái panel trắng lớn, tiêu đề Serif “Phương thức thanh toán”; góc phải có nhãn đếm ngược nền nâu, chữ trắng. Cột phải tiếp tục hiển thị `BookingSummary` và tổng thanh toán, không cho sửa trực tiếp dữ liệu làm thay đổi giao dịch đang chờ.
- Ba hàng phương thức theo ảnh: Chuyển khoản qua QR; Chuyển khoản ngân hàng; Thêm thẻ tín dụng/Thẻ ghi nợ. Icon nâu bên trái, label 15–16px, radio hoặc chevron bên phải, viền xám nhẹ, radius 6px, chiều cao 56–64px. Phương thức được chọn có nền xám nhạt và radio màu primary.
- Chỉ hiển thị phương thức thực sự được backend/cổng thanh toán hỗ trợ. Không giả lập giao dịch thành công. Không sao chép QR, logo ngân hàng hoặc số tài khoản mẫu; chỉ dùng thông tin được cổng thanh toán hợp lệ trả về và logo được phép sử dụng.
- QR: bố cục hai cột bên trong panel; bên trái mã QR vuông khoảng 200–240px, logo nhà cung cấp hợp lệ, nút Tải xuống có icon download; bên phải thông báo nền xanh nhạt, tiêu đề hướng dẫn và 3 bước (mở ứng dụng ngân hàng, chọn quét QR, quét và thanh toán). QR rõ nét, đủ vùng trắng, không crop, không overlay, không thay đổi nội dung mã.
- Trên mobile xếp QR trước, hướng dẫn sau. Cho phép tải QR từ nguồn giao dịch được xác thực; nếu ứng dụng hỗ trợ deeplink thì sử dụng deeplink chính thức.
- Chuyển khoản ngân hàng (đề xuất): hiển thị ngân hàng, chủ tài khoản, số tài khoản, số tiền, nội dung chuyển khoản từ dữ liệu giao dịch thật, nút sao chép từng trường và phản hồi đã sao chép. Không cho người dùng sửa thông tin giao dịch rồi đánh dấu đã trả tiền.
- Thẻ (đề xuất): dùng checkout/hosted fields/SDK chính thức của cổng thanh toán; không tự thu thập hoặc lưu CVV, không ghi log dữ liệu thẻ. Hỗ trợ trạng thái chuyển hướng, xác thực bổ sung, thất bại, hủy theo tích hợp hiện có.
- Timer dùng `expiresAt` do server cung cấp; ảnh có bộ đếm khoảng 5 phút nhưng không xác định được thời hạn chuẩn. Không hardcode 5 phút nếu hệ thống có cấu hình khác. Khi refresh phải khôi phục thời hạn thật; khi hết hạn ngừng thao tác thanh toán mới, thông báo và kiểm tra trạng thái server trước khi cho đặt lại. Không tự giải phóng phòng hoặc kết luận thất bại chỉ từ timer phía client.
- Trạng thái: đang tạo giao dịch, chờ thanh toán, đang xác minh, thành công, thất bại, hết hạn, hủy. Dùng polling có giới hạn hoặc cơ chế realtime hiện có; dừng khi unmount/trạng thái cuối. Backend xác minh webhook/chữ ký và đối chiếu mã giao dịch, số tiền, tiền tệ; không tin query string, nút bấm hoặc callback client làm bằng chứng thanh toán.
- Nếu mạng lỗi hoặc người dùng đóng/mở lại trang, khôi phục theo booking/payment ID và trạng thái server với kiểm tra quyền truy cập. Chống tạo giao dịch trùng bằng cơ chế idempotency phía server nếu được hỗ trợ; không tự thêm backend khi chỉ được yêu cầu UI.

### 19.12. Bước 3 — Xác nhận (đề xuất, chưa có ảnh)

- Giữ header, stepper và nền giao dịch. Panel trắng căn giữa hoặc bố cục hai cột nhất quán, icon trạng thái nhỏ, tiêu đề Serif, không dùng confetti hoặc hiệu ứng quá mức.
- Chỉ hiển thị “Đặt phòng thành công” khi server xác nhận booking và trạng thái thanh toán/điều kiện xác nhận phù hợp với phương thức đã chọn. Nếu còn chờ xác minh, hiển thị “Đang xác nhận thanh toán” và nút kiểm tra lại; không đánh dấu bước hoàn tất giả.
- Nội dung: mã đặt phòng, khách sạn, ngày nhận/trả, số đêm, hạng phòng, số phòng, khách, tổng tiền, trạng thái thanh toán, hướng dẫn nhận phòng và liên hệ nếu dữ liệu có sẵn.
- CTA: xem chi tiết đặt phòng, về trang chủ, tải xác nhận nếu hệ thống có chức năng này. Không khẳng định email đã gửi nếu server chưa xác nhận gửi.
- Xử lý thanh toán thất bại/hết hạn bằng thông báo rõ, hành động thử lại an toàn hoặc chọn phòng lại; không làm mất dữ liệu hợp lệ, không tạo booking trùng. Trường hợp nhận tiền sau hết hạn cần đối soát theo quy trình backend, không tự tuyên bố hoàn tiền.

### 19.13. Responsive và accessibility

| Thành phần | Desktop ≥1200px | Tablet 768–1199px | Mobile <768px |
|---|---|---|---|
| Container | 90–92%, max 1760px | 94%, padding phù hợp | padding 16px |
| Layout | 2 cột 70/30 hoặc 66/34 | 2 cột nếu đủ rộng, nếu không xếp dọc | 1 cột |
| Thanh tìm kiếm | 3 trường + CTA ngang | 2 cột | 1 cột |
| Room card | Ảnh trái, nội dung phải | Ảnh trái nếu đủ rộng | Ảnh trên, nội dung dưới |
| Form khách hàng | Điện thoại/email 2 cột | 2 cột nếu đủ rộng | 1 cột |
| Filter panel | Checkbox 2 cột | 1–2 cột | 1 cột |
| QR | 2 cột | Tùy chiều rộng panel | Xếp dọc |
| Summary | Bên phải, sticky tùy điều kiện | Tùy layout | Dưới nội dung, CTA dễ tìm |

```css
@media (max-width: 1199px) {
  .booking-layout { grid-template-columns: minmax(0, 1fr); }
  .booking-search { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .booking-search__field { border-inline-end: 0; }
}
@media (max-width: 767px) {
  .booking-container { width: calc(100% - 32px); }
  .booking-search { grid-template-columns: minmax(0, 1fr); margin-top: -24px; }
  .booking-layout { padding-block: 24px; gap: 16px; }
  .booking-room-card { grid-template-columns: minmax(0, 1fr); }
  .booking-room-card__image { height: auto; aspect-ratio: 4 / 3; }
  .booking-panel { padding: 16px; }
}
```

- CSS mẫu ưu tiên xếp dọc từ 1199px trở xuống để tránh sidebar quá hẹp; có thể giữ hai cột tablet nếu kiểm thử đủ không gian.
- Stepper mobile rút gọn khoảng cách và label nhưng vẫn hiển thị đủ ba bước. Không thu nhỏ chữ đến mức khó đọc. Có thể dùng thanh CTA tổng tiền ở đáy mobile nếu không che form, hỗ trợ safe-area và có khoảng đệm cuối trang; không bắt buộc vì chưa có ảnh mobile.
- Keyboard: tab theo thứ tự đọc, focus-visible rõ, dialog trap focus và trả focus khi đóng; radio, checkbox, nút stepper có nhãn truy cập. Dùng aria-live polite cho cập nhật số phòng/tổng giá quan trọng, không đọc countdown mỗi giây. Không phân biệt lỗi chỉ bằng màu.
- Không xuất hiện cuộn ngang toàn trang; kiểm tra tên phòng dài, giá nhiều chữ số, bàn phím ảo, zoom 200%, reduced motion.

### 19.14. Component và dữ liệu dùng chung

Tách theo framework hiện có, các tên sau là gợi ý, không bắt buộc đổi tên component đã có:

```text
booking/
  BookingSearchBar
  HotelSelect
  DateRangePicker
  GuestPicker
  RoomFilterPanel
  BookingRoomCard
  QuantityStepper
  BookingSummary
  StayDateSummary
  SelectedRoomItem
  GuestAllocationDialog
  PriceBreakdown
  CheckoutStepper
  CustomerInformationForm
  VoucherForm
  PaymentMethodSelector
  PaymentCountdown
  QRPaymentPanel
  PaymentStatusPanel
  BookingConfirmation
```

- Một nguồn trạng thái booking dùng chung cho các bước: hotelId, checkIn/checkOut, guest criteria, selected rooms (roomType/ratePlan ID, số lượng, phân bổ khách từng phòng), customer information, voucher, server quote, booking/payment ID và trạng thái. Không coi tên trường gợi ý là hợp đồng API đã tồn tại.
- Dữ liệu hiển thị derive từ trạng thái thật, tránh giữ nhiều bản sao độc lập của tổng tiền, số phòng hoặc số đêm. Giữ lựa chọn khi quay lại bước trước; khi tải lại sử dụng cơ chế session/draft sẵn có, không lưu bí mật thanh toán ở client.
- Trước khi code, đọc source để xác định route, component, API, cơ chế session, payment provider và nghiệp vụ hiện tại. Giữ nguyên backend/database/authentication nếu yêu cầu chỉ là UI. Nếu thiếu API hoặc chức năng, nêu blocker và đề xuất bổ sung, không dùng dữ liệu giả làm tính năng hoàn chỉnh.

### 19.15. Checklist nghiệm thu Booking Flow

- [ ] Header trắng, banner ngắn, thanh tìm kiếm chồng mép ảnh đúng bố cục.
- [ ] Ngày hợp lệ, số đêm chính xác, đổi ngày/khách cập nhật khả dụng.
- [ ] Filter nhiều hạng, chọn tất cả, reset, áp dụng và sắp xếp giá hoạt động.
- [ ] Room card ngang trên desktop, ảnh trên mobile; tên/giá dài không vỡ layout.
- [ ] Cộng/trừ, xóa/chỉnh từng phòng và phân bổ trẻ em đồng bộ với summary, không vượt sức chứa hoặc tồn phòng.
- [ ] Empty/loading/error/sold-out có trạng thái riêng; không tiếp tục khi chưa có lựa chọn hợp lệ.
- [ ] Form thông tin khách hàng có lỗi cụ thể, giữ dữ liệu và kiểm tra điều khoản.
- [ ] Mã giảm giá hợp lệ/không hợp lệ/hết hạn, giá được xác thực lại khi thay đổi.
- [ ] Stepper đúng trạng thái, quay lại giữ dữ liệu, không bỏ qua bước bắt buộc.
- [ ] Phương thức thanh toán đúng khả năng hệ thống; QR và tổng tiền đến từ giao dịch thật.
- [ ] Timer theo server, refresh không reset, lỗi mạng/hết hạn không tạo giao dịch trùng.
- [ ] Xác nhận chỉ dựa vào kết quả server; không nhầm pending với thành công.
- [ ] Kiểm tra 390/768/1024/1440/1920px, keyboard, contrast, zoom 200%.
- [ ] Không thay đổi API/database ngoài phạm vi; không đưa thông tin cá nhân hoặc mã QR ảnh mẫu vào mã nguồn.

### 19.16. Chỉ thị áp dụng cho AI

Khi được giao xây dựng luồng Booking, bắt buộc đọc mục 1–19. Mục 19 có ưu tiên đối với các khác biệt theo ngữ cảnh giao dịch (nền xám, container rộng, panel bo nhẹ, header trắng, form 2 cột); mục 1–18 vẫn áp dụng cho homepage và hotel detail. Giữ tính thống nhất thương hiệu nhưng không ép layout marketing vào checkout. Triển khai component tái sử dụng, sử dụng dữ liệu thật, kiểm thử luồng từ chọn phòng đến xác nhận. Báo cáo phần chưa thể triển khai do thiếu API hoặc thông tin nghiệp vụ; không tuyên bố đã hoàn tất nếu chỉ có giao diện tĩnh.
