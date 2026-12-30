import { Course, Lesson } from "@/types/lesson";
import { ENDGAME_LESSONS } from "./endgame";
import { MINDSET_LESSONS } from "./mindset";
import { PIECES_LESSONS } from "./pieces";
import { RULES_LESSONS } from "./rules";
import { TACTICS_LESSONS } from "./tactics";

export const COURSES: { id: Course; title: string; description: string }[] = [
  {
    id: "rules",
    title: "Luật chơi",
    description: "Cách đi của từng quân, nhập thành, chiếu hết và hòa",
  },
  {
    id: "pieces",
    title: "Tính chất quân & triển khai",
    description: "Mỗi quân mạnh ở đâu, ra quân thế nào và đọc ý đồ đối thủ",
  },
  {
    id: "mindset",
    title: "Tư duy",
    description:
      "Quy trình trước mỗi nước, nguyên tắc khai cuộc, kế hoạch và tâm lý",
  },
  {
    id: "tactics",
    title: "Chiến thuật",
    description: "Chĩa đôi, ghim, xiên, tấn công mở, chiếu hết hàng cuối",
  },
  {
    id: "endgame",
    title: "Tàn cuộc",
    description: "Chiếu hết cơ bản, đối Vua, Tốt thông",
  },
];

export const LESSONS: Lesson[] = [
  ...RULES_LESSONS,
  ...PIECES_LESSONS,
  ...MINDSET_LESSONS,
  ...TACTICS_LESSONS,
  ...ENDGAME_LESSONS,
];

export const getLesson = (id: string): Lesson | undefined =>
  LESSONS.find((l) => l.id === id);
