import type { Chapter } from "../data/chapters";
import { ChapterArtwork } from "./ChapterCard";

export function Timeline({ chapters }: { chapters: Chapter[] }) {
  return (
    <main className="timeline" id="timeline">
      <div className="timeline-intro">
        <p className="eyebrow">SIX CHAPTERS. ONE CONTINUING STORY.</p>
        <h1 tabIndex={-1}>
          A journey of <em>becoming.</em>
        </h1>
        <p>
          每一步，都在塑造下一步。
          <br />
          以下六个示例章节用于探索成长叙事，可替换为真实经历。
        </p>
      </div>
      <ol className="timeline-list">
        {chapters.map((chapter, index) => (
          <li id={`chapter-${chapter.id}`} key={chapter.id}>
            <span className="timeline-number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="timeline-art">
              <ChapterArtwork chapter={chapter} />
            </div>
            <article className="timeline-copy">
              <p className="eyebrow">
                {chapter.theme} {chapter.timeLabel && `· ${chapter.timeLabel}`}
              </p>
              <h2>
                {chapter.title}
                <span>{chapter.titleZh}</span>
              </h2>
              <p>{chapter.description}</p>
              <p className="reflection">{chapter.prompt}</p>
            </article>
          </li>
        ))}
      </ol>
      <div className="timeline-end">
        <span className="end-mark">↗</span>
        <p>The story continues.</p>
        <span>下一章，由你书写。</span>
        <a href="#timeline">回到起点 ↑</a>
      </div>
    </main>
  );
}
