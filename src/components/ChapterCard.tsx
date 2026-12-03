import type { Chapter } from "../data/chapters";

export function ChapterArtwork({ chapter }: { chapter: Chapter }) {
  if (chapter.image)
    return (
      <img
        className="artwork"
        src={chapter.image.src}
        alt={chapter.image.alt}
      />
    );
  return (
    <div className={`artwork art-${chapter.artwork}`} aria-hidden="true">
      <div className="art-orbit" />
      <div className="art-object" />
      <div className="art-object second" />
      <div className="art-horizon" />
      <span className="art-caption">A STUDY IN {chapter.theme}</span>
    </div>
  );
}

export function ChapterCard({
  chapter,
  index,
}: {
  chapter: Chapter;
  index: number;
}) {
  return (
    <>
      <div className="card-label">
        <span>CHAPTER {String(index + 1).padStart(2, "0")}</span>
        <span>{chapter.theme}</span>
      </div>
      <ChapterArtwork chapter={chapter} />
      <div className="card-copy">
        <span className="card-zh">{chapter.titleZh}</span>
        <h2>{chapter.title}</h2>
        <p>{chapter.description}</p>
        <div className="card-foot">
          <span>{chapter.timeLabel ?? "示例章节"}</span>
          <span aria-hidden="true">↗</span>
        </div>
      </div>
    </>
  );
}
