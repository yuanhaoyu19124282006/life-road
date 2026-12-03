import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { chapters } from "./data/chapters";
import { Timeline } from "./components/Timeline";
import { CardTunnelPage } from "./lab/card-tunnel/CardTunnelPage";
const smallQuery = "(max-width: 760px), (max-height: 560px)";
const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribe(callback: () => void) {
  const queries = [smallQuery, reducedQuery].map((query) =>
    window.matchMedia(query),
  );
  queries.forEach((query) => query.addEventListener("change", callback));
  return () =>
    queries.forEach((query) => query.removeEventListener("change", callback));
}
export function App() {
  const small = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(smallQuery).matches,
  );
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(reducedQuery).matches,
  );
  const [mode, setMode] = useState<"immersive" | "timeline">("immersive");
  const focus = useRef(false);
  const isTimeline = small || mode === "timeline";
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (focus.current && isTimeline)
      document
        .querySelector<HTMLElement>(".timeline h1")
        ?.focus({ preventScroll: true });
    focus.current = false;
  }, [isTimeline]);
  function showTimeline() {
    focus.current = true;
    setMode("timeline");
  }
  if (
    !["/", "/lab/card-tunnel", "/lab/card-tunnel/"].includes(
      window.location.pathname,
    )
  )
    return (
      <main className="not-found">
        <h1>Page not found</h1>
        <a href="/lab/card-tunnel">打开 Career Journey ↗</a>
      </main>
    );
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
            disabled={small}
            onClick={() => setMode("immersive")}
          >
            ◈ Immersive Journey
          </button>
          <button aria-pressed={isTimeline} onClick={showTimeline}>
            ☷ Classic Timeline
          </button>
        </div>
        <span className="experiment-label">EXPERIMENT 0.2</span>
      </header>
      {isTimeline ? (
        <>
          {small && <p className="simplified-note">已为小屏幕启用时间线</p>}
          <Timeline chapters={chapters} />
        </>
      ) : (
        <CardTunnelPage
          key={String(reduced)}
          reduced={reduced}
          onSkip={showTimeline}
        />
      )}
      <div className="sample-notice">六个示例章节 · 内容仅用于叙事实验</div>
    </div>
  );
}
