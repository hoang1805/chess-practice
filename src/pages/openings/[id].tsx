import { Stack } from "@mui/material";
import { GetStaticPaths, GetStaticProps } from "next";
import { PageTitle } from "@/components/pageTitle";
import { OPENING_COURSES } from "@/data/openingCourse";
import OpeningTrainer from "@/sections/openings/openingTrainer";

type Props = { id: string };

export const getStaticPaths: GetStaticPaths = () => ({
  paths: OPENING_COURSES.map((c) => ({ params: { id: c.id } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<Props> = ({ params }) => ({
  props: { id: String(params?.id) },
});

export default function OpeningPage({ id }: Props) {
  const course = OPENING_COURSES.find((c) => c.id === id)!;
  return (
    <Stack alignItems="center">
      <PageTitle title={course.name} />
      <OpeningTrainer key={id} course={course} />
    </Stack>
  );
}
