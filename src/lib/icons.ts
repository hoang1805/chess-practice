import { addCollection, IconifyJSON } from "@iconify/react";
import collections from "@/data/icons.json";

export const ICON_COLLECTIONS = collections as unknown as IconifyJSON[];

// Register bundled icons so they never need the network.
export const registerIcons = () =>
  ICON_COLLECTIONS.forEach((c) => addCollection(c));
