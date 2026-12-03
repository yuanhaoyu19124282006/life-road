import type { MutableRefObject } from "react";
import type { Chapter as ExistingChapter } from "../../data/chapters";
export interface Chapter extends ExistingChapter {
  index: number;
  featuredAsset: string;
  wallCardIds: string[];
}
export type Progress = MutableRefObject<number>;
