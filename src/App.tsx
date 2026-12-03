import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { chapters } from "./data/chapters";
import { journeyConfig } from "./journeyConfig";
import { Tunnel } from "./components/Tunnel";
import { Timeline } from "./components/Timeline";

const accessibilityQuery =
  "(prefers-reduced-motion: reduce), (max-width: 760px), (max-height: 560px)";
function subscribeMedia(callback: () => void) {
  const media = window.matchMedia(accessibilityQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function getMediaSnapshot() {
  return window.matchMedia(accessibilityQuery).matches;
}

export function App() {
  const simplify = useSyncExternalStore(subscribeMedia, getMediaSnapshot);
  const [mode, setMode] = useState<"immersive" | "timeline">("immersive");
  const [progress, setProgress] = useState(0);
  const focusAfterSwitch = useRef(false);
  const isTimeline = simplify || mode === "timeline";
  const active = Math.min(chapters.length - 1, Math.round(progress));
  const chapter = chapters[active];
  const percentage = Math.round((progress / (chapters.length - 1)) * 100);
  const updateProgress = useCallback((value: number) => setProgress(value), []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (focusAfterSwitch.current && isTimeline)
      document
        .querySelector<HTMLElement>(".timeline h1")
        ?.focus({ preventScroll: true });
    focusAfterSwitch.current = false;
  }, [isTimeline]);

  function showTimeline() {
    focusAfterSwitch.current = true;
    setMode("timeline");
  }
  function goToChapter(index: number) {
    window.scrollTo({
      top:
        (index * window.innerHeight * journeyConfig.scrollScreensPerChapter) /
        journeyConfig.cameraSpeed,
      behavior: "instant",
    });
  }

  if (
    !["/", "/lab/card-tunnel", "/lab/card-tunnel/"].includes(
      window.location.pathname,
    )
  ) {
    return (
      <main className="not-found">
        <h1>Page not found</h1>
        <a href="/lab/card-tunnel">打开 Career Journey ↗</a>
      </main>
    );
  }

  return (
    <div className={isTimeline ? "app timeline-mode" : "app immersive-mode"}>
      <header className="site-header">
        <a
          className="brand"
          href="/lab/card-tunnel"
          aria-label="Career Journey 起点"
        >
          <span className="brand-mark" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span>
            Career Journey<span className="brand-sub">A STUDY IN BECOMING</span>
          </span>
        </a>
        <div className="mode-switch" role="group" aria-label="展示模式">
          <button
            aria-pressed={!isTimeline}
            disabled={simplify}
            onClick={() => setMode("immersive")}
          >
            <span aria-hidden="true">◈</span> Immersive Journey
          </button>
          <button aria-pressed={isTimeline} onClick={showTimeline}>
            <span aria-hidden="true">☷</span> Classic Timeline
          </button>
        </div>
        <span className="experiment-label">
          <span /> EXPERIMENT 0.1
        </span>
      </header>

      {isTimeline ? (
        <>
          {simplify && (
            <p className="simplified-note">
              已为小屏幕或减少动态效果偏好启用时间线
            </p>
          )}
          <Timeline chapters={chapters} />
        </>
      ) : (
        <>
          <main className="immersive-main" aria-label="三维成长隧道">
            <div className="journey-intro">
              <p className="eyebrow">
                <span className="small-line" /> AN EXPLORATION OF GROWTH
              </p>
              <h1>
                Every chapter.
                <br />A new
                <br />
                <em>perspective.</em>
              </h1>
              <p className="intro-description">
                穿过好奇、探索与创造。
                <br />
                在前行中，看见成长的形状。
              </p>
              <div
                className="current-chapter"
                aria-live="polite"
                aria-atomic="true"
              >
                <span className="current-number">
                  {String(active + 1).padStart(2, "0")}
                </span>
                <div>
                  <span className="eyebrow">
                    {chapter.titleZh} / {chapter.theme}
                  </span>
                  <p>{chapter.thought}</p>
                </div>
              </div>
              <button
                className="text-button skip-button"
                onClick={showTimeline}
              >
                跳过动画，阅读全部章节 <span aria-hidden="true">↗</span>
              </button>
            </div>
            <Tunnel chapters={chapters} onProgress={updateProgress} />
            <div className="scene-caption" aria-hidden="true">
              <span>GROWTH IS A CONTINUOUS JOURNEY</span>
              <span>SCROLL TO DISCOVER ↓</span>
            </div>
          </main>
          <footer className="journey-footer">
            <div className="scroll-instruction">
              <span className="scroll-icon" aria-hidden="true">
                ↓
              </span>
              <span>
                {active === chapters.length - 1
                  ? "THE JOURNEY CONTINUES"
                  : "SCROLL TO EXPLORE"}
                <small>
                  {active === chapters.length - 1
                    ? "向上滚动，回望来路"
                    : "滚动前行 · 也可以随时回望"}
                </small>
              </span>
            </div>
            <nav className="chapter-nav" aria-label="跳转章节">
              {chapters.map((item, index) => (
                <button
                  key={item.id}
                  aria-label={`${String(index + 1).padStart(2, "0")} ${item.title} ${item.titleZh}`}
                  aria-current={active === index ? "step" : undefined}
                  onClick={() => goToChapter(index)}
                >
                  <span className="nav-line" />
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </button>
              ))}
            </nav>
            <div className="progress-display">
              <span>
                {String(active + 1).padStart(2, "0")}{" "}
                <span className="muted">/ 06</span>
              </span>
              <span className="progress-percent">{percentage}%</span>
              <progress aria-label="旅程总进度" max={100} value={percentage} />
            </div>
          </footer>
        </>
      )}
      <div className="sample-notice">六个示例章节 · 内容仅用于叙事实验</div>
    </div>
  );
}
