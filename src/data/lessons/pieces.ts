import { Lesson } from "@/types/lesson";

// What each piece is good at, and how to bring them out. Exercises marked "ván thật" come from
// Lichess puzzles (public domain); the text is our own.
export const PIECES_LESSONS: Lesson[] = [
  {
    id: "gia-tri-quan",
    course: "pieces",
    title: "Giá trị quân và đổi quân",
    practice: "hangingPiece",
    sections: [
      {
        text: "Quy ước để tính toán: Tốt 1, Mã 3, Tượng 3, Xe 5, Hậu 9. Vua không có giá vì mất Vua là hết ván. Trước khi đổi quân, cộng hai bên: bạn mất bao nhiêu, được bao nhiêu.",
      },
      {
        text: "Con số chỉ là điểm xuất phát. Một Mã đứng vững giữa bàn có thể mạnh hơn một Xe bị nhốt trong góc. Khi hai bên ngang điểm, hãy hỏi thêm: đổi xong, quân nào còn lại hoạt động tốt hơn?",
      },
      {
        text: "Khi hơn quân, hãy đổi bớt quân (không phải đổi Tốt): càng ít quân trên bàn, phần hơn càng lớn. Ở đây Trắng hơn một Tượng, nên đổi Xe là hợp lý. Khi kém quân thì làm ngược lại: giữ quân, tránh đổi.",
        fen: "6k1/1p3ppp/p3r3/8/8/1P2R3/P4PPP/2B3K1 w - - 0 1",
        arrows: [["e3", "e6"]],
        claim: "whiteWins",
      },
      {
        text: "Bài tập (ván thật): Trắng vừa đưa Xe ăn quân ở e5. Trước khi ăn lại, đếm xem quân nào của Trắng không còn ai bảo vệ.",
        exercise: {
          fen: "r2q1rk1/ppp1bppp/4bn2/4R3/2BQ4/2N5/PPP2PPP/R1B3K1 b - - 0 11",
          solution: ["d8d4"],
          goal: "winMaterial",
          minGain: 9,
          prompt: "Đen đi: ăn quân giá trị nhất đang treo",
        },
      },
    ],
  },
  {
    id: "ma-tien-don",
    course: "pieces",
    title: "Mã: cần tiền đồn, ghét ở biên",
    practice: "fork",
    sections: [
      {
        text: "Mã ở giữa bàn đi được tới 8 ô, ở góc chỉ còn 2 ô. Mã lại đi chậm: từ cánh này sang cánh kia mất vài nước. Vì vậy hãy đưa Mã vào trung tâm sớm.",
        fen: "7k/8/8/8/3N4/8/8/N6K w - - 0 1",
        arrows: [
          ["d4", "b3"],
          ["d4", "b5"],
          ["d4", "c2"],
          ["d4", "c6"],
          ["d4", "e2"],
          ["d4", "e6"],
          ["d4", "f3"],
          ["d4", "f5"],
          ["a1", "b3"],
          ["a1", "c2"],
        ],
      },
      {
        text: "Tiền đồn là ô mà Tốt đối thủ không bao giờ đuổi được quân của bạn nữa. Ở đây Đen không còn Tốt nào ở cột c và cột e có thể đánh vào d5, nên Mã d5 đứng yên như một cây đinh. Lại có Tốt c4 và e4 bảo vệ.",
        fen: "6k1/pp3pbp/3p2p1/3Np3/2P1P3/1P6/P4PPP/6K1 b - - 0 1",
        arrows: [
          ["c4", "d5"],
          ["e4", "d5"],
        ],
      },
      {
        text: "Bài tập 1: tìm ô cho Mã để tấn công hai Tốt cùng lúc, đối thủ không giữ được cả hai.",
        exercise: {
          fen: "6k1/pp3pbp/3p2p1/4p3/P3P3/1PN5/2P2PPP/6K1 w - - 0 1",
          solution: ["c3b5"],
          prompt: "Trắng đi: Mã nhảy vào ô nào?",
        },
      },
      {
        text: "Bài tập 2: Mã đen kẹt ở góc và đang định ăn Tốt b3 để thoát ra. Đừng cho nó cơ hội đó.",
        exercise: {
          fen: "6k1/5ppp/8/8/8/1P2B3/5PPP/n5K1 w - - 0 1",
          solution: ["b3b4"],
          prompt: "Trắng đi: giữ Mã đen kẹt trong góc",
        },
      },
    ],
  },
  {
    id: "tuong-tot-xau",
    course: "pieces",
    title: "Tượng tốt, Tượng xấu",
    practice: "pin",
    sections: [
      {
        text: "Tượng đi xa nhưng chỉ đi trên một màu ô. Tượng tốt là Tượng không bị Tốt của chính mình chắn đường. Tượng xấu là Tượng đứng sau hàng Tốt cùng màu ô với nó.",
      },
      {
        text: "Hai bên đều có Tượng ô trắng. Tốt của Trắng đứng ở ô đen nên Tượng d3 thoáng đường. Tốt của Đen đứng hết ở ô trắng nên Tượng d7 bị nhốt sau lưng chúng. Cách chữa: đặt Tốt khác màu ô với Tượng, hoặc đổi Tượng xấu đi.",
        fen: "6k1/3b1p2/4p1p1/1p1pP2p/1P1P3P/3B2P1/5PK1/8 w - - 0 1",
      },
      {
        text: "Thế cờ mở, ít Tốt ở giữa: Tượng thường mạnh hơn Mã. Thế cờ đóng, Tốt khóa nhau: Mã nhảy qua được nên thường mạnh hơn. Có đủ hai Tượng thì nên mở thế cờ ra.",
      },
      {
        text: "Bài tập 1 (ván thật): Vua và Xe đen đứng trên cùng một đường chéo. Vua phải tránh, Xe phía sau ở lại.",
        exercise: {
          fen: "8/p2r3p/4k3/8/4P3/3p2P1/PP3K1P/3B4 w - - 4 33",
          solution: ["d1g4", "e6e5", "g4d7"],
          goal: "winMaterial",
          minGain: 5,
          prompt: "Trắng đi: dùng Tượng tấn công theo đường chéo dài",
        },
      },
      {
        text: "Bài tập 2 (ván thật): Hậu đen đứng cùng đường chéo với Vua. Tượng c1 đang ngủ, hãy đánh thức nó.",
        exercise: {
          fen: "5kr1/p6p/4r3/2qp1p2/8/2P1R1P1/P4K1P/RNB5 w - - 0 30",
          solution: ["c1a3", "c5a3", "b1a3"],
          goal: "winMaterial",
          minGain: 6,
          prompt: "Trắng đi: ghim Hậu đen vào Vua",
        },
      },
    ],
  },
  {
    id: "xe-cot-mo",
    course: "pieces",
    title: "Xe: cột mở và hàng 7",
    practice: "skewer",
    sections: [
      {
        text: "Xe cần đường trống. Cột mở là cột không còn Tốt nào. Sau khi nhập thành và ra hết Mã, Tượng, hãy đưa Xe vào cột mở. Ở đây cột c đang trống, ai chiếm trước người đó có lối vào trại đối thủ.",
        fen: "r4rk1/pp3ppp/1n2p3/3p4/3P4/1N2P3/PP3PPP/R4RK1 w - - 0 1",
        arrows: [["f1", "c1"]],
      },
      {
        text: "Đích đến tốt nhất của Xe là hàng 7 (với Đen là hàng 2): ở đó Tốt đối thủ còn đứng nguyên một hàng, và Vua họ bị giữ lại ở hàng cuối.",
      },
      {
        text: "Bài tập 1: đưa Xe vào hàng 7.",
        exercise: {
          fen: "r5k1/pp3ppp/2n5/8/8/6P1/PP3PBP/3R2K1 w - - 0 1",
          solution: ["d1d7"],
          prompt: "Trắng đi: Xe vào trại đối thủ",
        },
      },
      {
        text: "Bài tập 2: Tốt a7 chỉ còn một ô là phong Hậu nhưng Xe đen đang canh ô a8. Dùng Xe của bạn chặn tầm nhìn của nó.",
        exercise: {
          fen: "3r4/P4pk1/6p1/7p/7P/6P1/5PK1/1R6 w - - 0 1",
          solution: ["b1b8", "d8b8", "a7b8q"],
          goal: "winMaterial",
          minGain: 7,
          prompt: "Trắng đi: giúp Tốt a phong cấp",
        },
      },
    ],
  },
  {
    id: "hau-ra-som",
    course: "pieces",
    title: "Hậu: mạnh nhất nhưng đừng ra sớm",
    practice: "trappedPiece",
    sections: [
      {
        text: "Hậu đi như Xe cộng Tượng nên tấn công được nhiều hướng. Nhưng vì quá quý, Hậu phải chạy mỗi khi bị quân rẻ hơn tấn công. Ra Hậu quá sớm nghĩa là đối thủ vừa ra quân vừa đuổi Hậu, còn bạn đi mãi một quân.",
      },
      {
        text: "Bài tập 1: Đen vừa đưa Hậu ra giữa bàn ở nước thứ hai. Ra quân sao cho Hậu phải chạy.",
        exercise: {
          fen: "rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3",
          solution: ["b1c3"],
          prompt: "Trắng đi: phát triển quân kèm đuổi Hậu",
        },
      },
      {
        text: "Bài tập 2: Hậu đen đi sớm hai lần và bỏ quên Tốt e5. Mã của bạn ăn Tốt đó, đồng thời lại tấn công Hậu.",
        exercise: {
          fen: "rnb1kbnr/pppp1ppp/6q1/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 4 4",
          solution: ["f3e5"],
          goal: "winMaterial",
          minGain: 1,
          prompt: "Trắng đi: ăn Tốt và đuổi Hậu",
        },
      },
      {
        text: "Bài tập 3: Hậu mạnh nhất khi có mục tiêu thật. Đen vừa mở đường chéo dài dẫn tới Xe a8. Đây là lúc Hậu nên ra.",
        exercise: {
          fen: "rnbqkbnr/p3pppp/8/1p6/2pP4/4P3/1P3PPP/RNBQKBNR w KQkq - 0 6",
          solution: ["d1f3"],
          goal: "winMaterial",
          minGain: 3,
          prompt: "Trắng đi: Hậu nhắm vào góc a8",
        },
      },
    ],
  },
  {
    id: "cau-truc-tot",
    course: "pieces",
    title: "Tốt: khung xương của thế cờ",
    practice: "promotion",
    sections: [
      {
        text: "Tốt không đi lùi được, nên mỗi nước Tốt để lại dấu vết vĩnh viễn. Tốt chồng (c2, c3) khó bảo vệ nhau. Tốt cô lập (d5) không có Tốt bên cạnh đỡ, phải lấy quân ra giữ. Cả hai đều là mục tiêu để nhắm vào.",
        fen: "6k1/pp3ppp/8/3p4/8/2P5/P1P2PPP/6K1 w - - 0 1",
      },
      {
        text: "Tốt thông là Tốt không còn Tốt đối thủ nào chặn trước mặt hoặc ở hai cột bên. Nó buộc đối thủ phải cử quân canh. Quy tắc: có Tốt thông thì đẩy, đối thủ có Tốt thông thì chặn ngay trước mặt nó, tốt nhất là bằng Mã.",
        fen: "6k1/5ppp/8/1P6/8/8/5PPP/6K1 w - - 0 1",
        arrows: [["b5", "b8"]],
        claim: "whiteWins",
      },
      {
        text: "Bài tập: ba Tốt đấu ba Tốt, Vua đen đứng xa. Hy sinh một Tốt để một Tốt khác chạy thoát thành Hậu.",
        exercise: {
          fen: "6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1",
          solution: ["b5b6"],
          prompt: "Trắng đi: đột phá để tạo Tốt thông",
        },
      },
    ],
  },
  {
    id: "vua-an-toan",
    course: "pieces",
    title: "Vua: trốn trước, chiến đấu sau",
    practice: "endgame",
    sections: [
      {
        text: "Khi còn Hậu và nhiều quân trên bàn, Vua là điểm yếu: nhập thành sớm, giữ nguyên ba Tốt trước mặt nếu không có lý do để đẩy. Khi Hậu đã đổi và ít quân, Vua thành quân chiến đấu, mạnh ngang một Mã hoặc Tượng: đưa Vua ra giữa.",
      },
      {
        text: "Bài tập 1: nhập thành không chỉ để trốn, nó còn đưa Xe vào trận. Tìm nước nhập thành vừa chiếu vừa tấn công Xe đen.",
        exercise: {
          fen: "3k4/7p/8/8/8/8/1r4PP/R3K3 w Q - 0 1",
          solution: ["e1c1", "d8e7", "c1b2"],
          goal: "winMaterial",
          minGain: 5,
          prompt: "Trắng đi: nhập thành cánh Hậu",
        },
      },
      {
        text: "Bài tập 2 (ván thật): Tốt đen ở e4 sắp chạy xuống phong Hậu. Vua phải quay về kịp để bắt nó, các nước khác đều muộn.",
        exercise: {
          fen: "8/8/4k3/K7/4p2p/6pP/P5P1/8 w - - 0 44",
          solution: ["a5b4"],
          prompt: "Trắng đi: Vua về chặn Tốt e",
        },
      },
      {
        text: "Bài tập 3 (ván thật): Vua tự mình đi ăn Tốt để mở đường cho Tốt của mình.",
        exercise: {
          fen: "8/8/8/pK2k3/P7/8/8/8 w - - 10 45",
          solution: ["b5a5", "e5d6", "a5b6"],
          prompt: "Trắng đi: tạo Tốt thông rồi che đường cho nó",
        },
      },
    ],
  },
  {
    id: "trien-khai-quan",
    course: "pieces",
    title: "Tư duy triển khai quân",
    practice: "opening",
    sections: [
      {
        text: "Triển khai là đưa quân từ hàng cuối ra chỗ có việc làm. Hãy coi mỗi nước là một nhịp: bên nào đưa đủ quân vào trận trước thì bên đó được tấn công trước.",
      },
      {
        text: "Thứ tự dễ nhớ: 1) một, hai Tốt chiếm trung tâm; 2) Mã ra f3, c3 (Đen: f6, c6); 3) Tượng ra ô có tầm nhìn; 4) nhập thành; 5) Hậu nhích lên một chút để hai Xe nhìn thấy nhau; 6) Xe vào cột mở. Lúc hai Xe nối nhau là xong khai cuộc.",
      },
      {
        text: "Ba câu tự hỏi trước mỗi nước khai cuộc: Nước này có đưa thêm một quân ra không? Quân đó có việc gì ở ô mới? Mình có đang đi lại một quân lần thứ hai khi quân khác còn ngủ không?",
      },
      {
        text: "Hết khai cuộc mà chưa biết đi gì: tìm quân kém nhất của mình và cho nó chỗ đứng tốt hơn. Ở đây Mã b1 chưa ra và Xe f1 chưa có việc, nên hai nước tự nhiên là Mã lên d2 và Xe sang e1.",
        fen: "r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - - 0 7",
        arrows: [
          ["b1", "d2"],
          ["f1", "e1"],
        ],
      },
      {
        text: "Triển khai nhưng vẫn phải nhìn đối thủ. Bài tập 1: Đen vừa đổi Mã ở d5. Bạn có hai cách ăn lại, một cách lấy luôn nhịp vì tấn công thêm một quân.",
        exercise: {
          fen: "r1bqk2r/1ppp1pp1/p1n4p/2bnp3/2B1P3/3P1N2/PPP2PPP/R1BQ1RK1 w kq - 0 8",
          solution: ["e4d5"],
          prompt: "Trắng đi: ăn lại và đuổi Mã c6",
        },
      },
      {
        text: "Bài tập 2: Đen ra Mã sát biên để đuổi Tượng f4 nhưng quên mất ai đang nhìn ô đó.",
        exercise: {
          fen: "rnbqkb1r/ppp1pppp/8/3p3n/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq - 1 4",
          solution: ["d1h5"],
          goal: "winMaterial",
          minGain: 3,
          prompt: "Trắng đi: phạt nước Mã ra biên",
        },
      },
    ],
  },
  {
    id: "doc-y-do",
    course: "pieces",
    title: "Đọc ý đồ đối thủ",
    practice: "defensiveMove",
    sections: [
      {
        text: "Sau mỗi nước của đối thủ, hỏi: nếu mình bỏ lượt, họ sẽ đi gì? Câu trả lời chính là đe dọa của họ. Ở đây Hậu h5 và Tượng c4 cùng nhắm ô f7: nếu Đen không làm gì, Hậu ăn f7 là chiếu hết.",
        fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
        arrows: [
          ["h5", "f7"],
          ["c4", "f7"],
        ],
      },
      {
        text: "Có 5 cách xử lý một đe dọa, thử theo thứ tự: ăn quân đang dọa; chặn đường của nó; bảo vệ thêm mục tiêu; đưa mục tiêu đi chỗ khác; phản đòn bằng một đe dọa lớn hơn. Cách tốt nhất là cách vừa đỡ vừa làm được việc của mình.",
      },
      {
        text: "Nếu họ không dọa gì, đừng tự dọa mình: tiếp tục kế hoạch. Khi đánh với huấn luyện viên, dòng cuối trên khung nhận xét nói ý đồ của nước vừa đi. Hãy tự nghĩ cách đối phó rồi mới chạm vào để xem lời giải.",
      },
      {
        text: "Bài tập 1: Trắng lùi Hậu về f3, vẫn dọa ăn f7 chiếu hết. Chặn đường Hậu bằng một nước ra quân.",
        exercise: {
          fen: "r1bqkbnr/pppp1p1p/2n3p1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 1 4",
          solution: ["g8f6"],
          prompt: "Đen đi: vừa chặn vừa ra quân",
        },
      },
      {
        text: "Bài tập 2: Mã g5 và Tượng c4 cùng nhắm f7. Đưa Hậu ra giữ f7 vẫn không đủ, vậy hãy chặn đường của Tượng.",
        exercise: {
          fen: "r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4",
          solution: ["d7d5"],
          prompt: "Đen đi: cắt đường Tượng c4",
        },
      },
      {
        text: "Bài tập 3: Hậu đen đang tấn công Mã c3. Trước khi lo chạy Mã, xem có đòn nào mạnh hơn không.",
        exercise: {
          fen: "6k1/5ppp/8/8/1q6/2N5/5PPP/3R2K1 w - - 0 1",
          solution: ["d1d8", "b4f8", "d8f8"],
          goal: "winMaterial",
          minGain: 4,
          prompt: "Trắng đi: phản đòn",
        },
      },
    ],
  },
];
