const KEY = "cp:lessons";

const readDone = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
};

export const isLessonDone = (id: string): boolean => readDone().includes(id);

export const markLessonDone = (id: string) => {
  const done = readDone();
  if (!done.includes(id))
    localStorage.setItem(KEY, JSON.stringify([...done, id]));
};
