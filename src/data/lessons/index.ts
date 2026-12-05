import { Course, Lesson } from "@/types/lesson";
import { RULES_LESSONS } from "./rules";

export const COURSES: { id: Course; title: string; description: string }[] = [
  {
    id: "rules",
    title: "Luật chơi",
    description: "Cách đi của từng quân, nhập thành, chiếu hết và hòa",
  },
];

export const LESSONS: Lesson[] = [...RULES_LESSONS];

export const getLesson = (id: string): Lesson | undefined =>
  LESSONS.find((l) => l.id === id);
