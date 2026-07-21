# Hệ Thống Quản Lý và Bán Nội Thất

## 📌 Giới thiệu dự án
Dự án **Hệ Thống Quản Lý và Bán Nội Thất** là một nền tảng thương mại điện tử toàn diện giúp người dùng dễ dàng mua sắm các sản phẩm nội thất và cửa hàng có thể quản lý kinh doanh. Dự án bao gồm một ứng dụng mua sắm trên thiết bị di động (Android), một website quản trị dành cho cửa hàng (Admin Web) và một máy chủ cung cấp API (Node.js/Express) để xử lý toàn bộ nghiệp vụ.

Mục tiêu của dự án là mang lại trải nghiệm mua sắm trực tuyến mượt mà cho khách hàng, đồng thời cung cấp công cụ mạnh mẽ giúp cửa hàng tối ưu hóa quy trình quản lý.

## 🏗 Kiến trúc hệ thống
Hệ thống được thiết kế theo mô hình Client-Server hiện đại, phân tách rõ ràng các tầng:
- **Backend (API Server):** Xây dựng bằng Node.js & Express. Sử dụng hệ quản trị cơ sở dữ liệu NoSQL (MongoDB) để lưu trữ linh hoạt. Xử lý logic nghiệp vụ, bảo mật bằng JWT và cung cấp RESTful API.
- **Client (Android App):** Ứng dụng di động (Native Java) thiết kế thân thiện, giúp khách hàng lướt xem và mua đồ nội thất.
- **Client (Web Admin):** Website quản trị viên (React/Vite) giúp chủ cửa hàng bao quát mọi hoạt động kinh doanh.

## 🔄 Luồng hoạt động cơ bản (Workflow)
1. **Phía Khách hàng (Sử dụng App):**
   - Đăng ký và đăng nhập tài khoản.
   - Khám phá các sản phẩm nội thất qua các danh mục, xem chi tiết và đánh giá.
   - Thêm sản phẩm vào giỏ hàng, nhập thông tin giao hàng và tiến hành tạo đơn đặt hàng.
   - Nhắn tin (Chat) trực tiếp với cửa hàng nếu cần tư vấn.
   - Theo dõi trạng thái đơn hàng (Chờ xác nhận -> Đang giao -> Thành công).

2. **Phía Quản trị viên (Sử dụng Web):**
   - Đăng nhập vào trang quản trị (Admin Panel).
   - Xem thống kê tổng quan về doanh thu và lượng khách hàng.
   - Quản lý kho hàng (Thêm, Sửa, Xóa danh mục và sản phẩm).
   - Cập nhật trạng thái xử lý đơn hàng của khách.
   - Trả lời tin nhắn hỗ trợ khách hàng.

## 🌟 Chức năng chính hiện tại
- **Hệ thống Tài khoản:** Đăng ký, đăng nhập bảo mật (mã hóa mật khẩu bcrypt, JWT).
- **Mua sắm thông minh:** Phân trang, lọc sản phẩm, quản lý giỏ hàng logic chặt chẽ.
- **Tương tác trực tiếp:** Tính năng Chat hỗ trợ người dùng và hệ thống Đánh giá sản phẩm.
- **Quản trị toàn diện:** Thống kê dữ liệu doanh thu, quản lý khách hàng, sản phẩm và hóa đơn.

## 🚀 Lộ trình phát triển tương lai (Future Works)
Để đáp ứng các tiêu chuẩn thương mại điện tử thực tế, hệ thống đang trong quá trình chuẩn bị để tích hợp thêm các dịch vụ bên thứ 3 (Third-party integrations):
- 💳 **Cổng Thanh toán Trực tuyến (VNPAY & MoMo):** Hỗ trợ khách hàng thanh toán linh hoạt, tự động xác nhận hóa đơn qua Webhook an toàn.
- 🚚 **Kết nối Đơn vị Vận Chuyển (GHN - Giao Hàng Nhanh):** Đồng bộ API để tự động tính phí vận chuyển theo khoảng cách thực tế, tạo mã vận đơn tự động và cập nhật hành trình giao hàng (Tracking) ngay trong ứng dụng.
- 🔔 **Thông báo đẩy (Push Notifications):** Báo ngay cho người dùng khi đơn hàng đổi trạng thái.

---
*Dự án phản ánh kỹ năng tư duy hệ thống, phân tích thiết kế cơ sở dữ liệu và khả năng xây dựng ứng dụng Full-stack hoàn chỉnh, có khả năng áp dụng vào thực tế.*