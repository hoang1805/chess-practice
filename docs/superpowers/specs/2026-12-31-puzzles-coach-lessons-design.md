# Giải thế cờ, đọc ý đồ đối thủ, khóa tính chất quân

**Vì sao:** người học muốn hiểu quân nào làm được gì, ra quân thế nào, đối thủ đang định làm gì, và có thế cờ để luyện.

## Đã cân nhắc
- **Nội dung khóa học:** chép khóa miễn phí trên mạng (không được: miễn phí để đọc không có nghĩa là được chép) hay tự viết. Chọn tự viết, mọi bài tập do Stockfish kiểm.
- **Thế cờ:** lấy trực tuyến từ API Lichess (cần mạng) hay đóng gói sẵn. Chọn đóng gói 1.300 bài từ dữ liệu công cộng (CC0) của Lichess để chạy offline. Tạo lại bằng `scripts/gen-puzzles.mjs`.
- **Ý đồ đối thủ:** đoán từ hình dạng nước đi, hay hỏi engine "nếu tôi bỏ lượt thì họ đi gì". Chọn cách sau: đúng cả với đe dọa gián tiếp.

## Thiết kế
- `/puzzles`: chủ đề, "Làm lại bài sai", điểm riêng (Glicko, thang Lichess, bắt đầu 800). Chỉ lần thử đầu tính điểm; dùng gợi ý tính là chưa giải được. Lưu trên máy.
- `opponentIntent()`: so điểm hiện tại với điểm khi bỏ lượt (độ sâu 12). Chênh từ 150 centipawn mới gọi là đe dọa. Thứ tự: bạn có chiếu hết, đang bị chiếu, vừa bị ăn quân, quân đối thủ treo, đe dọa, nước thường.
- Khung huấn luyện viên có thêm dòng thứ ba cố định cho ý đồ; chạm mới hiện cách giải quyết và mũi tên đỏ. Chỉ có ở chế độ Luyện tập, chạy sau khi đã chấm xong nước của bạn.
- Khóa "Tính chất quân & triển khai": 9 bài; mỗi bài dẫn sang thế cờ cùng chủ đề.
