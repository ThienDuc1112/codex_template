---
type: Specification
title: "Spec 0004: quản lý hội viên cho nhân viên"
description: "Quản lý hồ sơ, gói tập và xử lý tư vấn với quyền truy cập nhân viên."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Spec 0004: quản lý hội viên cho nhân viên

## Intent

Cho nhân viên Dino Fitness quản lý hồ sơ hội viên và thời hạn gói tập, đồng thời xem/xử lý yêu cầu tư vấn. Người dùng đã chọn mô hình nhân viên quản lý; hội viên chưa có tài khoản. Theo yêu cầu tiếp tục phát triển, triển khai quy tắc trong plan: số ngày, ngày biên gồm hai đầu, một kỳ chưa hủy tại một thời điểm và giữ lịch sử. Bản local không phải công bố chính sách thương mại của CLB.

## User scenarios

### Truy cập khu vực nhân viên (P1)

- Given chưa đăng nhập, when truy cập dữ liệu nhân viên hoặc gọi trực tiếp chức năng riêng tư, then không đọc hay sửa được dữ liệu.
- Given tài khoản nhân viên hoạt động và thông tin đúng, when đăng nhập, then có thể dùng khu vực nhân viên; thông tin sai không tạo phiên truy cập hợp lệ.
- Given phiên đã hết hạn hoặc đã đăng xuất, when gọi chức năng riêng tư, then bị yêu cầu đăng nhập lại và không tiếp tục ghi dữ liệu.

### Quản lý hồ sơ hội viên (P1)

- Given đã đăng nhập hợp lệ, when tạo hồ sơ có thông tin hợp lệ, then có mã hội viên và có thể tìm/xem lại.
- Given dữ liệu không hợp lệ, when lưu hồ sơ, then chỉ rõ lỗi và không ghi dữ liệu sai.
- Given có danh sách hội viên, when tìm theo mã, tên hoặc số điện thoại và chuyển trang, then nhận kết quả phù hợp, có trạng thái rỗng khi không có kết quả.
- Given hai nhân viên cùng sửa một hồ sơ, when lưu từ bản cũ sau khi người kia đã cập nhật, then không âm thầm ghi đè thay đổi mới.
- Given hồ sơ ngừng sử dụng, when nhân viên lưu trữ hồ sơ, then lịch sử gói vẫn giữ và hồ sơ không nhận thêm gói mới.

### Quản lý gói tập và thời hạn (P1)

- Given nhân viên tạo gói tập hợp lệ, when lưu, then gói có thể được chọn khi đăng ký cho hội viên.
- Given hội viên hoạt động và gói còn được sử dụng, when nhân viên đăng ký gói với ngày hợp lệ, then chi tiết hội viên hiển thị gói và thời hạn.
- Given chưa tới ngày bắt đầu, đang trong kỳ hoặc đã qua ngày kết thúc, when xem đăng ký gói, then trạng thái thời hạn phản ánh đúng ngày nghiệp vụ.
- Given kỳ trước đã có, when gia hạn, then tạo kỳ mới và giữ lịch sử kỳ cũ.
- Given ngày không hợp lệ hoặc vi phạm quy tắc trùng kỳ đã chốt, when đăng ký/gia hạn, then không tạo kỳ sai.
- Given gửi lặp cùng thao tác hoặc hai người cùng đăng ký kỳ xung đột, when hệ thống xử lý, then không tạo bản ghi lặp hoặc kỳ vi phạm quy tắc.
- Given một đăng ký gói cần hủy, when nhân viên xác nhận hủy và ghi lý do, then lịch sử giữ nguyên và đăng ký đó không còn được tính hiệu lực.

### Xử lý yêu cầu tư vấn (P1)

- Given có yêu cầu tư vấn đã được lưu, when nhân viên mở danh sách và chi tiết, then có thể xem nội dung cần cho việc liên hệ.
- Given đã liên hệ hoặc xử lý xong, when nhân viên đổi trạng thái, then lưu trạng thái và người/thời điểm cập nhật mà không sửa nội dung khách đã gửi.

## Requirements

- FR-001: Hệ thống MUST chỉ cho nhân viên đã đăng nhập hợp lệ sử dụng chức năng và dữ liệu riêng tư; giao diện công khai MUST không chứa hồ sơ hội viên hoặc danh sách tư vấn.
- FR-002: Hệ thống MUST hỗ trợ đăng nhập, đăng xuất và hết hạn phiên; thông tin đăng nhập sai MUST không tạo quyền truy cập.
- FR-003: Nhân viên MUST có thể tạo, tìm kiếm, xem, sửa và lưu trữ hồ sơ hội viên với validation rõ ràng.
- FR-004: Mỗi hồ sơ MUST có mã hội viên riêng và thông tin liên hệ tối thiểu đã được xác nhận; hội viên MUST không cần tài khoản đăng nhập ở bản đầu.
- FR-005: Hệ thống MUST hỗ trợ danh sách có phân trang, tìm kiếm và trạng thái không có dữ liệu.
- FR-006: Nhân viên MUST có thể tạo/sửa/ngừng sử dụng gói tập; việc sửa/ngừng dùng gói MUST không làm mất hoặc thay đổi lịch sử đăng ký cũ.
- FR-007: Nhân viên MUST có thể đăng ký, gia hạn và hủy đăng ký gói; mỗi kỳ MUST có ngày bắt đầu/kết thúc hợp lệ và lưu lịch sử.
- FR-008: Trạng thái hiệu lực MUST phản ánh ngày nghiệp vụ và việc hủy; các quy tắc trùng kỳ MUST được thực thi ở mọi đường ghi dữ liệu.
- FR-009: Ghi dữ liệu đồng thời hoặc gửi lại thao tác MUST không tạo kỳ lặp hoặc âm thầm ghi đè bản cập nhật mới.
- FR-010: Nhân viên MUST có thể xem và cập nhật trạng thái xử lý yêu cầu tư vấn; nội dung gốc khách gửi MUST được giữ nguyên.
- FR-011: Thao tác thay đổi hồ sơ, gói tập, đăng ký gói và trạng thái tư vấn MUST truy vết được người thực hiện và thời điểm, bao gồm lý do hủy/lưu trữ khi áp dụng.
- FR-012: Màn hình nhân viên MUST dùng tiếng Việt, có nhãn, điều hướng bàn phím và phản hồi loading, thành công, lỗi; khi mất phiên MUST không giả báo lưu thành công.
- FR-013: Hệ thống MUST không công khai thông tin liên hệ, bí mật truy cập hoặc dữ liệu riêng tư trong lỗi và log; chỉ thu thập thông tin phục vụ nghiệp vụ đã chốt.

## Success criteria

- SC-001: Mỗi acceptance scenario có kiểm tra phù hợp, truy vết về FR trước phát hành.
- SC-002: Mọi đường truy cập dữ liệu riêng tư đều từ chối khách chưa đăng nhập, kể cả gọi trực tiếp.
- SC-003: Kịch bản ngày biên, gửi lại thao tác và hai người cập nhật đồng thời không làm sai lịch sử/thời hạn.
- SC-004: Nhân viên thực hiện được luồng tạo hồ sơ → đăng ký gói → xem thời hạn → gia hạn và xử lý tư vấn với dữ liệu thử nghiệm.

## Out of scope

Tài khoản/cổng hội viên, thanh toán, kế toán, check-in, quản lý lớp/PT, tạm dừng/bảo lưu gói, nhiều gói đồng thời với quy tắc phức tạp, nhiều tầng phân quyền nhân sự, CMS, tự động gửi SMS/email và hồ sơ y tế. Bootstrap nền tảng thuộc spec 0005; nghiệp vụ spec này được triển khai tiếp trên nền tảng đó.

## Vận hành trước production

Session idle 30 phút; người vận hành có DB access cấp tài khoản bằng provisioning env, có thể khóa enabled=false. Không có public signup hoặc portal hội viên. Chính sách lưu dữ liệu, khôi phục tài khoản và người chịu trách nhiệm tư vấn cần CLB chốt trước production, chưa triển khai sản phẩm lên hosting trong phiên này.

## Decisions

- [ADR 0010](../docs/adr/0010-spring-boot-react.md), [ADR 0013](../docs/adr/0013-fitness-operations.md).
