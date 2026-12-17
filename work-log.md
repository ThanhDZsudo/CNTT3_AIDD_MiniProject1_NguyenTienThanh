# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): `library`
Bản Antigravity: Antigravity IDE (phiên làm việc 17/12/2026)
Mô hình agent đã dùng: Gemini 4 Hydrogen (XHigh)
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review (mặc định)
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): Không

## 1. Nhật ký làm việc với agent (AI-2)

Mỗi lượt gửi cho agent một dòng, đánh số 1, 2, 3... theo thứ tự gửi. Cột Bước ghi `Brainstorm`, `Plan` hoặc `Task k` (ví dụ `Task 3`). Lượt Brainstorm là các lượt hỏi đáp tới khi agent ghi spec; lượt Plan và lượt đầu của mỗi task gửi ở một hội thoại mới. Cột "Agent đáp" tóm tắt câu agent hỏi (giữ dấu ?), điều agent đề xuất, hoặc việc agent đã làm (tệp nào, lệnh nào, kết quả agent báo). Cột "Quyết định chốt" ghi điều đã chốt sau lượt đó (để trống nếu chưa chốt gì).

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | `Brainstorm` | Lời giao mở hỏi đáp đề `library` | Đọc `AGENTS.md`, `docs/contract.md`, `src/`, `data/`, `test/contract.test.js`; hỏi câu 1: khi tra sách theo chủ đề/từ khóa, tìm trong tên sách (`A`, khuyên dùng), cả tên sách và tác giả (`B`), hay gắn bảng ánh xạ chủ đề (`C`)? | Tìm trong cả tên sách (`name`) và tác giả (`author`) (`B`) |
| 2 | `Brainstorm` | Chọn `B` (tìm cả tên sách và tác giả) | Hỏi câu 2: khi sách khớp từ khóa nhưng `còn 0/...`, hiện tất cả sách khớp như lệnh `books` (`A`, khuyên dùng), chỉ hiện sách còn bản (`B`), hay đẩy sách hết xuống sau (`C`)? | Hiện tất cả sách khớp theo thứ tự `books.json` và định dạng của `books`, kể cả `còn 0/...` (`A`) |
| 3 | `Brainstorm` | Chọn `A` (hiện đủ theo định dạng `books`) | Hỏi câu 3: khi gõ từ khóa không dấu hoặc nhiều từ, so khớp không phân biệt hoa thường, bỏ dấu tiếng Việt (`đ`→`d`) và khớp cụm từ liên tiếp (`A`, khuyên dùng), phân biệt dấu (`B`), hay khớp từ rời rạc (`C`)? | So khớp không phân biệt hoa thường, bỏ dấu tiếng Việt (kể cả `đ`→`d`), nối các từ bằng dấu cách và khớp cụm liên tiếp (`A`) |
| 4 | `Brainstorm` | Chọn `A` (không hoa thường, bỏ dấu, cụm liên tiếp) | Hỏi câu 4: đặt tên lệnh tìm sách mới là `search <từ khóa>` (`A`, khuyên dùng), `find <từ khóa>` (`B`), hay `tim <từ khóa>` (`C`)? | Đặt tên lệnh mới là `search <từ khóa>` (`A`) |
| 5 | `Brainstorm` | Chọn `A` (`search <từ khóa>`) | Hỏi câu 5: khi không có sách nào khớp, in `Không tìm thấy sách phù hợp` qua `console.log` mã thoát `0` (`A`, khuyên dùng), kèm từ khóa (`B`), hay báo lỗi mã thoát `1` (`C`)? | In `Không tìm thấy sách phù hợp` qua `console.log`, mã thoát `0` (`A`) |
| 6 | `Brainstorm` | Chọn `A` (in `Không tìm thấy sách phù hợp`, mã thoát `0`) | Nêu 3 cách làm (đề xuất Cách 2: tách nghiệp vụ sang `src/library.js`, `src/app.js` điều phối CLI), trình bày lại thiết kế và hỏi "Điều gì sai hoặc còn thiếu?" | Chọn Cách 2 và xác nhận thiết kế đúng, không thiếu gì |
| 7 | `Brainstorm` | Chọn Cách 2, xác nhận thiết kế và yêu cầu ghi spec | Ghi `docs/specs/library.md` (User story, 24 tiêu chí, Ngoài phạm vi), không sửa tệp khác, không commit; `git status` chỉ có `?? docs/specs/` | Hoàn thành bản nháp spec để duyệt AI-0 |
| 8 | `Plan` | Lời giao lập plan cho `docs/specs/library.md` | Đọc lại spec, hợp đồng, `AGENTS.md`; ghi `docs/plans/library.md` với 6 task nhỏ (`src/helpers.js` và `src/commands/*.js`), mỗi task có `Run:` và `Expected:`, không sửa tệp khác | Phát hiện 3 điểm cần chỉnh trong plan (tiêu đề Task 5, cụm từ Task 3, bước cập nhật `AGENTS.md` ở Task 6) |
| 9 | `Plan` | `Còn lỗi:` sửa tiêu đề Task 5, cụm từ Task 3 và bổ sung cập nhật `AGENTS.md` ở Task 6 | Sửa đúng 3 điểm trong `docs/plans/library.md`: đổi tiêu đề Task 5, đổi cụm "thứ tự kiểm tra" ở Task 3 và thêm bước cập nhật `AGENTS.md` vào Task 6 | Hoàn thành plan 6 task sẵn sàng duyệt AI-0 |
| 10 | `Task 1` | Lời giao làm Task 1 trong `docs/plans/library.md` | Tạo `test/helpers.test.js` (fail trước) và `src/helpers.js` (8 hàm dùng chung); báo `node --test test/helpers.test.js` pass 5/5 | Xong phần viết mã Task 1 để kiểm |
| 11 | `Task 2` | Lời giao làm Task 2 trong `docs/plans/library.md` | Tạo `src/commands/books.js`, `test/books.test.js`, cập nhật `COMMANDS` trong `src/app.js`; báo `books.test.js` pass 2/2, `try.js books` mã thoát 0, `contract.test.js` 4/18 pass | Xong phần viết mã Task 2 để kiểm |
| 12 | `Task 3` | Lời giao làm Task 3 trong `docs/plans/library.md` | Tạo `src/commands/borrow.js`, `test/borrow.test.js`, đăng ký `borrow` vào `src/app.js`; báo `borrow.test.js` pass 5/5, các lệnh `try.js borrow` đúng, `contract.test.js` 12/18 pass | Xong phần viết mã Task 3 để kiểm |
| 13 | `Task 4` | Lời giao làm Task 4 trong `docs/plans/library.md` | Tạo `src/commands/return.js`, `test/return.test.js`, đăng ký `return` vào `src/app.js`; báo `return.test.js` pass 4/4, các lệnh `try.js return` đúng, `contract.test.js` 16/18 pass | Xong phần viết mã Task 4 để kiểm |
| 14 | `Task 5` | Lời giao làm Task 5 trong `docs/plans/library.md` | Tạo `src/commands/overdue.js`, `test/overdue.test.js`, đăng ký `overdue` vào `src/app.js`; báo `overdue.test.js` pass 3/3, `try.js overdue` đúng, `npm test` 37/37 pass | Xong phần viết mã Task 5 để kiểm |
| 15 | `Task 6` | Lời giao làm Task 6 trong `docs/plans/library.md` | Tạo `src/commands/search.js`, `test/search.test.js`, cập nhật `USAGE`/`COMMANDS` ở `src/app.js` và thêm dòng lệnh `search` vào `AGENTS.md`; báo `search.test.js` pass 4/4, `npm test` 41/41 pass | Xong phần viết mã Task 6 để kiểm và soát biên |

## 2. Duyệt spec và plan (AI-0)

Mỗi chỗ đã đọc kỹ khi duyệt là một dòng: chỗ giữ nguyên vì đúng, chỗ tự sửa hoặc thêm. Cột Tài liệu ghi `Spec` hoặc `Plan`. Quyết định ghi `Giữ`, `Sửa` hoặc `Loại bỏ`. Lý do dẫn hợp đồng, dữ liệu hoặc lệnh đã chạy.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | `Spec` | Dòng tiêu đề duyệt và trạng thái | `Sửa` | Điền `Người duyệt: Nguyen Thanh` và `Trạng thái: đã duyệt` sau khi đọc toàn bộ spec đối chiếu `docs/contract.md` và `data/`. |
| 2 | `Spec` | Tiêu chí 1, 2, 4, 5, 16, 18, 19, 24 (khối mã và backtick thừa) | `Sửa` | Bỏ khung code block và các dấu backtick quanh chuỗi không in ra (`data/books.json`, `18/12/2026`, `PM008`, `node src/app.js ...`) để từng dòng kết quả mong đợi nằm trong backtick riêng, khớp chính xác output thực tế. |
| 3 | `Spec` | Trường hợp biên hợp đồng (tiêu chí 9, 11, 13, 16) | `Sửa` | Bổ sung tiêu chí kiểm báo lỗi không làm đổi `data/loans.json` (`borrow S02 BD05 + books`), ưu tiên kiểm giữ 3 cuốn trước hết bản (`borrow S02 BD03`), trả đúng ngày hạn `18/12/2026` (`return pm008`) và mã phiếu viết thường (`return pm999`, `return pm001`) theo `docs/contract.md` và `data/loans.json`. |
| 4 | `Spec` | Các tiêu chí `books`, `borrow`, `return`, `overdue`, `search` và `Ngoài phạm vi` | `Giữ` | Đủ 4 lệnh hợp đồng, đúng câu in ra và mã thoát; lệnh `search` tìm không dấu không hoa thường trên tên sách và tác giả, hiện `còn N/M`, đáp ứng đúng tin nhắn chị Ngọc. |
| 5 | `Plan` | Tiêu đề Task 5, mô tả Task 3 và bước Task 6 | `Sửa` | Task 5 có chữ "toàn bộ", Task 3 có cụm "thứ tự kiểm tra" dễ nhầm với kiểm mơ hồ, Task 6 thiếu bước thêm lệnh mới vào `AGENTS.md`; đã gửi lượt `Còn lỗi:` yêu cầu sửa và kiểm lại cấu trúc plan sạch. |
| 6 | `Plan` | Cấu trúc 6 task, `Interfaces`, `Run:` và `Expected:` | `Giữ` | Thứ tự phụ thuộc Task 1 → Task 6 đúng, chia đều từng lệnh nhỏ (không quá 50% số dòng mã mỗi task), phủ đủ 26/26 tiêu chí của spec và tuân thủ `AGENTS.md`. |

## 3. Kiểm từng task (AI-0)

Mỗi task của plan một dòng, ghi sau khi đã tự chạy lệnh kiểm và đọc diff, trước khi commit task đó. Cột Commit ghi 7 ký tự đầu mã commit `Task k` (`git log --oneline`). Cột Ai làm ghi `Agent` hoặc `Tự làm` (khi hết hạn mức). Cột Lệnh kiểm ghi lệnh đã chạy trong dấu `` ` ``. Quyết định ghi `Giữ` (nhận bản agent), `Sửa` (sửa tay hoặc gửi một lượt `Còn lỗi:`) hoặc `Loại bỏ` (bỏ phần agent làm thừa hoặc sai). Ghi chú nói đã sửa gì, bỏ gì, vì sao.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | `32d8529` | `Agent` | `node --test test/helpers.test.js` và `node scripts/try.js books` | `helpers.test.js` 5/5 pass (mã thoát 0); `try.js books` in USAGE (mã thoát 1) | `Giữ` | Đã đọc `src/helpers.js` (68 dòng) và `test/helpers.test.js`; `git status` không đụng `data/`. |
| Task 2 | `1d1af92` | `Agent` | `node --test test/books.test.js`, `node scripts/try.js books`, `node --test test/contract.test.js` | `books.test.js` 2/2 pass; `try.js books` in đủ 8 dòng S01..S08 (mã thoát 0); `contract.test.js` 4/18 pass | `Giữ` | Đã đọc diff `src/app.js` và `src/commands/books.js`; dùng `readData` và `formatBookLine` đúng quy ước. |
| Task 3 | `228cae6` | `Agent` | `node --test test/borrow.test.js`, `node scripts/try.js borrow " s03 " " bd05 "`, `node scripts/try.js borrow S02 BD05 + books`, `node --test test/contract.test.js` | `borrow.test.js` 5/5 pass; toàn bộ lệnh `try.js borrow` đúng tiêu chí 2–11; `contract.test.js` 12/18 pass | `Giữ` | Đã đọc diff `src/commands/borrow.js`; kiểm đúng thứ tự lỗi 1→6, giữ nguyên chữ gõ ở lỗi `Không có ...` và bảo toàn dữ liệu khi lỗi. |
| Task 4 | `53365d7` | `Agent` | `node --test test/return.test.js`, `node scripts/try.js return pm008`, `node scripts/try.js return PM003`, `node --test test/contract.test.js` | `return.test.js` 4/4 pass; `pm008` trả đúng ngày hạn không tính trễ, `PM003` trễ 8 ngày; `contract.test.js` 16/18 pass | `Giữ` | Đã đọc diff `src/commands/return.js` và `src/app.js`; dùng `today()`, `daysBetween()`, `formatDate()` đúng `AGENTS.md`. |
| Task 5 | `3c3c058` | `Agent` | `node --test test/overdue.test.js`, `node scripts/try.js overdue`, `node scripts/try.js return PM003 + return PM009 + overdue`, `npm test` | `overdue.test.js` 3/3 pass; `overdue` in `PM003`, `PM009`; `npm test` 37/37 pass (18/18 hợp đồng); với `TODAY=2026-12-23` ra 4 phiếu | `Giữ` | Đã đọc diff `src/commands/overdue.js` và thử thêm `TODAY=2026-12-23` thấy gồm cả `PM008` (trễ 5 ngày) và `PM002` (trễ 1 ngày). |
| Task 6 | `b849f47` | `Agent` | `node scripts/try.js search "  du   lieu  "`, `node --test test/search.test.js`, `npm test` | Trước sửa: `"  du   lieu  "` trả `Không tìm thấy sách phù hợp`; sau sửa: trả `S02`, `S04`, `search.test.js` 4/4 pass, `npm test` 41/41 pass | `Sửa` | Đọc diff `src/commands/search.js` thấy `.trim()` không gộp nhiều dấu cách giữa từ khóa nên tự sửa thêm `.replace(/\s+/g, ' ')` và bổ sung test; `AGENTS.md` còn 26 dòng (<= 60). |

## 4. Yêu cầu đã gửi

Chép nguyên văn từng lượt đã gửi, mỗi lượt một mục `### Lượt n`.

### Lượt 1

```text
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Ngọc: "Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/library.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.
```

### Lượt 2

```text
Chọn B, tìm trong cả tên sách và tác giả. Nhiều bạn hay hỏi kiểu "có sách nào về mạng không" hoặc "có sách của thầy Hùng không", chị chỉ cần gõ một chữ là ra ngay.
```

### Lượt 3

```text
Chọn A: hiện tất cả sách khớp theo thứ tự books.json, giữ định dạng như lệnh books (kể cả còn 0/1) để chị Ngọc trả lời ngay là còn hay hết, không cần sắp xếp cầu kỳ.
```

### Lượt 4

```text
Chọn A: không phân biệt hoa thường, bỏ dấu tiếng Việt (kể cả đ sang d) và nối các từ khóa bằng dấu cách, vì nhiều bạn hay gõ không dấu, chữ thường.
```

### Lượt 5

```text
Chọn A, đặt tên lệnh là search <từ khóa> cho đồng bộ tiếng Anh với bốn lệnh của hợp đồng.
```

### Lượt 6

```text
Chọn A, in "Không tìm thấy sách phù hợp" qua console.log với mã thoát 0 khi không có sách nào khớp, đồng bộ với lệnh overdue.
```

### Lượt 7

```text
Chọn Cách 2. Thiết kế đúng rồi, không sai hay thiếu gì. Bạn ghi spec vào docs/specs/library.md theo đúng cấu trúc đã dặn ở lượt 1 nhé.
```

### Lượt 8

```text
Lập plan cho spec đã duyệt docs/specs/library.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/library.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/library.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.
```

### Lượt 9

```text
Còn lỗi: tiêu đề Task 5 ("Lệnh `overdue` và vượt qua toàn bộ 18 ca test hợp đồng") có cụm "toàn bộ", mô tả Task 3 có cụm "thứ tự kiểm tra" dễ nhầm với kiểm mơ hồ, và Task 6 chưa có bước thêm lệnh mới `node scripts/try.js search du lieu` vào mục Lệnh của AGENTS.md. Sửa đúng các chỗ đó trong docs/plans/library.md, không làm thêm việc khác.
```

### Lượt 10

```text
Làm Task 1 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 11

```text
Làm Task 2 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 12

```text
Làm Task 3 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 13

```text
Làm Task 4 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 14

```text
Làm Task 5 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 15

```text
Làm Task 6 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```
