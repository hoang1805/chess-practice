import { Lesson } from "@/types/lesson";

export const TACTICS_LESSONS: Lesson[] = [
  {
    id: "chia-doi",
    course: "tactics",
    title: "Chĩa đôi",
    practice: "fork",
    sections: [
      {
        text: "Chĩa đôi là khi một quân tấn công cùng lúc hai quân của đối phương. Đối phương chỉ cứu được một quân. Mã là quân chĩa đôi giỏi nhất vì đường đi khó đoán.",
      },
      {
        text: "Bài tập 1: tìm nước Mã chiếu Vua và đồng thời tấn công Xe.",
        exercise: {
          fen: "r3k3/pp4pp/8/1N6/8/8/PP4PP/4K3 w - - 0 1",
          solution: ["b5c7", "e8d7", "c7a8"],
          goal: "winMaterial",
          minGain: 5,
          prompt: "Trắng đi: chĩa đôi Vua và Xe",
        },
      },
      {
        text: "Bài tập 2: lần này mục tiêu là Hậu đen.",
        exercise: {
          fen: "4k3/pq3ppp/8/8/4N3/8/PP3PPP/6K1 w - - 0 1",
          solution: ["e4d6", "e8e7", "d6b7"],
          goal: "winMaterial",
          minGain: 9,
          prompt: "Trắng đi: chĩa đôi Vua và Hậu",
        },
      },
    ],
  },
  {
    id: "ghim",
    course: "tactics",
    title: "Đòn ghim",
    practice: "pin",
    sections: [
      {
        text: "Ghim là khi một quân không thể (hoặc không nên) di chuyển, vì nếu nó đi thì quân quý hơn ở phía sau sẽ bị ăn. Nếu quân phía sau là Vua thì quân bị ghim không được phép đi.",
      },
      {
        text: "Bài tập 1: ghim Hậu đen vào Vua trên cột e. Xe của bạn được Vua bảo vệ, nên nếu Hậu ăn Xe thì bạn ăn lại Hậu.",
        exercise: {
          fen: "4k3/pp3ppp/8/8/4q3/1N6/PPP2KPP/R7 w - - 0 1",
          solution: ["a1e1"],
          goal: "winMaterial",
          minGain: 3,
          prompt: "Trắng đi: ghim Hậu đen",
        },
      },
      {
        text: "Bài tập 2: dùng Tượng ghim Hậu vào Vua. Tốt a4 sẽ bảo vệ Tượng.",
        exercise: {
          fen: "4k3/pp1q1ppp/8/8/P7/2N5/1P3PPP/5BK1 w - - 0 1",
          solution: ["f1b5"],
          goal: "winMaterial",
          minGain: 5,
          prompt: "Trắng đi: ghim Hậu đen bằng Tượng",
        },
      },
    ],
  },
  {
    id: "xien",
    course: "tactics",
    title: "Đòn xiên",
    practice: "skewer",
    sections: [
      {
        text: "Xiên giống ghim nhưng ngược lại: quân quý hơn đứng phía trước. Khi nó tránh đi, quân phía sau bị ăn. Đòn xiên hay gặp nhất là chiếu Vua để ăn quân đứng sau Vua.",
      },
      {
        text: "Bài tập 1: chiếu Vua theo hàng ngang để ăn Hậu đứng sau.",
        exercise: {
          fen: "8/8/8/8/q3k3/8/8/4K2R w - - 0 1",
          solution: ["h1h4", "e4d5", "h4a4"],
          goal: "winMaterial",
          minGain: 9,
          prompt: "Trắng đi: xiên Vua và Hậu",
        },
      },
      {
        text: "Bài tập 2: Tượng chiếu Vua theo đường chéo để ăn Xe ở g8.",
        exercise: {
          fen: "6r1/p7/8/3k4/8/8/5PPP/3BK3 w - - 0 1",
          solution: ["d1b3", "d5d6", "b3g8"],
          goal: "winMaterial",
          minGain: 5,
          prompt: "Trắng đi: xiên Vua và Xe",
        },
      },
    ],
  },
  {
    id: "tan-cong-mo",
    course: "tactics",
    title: "Tấn công mở",
    practice: "discoveredAttack",
    sections: [
      {
        text: "Tấn công mở: một quân di chuyển để mở đường cho quân khác phía sau tấn công. Nếu quân phía sau chiếu Vua (chiếu mở), quân vừa di chuyển gần như được tự do ăn bất cứ thứ gì.",
      },
      {
        text: "Bài tập 1: Tượng đang chắn Xe e1. Hãy để Tượng ăn Hậu, đồng thời Xe chiếu Vua.",
        exercise: {
          fen: "4k3/1q3ppp/8/8/4B3/8/5PPP/4R1K1 w - - 0 1",
          solution: ["e4b7"],
          goal: "winMaterial",
          minGain: 9,
          prompt: "Trắng đi: chiếu mở",
        },
      },
      {
        text: "Bài tập 2: Mã chắn Xe d1. Tìm nước Mã vừa chiếu đôi vừa tấn công Hậu.",
        exercise: {
          fen: "3k4/pp3ppp/8/8/1q1N4/8/PP3PPP/3R2K1 w - - 0 1",
          solution: ["d4c6", "d8c7", "c6b4"],
          goal: "winMaterial",
          minGain: 9,
          prompt: "Trắng đi: chiếu đôi",
        },
      },
    ],
  },
  {
    id: "hang-cuoi",
    course: "tactics",
    title: "Chiếu hết hàng cuối",
    practice: "backRankMate",
    sections: [
      {
        text: "Khi Vua nằm sau ba Tốt chưa đi, hàng cuối là điểm yếu: một Xe hoặc Hậu đi tới hàng cuối có thể chiếu hết. Cách phòng ngừa: đẩy một Tốt (ví dụ h3 hoặc h6) để Vua có “cửa sổ” thoát.",
      },
      {
        text: "Bài tập 1: chiếu hết trong 1 nước bằng Hậu.",
        exercise: {
          fen: "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1",
          solution: ["b1b8"],
          goal: "mate",
          mateIn: 1,
          prompt: "Chiếu hết trong 1 nước",
        },
      },
      {
        text: "Bài tập 2: Xe đen đang giữ hàng cuối. Hai Xe chồng nhau của bạn mạnh hơn: chiếu hết trong 2 nước.",
        exercise: {
          fen: "1r4k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1",
          solution: ["d2d8", "b8d8", "d1d8"],
          goal: "mate",
          mateIn: 2,
          prompt: "Chiếu hết trong 2 nước",
        },
      },
    ],
  },
];
