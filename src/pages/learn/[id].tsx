import { Stack } from "@mui/material";
import { GetStaticPaths, GetStaticProps } from "next";
import { PageTitle } from "@/components/pageTitle";
import { getLesson, LESSONS } from "@/data/lessons";
import LessonView from "@/sections/learn/lessonView";

type Props = { id: string };

export const getStaticPaths: GetStaticPaths = () => ({
  paths: LESSONS.map((l) => ({ params: { id: l.id } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<Props> = ({ params }) => ({
  props: { id: String(params?.id) },
});

export default function LessonPage({ id }: Props) {
  const lesson = getLesson(id)!;
  const sameCourse = LESSONS.filter((l) => l.course === lesson.course);
  const next = sameCourse[sameCourse.findIndex((l) => l.id === id) + 1];

  return (
    <Stack alignItems="center">
      <PageTitle title={lesson.title} />
      <LessonView key={id} lesson={lesson} nextId={next?.id} />
    </Stack>
  );
}
