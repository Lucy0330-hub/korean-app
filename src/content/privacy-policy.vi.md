<!--
Content file for KOR-12, bundled at build time and rendered on /privacy by src/app/privacy/page.tsx.
Learner-facing, so the text is in Vietnamese by design.

Status: v0.1, approved by the product owner on 2026-12-10.
This is a plain-language policy for a small learning project. It is not legal advice.
Before a public launch, have it checked against current Vietnamese personal-data rules.

Edit the wording here; no component changes are needed. Placeholders are filled at build time
by src/lib/privacy/policy.ts:
- {{CONTACT_EMAIL}}   -> NEXT_PUBLIC_CONTACT_EMAIL (do not hard-code a personal address)
- {{SUPABASE_REGION}} -> PRIVACY_POLICY_CONFIG.supabaseRegion
- {{LAST_UPDATED}}    -> PRIVACY_POLICY_CONFIG.lastUpdated (change it whenever the text changes)

The page h1 is the title below. Keep exactly one "#" heading.
-->

# Điều khoản và Chính sách quyền riêng tư

_Cập nhật lần cuối: {{LAST_UPDATED}}_

Chào bạn! Đây là ứng dụng giúp người Việt học tiếng Hàn. Trang này giải thích bằng ngôn ngữ dễ hiểu: chúng tôi thu thập dữ liệu gì, dùng để làm gì, lưu ở đâu, bạn có quyền gì, và những điều bạn đồng ý khi dùng ứng dụng.

Khi tạo tài khoản (bằng email hoặc Google), bạn xác nhận đã đọc và đồng ý với nội dung dưới đây.

## Phần 1. Chính sách quyền riêng tư

### 1. Dữ liệu chúng tôi thu thập

Chúng tôi chỉ thu thập những gì cần để tài khoản của bạn hoạt động:

| Dữ liệu | Khi nào | Bắt buộc? |
|---|---|---|
| Địa chỉ email | Khi bạn đăng ký bằng email hoặc Google | Có |
| Mật khẩu | Khi bạn đăng ký bằng email. Mật khẩu được mã hóa một chiều (hash); chúng tôi không xem được mật khẩu gốc | Có (với tài khoản email) |
| Tên hiển thị từ Google | Khi bạn đăng nhập bằng Google | Không, bạn có thể đổi sau |
| Hồ sơ học: tên người dùng (username), tên hiển thị, trình độ tiếng Hàn | Tạo tự động khi đăng ký, bạn có thể sửa trong trang Hồ sơ | Có (tạo tự động) |
| Dữ liệu kỹ thuật: thời điểm đăng nhập, địa chỉ IP, loại trình duyệt | Mỗi lần bạn dùng ứng dụng, do máy chủ ghi lại tự động | Có |

Chúng tôi **không** thu thập số điện thoại, địa chỉ nhà, giấy tờ tùy thân, thông tin thanh toán, danh bạ hay vị trí của bạn.

### 2. Chúng tôi dùng dữ liệu để làm gì

- Tạo và duy trì tài khoản, cho bạn đăng nhập và đăng xuất.
- Gửi email cần thiết: xác nhận địa chỉ email, đặt lại mật khẩu. Chúng tôi **không** gửi email quảng cáo.
- Hiển thị tên và trình độ của bạn, và về sau lưu tiến độ học để bạn học tiếp trên mọi thiết bị.
- Bảo vệ tài khoản, ví dụ giới hạn số lần thử để chống dò mật khẩu.
- Sửa lỗi và giữ ứng dụng chạy ổn định.

Chúng tôi **không bán** dữ liệu của bạn, **không** dùng để quảng cáo, và **không** chia sẻ cho bên thứ ba vì mục đích tiếp thị.

### 3. Cookie

Ứng dụng chỉ dùng **cookie cần thiết** để giữ phiên đăng nhập của bạn. Hiện tại chúng tôi không dùng cookie quảng cáo hay công cụ phân tích hành vi. Nếu sau này thêm công cụ phân tích, chúng tôi sẽ cập nhật trang này và hỏi ý kiến bạn khi pháp luật yêu cầu.

Nếu bạn chặn cookie trong trình duyệt, bạn sẽ không đăng nhập được.

### 4. Dữ liệu được lưu ở đâu và ai xử lý

Chúng tôi dùng một số nhà cung cấp dịch vụ để vận hành ứng dụng. Họ chỉ xử lý dữ liệu theo yêu cầu của chúng tôi để cung cấp dịch vụ:

| Nhà cung cấp | Vai trò | Dữ liệu liên quan |
|---|---|---|
| Supabase | Lưu tài khoản và hồ sơ, xử lý đăng nhập | Email, mật khẩu đã mã hóa, hồ sơ học, nhật ký đăng nhập |
| Vercel | Lưu trữ và chạy trang web | Địa chỉ IP, thông tin trình duyệt trong nhật ký máy chủ |
| Google | Đăng nhập bằng Google (chỉ khi bạn chọn cách này) | Email và tên Google bạn cho phép chia sẻ |
| Resend | Gửi email xác nhận và đặt lại mật khẩu | Địa chỉ email |

Máy chủ của các nhà cung cấp này có thể đặt **ngoài Việt Nam** (cơ sở dữ liệu chính đặt tại khu vực {{SUPABASE_REGION}}). Khi đồng ý với chính sách này, bạn đồng ý cho dữ liệu được chuyển và lưu trữ ở đó. Dữ liệu được truyền qua kết nối mã hóa (HTTPS), và chỉ chính bạn mới đọc và sửa được hồ sơ của mình.

### 5. Chúng tôi giữ dữ liệu bao lâu

- Dữ liệu tài khoản và hồ sơ: giữ đến khi bạn yêu cầu xóa tài khoản.
- Nhật ký kỹ thuật: được nhà cung cấp tự xóa sau một thời gian ngắn theo chính sách của họ.
- Sau khi bạn yêu cầu xóa, chúng tôi xóa tài khoản và hồ sơ trong vòng **30 ngày**.

### 6. Quyền của bạn

Bạn có quyền:

- **Biết và xem** dữ liệu chúng tôi giữ về bạn.
- **Sửa** tên hiển thị, username và trình độ ngay trong trang Hồ sơ.
- **Yêu cầu xóa** tài khoản và dữ liệu liên quan.
- **Rút lại sự đồng ý** bất cứ lúc nào. Khi đó chúng tôi sẽ xóa tài khoản, vì ứng dụng không thể hoạt động khi không có dữ liệu tài khoản.
- **Khiếu nại** nếu bạn cho rằng dữ liệu của mình bị xử lý không đúng.

Hiện ứng dụng chưa có nút tự xóa tài khoản. Để thực hiện các quyền trên, hãy gửi email tới **{{CONTACT_EMAIL}}** từ chính địa chỉ email của tài khoản. Chúng tôi sẽ phản hồi trong vòng **7 ngày làm việc**.

### 7. Trẻ em

Ứng dụng dành cho người từ **16 tuổi** trở lên. Nếu bạn dưới 16 tuổi, bạn cần cha mẹ hoặc người giám hộ đồng ý trước khi tạo tài khoản. Nếu biết một tài khoản thuộc về trẻ em mà chưa có sự đồng ý đó, chúng tôi sẽ xóa tài khoản.

### 8. Bảo mật

Chúng tôi áp dụng các biện pháp hợp lý để bảo vệ dữ liệu: mã hóa kết nối, mã hóa mật khẩu, phân quyền để mỗi người chỉ truy cập dữ liệu của mình, và giới hạn số lần đăng nhập sai. Không hệ thống nào an toàn tuyệt đối. Nếu xảy ra sự cố ảnh hưởng đến dữ liệu của bạn, chúng tôi sẽ thông báo qua email trong thời gian sớm nhất.

Bạn cũng giúp bảo vệ tài khoản bằng cách dùng mật khẩu riêng, không chia sẻ với người khác, và đăng xuất khi dùng máy tính chung.

## Phần 2. Điều khoản sử dụng

### 9. Về ứng dụng

Đây là ứng dụng học tiếng Hàn miễn phí, đang trong giai đoạn phát triển. Tính năng có thể thay đổi, tạm dừng hoặc có lỗi. Chúng tôi cố gắng giữ nội dung chính xác nhưng không cam kết ứng dụng luôn sẵn sàng hay không có sai sót. Nội dung học chỉ mang tính tham khảo và không thay thế giáo trình hay kỳ thi chính thức như TOPIK.

### 10. Tài khoản của bạn

- Bạn cung cấp email thật mà bạn sử dụng, và chịu trách nhiệm về hoạt động trong tài khoản của mình.
- Mỗi người dùng một tài khoản cho bản thân. Không tạo tài khoản giả mạo người khác.
- Tên người dùng và tên hiển thị không được chứa nội dung xúc phạm, vi phạm pháp luật hoặc giả danh người khác.

### 11. Những điều không được làm

- Tấn công, dò quét, làm quá tải hoặc tìm cách vượt qua cơ chế bảo mật của ứng dụng.
- Truy cập hoặc thu thập dữ liệu của người dùng khác.
- Dùng công cụ tự động để tạo tài khoản hàng loạt hoặc gửi yêu cầu bất thường.
- Dùng ứng dụng cho mục đích vi phạm pháp luật Việt Nam.

Chúng tôi có thể tạm khóa hoặc xóa tài khoản vi phạm các điều trên.

### 12. Chấm dứt

Bạn có thể ngừng sử dụng và yêu cầu xóa tài khoản bất cứ lúc nào (xem mục 6). Nếu ứng dụng ngừng hoạt động, chúng tôi sẽ báo trước qua email và xóa dữ liệu của bạn.

### 13. Thay đổi điều khoản và chính sách

Khi có thay đổi quan trọng, chúng tôi sẽ cập nhật ngày ở đầu trang và thông báo qua email hoặc trong ứng dụng. Nếu bạn tiếp tục sử dụng sau khi thay đổi có hiệu lực, nghĩa là bạn đồng ý với nội dung mới.

### 14. Luật áp dụng và liên hệ

Điều khoản này được điều chỉnh theo pháp luật Việt Nam, bao gồm các quy định về bảo vệ dữ liệu cá nhân.

Mọi câu hỏi, yêu cầu hoặc khiếu nại, vui lòng liên hệ: **{{CONTACT_EMAIL}}**
