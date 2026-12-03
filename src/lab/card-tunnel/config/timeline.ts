export const clamp = (value: number) => Math.max(0, Math.min(1, value));
export const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
export const chapterProgress = (index: number) =>
  index === 0 ? 0.54 : 0.54 + (index * 0.32) / 5;
export function extraction(progress: number, index: number) {
  const start = index === 0 ? 0.46 : chapterProgress(index) - 0.035;
  const end = index === 5 ? 0.92 : chapterProgress(index + 1);
  return (
    smooth((progress - start) / 0.035) *
    (1 - smooth((progress - end + 0.035) / 0.035))
  );
}
export function activeChapter(progress: number) {
  let active = 0;
  for (let index = 1; index < 6; index++) {
    if (progress >= chapterProgress(index) - 0.0175) active = index;
  }
  return active;
}
