import { Lesson } from "@/types/lesson";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export const RULES_LESSONS: Lesson[] = [
  {
    id: "ban-co",
    course: "rules",
    title: "Bàn cờ và cách bày quân",
    sections: [
      {
        text: "Bàn cờ có 64 ô, 8 hàng ngang (đánh số 1–8) và 8 cột dọc (chữ a–h). Mỗi ô có tên riêng, ví dụ e4 là cột e, hàng 4. Khi bày bàn, ô góc dưới bên phải của mỗi người phải là ô trắng.",
        fen: START,
      },
      {
        text: "Mỗi bên có 16 quân: 8 Tốt, 2 Xe, 2 Mã, 2 Tượng, 1 Hậu, 1 Vua. Hậu đứng ở ô cùng màu với nó (Hậu trắng ở d1 ô trắng, Hậu đen ở d8 ô đen). Bên Trắng luôn đi trước.",
        fen: START,
      },
      {
        text: "Mục tiêu của ván cờ là chiếu hết Vua đối phương: Vua bị tấn công mà không có cách nào thoát.",
      },
      {
        text: "Bài tập: Trắng đi trước. Hãy đẩy Tốt e lên hai ô (từ e2 tới e4), nước mở đầu phổ biến nhất.",
        exercise: {
          fen: START,
          solution: ["e2e4"],
          prompt: "Đẩy Tốt e2 lên e4",
        },
      },
    ],
  },
  {
    id: "ky-hieu",
    course: "rules",
    title: "Cách đọc ký hiệu nước đi",
    sections: [
      {
        text: "Mỗi ô có tên = cột + hàng. Cột ghi chữ a → h (trái sang phải, nhìn từ phía Trắng), hàng ghi số 1 → 8 (từ phía Trắng lên). Ví dụ e4 là cột e, hàng 4. Chữ và số in ở mép bàn cờ để bạn dò.",
        fen: START,
        arrows: [["e2", "e4"]],
      },
      {
        text: "Chữ cái đầu cho biết quân nào đi (viết tắt tiếng Anh): K = Vua, Q = Hậu, R = Xe, B = Tượng, N = Mã. Tốt không có chữ cái: chỉ ghi ô đến. Vì vậy “e4” nghĩa là Tốt đi tới e4, còn “Nf3” nghĩa là Mã đi tới f3.",
      },
      {
        text: "Bài tập: app ghi ký hiệu, bạn đi đúng nước đó trên bàn cờ.",
        exercise: {
          fen: START,
          solution: ["e2e4"],
          prompt: "Đi nước: e4 (Tốt tới e4)",
        },
      },
      {
        text: "Mã viết là N.",
        exercise: { fen: START, solution: ["g1f3"], prompt: "Đi nước: Nf3" },
      },
      {
        text: "Chữ “x” nghĩa là ăn quân. Khi Tốt ăn, ghi thêm cột mà Tốt đang đứng: “exd5” = Tốt cột e ăn quân ở d5.",
        exercise: {
          fen: "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
          solution: ["e4d5"],
          prompt: "Đi nước: exd5",
        },
      },
      {
        text: "Dấu “+” nghĩa là nước đó chiếu Vua. “Bb5+” = Tượng đi tới b5 và chiếu.",
        exercise: {
          fen: "rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3",
          solution: ["f1b5"],
          prompt: "Đi nước: Bb5+",
        },
      },
      {
        text: "“O-O” là nhập thành cánh Vua (phía phải), “O-O-O” là nhập thành cánh Hậu (phía trái). Bạn kéo Vua sang 2 ô, hoặc kéo Vua lên Xe đều được.",
        exercise: {
          fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
          solution: ["e1g1"],
          prompt: "Đi nước: O-O",
        },
      },
      {
        text: "Khi hai quân cùng loại cùng đi được tới một ô, ghi thêm cột (hoặc hàng) xuất phát để phân biệt. Ở đây cả hai Mã đều tới được d2. “Nbd2” = Mã đang ở cột b đi tới d2.",
        exercise: {
          fen: "rnbqkbnr/pppp1ppp/8/4p3/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 0 3",
          solution: ["b1d2"],
          prompt: "Đi nước: Nbd2",
        },
      },
      {
        text: "“=Q” nghĩa là phong cấp thành Hậu. “e8=Q+” = Tốt đi tới e8, thành Hậu, và chiếu.",
        exercise: {
          fen: "1k6/4P3/8/8/8/8/8/4K3 w - - 0 1",
          solution: ["e7e8q"],
          prompt: "Đi nước: e8=Q+",
        },
      },
      {
        text: "Dấu “#” nghĩa là chiếu hết.",
        exercise: {
          fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
          solution: ["e1e8"],
          goal: "mate",
          mateIn: 1,
          prompt: "Đi nước: Re8#",
        },
      },
      {
        text: "Số thứ tự: “1. e4 e5 2. Nf3” = nước 1 Trắng đi e4, Đen đi e5; nước 2 Trắng đi Nf3. Nước của Đen đứng riêng thì ghi ba chấm: “1... Nf6” = nước 1 của Đen là Mã tới f6. Bài này bạn cầm quân Đen (bàn cờ được lật lại).",
        exercise: {
          fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
          solution: ["g8f6"],
          prompt: "Đi nước: 1... Nf6",
        },
      },
      {
        text: "Đọc thử nhận xét trong app: “Nước tốt hơn: Nxh4, ví dụ Nxh4 d5 exd5” = nên đi Mã ăn quân ở h4, sau đó Đen đẩy Tốt tới d5, rồi Tốt cột e ăn ở d5. “Đánh giá: Trắng hơn khoảng 0.9” = Trắng đang hơn gần bằng 1 Tốt.",
      },
    ],
  },
  {
    id: "tot",
    course: "rules",
    title: "Quân Tốt",
    sections: [
      {
        text: "Tốt đi thẳng về phía trước 1 ô. Ở nước đi đầu tiên của nó, Tốt được chọn đi 1 hoặc 2 ô. Tốt không bao giờ đi lùi.",
        fen: "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1",
        arrows: [["e2", "e4"]],
      },
      {
        text: "Tốt ăn quân theo đường chéo, 1 ô về phía trước. Tốt không ăn được quân đứng ngay trước mặt nó.",
        exercise: {
          fen: "4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1",
          solution: ["e4d5"],
          prompt: "Dùng Tốt e4 ăn Tốt đen ở d5",
        },
      },
      {
        text: "Bắt tốt qua đường: khi Tốt đối phương vừa đi 2 ô và đứng ngay cạnh Tốt của bạn, bạn được ăn nó như thể nó chỉ đi 1 ô. Bạn chỉ được làm vậy ngay ở nước tiếp theo. Ở đây Đen vừa đi d7–d5.",
        exercise: {
          fen: "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1",
          solution: ["e5d6"],
          prompt: "Bắt tốt qua đường: Tốt e5 ăn sang d6",
        },
      },
      {
        text: "Phong cấp: khi Tốt đi tới hàng cuối cùng, nó được đổi thành Hậu, Xe, Tượng hoặc Mã. Hầu như luôn chọn Hậu vì đó là quân mạnh nhất.",
        exercise: {
          fen: "4k3/1P6/8/8/8/8/8/4K3 w - - 0 1",
          solution: ["b7b8q"],
          prompt: "Đưa Tốt b7 lên b8 và phong Hậu",
        },
      },
    ],
  },
  {
    id: "ma",
    course: "rules",
    title: "Quân Mã",
    sections: [
      {
        text: "Mã đi theo hình chữ L: 2 ô theo một hướng rồi 1 ô rẽ ngang (hoặc 1 ô rồi 2 ô). Mã là quân duy nhất nhảy qua được các quân khác. Mỗi lần đi, Mã đổi màu ô đang đứng.",
        fen: "4k3/8/8/8/3N4/8/8/4K3 w - - 0 1",
        arrows: [
          ["d4", "e6"],
          ["d4", "c6"],
          ["d4", "f5"],
          ["d4", "f3"],
          ["d4", "b5"],
          ["d4", "b3"],
          ["d4", "e2"],
          ["d4", "c2"],
        ],
      },
      {
        text: "Mã ở giữa bàn kiểm soát tới 8 ô, còn ở góc chỉ kiểm soát 2 ô. Có câu: “Mã ở mép bàn là Mã buồn.”",
      },
      {
        text: "Bài tập: Xe đen đang đứng ở d4. Hãy dùng Mã ăn nó.",
        exercise: {
          fen: "4k3/8/8/8/3r4/8/2N5/4K3 w - - 0 1",
          solution: ["c2d4"],
          prompt: "Mã c2 ăn Xe d4",
        },
      },
    ],
  },
  {
    id: "tuong",
    course: "rules",
    title: "Quân Tượng",
    sections: [
      {
        text: "Tượng đi chéo, bao nhiêu ô cũng được, nhưng không nhảy qua quân khác. Tượng luôn đứng trên ô cùng một màu suốt ván cờ, nên mỗi bên có một Tượng ô trắng và một Tượng ô đen.",
        fen: "4k3/8/8/8/3B4/8/8/4K3 w - - 0 1",
        arrows: [
          ["d4", "a7"],
          ["d4", "h8"],
          ["d4", "a1"],
          ["d4", "g1"],
        ],
      },
      {
        text: "Bài tập: Xe đen ở g2 đang không được bảo vệ. Hãy dùng Tượng ăn nó.",
        exercise: {
          fen: "4k3/8/8/8/8/8/6r1/4KB2 w - - 0 1",
          solution: ["f1g2"],
          prompt: "Tượng f1 ăn Xe g2",
        },
      },
    ],
  },
  {
    id: "xe",
    course: "rules",
    title: "Quân Xe",
    sections: [
      {
        text: "Xe đi thẳng theo hàng ngang hoặc cột dọc, bao nhiêu ô cũng được, nhưng không nhảy qua quân khác. Xe mạnh nhất khi đứng ở cột mở (cột không còn Tốt).",
        fen: "4k3/8/8/8/3R4/8/8/4K3 w - - 0 1",
        arrows: [
          ["d4", "d8"],
          ["d4", "d1"],
          ["d4", "a4"],
          ["d4", "h4"],
        ],
      },
      {
        text: "Bài tập: Hậu đen đi lạc tới a4. Hãy dùng Xe ăn Hậu.",
        exercise: {
          fen: "4k3/8/8/8/q7/8/8/R3K3 w - - 0 1",
          solution: ["a1a4"],
          prompt: "Xe a1 ăn Hậu a4",
        },
      },
    ],
  },
  {
    id: "hau",
    course: "rules",
    title: "Quân Hậu",
    sections: [
      {
        text: "Hậu đi như Xe và Tượng cộng lại: thẳng hoặc chéo, bao nhiêu ô cũng được. Hậu là quân mạnh nhất, nên đừng đưa Hậu ra quá sớm để rồi bị đuổi đánh.",
        fen: "4k3/8/8/8/3Q4/8/8/4K3 w - - 0 1",
      },
      {
        text: "Giá trị quân để tính khi đổi quân: Tốt = 1, Mã = 3, Tượng = 3, Xe = 5, Hậu = 9. Vua thì vô giá, vì mất Vua là thua.",
      },
      {
        text: "Bài tập: Vua đen bị chính các Tốt của mình chặn đường thoát. Hãy chiếu hết bằng Hậu.",
        exercise: {
          fen: "6k1/5ppp/8/8/8/8/8/3Q2K1 w - - 0 1",
          solution: ["d1d8"],
          goal: "mate",
          mateIn: 1,
          prompt: "Chiếu hết trong 1 nước",
        },
      },
    ],
  },
  {
    id: "vua",
    course: "rules",
    title: "Vua và nhập thành",
    sections: [
      {
        text: "Vua đi 1 ô theo mọi hướng. Vua không được đi vào ô đang bị quân đối phương tấn công.",
        fen: "4k3/8/8/8/3K4/8/8/8 w - - 0 1",
      },
      {
        text: "Nhập thành là nước đặc biệt duy nhất mà hai quân cùng đi: Vua đi 2 ô về phía Xe, rồi Xe nhảy qua đứng sát cạnh Vua. Chỉ được nhập thành khi cả Vua và Xe đó chưa đi lần nào, giữa chúng không còn quân, Vua không đang bị chiếu, và Vua không đi qua hay dừng ở ô bị tấn công.",
      },
      {
        text: "Nhập thành giúp Vua an toàn và đưa Xe vào trận. Nên nhập thành sớm, thường trong khoảng 10 nước đầu.",
      },
      {
        text: "Bài tập: nhập thành cánh Vua (Vua e1 sang g1, Xe h1 sang f1).",
        exercise: {
          fen: "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1",
          solution: ["e1g1"],
          prompt: "Nhập thành cánh Vua",
        },
      },
    ],
  },
  {
    id: "chieu-het-hoa",
    course: "rules",
    title: "Chiếu, chiếu hết và hòa",
    sections: [
      {
        text: "Chiếu: Vua đang bị tấn công. Bị chiếu thì bắt buộc phải thoát bằng một trong ba cách: chạy Vua, chặn đường chiếu, hoặc ăn quân đang chiếu.",
      },
      {
        text: "Chiếu hết: Vua bị chiếu mà không thể thoát. Ván cờ kết thúc, bên chiếu hết thắng.",
      },
      {
        text: "Bài tập: chiếu hết hàng cuối, một đòn rất hay gặp ở người mới chơi.",
        exercise: {
          fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
          solution: ["e1e8"],
          goal: "mate",
          mateIn: 1,
          prompt: "Chiếu hết trong 1 nước",
        },
      },
      {
        text: "Các trường hợp hòa: (1) Hết nước đi (pat): đến lượt mà không có nước hợp lệ nào nhưng Vua không bị chiếu. (2) Lặp lại cùng một thế cờ 3 lần. (3) 50 nước liên tiếp không ăn quân và không đi Tốt. (4) Không đủ quân để chiếu hết, ví dụ chỉ còn Vua đấu Vua, hoặc Vua + Mã đấu Vua. (5) Hai bên đồng ý hòa.",
        fen: "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1",
      },
      {
        text: "Thế cờ trên là hòa do hết nước đi: Đen đến lượt, Vua h8 không bị chiếu nhưng mọi ô xung quanh đều bị kiểm soát. Khi đang thắng lớn, cẩn thận đừng để đối thủ hết nước đi!",
      },
    ],
  },
];
