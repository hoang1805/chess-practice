import { Lesson } from "@/types/lesson";

export const MINDSET_LESSONS: Lesson[] = [
  {
    id: "quy-trinh-moi-nuoc",
    course: "mindset",
    title: "Quy trình trước mỗi nước đi",
    sections: [
      {
        text: "Phần lớn ván cờ ở trình độ mới chơi quyết định bởi quân bị treo và đòn chiến thuật bị bỏ lỡ. Trước mỗi nước, hãy tự hỏi theo thứ tự: (1) Đối thủ vừa đi gì, họ đang đe dọa gì? (2) Có nước chiếu nào không? (3) Có quân nào ăn được không? (4) Có đe dọa nào tạo được không?",
      },
      {
        text: "Sau khi chọn được nước, kiểm tra lần cuối: “Đi nước này rồi, quân nào của mình bị treo? Đối thủ có nước chiếu hay ăn quân nào không?” Bước này mất vài giây nhưng cứu được rất nhiều ván.",
      },
      {
        text: "Bài tập: Đen vừa đưa Hậu ra h4. Hãy áp dụng quy trình: có quân nào ăn được không?",
        exercise: {
          fen: "rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
          solution: ["f3h4"],
          goal: "winMaterial",
          minGain: 8,
          prompt: "Trắng đi: tìm quân treo",
        },
      },
    ],
  },
  {
    id: "nguyen-tac-khai-cuoc",
    course: "mindset",
    title: "Nguyên tắc khai cuộc",
    sections: [
      {
        text: "1. Chiếm trung tâm bằng Tốt (e4, d4 hoặc e5, d5). 2. Phát triển Mã và Tượng trước, Mã thường ra trước Tượng. 3. Nhập thành sớm. 4. Không đi một quân hai lần nếu không cần. 5. Không đưa Hậu ra quá sớm. 6. Nối hai Xe với nhau (dọn hết quân ở hàng cuối).",
        fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5",
      },
      {
        text: "Thế cờ trên: cả hai bên đã phát triển Mã và Tượng, chuẩn bị nhập thành. Đây là kiểu khai cuộc lành mạnh.",
      },
    ],
  },
  {
    id: "lap-ke-hoach",
    course: "mindset",
    title: "Lập kế hoạch ở trung cuộc",
    sections: [
      {
        text: "Khi không có đòn chiến thuật, hãy tìm điểm yếu và cải thiện quân kém nhất. Câu hỏi gợi ý: Quân nào của mình đang đứng kém nhất? Xe đã ở cột mở chưa? Đối thủ có Tốt yếu (Tốt cô lập, Tốt đôi) hay ô yếu không?",
      },
      {
        text: "Đổi quân khi đang hơn quân. Tránh đổi quân khi đang thua quân. Khi hơn quân, hãy đơn giản hóa thế cờ thay vì cố gắng tìm đòn đẹp.",
      },
    ],
  },
  {
    id: "quan-ly-thoi-gian",
    course: "mindset",
    title: "Quản lý thời gian và tâm lý",
    sections: [
      {
        text: "Với ván 10 phút, khoảng 40 nước, mỗi nước trung bình có 15 giây. Đi nhanh ở khai cuộc quen thuộc, dành thời gian cho những thế cờ có chiếu, ăn quân hoặc thay đổi lớn.",
      },
      {
        text: "Đừng bỏ cuộc tinh thần sau một sai lầm: ở trình độ mới chơi, đối thủ cũng thường sai lại. Hãy chơi tiếp thật cẩn thận. Thua thì xem lại ván bằng phần phân tích để tìm ra nước sai, đó là cách tiến bộ nhanh nhất.",
      },
      {
        text: "Khi bị dồn ép: phòng thủ chắc trước, tìm cơ hội phản công sau. Khi đang thắng: kiểm tra kỹ các nước chiếu và ăn quân của đối phương, vì đây là lúc dễ chủ quan nhất.",
      },
    ],
  },
];
