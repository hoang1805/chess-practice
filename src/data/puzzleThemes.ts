/** Lichess themes the app teaches, with the idea to remember once a puzzle is solved. */
export const PUZZLE_THEMES = {
  mateIn1: {
    label: "Chiếu hết 1 nước",
    idea: "Xem hết các nước chiếu trước: Vua còn ô nào chạy, có quân nào chặn hay ăn được không?",
  },
  mateIn2: {
    label: "Chiếu hết 2 nước",
    idea: "Nước đầu phải để đối thủ rất ít lựa chọn, thường là chiếu hoặc khóa ô thoát của Vua.",
  },
  mateIn3: {
    label: "Chiếu hết 3 nước",
    idea: "Tính các nước chiếu liên tiếp: mỗi lần chiếu, đối thủ chỉ còn vài cách đáp.",
  },
  backRankMate: {
    label: "Hàng cuối",
    idea: "Vua bị chính hàng Tốt của mình nhốt: Xe hoặc Hậu xuống hàng cuối là chiếu hết.",
  },
  hangingPiece: {
    label: "Quân treo",
    idea: "Sau mỗi nước của đối thủ, đếm lại: quân nào của họ không còn ai bảo vệ?",
  },
  fork: {
    label: "Chĩa đôi",
    idea: "Một quân tấn công hai mục tiêu cùng lúc, đối thủ chỉ cứu được một.",
  },
  pin: {
    label: "Ghim",
    idea: "Quân bị ghim không dám rời chỗ vì phía sau là quân quý hơn: tấn công thêm vào nó.",
  },
  skewer: {
    label: "Xiên",
    idea: "Tấn công quân quý đứng trước, nó phải tránh ra và để lộ quân phía sau.",
  },
  discoveredAttack: {
    label: "Tấn công mở",
    idea: "Quân đứng trước rời đi, mở đường cho quân phía sau: một nước tạo hai đe dọa.",
  },
  trappedPiece: {
    label: "Nhốt quân",
    idea: "Tìm quân đối thủ hết ô lui rồi tấn công nó bằng quân rẻ hơn.",
  },
  deflection: {
    label: "Kéo quân phòng thủ",
    idea: "Quân nào đang phải bảo vệ hai thứ? Bắt nó rời chỗ là phòng tuyến sụp.",
  },
  sacrifice: {
    label: "Thí quân",
    idea: "Cho đi một quân để đổi lấy thứ lớn hơn: chỉ thí khi đã tính ra nước tiếp theo.",
  },
  defensiveMove: {
    label: "Phòng thủ",
    idea: "Hỏi trước: đối thủ đang dọa gì? Nước đúng là nước dập được đe dọa đó.",
  },
  promotion: {
    label: "Phong cấp",
    idea: "Tốt sắp tới hàng cuối đáng giá như một Hậu: dọn đường cho nó.",
  },
  opening: {
    label: "Bẫy khai cuộc",
    idea: "Trong khai cuộc, Vua chưa nhập thành và ô f7/f2 yếu là mục tiêu hay gặp.",
  },
  endgame: {
    label: "Tàn cuộc",
    idea: "Ít quân thì Vua cũng là quân tấn công, và mỗi Tốt đều quan trọng.",
  },
} as const;
export type PuzzleTheme = keyof typeof PUZZLE_THEMES;
