# Thiết kế: App luyện cờ vua cá nhân (chess-practice)

Ngày: 2026-12-05 · Repo: https://github.com/hoang1805/chess-practice (hiện đang trống)

## 1. Mục đích và lý do

Huy đang muốn học cờ vua một cách bài bản, gần như từ đầu. Huy cần một app chỉ để mình dùng, cài được trên cả iPhone và Android, không phát hành lên store. App phải có:

- Hướng dẫn luật chơi, các khai cuộc và cách tư duy khi chơi.
- Bot để luyện tập, mỗi bot có một mức elo cố định.
- Giải thích chi tiết từng nước đi.
- Phần đánh giá để biết mình đang ở khoảng elo nào.

Huy muốn chất lượng tốt nhất có thể, nên dựa trên mã nguồn mở đã có sẵn thay vì tự làm lại từ đầu.

## 2. Mục tiêu, không làm, tránh làm

**Mục tiêu**
- Một web app cài ra màn hình chính (PWA), chạy offline hoàn toàn sau lần mở đầu tiên, dùng được trên iOS Safari và Android Chrome.
- Bot có elo cố định từ mức người mới đến mức mạnh, đánh giống người thật.
- Mọi lời giải thích nước đi đều dựa trên kết quả phân tích của engine, viết bằng tiếng Việt.
- Có bài học tiếng Việt về luật chơi, khai cuộc và tư duy, kèm bàn cờ tương tác.
- Có elo cá nhân thay đổi theo kết quả đánh với bot, kèm biểu đồ tiến bộ.

**Không làm (bản đầu)**
- Không phát hành lên App Store hay Play Store, không làm app native.
- Không có tài khoản, không đồng bộ, không có server: dữ liệu nằm trên máy.
- Không chơi online với người khác.
- Không dùng AI (LLM) để giải thích. Có thể thêm nút "hỏi AI" sau.
- Không có kho puzzle (kho puzzle của Lichess không tải được trong môi trường build hiện tại). Có thể thêm sau.

**Tránh làm** (vẫn coi là thất bại dù chạy được)
- Giải thích sai cờ, hoặc nói những điều engine không xác nhận. Dạy sai còn tệ hơn không dạy.
- Bot đánh kiểu máy: chơi chính xác tuyệt đối rồi đột nhiên hớ một nước vô lý.
- App hỏng khi không có mạng, hoặc mất lịch sử ván đấu và elo.
- Nội dung bài học có thế cờ hoặc biến không hợp lệ.

## 3. Ràng buộc

- Máy làm việc của Huy chạy Windows, không có Mac, nên không build được app iOS native. Web app là con đường khả thi duy nhất để có app trên iPhone mà không cần store.
- Toàn bộ engine phải chạy trong trình duyệt trên điện thoại. Không có server, không gọi API ngoài.
- Repo đang để public, nên host miễn phí được bằng GitHub Pages. GitHub Pages không cho đặt header COOP/COEP, nên không dùng được bản engine đa luồng (cần SharedArrayBuffer). Chỉ dùng bản đơn luồng.
- Giấy phép: Chesskit dùng AGPL-3.0, Maia3 (maia3-js) dùng MIT. Repo này phải giữ AGPL-3.0 và ghi công Chesskit.
- Máy chính để chạy: iPhone XS Max (chip A12, lên được tối đa iOS 18). Phải chạy mượt trên máy này. Mọi giới hạn về tốc độ đều đo trên chính máy này.
- Dung lượng tải lần đầu khoảng 45 MB: Stockfish 18 lite đơn luồng khoảng 7 MB, model Maia3 5m khoảng 22 MB, file wasm của onnxruntime-web khoảng 15 MB. Sau đó toàn bộ được cache để chạy offline.

## 4. Các hướng đã cân nhắc

| Hướng | Ưu | Nhược |
|---|---|---|
| **A. Lấy Chesskit làm nền, thêm bot Maia3 (đã chọn)** | Chesskit có sẵn bàn cờ, Stockfish WASM, chơi với máy, review kiểu chess.com (phân loại nước đi, độ chính xác, ước lượng elo từng ván), lưu ván trong IndexedDB, xuất tĩnh (`output: "export"`). Maia3 có một model duy nhất nhận elo dạng số liên tục. | Giao diện gốc bằng tiếng Anh. Phải gỡ Sentry, Firebase, AWS CDK. |
| B. Lấy Maia Platform làm nền | Đã tích hợp sẵn Maia và Stockfish trong trình duyệt. | Gọi API server (`/api/v1/`), nên không chạy offline được. Không thấy có review ván. |
| C. Tự viết từ đầu | Gọn, làm đúng ý. | Phải làm lại bàn cờ, engine và review: tốn công nhiều mà chất lượng thấp hơn. |
| D. Chỉ dùng Stockfish làm bot | Đơn giản. | `UCI_Elo` của Stockfish thấp nhất chỉ 1320 và được hiệu chỉnh bằng engine đấu engine, nên bot đánh kiểu máy. Vi phạm "tránh làm". |

Huy đã chọn A.

**Kết quả thử Maia3 (model 5m, chạy bằng onnxruntime-web trên Node).** Bot phản ứng đúng theo elo, kể cả ở mức rất thấp:
- Thế chiếu hết hàng cuối (Re8#): xác suất đi đúng là 0.47 ở mức 400, 0.70 ở mức 700, khoảng 0.78 từ 1300 trở lên.
- Thế phòng thủ Scholar's mate: ở mức 400, nước được chọn nhiều nhất là Nf6 (0.23), tức là thua ngay. Từ 700 trở lên, nước nhiều nhất là g6 (đúng).
- Mỗi lần dự đoán mất khoảng 200–280 ms trên CPU máy chủ.

Như vậy dùng Maia3 cho các bot từ 400 trở lên là hợp lý, không cần Stockfish giảm sức cho mức thấp. Còn phải đo lại tốc độ trên điện thoại thật.

## 5. Phần cách làm đã chốt

### 5.1 Nền tảng
- Đưa mã nguồn Chesskit (commit `9622d502ab9fc84fc1486e22310a7df229a37e93`) vào repo, giữ file LICENCE (AGPL-3.0), ghi công trong README.
- Gỡ Sentry, Firebase, AWS CDK, thư mục docker và mọi biến môi trường liên quan.
- Chỉ giữ engine Stockfish 18 lite đơn luồng, xóa các bản engine khác (thư mục engines hiện nặng 384 MB).
- Build tĩnh, deploy lên GitHub Pages bằng GitHub Actions. Địa chỉ: `https://hoang1805.github.io/chess-practice/` (cần đặt `basePath`).

### 5.2 PWA và offline
- Sửa manifest: tên app, icon, `start_url` và `scope` theo basePath.
- Thêm các meta tag cho iOS.
- Service worker cache trước toàn bộ file tĩnh, engine, model Maia và wasm của ORT. Khi chưa tải xong lần đầu, hiển thị tiến độ tải.
- Dữ liệu (ván đấu, elo, tiến độ bài học) lưu trong IndexedDB/localStorage.

### 5.3 Bot với elo cố định (hiển thị theo thang chess.com)
- Huy quen nhìn elo chess.com, nên mọi con số hiển thị trong app đều theo thang chess.com, có dấu "~" vì đây là quy đổi xấp xỉ.
- Maia được huấn luyện trên ván cờ Lichess, nên bên trong app tính theo thang Lichess. Hai thang được quy đổi qua lại bằng đa thức từ bài "Converting Chess.com to Lichess ratings: a new data-driven method" (lucb3, Lichess blog). Bài này dựa trên dữ liệu ván rapid 10+0 và có sẵn hàm JS cho cả hai chiều. Kiểm tra nhanh: Lichess 1000 ≈ chess.com 618, Lichess 1600 ≈ 1323, Lichess 2000 ≈ 1875.
- Đường cong quy đổi không đáng tin ở mức Lichess dưới khoảng 800: ví dụ Lichess 400 cho ra 168, còn 600 cho ra 222, khoảng cách bị nén lại bất thường. Vì vậy dưới mức đó app chỉ hiện "dưới ~400".
- Danh sách bot cố định theo elo chess.com:
  - ~200: Maia, selfElo 550.
  - ~400 đến ~2000, bước 200: Maia, selfElo quy đổi lần lượt là 800, 979, 1165, 1352, 1518, 1659, 1793, 1938, 2100.
  - ~2200 và ~2500: Stockfish `UCI_Elo` 2200 và 2500, ghi chú "elo xấp xỉ" vì Stockfish dùng cách hiệu chỉnh khác.
- Maia3 chạy trong web worker, dùng `selfElo` theo bảng trên và lấy mẫu theo xác suất (temperature > 0) để bot đánh đa dạng như người.

### 5.4 Hai chế độ chơi
- **Luyện tập:** sau mỗi nước của người chơi, Stockfish đánh giá và hiển thị ngay nhãn phân loại kèm giải thích tiếng Việt. Có nút gợi ý và đi lại. Ván luyện tập không tính elo.
- **Tính điểm:** không có gợi ý, không đi lại, không có phản hồi trong lúc đánh. Có đồng hồ, mặc định 10 phút mỗi bên (cùng loại rapid 10+0 với dữ liệu quy đổi elo). Người chơi chọn được thời gian (3, 5, 10, 15, 30 phút) và số giây cộng thêm mỗi nước (mặc định 0). Hết giờ thì thua. Đồng hồ của bot cũng chạy: thời gian bot nghĩ được tính vào đồng hồ của bot, kèm một độ trễ ngắn cho giống người. Kết thúc ván thì cập nhật elo và mở phần review.
- Ván luyện tập và các bài học không có đồng hồ.

### 5.5 Review và giải thích từng nước
- Dùng review sẵn có của Chesskit (phân loại nước, độ chính xác, biểu đồ, ước lượng elo theo ván), Việt hóa phần này.
- Thêm bộ sinh lời giải thích tiếng Việt cho từng nước, chỉ dựa trên dữ liệu engine và luật cờ (chess.js):
  - Nhãn phân loại và mức giảm cơ hội thắng.
  - Nước tốt nhất, kèm vài nước đầu của biến chính.
  - Bỏ lỡ chiếu hết, hoặc để đối thủ chiếu hết.
  - Chênh lệch quân sau biến chính (mất hay được quân gì).
  - Quân bị treo: bị tấn công mà không được bảo vệ, sau nước vừa đi.
  - Bỏ lỡ cơ hội ăn quân hoặc phạt lỗi của đối thủ.
- Nếu dữ liệu không đủ chắc để kết luận thì chỉ nói nhãn và nước tốt hơn, không suy diễn thêm.

### 5.6 Bài học (tiếng Việt)
- **Luật chơi:** cách đi của từng quân, nhập thành, bắt tốt qua đường, phong cấp, chiếu, chiếu hết, các trường hợp hòa. Có bàn cờ minh họa và bài tập nhỏ đi thử.
- **Nguyên tắc khai cuộc**, và một bộ khai cuộc phổ biến cho cả Trắng và Đen (ví dụ: Ý, Tây Ban Nha, Gambit Hậu, London, Sicilian, Pháp, Caro-Kann, Ấn Độ cổ). Mỗi khai cuộc có biến chính và giải thích từng nước. Có chế độ luyện khai cuộc: người chơi tự đi biến trên bàn cờ, đi sai thì được nhắc.
- **Tư duy:** quy trình trước mỗi nước (chiếu, ăn quân, đe dọa), lập kế hoạch, các đòn chiến thuật cơ bản (ghim, xiên, chĩa đôi, tấn công mở) có thế cờ ví dụ, nguyên tắc tàn cuộc cơ bản, tâm lý khi thi đấu.
- Mọi thế cờ (FEN) và mọi biến trong bài học phải được kiểm tra hợp lệ bằng chess.js trong test tự động.

### 5.7 Đánh giá elo
- Elo cá nhân lưu bên trong theo thang Lichess, hiển thị theo thang chess.com (có dấu ~). Bắt đầu ở ~400 chess.com, tức 800 Lichess. Elo được cập nhật sau mỗi ván tính điểm theo công thức Elo chuẩn, lấy selfElo (thang Lichess) của bot làm elo đối thủ.
- 10 ván đầu là "tạm tính": dùng K lớn để elo hội tụ nhanh, sau đó giảm K.
- Màn hình đánh giá gồm: elo hiện tại, biểu đồ theo thời gian, thành tích với từng bot, và elo ước lượng trung bình từ các ván gần đây (lấy từ phần ước lượng theo ván của Chesskit).
- Gợi ý bot nên đánh tiếp theo, gần với elo hiện tại.

### 5.8 Ngôn ngữ
- Toàn bộ phần mới viết bằng tiếng Việt. Các màn hình chính lấy từ Chesskit (chơi, review, điều hướng) cũng được Việt hóa.

## 5.9 Các quyết định do Claude tự chốt (Huy cần xem lại)

- **Kiểm tra nội dung bài học:** mỗi thế cờ chiến thuật trong bài học phải ghi rõ nước đúng và kết quả mong đợi (ví dụ "được Hậu" hoặc "chiếu hết sau 2 nước"). Test tự động chạy Stockfish để xác nhận rằng nước đó là nước tốt nhất và kết quả đúng như ghi. Biến khai cuộc chỉ lấy theo lý thuyết phổ biến. Phần giải thích từng nước trong khai cuộc chỉ nói ở mức nguyên tắc (phát triển quân, tranh trung tâm, nhập thành), không khẳng định "được tốt" hay "thắng" nếu engine không xác nhận.
- **Bot ~200:** thêm bot này cho người mới bắt đầu từ con số 0. Mức selfElo 550 là ước lượng, không lấy từ đường cong quy đổi.
- **Bot ~2200 và ~2500 (Stockfish):** thang elo của Stockfish khác thang của Maia, nên ghi chú các bot này là "elo xấp xỉ". Elo cá nhân vẫn tính cả ván với các bot này.
- **Ước lượng elo theo ván:** của Chesskit dựa vào elo đối thủ, nên chỉ hiện trong review từng ván như thông tin tham khảo. Con số chính trên màn hình đánh giá là elo tính từ kết quả các ván.
- **Ván tính điểm bỏ dở:** lưu trạng thái sau mỗi nước, kể cả thời gian còn lại. Khi app bị đóng hoặc chuyển xuống nền thì đồng hồ dừng, mở lại thì chơi tiếp. Đây là app cá nhân nên không cần chống gian lận kiểu này. Ván bị tính thua khi hết giờ hoặc khi người chơi đầu hàng.
- **Độ trễ của bot:** chỉ là cho cảm giác giống người, không mô phỏng cách người thật phân bổ thời gian. Bot Maia không biết đồng hồ đang còn bao nhiêu nên không đi nhanh hơn khi sắp hết giờ.
- **Thứ tự làm:** bước đầu tiên là thử Maia3 và Stockfish trên điện thoại thật qua GitHub Pages. Nếu chậm thì giảm theo thứ tự: trước hết giảm độ sâu Stockfish cho phần phản hồi, sau đó mới chấp nhận để bot nghĩ lâu hơn.

- **Số đo trên iPhone XS Max (2026-12-05):** tải model Maia và lần chạy đầu 4257 ms; Maia mỗi nước 41 ms; Stockfish khởi động 221 ms; độ sâu 10/12/14/16/18 lần lượt 33/90/78/353/671 ms (trung vị). Chọn `PRACTICE_DEPTH = 18`, mức sâu nhất vẫn dưới 1,5 giây mỗi lần phân tích.

## 6. Phần để người build tự quyết

- Cấu trúc thư mục cho phần mới, tên bot, màu sắc và icon.
- Độ sâu hoặc thời gian phân tích của Stockfish trên điện thoại, miễn là phản hồi sau mỗi nước không quá khoảng 2 giây.
- Hệ số K cụ thể và giá trị temperature của Maia.
- Cách làm service worker (tự viết hay dùng thư viện), miễn là offline hoạt động trên iOS Safari.
- Công cụ test, và có giữ các tính năng phụ của Chesskit (nhập ván từ chess.com/lichess, trang database) hay không.
