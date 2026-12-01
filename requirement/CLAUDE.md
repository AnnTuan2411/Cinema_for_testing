# CLAUDE.md – requirement/

Luật cho thư mục tài liệu yêu cầu. Đọc file này trước khi sửa bất cứ thứ gì ở đây.

## Quy tắc
1. **Mỗi chức năng/module một file `.md` riêng.** Không gộp nhiều module vào một file. Module mới → file mới **trong thư mục con của nhóm phù hợp** + thêm dòng vào bảng trong `README.md`.
   **Cấu trúc thư mục (chủ dự án chốt 2026-11-26):** chỉ `CLAUDE.md`, `MEMORY.md`, `README.md` nằm ở ngoài cùng; mọi file yêu cầu khác nằm trong thư mục con theo nhóm: `tong-quan/`, `nguoi-dung/`, `phim-va-rap/`, `dat-ve/`, `quan-tri/`, `giao-dien/`, `bao-mat/`. Chưa có nhóm phù hợp → tạo thư mục con mới (tên không dấu, chữ thường, gạch ngang) và ghi vào sơ đồ trong `README.md`. **Không** đặt file yêu cầu mới ở ngoài cùng.
   Liên kết giữa các file dùng đường dẫn tương đối (ví dụ `../bao-mat/security.md`); khi di chuyển file phải sửa lại mọi liên kết và các chỗ nhắc tên file (cả trong `CLAUDE.md` của `backend-python`, `react-ui`).
2. Chỉ dùng Markdown. Viết tiếng Việt có dấu, thuật ngữ kỹ thuật giữ tiếng Anh.
3. Mỗi file module theo khung: Mục tiêu → Yêu cầu chức năng (bảng mã `MODULE-NNN`, ưu tiên P0/P1/P2) → Mô hình/Quy tắc → API → Tiêu chí chấp nhận.
4. Mã yêu cầu **không đổi số** sau khi đã dùng; yêu cầu bỏ đi thì gạch ngang `~~…~~` và ghi lý do, không xoá.
5. **Sửa yêu cầu trước, code sau.** Code/test phải trích dẫn mã yêu cầu khi liên quan.
6. Yêu cầu chưa rõ → hỏi chủ dự án, **không tự suy đoán**.
7. Mọi thay đổi ghi vào `MEMORY.md` (mới nhất ở trên cùng). **Chủ dự án yêu cầu: mọi cập nhật/tinh chỉnh nêu trong khung chat đều phải có một dòng ở đây**, kể cả chỉnh giao diện nhỏ; ghi cả lý do (chủ dự án yêu cầu gì).

## Không làm
- Không để mã nguồn, bí mật (`.env`, khoá) trong thư mục này.
- Không đổi quyết định đã chốt ở `tong-quan/00-tong-quan.md` khi chưa được chủ dự án đồng ý.
