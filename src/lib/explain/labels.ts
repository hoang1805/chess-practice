import { MoveClassification } from "@/types/enums";

export const CLASSIFICATION_VI: Record<MoveClassification, string> = {
  // chess.com wording: Brilliant, Great, Best, Excellent, Good, Book, …, Miss, Blunder.
  [MoveClassification.Splendid]: "Thiên tài",
  [MoveClassification.Perfect]: "Tuyệt vời",
  [MoveClassification.Tricky]: "Hóc búa (Tricky)",
  [MoveClassification.Best]: "Tốt nhất",
  [MoveClassification.Excellent]: "Xuất sắc",
  [MoveClassification.Okay]: "Tốt",
  [MoveClassification.Inaccuracy]: "Thiếu chính xác",
  [MoveClassification.Mistake]: "Sai lầm",
  [MoveClassification.Miss]: "Bỏ lỡ",
  [MoveClassification.Blunder]: "Sai lầm nghiêm trọng",
  [MoveClassification.Forced]: "Tốt nhất",
  [MoveClassification.Opening]: "Lý thuyết",
};

export const PIECE_VI: Record<string, string> = {
  p: "Tốt",
  n: "Mã",
  b: "Tượng",
  r: "Xe",
  q: "Hậu",
  k: "Vua",
};
