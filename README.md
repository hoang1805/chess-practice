# Luyện Cờ Vua (chess-practice)

App luyện cờ vua cá nhân, chạy như một app trên điện thoại mà không cần lên store:
học luật chơi, khai cuộc, tư duy; đánh với bot có elo cố định (giống người thật, dùng Maia);
giải thích từng nước bằng tiếng Việt; theo dõi elo của bạn (quy đổi theo thang chess.com).

Địa chỉ: https://hoang1805.github.io/chess-practice/

## Cài lên điện thoại

- **iPhone:** mở địa chỉ trên bằng Safari → nút Chia sẻ → "Thêm vào MH chính".
- **Android:** mở bằng Chrome → menu ⋮ → "Cài đặt ứng dụng" (hoặc "Thêm vào màn hình chính").

Mở app một lần khi có mạng để tải dữ liệu (khoảng 45 MB). Sau đó app chạy được khi không có mạng.

## Phát triển

```bash
npm ci
npm run dev    # http://localhost:3000/chess-practice
npm test
npm run build  # xuất trang tĩnh vào out/
```

Mỗi lần push lên `main` (hoặc `feat/chess-app`), GitHub Actions tự build và deploy lên GitHub Pages.

## Ghi công và giấy phép

Dựa trên [Chesskit](https://github.com/GuillaumeSD/Chesskit) của GuillaumeSD
(commit `9622d502ab9fc84fc1486e22310a7df229a37e93`), giấy phép GNU AGPL-3.0.
Toàn bộ dự án này cũng theo giấy phép AGPL-3.0 (xem `LICENCE`).

Engine: [Stockfish](https://stockfishchess.org) (GPL-3.0), [Maia3 / maia3-js](https://huggingface.co/cemoss17/maia3-onnx) (MIT).
Quy đổi elo Lichess ↔ chess.com theo bài viết của lucb3 trên Lichess blog.
