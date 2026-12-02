# Requirements — Đăng nhập · Đăng ký (`AUTH`) — Web

> Index của module: [REQUIREMENTS_AUTH_SUMMARY.md](../REQUIREMENTS_AUTH_SUMMARY.md) (phân quyền · AMB/RISK · Story · Nhật ký).
> File này chứa 44 REQ chỉ áp **web**, Field Spec, Validation Messages, User Flow, Danh mục Evidence.

| Mục | Giá trị |
|---|---|
| **Trình duyệt khảo sát** | Google Chrome (trình duyệt tích hợp của app Claude Code), viewport khi tương tác `1008×883` / `832×883`; ảnh evidence chụp bằng Chrome headless `1600×750`. Mọi thông báo mặc định của trình duyệt (vd. `validationMessage` của ô `type=email`) **chỉ đúng với Chrome này** và **cấm dùng làm assertion** (skill 4.3.6) |
| **Tầng network** | Quan sát thụ động request do UI phát sinh: `POST /api/v1/auth/login` · `POST /api/v1/auth/register` · `POST /api/v1/auth/logout` · `GET /api/v1/auth/me`. Không gọi API ngoài UI |
| **Ngày khảo sát** | 02-12-2026 |
| **Tài khoản dùng** | Guest; User (`USER1`); Admin (`ADMIN`) — trong `.env`, không ghi vào tài liệu |
| **Môi trường** | Local, một mình user dùng (không dùng chung) — được tạo dữ liệu test |
| **Dữ liệu đã tạo khi khảo sát** | 1 tài khoản `auto_register_<13 chữ số>@example.com`, họ tên `Auto Register Test`, role `user` (không có chức năng xoá — xem RISK-AUTH-05) |

## Bản đồ phủ tài liệu
Không có tài liệu — toàn bộ REQ sinh từ khảo sát UI thực tế.

> Quy ước cột `Nguồn`: **Kiểm chứng thực tế** = đã tương tác và quan sát kết quả · **UI thực tế** = chỉ quan sát. Cột `Trạng thái` mặc định 🟢 Active. Các REQ đều áp dụng **Web** (cột `Nền tảng` = Web); app mobile và API chưa khảo sát (skill 7.1).

---

## 1. Story 01 — Đăng nhập (REQ-AUTH-01 → 17, 42, 44)

| REQ ID | Tên yêu cầu | Mô tả | Acceptance Criteria | Trạng thái | Nguồn |
|---|---|---|---|---|---|
| REQ-AUTH-01 | Trang đăng nhập hiển thị đủ thành phần | Khách mở `/login` thấy form đăng nhập | Tại `/login`: tiêu đề `ĐĂNG NHẬP` · nhãn `Email` + ô email · nhãn `Mật khẩu` + ô mật khẩu · nút `Đăng nhập` · dòng `Chưa có tài khoản? Đăng ký` có link `/register`. Không có link quên mật khẩu, không có nút hiện/ẩn mật khẩu (xem AMB-AUTH-10). Ảnh: `login_default_disabled_viewport.png` | 🟢 | Kiểm chứng thực tế |
| REQ-AUTH-02 | Nút Đăng nhập vô hiệu khi thiếu Email hoặc Mật khẩu | Nút chỉ bật khi cả hai ô có nội dung khác rỗng | Ô nào rỗng hoặc chỉ khoảng trắng → nút `disabled=true`. Bảng thử: (rỗng, rỗng) · (email, rỗng) · (rỗng, mật khẩu) · (`   `, `   `) → disabled; (`a`, `b`) → enabled. Nút bật cả khi email sai định dạng (client không chặn) | 🟢 | Kiểm chứng thực tế · DOM `button[type=submit].disabled` |
| REQ-AUTH-03 | Ô nhập có kiểu và `autocomplete` đúng | Hỗ trợ trình quản lý mật khẩu, che ký tự mật khẩu | Email: `type=email`, `autocomplete=email`, `required`. Mật khẩu: `type=password`, `autocomplete=current-password`, `required`, không `minlength`/`maxlength`. `form.noValidate=true` (trình duyệt không tự chặn gửi). `offsetParent≠null`, ô rộng `347×53` ở viewport `1008×883` | 🟢 | Kiểm chứng thực tế · DOM |
| REQ-AUTH-04 | Đăng nhập đúng đưa về trang chủ | Thông tin hợp lệ → vào hệ thống | Gửi email + mật khẩu đúng của User → `POST /api/v1/auth/login` trả `200`, body gồm `id`, `email`, `full_name`, `role`, `phone`, `birth_date`, `gender`, `avatar_version` (không có token trong body); URL chuyển về `/` | 🟢 | Kiểm chứng thực tế · API · POST /api/v1/auth/login · 200 |
| REQ-AUTH-05 | Header của User sau đăng nhập | Menu đổi theo vai trò User | Sau đăng nhập User: header có `Trang chủ`, `Phim`, `Bắp nước`, `Vé của tôi`, `Hồ sơ`, tên người dùng, `Đăng xuất`; **không còn** `Tra cứu vé`, `Đăng nhập`, `Đăng ký` | 🟢 | Kiểm chứng thực tế |
| REQ-AUTH-06 | Header của Admin sau đăng nhập | Menu đổi theo vai trò Admin | Sau đăng nhập Admin: header có `Trang chủ`, `Phim`, `Hồ sơ`, `Quản trị`, tên `Quản trị viên`, `Đăng xuất`; **không có** `Bắp nước`, `Tra cứu vé`, `Vé của tôi`. Sau đăng nhập Admin URL là `/` (không tự vào `/admin`, xem AMB-AUTH-07) | 🟢 | Kiểm chứng thực tế |
| REQ-AUTH-07 | Quay lại trang đang định vào sau khi đăng nhập | Khách vào trang cần đăng nhập → đăng nhập → về đúng trang | Khách mở `/tickets` → chuyển `/login` với `history.state.usr.from="/tickets"`; đăng nhập User đúng → URL là `/tickets`, tiêu đề `VÉ CỦA TÔI` | 🟢 | Kiểm chứng thực tế |
| REQ-AUTH-08 | Email đăng nhập không phân biệt hoa thường | `VANA@GMAIL.COM` vào được tài khoản `vana@gmail.com` | Nhập email viết hoa toàn bộ + mật khẩu đúng → `POST /auth/login` `200`, header hiện tên User | 🟢 | Kiểm chứng thực tế · API · 200 |
| REQ-AUTH-09 | Sai mật khẩu hiện thông báo chung | Không nói rõ sai email hay sai mật khẩu | Email có thật + mật khẩu sai → `401`, body `{"error":{"code":"invalid_credentials","message":"invalid credentials"}}`; UI hiện (role `alert`) `Email hoặc mật khẩu không đúng.`; URL vẫn `/login`. EN: `Wrong email or password.` | 🟢 | Kiểm chứng thực tế · API · POST /api/v1/auth/login · 401 |
| REQ-AUTH-10 | Email chưa đăng ký hiện cùng thông báo | Không để lộ email có tồn tại hay không khi đăng nhập | Email hợp lệ chưa đăng ký (`@example.com`) → `401` + UI hiện **đúng cùng** thông báo như REQ-AUTH-09 (cùng mã `invalid_credentials`) | 🟢 | Kiểm chứng thực tế · API · 401 |
| REQ-AUTH-11 | Email sai định dạng bị server từ chối | Client không chặn, server trả 422 | Email `abc` + mật khẩu bất kỳ → nút vẫn bật; `POST /auth/login` `422` body `{"error":{"code":"validation_error","message":"Dữ liệu không hợp lệ","fields":[{"field":"email","type":"value_error"}]}}`; UI hiện `Dữ liệu chưa hợp lệ, vui lòng kiểm tra lại.` (khác `message` của server — xem AMB-AUTH-08). Ảnh: `login_invalid_email_422_viewport.png`. **Cấm** assert `validationMessage` mặc định của Chrome (skill 4.3.6) | 🟢 | Kiểm chứng thực tế · API · 422 |
| REQ-AUTH-12 | Server từ chối email miền `.test` | Email `…@auto.test` hợp lệ về cú pháp vẫn bị từ chối | Email `auto_khongtontai_<ngày>@auto.test` + mật khẩu 8 ký tự → `422` với `fields:[{"field":"email","type":"value_error"}]`; cùng cú pháp với miền `@example.com` → `401` (không phải 422). Hệ quả test data: không dùng `@auto.test` (xem RISK-AUTH-04, AMB-AUTH-04) | 🟢 | Kiểm chứng thực tế · API · 422 |
| REQ-AUTH-13 | Form giữ giá trị đã nhập sau khi đăng nhập lỗi | Người dùng không phải gõ lại | Sau khi đăng nhập sai: ô email vẫn chứa giá trị đã nhập; ô mật khẩu vẫn còn đủ số ký tự đã nhập (11/11); nút vẫn bật | 🟢 | Kiểm chứng thực tế · DOM |
| REQ-AUTH-14 | Phím Enter trong ô mật khẩu gửi form | Gửi form bằng bàn phím | Con trỏ ở ô mật khẩu, nhấn `Enter` → phát sinh `POST /auth/login` (kết quả hiển thị như bấm nút) | 🟢 | Kiểm chứng thực tế |
| REQ-AUTH-15 | Ký tự đặc biệt trong mật khẩu xử lý như chuỗi thường | Mật khẩu kiểu `' OR '1'='1` không gây lỗi hay vào được | Email User + mật khẩu `' OR '1'='1` → `401` + thông báo như REQ-AUTH-09; không có `5xx` | 🟢 | Kiểm chứng thực tế · API · 401 |
| REQ-AUTH-16 | Phiên đăng nhập không lộ ra bộ nhớ JavaScript | Token không nằm ở storage mà trang đọc được | Sau đăng nhập: `document.cookie === ""`, `localStorage` chỉ có khoá `cinebook.lang`, `sessionStorage` rỗng; phiên vẫn hoạt động (`GET /auth/me` `200`). Thuộc tính cookie (HttpOnly/Secure/SameSite/hạn) **chưa đo được** → AMB-AUTH-09 | 🟢 | Kiểm chứng thực tế · DOM · API · GET /api/v1/auth/me · 200 |
| REQ-AUTH-17 | ~~Đăng nhập tài khoản khác khi đang có phiên thì thay phiên~~ | Không còn truy cập được qua giao diện | 🗑️ Deprecated (AUTH-AMB-20261202, 02-12-2026) — `/login` bị chặn khi đã đăng nhập (REQ-AUTH-21); muốn đổi tài khoản phải đăng xuất trước (REQ-AUTH-18). Hành vi cũ khi khảo sát: đang là User, mở `/login`, đăng nhập Admin → `200`, header là của Admin | 🔴 Deprecated | Ticket AUTH-AMB-20261202 (xác nhận 02-12-2026) |
| REQ-AUTH-42 | Khoá tài khoản sau 5 lần đăng nhập sai | Giới hạn số lần thử mật khẩu | Nhập sai mật khẩu liên tiếp 5 lần cho cùng một tài khoản → tài khoản bị khoá; từ lần thứ 6 đăng nhập bị từ chối **kể cả khi nhập đúng mật khẩu**. **Yêu cầu mới, hệ thống chưa build** — hiện tại (khảo sát 02-12-2026) 11 lần sai vẫn `401` rồi mật khẩu đúng vẫn `200`. Assumption tạm: đếm các lần sai liên tiếp, về 0 khi đăng nhập thành công; thời gian khoá, cách mở khoá, thông báo, mã HTTP **không đặc tả** (AMB-AUTH-14 bỏ qua 02-12-2026, web local tạm thời) | ⚪ Chưa build | Ticket AUTH-AMB-20261202 (xác nhận 02-12-2026) |
| REQ-AUTH-44 | Đăng nhập kiểm độ dài email và mật khẩu 8–20 ký tự | Ràng buộc độ dài áp cả form Đăng nhập, báo lỗi riêng từng ô | Email ở `/login` dưới 8 hoặc trên 20 ký tự → hiện `Email phải từ 8 đến 20 ký tự.`; mật khẩu dưới 8 hoặc trên 20 ký tự → hiện `Mật khẩu phải từ 8 đến 20 ký tự.`; không đăng nhập được. **Cả hai ô cùng sai → chỉ hiện thông báo của ô Email** (không hiện thêm thông báo mật khẩu). 8–20 ký tự đi tiếp tới kiểm tra thông tin đăng nhập (REQ-AUTH-09, 10). Email đếm cả phần `@miền` (AMB-AUTH-18). **Yêu cầu mới, chưa build** — hiện `/login` không giới hạn độ dài (ô mật khẩu không `minlength`/`maxlength`, REQ-AUTH-03). Ngoại lệ của REQ-AUTH-39 (thông báo chung) chỉ ở form đăng nhập. Bản EN dịch tương tự: `Email must be 8 to 20 characters.` · `Password must be 8 to 20 characters.` (chờ nguyên văn khi build). Chưa nêu: mã HTTP, đăng ký có dùng cùng thông báo không, tài khoản cũ → AMB-AUTH-21 (c–e) | ⚪ Chưa build | Ticket AUTH-VAL-20261202 (trả lời AMB-AUTH-20, 02-12-2026) |

## 2. Story 02 — Đăng xuất & phiên (REQ-AUTH-18 → 22)

| REQ ID | Tên yêu cầu | Mô tả | Acceptance Criteria | Trạng thái | Nguồn |
|---|---|---|---|---|---|
| REQ-AUTH-18 | Đăng xuất đưa về trạng thái khách | Bấm `Đăng xuất` | Đang đăng nhập, bấm `Đăng xuất` → header có lại `Tra cứu vé`, `Đăng nhập`, `Đăng ký`, mất `Vé của tôi`/`Hồ sơ`/`Quản trị`/tên; ngay sau đó `GET /auth/me` trả `401`. (Request `POST /auth/logout` ghi nhận `204` nhưng công cụ đo gắn cờ `ERR_ABORTED` → **không assert** mã của request này, chỉ assert kết quả — AMB-AUTH-12) | 🟢 | Kiểm chứng thực tế · API · GET /api/v1/auth/me · 401 |
| REQ-AUTH-19 | Đăng xuất ở trang yêu cầu đăng nhập chuyển về `/login` | Không ở lại trang đã khoá | Đang ở `/tickets`, bấm `Đăng xuất` → URL `/login`, không còn nội dung vé trên màn hình; nút Back của trình duyệt không hiện lại danh sách vé | 🟢 | Kiểm chứng thực tế |
| REQ-AUTH-20 | Phiên được giữ khi tải lại trang | Không phải đăng nhập lại khi điều hướng | Sau đăng nhập, tải mới (navigate) tới `/profile` rồi `/tickets`: `GET /auth/me` `200`, header vẫn ở trạng thái đã đăng nhập. (Bản khảo sát cũ đi qua `/login`; từ nay `/login` chuyển hướng — REQ-AUTH-21) | 🟡 | Ticket AUTH-AMB-20261202 (xác nhận 02-12-2026) |
| REQ-AUTH-21 | Người đã đăng nhập bị chặn vào `/login` và `/register` | Chuyển hướng về trang chủ | User hoặc Admin đang có phiên mở `/login` hoặc `/register` → tự chuyển về `/`, form không hiển thị. **Yêu cầu mới, chưa build** — hiện tại URL giữ nguyên và form vẫn hiển thị (`GET /auth/me` `200`). Đích `/` là Assumption tạm, thống nhất với AMB-AUTH-07 | 🟡 | Ticket AUTH-AMB-20261202 (xác nhận 02-12-2026) |
| REQ-AUTH-22 | Khách vào trang cần đăng nhập bị chuyển sang `/login` | Bảo vệ route của User/Admin | Khách mở `/tickets`, `/profile`, `/admin`, `/admin/checkin` → URL thành `/login`, form đăng nhập hiển thị. (User mở `/admin` bị đưa về `/` — thuộc module `DASH`) | 🟢 | Kiểm chứng thực tế |

## 3. Story 03 — Đăng ký (REQ-AUTH-23 → 38, 43)

| REQ ID | Tên yêu cầu | Mô tả | Acceptance Criteria | Trạng thái | Nguồn |
|---|---|---|---|---|---|
| REQ-AUTH-23 | Trang đăng ký hiển thị đủ thành phần | Khách mở `/register` | Tiêu đề `TẠO TÀI KHOẢN` · `Họ và tên` + gợi ý `Chỉ gồm chữ cái, khoảng trắng, dấu chấm, gạch nối và dấu nháy.` · `Email` · `Mật khẩu` + gợi ý `Từ 8 đến 72 ký tự.` · nút `Đăng ký` · `Đã có tài khoản? Đăng nhập` → `/login`. DOM: name `type=text, required, maxlength=100, autocomplete=name`; email `type=email, required, autocomplete=email`; mật khẩu `type=password, required, minlength=8, maxlength=72, autocomplete=new-password`. Ảnh: `register_default_disabled_viewport.png` | 🟢 | Kiểm chứng thực tế · DOM |
| REQ-AUTH-24 | Nút Đăng ký vô hiệu khi thiếu một trong ba ô | Nút bật chỉ khi cả 3 ô có nội dung | (rỗng,rỗng,rỗng) · (tên,rỗng,rỗng) · (tên,email,rỗng) · (rỗng,email,mật khẩu) → `disabled`; (tên, email, `1`) → enabled (client **không** kiểm độ dài mật khẩu) | 🟢 | Kiểm chứng thực tế · DOM |
| REQ-AUTH-25 | Họ tên tối thiểu 8 ký tự | Họ tên ngắn hơn 8 ký tự bị từ chối | Họ tên (đếm sau khi chuẩn hoá khoảng trắng, REQ-AUTH-30) dưới 8 ký tự → `422` `fields:[{"field":"full_name","type":"string_too_short"}]`; đúng 8 ký tự qua kiểm tra độ dài. **Đổi theo ticket** (trước: tối thiểu 2). **Chưa build** — hiện tại `A` → `422`, `AB` qua. Cách đếm: AMB-AUTH-18 | 🟡 | Ticket AUTH-VAL-20261202 (nhận 02-12-2026) |
| REQ-AUTH-26 | Họ tên tối đa 20 ký tự | Họ tên dài hơn 20 ký tự bị từ chối | 20 ký tự qua kiểm tra độ dài; 21 ký tự → `422` `string_too_long`. **Đổi theo ticket** (trước: tối đa 100). **Chưa build** — hiện tại 100 ký tự vẫn qua, ô có `maxlength=100` (khi build dự kiến đổi thành 20; kiểm lại ở TC giao diện) | 🟡 | Ticket AUTH-VAL-20261202 (nhận 02-12-2026) |
| REQ-AUTH-27 | Họ tên chấp nhận chữ cái Unicode, khoảng trắng, dấu nháy thẳng, gạch nối | Hỗ trợ tên có dấu và ngoài Latin; **không còn nhận dấu chấm** | Qua kiểm tra ký tự (độ dài vẫn 8–20): `Nguyễn Văn Á` · `Anne-Marie` · `O'Brien Smith` · `Иван Петров` · `Mary-Jane O'Neil`. Các tên ngắn trước đây hợp lệ (`O'Brien`, `Иван`, `a-b`) nay bị từ chối vì độ dài (REQ-AUTH-25). **Đổi theo ticket** (bỏ dấu chấm). Phần bỏ dấu chấm chưa build | 🟡 | Ticket AUTH-VAL-20261202 (nhận 02-12-2026) |
| REQ-AUTH-28 | Họ tên từ chối chữ số và mọi ký tự ngoài tập cho phép | Chữ số, dấu chấm, `_`, `@`, `,`, `<`, `>`, emoji, tab, dấu nháy cong | Bị `422` `value_error`: `Nguyen123` · `Nguyen Van2` · `Nguyen_Van` · `Nguyen@Van` · `Nguyen, Van` · `<b>x</b>` · `😀 Nguyen` · tên chứa ký tự Tab · **mới** `Nguyen.Van` · `Dr. Nguyen` (dấu chấm bị từ chối) · `O’Brien Smith` (dấu nháy cong U+2019 bị từ chối). Ảnh: `register_invalid_name_422_viewport.png`. **Đổi theo ticket** — thay kết luận cũ của AMB-AUTH-03 (trước: nhận dấu nháy cong). Dấu nháy cong bị từ chối **trùng hiện trạng**; dấu chấm bị từ chối **chưa build** (hiện chấp nhận) | 🟡 | Ticket AUTH-VAL-20261202 (nhận 02-12-2026) |
| REQ-AUTH-29 | Dấu phân cách trong họ tên không đứng đầu, đứng cuối hay đi liền nhau; mỗi phần tên có ít nhất một chữ cái | `'` và `-` là dấu phân cách đơn; "phần tên" là từng cụm cách nhau bởi khoảng trắng | Bị `422`: `'Nguyen Van` · `-Nguyen Van` · `Nguyen Van-` · `Nguyen--Van` · `Nguyen''Van` · `Nguyen - Van` (phần `-` không có chữ cái) · `Nguyen ' Van`. Hợp lệ: `Mary-Jane Smith`. **Đổi theo ticket:** khoảng trắng liền nhau **không còn là lỗi** — được gộp thành một (REQ-AUTH-30); quy tắc dấu chấm chuyển sang REQ-AUTH-28 (bỏ `Dr. Who`, `J. R` khỏi danh sách hợp lệ). Quy tắc vị trí dấu phân cách giữ theo Assumption tạm (AMB-AUTH-19). Phần "mỗi phần tên có chữ cái" chưa build | 🟡 | Ticket AUTH-VAL-20261202 (nhận 02-12-2026) |
| REQ-AUTH-30 | Họ tên bắt buộc; tự bỏ khoảng trắng thừa ở hai đầu và gộp khoảng trắng liên tiếp thành một | Tên rỗng hoặc toàn khoảng trắng bị từ chối | `   ` (3 khoảng trắng) → `422` `string_too_short`; `  Nguyen   Van ` → chuẩn hoá thành `Nguyen Van` (10 ký tự) rồi mới kiểm tra, qua kiểm tra họ tên (`409` với email có sẵn). **Đổi theo ticket** (thêm gộp khoảng trắng liên tiếp). Phần gộp chưa build — hiện `Nguyen  Van` (2 khoảng trắng) bị `422` | 🟡 | Ticket AUTH-VAL-20261202 (nhận 02-12-2026) |
| REQ-AUTH-31 | Email đăng ký sai định dạng bị từ chối | Server kiểm email | Email `abc` + tên và mật khẩu hợp lệ → `422` `fields:[{"field":"email","type":"value_error"}]`; UI hiện `Dữ liệu chưa hợp lệ, vui lòng kiểm tra lại.` | 🟢 | Kiểm chứng thực tế · API · 422 |
| REQ-AUTH-32 | Email đã đăng ký hiện thông báo riêng | Đăng ký trùng email | Email có sẵn (`vana@gmail.com`) + dữ liệu khác hợp lệ → `409` body `{"error":{"code":"email_taken","message":"email taken"}}`; UI hiện `Email này đã được đăng ký.` (EN: `This email is already registered.`); URL vẫn `/register`. Ảnh: `register_email_taken_409_viewport.png`, `register_email_taken_en_viewport.png`. Lộ việc email có tài khoản → AMB-AUTH-05 | 🟢 | Kiểm chứng thực tế · API · POST /api/v1/auth/register · 409 |
| REQ-AUTH-33 | Kiểm tra trùng email không phân biệt hoa thường | `VANA@GMAIL.COM` coi là trùng `vana@gmail.com` | Email viết hoa toàn bộ của tài khoản có sẵn → `409 email_taken` | 🟢 | Kiểm chứng thực tế · API · 409 |
| REQ-AUTH-34 | Mật khẩu tối thiểu 8 ký tự | Mật khẩu 7 ký tự bị từ chối | `1234567` → `422` `fields:[{"field":"password","type":"string_too_short"}]`; `12345678` → qua kiểm tra mật khẩu (`409` với email có sẵn) | 🟢 | Kiểm chứng thực tế · API · 422 |
| REQ-AUTH-35 | Mật khẩu tối đa 20 ký tự | Mật khẩu 21 ký tự bị từ chối khi đăng ký | 21 ký tự → `422` `string_too_long`; 20 ký tự qua kiểm tra mật khẩu. **Đổi theo ticket** (trước: tối đa 72). **Chưa build** — hiện 72 ký tự vẫn qua, ô có `maxlength=72`. Áp cho đăng ký (ticket còn nêu đổi mật khẩu — module khác). Áp cả cho đăng nhập: REQ-AUTH-44 (AMB-AUTH-17 ✅) | 🟡 | Ticket AUTH-VAL-20261202 (nhận 02-12-2026) |
| REQ-AUTH-36 | Mật khẩu không được chứa khoảng trắng; không kiểm độ phức tạp | Cấm ký tự trống/khoảng trắng | Mật khẩu chứa bất kỳ ký tự khoảng trắng (space, tab, xuống dòng) → bị từ chối `422` (`fields` có `password`, `type` chưa biết). **Yêu cầu mới, chưa build** — hiện tại 8 khoảng trắng vẫn được chấp nhận. Vẫn **không** kiểm độ phức tạp: qua kiểm tra mật khẩu `aaaaaaaa` · `abcdefgh` · `12345678` · `Mậtkhẩu123`. Thông báo UI: chung theo REQ-AUTH-39 (AMB-AUTH-15 ✅ 02-12-2026) | 🟡 | Ticket AUTH-AMB-20261202 (xác nhận 02-12-2026) |
| REQ-AUTH-37 | Đăng ký thành công tự đăng nhập và về trang chủ | Không phải đăng nhập lại | Dữ liệu hợp lệ + email mới (`@example.com`) → `POST /auth/register` `201`; URL `/`; header ở trạng thái đã đăng nhập với tên vừa đăng ký | 🟢 | Kiểm chứng thực tế · API · POST /api/v1/auth/register · 201 |
| REQ-AUTH-38 | Tài khoản mới có vai trò User và hồ sơ trống | Dữ liệu mặc định sau đăng ký | Body `201` có `role="user"`, `phone=null`, `birth_date=null`, `gender=null`, `avatar_version=0`, `id` là số nguyên tự tăng, `full_name` đúng như đã nhập | 🟢 | Kiểm chứng thực tế · API · 201 |
| REQ-AUTH-43 | Email đăng ký 8–20 ký tự | Độ dài email khi đăng ký, tính cả phần `@miền` | Email đúng cú pháp nhưng dưới 8 hoặc trên 20 ký tự → `422` (`fields` có `email`); từ 8 đến 20 ký tự qua kiểm tra độ dài. Hệ quả dữ liệu thử: `@example.com` đã chiếm 12 ký tự → phần trước `@` tối đa 8 ký tự (VD `a3f9k2@example.com`). **Yêu cầu mới, chưa build** — khảo sát 02-12-2026 đăng ký được email 34 ký tự. Ticket còn nêu email khách ở bước thanh toán, hồ sơ — module khác. Cách đếm: AMB-AUTH-18 ✅. Áp cả cho đăng nhập: REQ-AUTH-44 (AMB-AUTH-17 ✅) | ⚪ Chưa build | Ticket AUTH-VAL-20261202 (nhận 02-12-2026) |

## 4. Story 04 — Thông báo lỗi, đa ngôn ngữ & trợ năng (REQ-AUTH-39 → 41)

| REQ ID | Tên yêu cầu | Mô tả | Acceptance Criteria | Trạng thái | Nguồn |
|---|---|---|---|---|---|
| REQ-AUTH-39 | Lỗi kiểm tra dữ liệu hiện thông báo riêng từng ô, theo thứ tự trường | Báo đúng trường sai, mỗi lần một thông báo | **Đổi theo ticket** (trước: mọi `422` chỉ hiện `Dữ liệu chưa hợp lệ, vui lòng kiểm tra lại.`). Form **Đăng ký** kiểm theo thứ tự **Họ và tên → Email → Mật khẩu**; ở form **Đăng nhập** là **Email → Mật khẩu**. Trong từng ô: **sai định dạng báo trước, độ dài báo sau**. Chỉ hiện thông báo của lỗi đầu tiên theo thứ tự đó (cùng nguyên tắc với REQ-AUTH-44). Thông báo đã biết: họ tên sai ký tự/định dạng → `Họ và tên chỉ gồm chữ cái, khoảng trắng, dấu nháy đơn (') và gạch nối (-); mỗi phần phải có chữ cái.`; độ dài email → `Email phải từ 8 đến 20 ký tự.`; độ dài mật khẩu → `Mật khẩu phải từ 8 đến 20 ký tự.` (đăng ký lấy tương tự đăng nhập). Nguyên văn các thông báo còn lại (họ tên độ dài, email/mật khẩu sai định dạng, bản EN) chưa nêu → AMB-AUTH-22. **Chưa build** — hiện tại mọi `422` ở `/login` và `/register` vẫn chỉ hiện thông báo chung | 🟡 | Ticket AUTH-VAL-20261202 (trả lời AMB-AUTH-21c–e, 02-12-2026) |
| REQ-AUTH-40 | Chuyển ngôn ngữ VI/EN đổi nhãn, thông báo và được ghi nhớ | Hai form và thông báo lỗi dịch được | Bấm `EN`: `<html lang="en">`, header `Home · Movies · Snacks · Find ticket · Log in · Sign up`; `/login` → `LOG IN` / `Email` / `Password` / `Log in` / `No account yet? Sign up`; `/register` → `CREATE AN ACCOUNT` / `Full name` / hint `Letters, spaces, dots, hyphens and apostrophes only.` / hint `8 to 72 characters.` / `Sign up` / `Already have an account? Log in`. Lựa chọn lưu ở `localStorage["cinebook.lang"]` (`en`/`vi`) và giữ khi mở trang khác. Ảnh: `login_default_en_viewport.png` | 🟢 | Kiểm chứng thực tế · DOM |
| REQ-AUTH-41 | Thông báo lỗi dạng `alert` và thứ tự Tab hợp lý | Hỗ trợ trình đọc màn hình và bàn phím | Thông báo lỗi nằm trong phần tử `role="alert"`. Khi mở `/login` không có ô nào tự lấy focus (`document.activeElement` là `BODY`). Thứ tự Tab trong form đăng nhập: ô Email → ô Mật khẩu → nút `Đăng nhập` → link `Đăng ký`; nút đang `disabled` bị bỏ qua khi Tab. Có link `Bỏ qua tới nội dung chính` (`#main-content`) ở đầu trang | 🟢 | Kiểm chứng thực tế · DOM |

> Trạng thái: 🟢 Active · 🟡 Đã sửa theo ticket · 🔴 Deprecated · ⚪ Đã chốt, hệ thống chưa build. REQ-AUTH-42 và 44 nằm ở Story 01 dù mã nối tiếp sau REQ-41 (mã không đánh lại).

---

## 5. Đặc tả trường dữ liệu (Field Specifications)

### 5.1. Form đăng nhập `/login`

| Field (Label) | Loại UI | Required | Ràng buộc | Tên trường API | REQ liên quan | Ghi chú |
|---|---|---|---|---|---|---|
| Email | `input[type=email]` | Có (`required`) | Không `minlength`/`maxlength`; server kiểm cú pháp, không phân biệt hoa thường, từ chối miền `.test` | `email` | 02, 03, 08, 10, 11, 12 | `autocomplete=email` |
| Mật khẩu | `input[type=password]` | Có | Không giới hạn phía client; server so khớp | `password` | 02, 03, 09, 15 | `autocomplete=current-password`. Không có nút hiện/ẩn |
| Đăng nhập | `button[type=submit]` | — | Disabled khi một trong hai ô rỗng/chỉ khoảng trắng | — | 02 | — |

### 5.2. Form đăng ký `/register`

| Field (Label) | Loại UI | Required | Ràng buộc | Tên trường API | REQ liên quan | Ghi chú |
|---|---|---|---|---|---|---|
| Họ và tên | `input[type=text]` | Có | 8–20 ký tự sau khi bỏ khoảng trắng thừa 2 đầu và gộp khoảng trắng liên tiếp; chỉ chữ cái Unicode + `'` `-` + khoảng trắng đơn; cấm chữ số, dấu chấm và ký tự khác; mỗi phần tên có ≥ 1 chữ cái (REQ-AUTH-25…30) | `full_name` | 23, 25–30 | `maxlength=100` hiện tại, `autocomplete=name` (ràng buộc mới chưa build) |
| Email | `input[type=email]` | Có | Cú pháp hợp lệ; 8–20 ký tự (REQ-AUTH-43, chưa build); duy nhất, không phân biệt hoa thường | `email` | 31, 32, 33, 43 | `autocomplete=email` |
| Mật khẩu | `input[type=password]` | Có | 8–20 ký tự (tối đa đổi từ 72 → 20, REQ-AUTH-35 chưa build); **không chứa khoảng trắng** (REQ-AUTH-36, chưa build); không kiểm độ phức tạp | `password` | 34, 35, 36 | `minlength=8`, `maxlength=72` hiện tại, `autocomplete=new-password` |
| Đăng ký | `button[type=submit]` | — | Disabled khi một trong ba ô rỗng | — | 24 | — |

## 6. Business Rules & Validation Messages (nguyên văn)

| REQ ID | Rule / Trigger | Thông báo trên UI (VI) | Thông báo trên UI (EN) | Server (code · message) |
|---|---|---|---|---|
| REQ-AUTH-09, 10, 15 | Đăng nhập sai thông tin | `Email hoặc mật khẩu không đúng.` | `Wrong email or password.` | `401` · `invalid_credentials` · `invalid credentials` |
| REQ-AUTH-11, 12, 31, 43, 25–30, 34, 35 | Dữ liệu không hợp lệ | `Dữ liệu chưa hợp lệ, vui lòng kiểm tra lại.` | `Some data is invalid, please check and retry.` | `422` · `validation_error` · `Dữ liệu không hợp lệ` + `fields[{field,type}]` với `type` ∈ `value_error`, `string_too_short`, `string_too_long` |
| REQ-AUTH-44 | Độ dài email đăng nhập sai | `Email phải từ 8 đến 20 ký tự.` | `Email must be 8 to 20 characters.` (dịch tương tự, chờ nguyên văn khi build) | Chưa build; mã HTTP chưa nêu |
| REQ-AUTH-44 | Độ dài mật khẩu đăng nhập sai | `Mật khẩu phải từ 8 đến 20 ký tự.` | `Password must be 8 to 20 characters.` (dịch tương tự, chờ nguyên văn khi build) | Chưa build; mã HTTP chưa nêu |
| REQ-AUTH-27, 28, 29 | Họ tên sai ký tự hoặc định dạng (đăng ký) | `Họ và tên chỉ gồm chữ cái, khoảng trắng, dấu nháy đơn (') và gạch nối (-); mỗi phần phải có chữ cái.` | Chưa nêu (AMB-AUTH-22) | Chưa build; hiện thông báo chung |
| REQ-AUTH-25, 26 | Họ tên sai độ dài (đăng ký) | `Họ và tên phải từ 8 đến 20 ký tự.` — **giả định** theo mẫu, chờ nguyên văn (AMB-AUTH-22) | Chưa nêu | Chưa build |
| REQ-AUTH-43 | Email đăng ký sai độ dài | `Email phải từ 8 đến 20 ký tự.` (tương tự đăng nhập) | Dịch tương tự (REQ-AUTH-44) | Chưa build |
| REQ-AUTH-34, 35 | Mật khẩu đăng ký sai độ dài | `Mật khẩu phải từ 8 đến 20 ký tự.` (tương tự đăng nhập) | Dịch tương tự (REQ-AUTH-44) | Chưa build |
| REQ-AUTH-32, 33 | Email đã đăng ký | `Email này đã được đăng ký.` | `This email is already registered.` | `409` · `email_taken` · `email taken` |

> Chuỗi `validationMessage` mặc định của Chrome (VD `Please include an '@' in the email address. 'abc' is missing an '@'.`) chỉ ghi để tham khảo — **cấm dùng làm assertion** (skill 4.3.6).

## 7. User Flow

1. **Đăng nhập:** `/login` → nhập email + mật khẩu → nút bật → gửi → `200` → về trang đích (`from`) hoặc `/`.
2. **Đăng nhập lỗi:** gửi → `401`/`422` → thông báo `alert` dưới ô mật khẩu → giá trị ô được giữ → sửa → gửi lại (không giới hạn số lần — AMB-AUTH-01).
3. **Đăng ký:** `/register` → nhập 3 ô → gửi → `201` → tự đăng nhập → `/`.
4. **Đăng xuất:** bấm `Đăng xuất` → trạng thái khách (đang ở trang cần đăng nhập thì về `/login`).

## 8. Danh mục Evidence (`web/evidence/`)

Tất cả ảnh chụp bằng Chrome headless, viewport `1600×750` (chụp **viewport**, không full-page vì form nằm trọn trong viewport — tránh kéo theo phần dữ liệu khác). Dữ liệu trong ảnh là dữ liệu test (`@example.com`). Đã mở lại từng ảnh để xác nhận đúng trạng thái; 2 ảnh chụp lần đầu sai trạng thái (401, 409) đã chụp lại và kiểm tra lại.

| Tệp | Màn hình · Trạng thái | REQ làm bằng chứng |
|---|---|---|
| `login_default_disabled_viewport.png` | `/login` mặc định, nút mờ (disabled) | 01, 02 |
| `login_invalid_email_422_viewport.png` | `/login`, email `abc`, đã gửi, hiện lỗi chung | 11, 39 |
| `login_wrong_credentials_401_viewport.png` | `/login`, email chưa đăng ký, đã gửi, hiện `Email hoặc mật khẩu không đúng.` | 09, 10, 13 |
| `login_default_en_viewport.png` | `/login` bản EN | 40 |
| `register_default_disabled_viewport.png` | `/register` mặc định, nút mờ | 23, 24 |
| `register_invalid_name_422_viewport.png` | `/register`, họ tên `Nguyen123`, lỗi chung | 28, 39 |
| `register_email_taken_409_viewport.png` | `/register`, email đã có, hiện `Email này đã được đăng ký.` | 32 |
| `register_email_taken_en_viewport.png` | Như trên, bản EN | 32, 40 |

REQ không có ảnh chống lưng trực tiếp (kiểm bằng đọc DOM/network có ghi số liệu trong AC): 03–08, 12, 14–22, 25–27, 29–31, 33–38, 41.
