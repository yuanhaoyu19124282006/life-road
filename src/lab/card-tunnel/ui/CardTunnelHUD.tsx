import type { RefObject } from "react";
import { chapters } from "../data/chapters";
export function CardTunnelHUD({
  hud,
  onChapter,
  onSkip,
}: {
  hud: RefObject<HTMLDivElement | null>;
  onChapter: (index: number) => void;
  onSkip: () => void;
}) {
  return (
    <div ref={hud} className="tunnel-hud" data-testid="scene-state">
      <nav aria-label="跳转章节">
        {chapters.map((chapter, index) => (
          <button
            key={chapter.id}
            aria-label={`${String(index + 1).padStart(2, "0")} ${chapter.title} ${chapter.titleZh}`}
            onClick={() => onChapter(index)}
          >
            {String(index + 1).padStart(2, "0")}
            <span>{chapter.titleZh}</span>
          </button>
        ))}
      </nav>
      <div className="featured-copy" aria-live="polite">
        {chapters.map((chapter) => (
          <section
            key={chapter.id}
            data-chapter
            aria-hidden="true"
            style={{ opacity: 0 }}
          >
            <p>
              {chapter.theme} · {chapter.titleZh}
            </p>
            <h1>{chapter.title}</h1>
            <p>{chapter.description}</p>
          </section>
        ))}
      </div>
      <footer>
        <button onClick={onSkip}>跳过动画，阅读全部章节 ↗</button>
        <span className="current-number">01</span>
        <span data-percent>0%</span>
        <progress aria-label="旅程总进度" max={100} value={0} />
      </footer>
    </div>
  );
}
