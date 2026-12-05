import { MoveClassification } from "@/types/enums";

export const CLASSIFICATION_VI: Record<MoveClassification, string> = {
  [MoveClassification.Splendid]: "Xuất sắc",
  [MoveClassification.Perfect]: "Nước duy nhất",
  [MoveClassification.Best]: "Tốt nhất",
  [MoveClassification.Excellent]: "Rất tốt",
  [MoveClassification.Okay]: "Ổn",
  [MoveClassification.Inaccuracy]: "Thiếu chính xác",
  [MoveClassification.Mistake]: "Sai lầm",
  [MoveClassification.Blunder]: "Sai lầm nghiêm trọng",
  [MoveClassification.Forced]: "Bắt buộc",
  [MoveClassification.Opening]: "Khai cuộc",
};

export const PIECE_VI: Record<string, string> = {
  p: "Tốt",
  n: "Mã",
  b: "Tượng",
  r: "Xe",
  q: "Hậu",
  k: "Vua",
};
