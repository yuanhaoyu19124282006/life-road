import { chapters as source } from "../../../data/chapters";
import type { Chapter } from "../types";
// Keep the established chapter copy as the single content source.
export const chapters: Chapter[] = source.map((chapter, index) => ({
  ...chapter,
  index,
  featuredAsset: chapter.artwork,
  wallCardIds: [`wall-${2 * 20 + 7 + index}`],
}));
