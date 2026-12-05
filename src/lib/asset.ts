// next/image and plain URLs don't get basePath automatically in a static export.
export const asset = (path: string): string =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
