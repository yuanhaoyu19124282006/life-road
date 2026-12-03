import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import type { Chapter } from "../data/chapters";
import {
  cameraPosition,
  clamp,
  journeyConfig as config,
} from "../journeyConfig";
import { ChapterCard } from "./ChapterCard";

interface TunnelProps {
  chapters: Chapter[];
  onProgress: (progress: number) => void;
}

export function Tunnel({ chapters, onProgress }: TunnelProps) {
  const track = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const frames = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let frame = 0;
    let lastTime = 0;
    let current = 0;
    let target = 0;
    let pointerX = 0;
    let pointerY = 0;
    let x = 0;
    let y = 0;
    const count = chapters.length;

    function render(time: number) {
      const delta = Math.min(time - lastTime || 16, 50);
      lastTime = time;
      const smoothing = 1 - Math.exp(-delta / config.smoothingMs);
      current += (target - current) * smoothing;
      x += (pointerX - x) * smoothing;
      y += (pointerY - y) * smoothing;
      const camera = cameraPosition(current);
      if (world.current)
        world.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      cards.current.forEach((card, index) => {
        if (!card) return;
        const distance = index - camera;
        const z = -distance * config.cardSpacing;
        const side = index % 2 === 0 ? 1 : -1;
        const offsetX = side * (45 + Math.min(Math.max(distance, 0), 2) * 300);
        const offsetY = ((index % 3) - 1) * 100 * clamp(distance, 0, 1);
        const farFade = clamp(
          1 - Math.max(distance, 0) / (config.spaceDepth / config.cardSpacing),
          config.farOpacity,
          config.nearOpacity,
        );
        const exitFade = clamp((distance + 0.7) / 0.5, 0, 1);
        card.style.transform = `translate3d(${offsetX}px, ${offsetY}px, ${z}px) rotateY(${-side * config.rotationDeg}deg)`;
        card.style.opacity = String(farFade * exitFade);
        card.style.visibility = distance < -0.7 ? "hidden" : "visible";
        card.setAttribute("aria-hidden", String(Math.round(camera) !== index));
      });
      frames.current.forEach((element, index) => {
        if (!element) return;
        const distance = index - camera;
        element.style.transform = `translateZ(${-distance * config.cardSpacing}px)`;
        element.style.opacity = String(clamp((distance + 0.8) / 2, 0, 0.4));
      });
      onProgress(current);
      if (
        Math.abs(current - target) > 0.0001 ||
        Math.abs(x - pointerX) > 0.01 ||
        Math.abs(y - pointerY) > 0.01
      ) {
        frame = requestAnimationFrame(render);
      } else {
        frame = 0;
      }
    }

    function schedule() {
      if (!frame) {
        lastTime = 0;
        frame = requestAnimationFrame(render);
      }
    }
    function onScroll() {
      const element = track.current;
      if (!element) return;
      const range = element.offsetHeight - window.innerHeight;
      target =
        clamp(-element.getBoundingClientRect().top / Math.max(1, range), 0, 1) *
        (count - 1);
      schedule();
    }
    function onPointer(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      pointerX = (event.clientX / window.innerWidth - 0.5) * config.parallaxPx;
      pointerY = (event.clientY / window.innerHeight - 0.5) * config.parallaxPx;
      schedule();
    }
    function resetPointer() {
      pointerX = 0;
      pointerY = 0;
      schedule();
    }
    onScroll();
    current = target;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("pointerleave", resetPointer);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", resetPointer);
    };
  }, [chapters, onProgress]);

  const style = {
    height: `${100 + (((chapters.length - 1) * config.scrollScreensPerChapter) / config.cameraSpeed) * 100}vh`,
    "--card-width": `${config.cardWidth}px`,
    "--card-height": `${config.cardHeight}px`,
    "--perspective": `${config.perspective}px`,
  } as CSSProperties;

  return (
    <div
      className="tunnel-track"
      ref={track}
      style={style}
      data-testid="tunnel"
    >
      <div className="scene">
        <div className="vanishing-point" aria-hidden="true" />
        <div className="scene-floor" aria-hidden="true" />
        <div className="perspective">
          <div className="world" ref={world}>
            {chapters.map((chapter, index) => (
              <div
                key={`frame-${chapter.id}`}
                className="space-frame"
                aria-hidden="true"
                ref={(element) => {
                  frames.current[index] = element;
                }}
              />
            ))}
            {chapters.map((chapter, index) => (
              <article
                className="journey-card"
                key={chapter.id}
                aria-label={`${index + 1}. ${chapter.title} / ${chapter.titleZh}`}
                ref={(element) => {
                  cards.current[index] = element;
                }}
              >
                <ChapterCard chapter={chapter} index={index} />
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
