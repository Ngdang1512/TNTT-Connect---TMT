# Product

## Platform

web

## Users

- Super Admin quản trị toàn bộ hệ thống, tài khoản, niên khóa, lớp và phân quyền.
- Ban Điều hành quản lý GLV, thiếu nhi, lớp và báo cáo theo phạm vi được cấp.
- Giáo lý viên điểm danh, nhập điểm và theo dõi các lớp được phân công.
- Phụ huynh và thiếu nhi có mức độ thành thạo công nghệ rất khác nhau; luồng xem thông tin phải ít bước và không bắt buộc cài ứng dụng.

## Product Purpose

TNTT Connect giúp Xứ đoàn Trung Mỹ Tây quản lý hồ sơ thiếu nhi, lớp học, phân công GLV, điểm danh, điểm số và việc phụ huynh theo dõi con em. Thành công là các công việc thường ngày được thực hiện nhanh, chính xác và không đòi hỏi người dùng am hiểu công nghệ.

## Positioning

Một hệ thống quản lý TNTT theo đúng nghiệp vụ tại giáo xứ: danh sách lớp nhập trực tiếp từ Excel đang sử dụng, QR là định danh điểm danh, quyền truy cập được tách rõ theo vai trò và phụ huynh tiếp cận bằng luồng tối giản.

## Operating Context

- Dữ liệu ban đầu đến từ các file Excel riêng cho từng lớp với tên thánh, họ, tên, giới tính, ngày sinh và ghi chú.
- BĐH và GLV chủ yếu thao tác trên trình duyệt máy tính hoặc điện thoại trong môi trường giáo xứ.
- Danh sách lớp cần đọc nhanh, sắp theo tên gọi tiếng Việt và đánh STT giống bảng Excel quen thuộc.
- Phân công GLV là quan hệ nhiều-nhiều: một lớp có thể có nhiều GLV và một GLV có thể phụ trách nhiều lớp trong cùng năm học khi thiếu nhân sự; mỗi lớp có thể chọn một GLV chính.
- Quy mô hiện tại khoảng 5–6 BĐH, 90 GLV và hơn 1.000 thiếu nhi; số lượng có thể tăng nhưng vẫn trong quy mô một xứ đoàn.

## Capabilities and Constraints

- Stack hiện tại: React, TypeScript, Vite, .NET API, PostgreSQL, Docker và Nginx.
- Dự án phi lợi nhuận; giai đoạn demo và pilot ưu tiên chi phí gần 0, phần mềm mã nguồn mở và khả năng tự vận hành.
- Super Admin có toàn quyền; BĐH và GLV dùng tài khoản riêng; Parent Portal về sau là read-only và ít bước.
- Mỗi thiếu nhi có QR cố định phục vụ định danh điểm danh; QR không tự cấp quyền xem dữ liệu nhạy cảm.
- Phải bảo toàn nghiệp vụ và dữ liệu hiện có trong quá trình thiết kế lại giao diện.
- Giao diện phải hoạt động tốt trên máy tính và điện thoại.

## Brand Commitments

- Tên sản phẩm: TNTT Connect.
- Đơn vị: Xứ đoàn Trung Mỹ Tây.
- Giữ màu đỏ làm màu nhận diện chính và tinh thần phục vụ cộng đồng nhà thờ.
- Giọng điệu tiếng Việt rõ ràng, gần gũi, trang trọng vừa đủ và tránh thuật ngữ kỹ thuật không cần thiết.

## Evidence on Hand

- PRD tại `PRD_TMT_Connect.html` và tiến độ tại `PROJECT_STATUS.md`.
- Giao diện và nghiệp vụ đang chạy trong `frontend/src` và `TNTT_Connect_API`.
- File danh sách lớp thực tế đã được dùng để xác nhận cấu trúc import và cách sắp xếp danh sách.
- Chưa có bộ nhận diện đồ họa hoặc thư viện ảnh chính thức ngoài màu đỏ và tên sản phẩm đã xác nhận; không được tự tạo tuyên bố hoặc bằng chứng marketing.

## Product Principles

1. Người ít rành công nghệ vẫn hoàn thành được tác vụ ngay lần đầu.
2. Mỗi màn hình ưu tiên một công việc chính, trạng thái và hành động phải rõ ràng.
3. Bảo mật và phân quyền được thực thi ở backend, không dựa vào việc ẩn nút trên giao diện.
4. Dữ liệu thực tế và quy trình quen thuộc tại giáo xứ quan trọng hơn hiệu ứng trình diễn.
5. Giải pháp phải tiết kiệm chi phí, dễ sao lưu và không khóa vào nhà cung cấp trả phí.

## Accessibility & Inclusion

- Nội dung và điều khiển cần dễ đọc, vùng bấm đủ lớn và có độ tương phản tốt.
- Không dựa riêng vào màu sắc để truyền đạt trạng thái.
- Luồng chính phải dùng được bằng bàn phím và thích ứng với màn hình điện thoại.
- Nhãn và hướng dẫn phải phù hợp với người dùng lớn tuổi hoặc ít kinh nghiệm công nghệ.
