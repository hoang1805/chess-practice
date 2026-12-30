import { Lesson } from "@/types/lesson";

export const ENDGAME_LESSONS: Lesson[] = [
  {
    id: "hau-chieu-het",
    course: "endgame",
    title: "Vua + Hậu chiếu hết Vua",
    practice: "mateIn1",
    sections: [
      {
        text: "Cách làm: dùng Hậu thu hẹp vùng đi của Vua đối phương (đi Hậu cách Vua đối phương một nước Mã), đẩy nó dần ra mép bàn. Sau đó đưa Vua mình lại gần và chiếu hết. Cẩn thận: đừng để đối phương hết nước đi (hòa)!",
        fen: "8/8/8/4k3/8/8/8/3QK3 w - - 0 1",
      },
      {
        text: "Bài tập: Vua đen đã bị dồn vào góc. Chiếu hết trong 1 nước.",
        exercise: {
          fen: "7k/8/6K1/8/8/8/8/1Q6 w - - 0 1",
          solution: ["b1b8"],
          goal: "mate",
          mateIn: 1,
          prompt: "Chiếu hết trong 1 nước",
        },
      },
    ],
  },
  {
    id: "xe-chieu-het",
    course: "endgame",
    title: "Vua + Xe chiếu hết Vua",
    practice: "mateIn2",
    sections: [
      {
        text: "Xe cắt Vua đối phương theo hàng hoặc cột, Vua mình tiến lại đối mặt Vua đối phương (hai Vua cách nhau một ô), rồi Xe chiếu theo hàng ngang hoặc cột dọc để đẩy nó lùi dần về mép bàn.",
        fen: "8/8/8/3k4/8/8/8/R3K3 w - - 0 1",
      },
      {
        text: "Bài tập: hai Vua đã đối mặt. Chiếu hết trong 1 nước.",
        exercise: {
          fen: "6k1/8/6K1/8/8/8/8/R7 w - - 0 1",
          solution: ["a1a8"],
          goal: "mate",
          mateIn: 1,
          prompt: "Chiếu hết trong 1 nước",
        },
      },
    ],
  },
  {
    id: "doi-vua",
    course: "endgame",
    title: "Thế đối Vua",
    sections: [
      {
        text: "Đối Vua: hai Vua đứng đối diện, cách nhau đúng một ô, và đến lượt đối phương đi. Bên “giữ thế đối” buộc Vua kia phải nhường đường. Đây là chìa khóa của tàn cuộc Tốt.",
        fen: "8/8/4k3/8/4K3/4P3/8/8 b - - 0 1",
        claim: "whiteWins",
      },
      {
        text: "Trong thế trên, đến lượt Đen đi và Trắng đang giữ thế đối. Vua đen buộc phải tránh sang bên, Vua trắng tiến lên trước Tốt và Tốt sẽ phong cấp. Quy tắc dễ nhớ: Vua đi trước dẫn đường cho Tốt.",
      },
    ],
  },
  {
    id: "tot-thong",
    course: "endgame",
    title: "Tốt thông và quy tắc ô vuông",
    practice: "promotion",
    sections: [
      {
        text: "Tốt thông là Tốt không còn Tốt đối phương nào chặn ở phía trước hoặc ở hai cột bên cạnh. Tốt thông càng tiến xa càng nguy hiểm, nên hãy đẩy nó lên!",
      },
      {
        text: "Quy tắc ô vuông: vẽ một hình vuông có một cạnh là đường đi của Tốt, từ ô Tốt đang đứng tới ô phong cấp (tính cả hai ô). Nếu Vua đối phương bước được vào hình vuông đó (khi đến lượt nó) thì đuổi kịp Tốt. Nếu không, Tốt sẽ phong cấp.",
        fen: "8/8/8/8/P7/8/8/5k1K b - - 0 1",
        claim: "whiteWins",
      },
      {
        text: "Ở đây cạnh hình vuông là a4–a8 (5 ô), nên hình vuông là a4–e4–e8–a8. Vua đen ở f1, dù đến lượt đi, chỉ tới được e2, vẫn ngoài hình vuông, nên Tốt sẽ phong cấp.",
      },
    ],
  },
];
