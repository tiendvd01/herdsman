# Feature Specification: Độ trong suốt và độ mờ cửa sổ

**Created**: 2026-11-30  
**Status**: Removed (2026-12-02)

Herdsman hiện dùng nền đặc theo theme cho cửa sổ, thanh bên, menu và hộp thoại. Settings → Appearance đã bỏ hai tuỳ chọn Window transparency và Background blur. Khi nâng cấp, app xoá hai giá trị cũ và giữ theme đã lưu.

Các phần dưới đây lưu lại đặc tả ban đầu.

## User Scenarios & Testing

### User Story 1 - Chỉnh độ trong suốt (P1)

Trong Settings → Appearance, người dùng chỉnh Window transparency để nhìn thấy desktop hoặc cửa sổ phía sau Herdsman.

**Independent test**: Đặt Herdsman trên một cửa sổ có họa tiết, đặt Background blur ở 0% và tăng Window transparency.

1. Khi tăng từ 0% lên 30%, nền cửa sổ chính trong hơn ngay và chữ vẫn sắc nét.
2. Khi đưa về 0%, nền cửa sổ chính trở lại đặc.

### User Story 2 - Chỉnh độ mờ nền phía sau (P1)

Người dùng chỉnh Background blur để giảm chi tiết phía sau cửa sổ trong suốt.

**Independent test**: Giữ Window transparency ở 30% và so sánh Background blur ở 0%, 50% và 100%.

1. Khi tăng blur, hiệu ứng làm mờ nền phía sau rõ hơn và nội dung Herdsman vẫn sắc nét.
2. Khi giảm blur về 0%, nền phía sau hiện rõ qua phần trong suốt.

### User Story 3 - Giữ tuỳ chọn sau khi mở lại (P2)

Người dùng tiếp tục dùng hai mức đã chọn sau khi thoát và mở lại Herdsman.

**Independent test**: Lưu hai mức khác 0%, chuyển màn hình, thoát app và mở lại.

1. Cửa sổ chính và hai thanh trượt khôi phục cùng giá trị đã chọn.
2. Khi bật Reduce Transparency của hệ điều hành, cửa sổ có nền đặc và vẫn giữ lựa chọn để khôi phục khi tắt.

### Edge Cases

- Hồ sơ cũ và giá trị không hợp lệ dùng mặc định an toàn hoặc giới hạn hợp lệ.
- Blur chỉ hiện qua nền trong suốt. Ở 0% transparency, ứng dụng vẫn lưu mức blur.
- Ứng dụng giữ nền đặc khi nền tảng thiếu hiệu ứng cửa sổ.

## Requirements

### Functional Requirements

- **FR-001**: Settings → Appearance cung cấp hai thanh trượt có nhãn, giá trị phần trăm và hỗ trợ bàn phím.
- **FR-002**: Window transparency thay đổi nền chung của cửa sổ chính ngay khi chỉnh, trong khoảng 0–40%, để chữ và điều khiển vẫn dễ đọc.
- **FR-003**: Background blur chỉnh cường độ hiệu ứng làm mờ nội dung phía sau nền cửa sổ từ 0–100%. Chữ và điều khiển Herdsman vẫn sắc nét.
- **FR-004**: Lưu riêng hai lựa chọn và áp dụng lại sau khi mở app. Mặc định cả hai là 0%.
- **FR-005**: Tôn trọng Reduce Transparency và cung cấp nền đặc trên môi trường thiếu hỗ trợ.

### Key Entities

- **Window appearance preferences**: Hai mức phần trăm độc lập cho độ trong suốt và độ mờ nền của cửa sổ chính.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Người dùng có thể tìm và chỉnh cả hai thanh trượt trong 30 giây, với hiệu ứng phản hồi trong vòng một giây trên macOS.
- **SC-002**: Hai giá trị và giao diện tương ứng được khôi phục khi đóng và mở lại. Hai giá trị mặc định là 0% trên hồ sơ cũ.
- **SC-003**: Kiểm tra trên theme sáng và tối cho thấy điều khiển sử dụng được bằng bàn phím, và chữ vẫn sắc nét khi cả hai thanh trượt ở mức cao nhất.

## Assumptions

- Phạm vi là nền cửa sổ chính trên macOS. Thanh điều hướng, sidebar, vùng nội dung, editor và terminal dùng chung nền cửa sổ khi bật transparency. Chữ, các trạng thái chọn và nền màu phục vụ đọc nội dung vẫn hiển thị rõ.
- macOS kiểm soát vật liệu làm mờ. Thanh trượt chỉnh mức hòa trộn hiệu ứng trên nền phía sau.
