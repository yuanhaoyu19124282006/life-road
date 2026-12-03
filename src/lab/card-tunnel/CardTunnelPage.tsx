import { useEffect, useRef } from "react";
import { CardTunnelScene } from "./scene/CardTunnelScene";
import { CardTunnelHUD } from "./ui/CardTunnelHUD";
import { chapterProgress, clamp } from "./config/timeline";
import { SCENE } from "./config/sceneConfig";
export function CardTunnelPage({
  reduced,
  onSkip,
}: {
  reduced: boolean;
  onSkip: () => void;
}) {
  const progress = useRef(reduced ? 0.54 : 0);
  const target = useRef(reduced ? 0.54 : 0);
  const hud = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => {
      if (!reduced)
        target.current = clamp(
          window.scrollY / (window.innerHeight * (SCENE.scroll.pages - 1)),
        );
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [reduced]);
  function goToChapter(index: number) {
    const p = chapterProgress(index);
    if (reduced) {
      target.current = p;
      window.dispatchEvent(new Event("journey-progress"));
    } else
      window.scrollTo({
        top: p * window.innerHeight * (SCENE.scroll.pages - 1),
        behavior: "instant",
      });
  }
  return (
    <main
      className="spatial-page"
      style={{ height: reduced ? "100vh" : `${SCENE.scroll.pages * 100}vh` }}
      aria-label="三维成长隧道"
      data-testid="tunnel"
    >
      <div className="spatial-stage">
        <CardTunnelScene
          progress={progress}
          target={target}
          reduced={reduced}
          hud={hud}
        />
        <CardTunnelHUD hud={hud} onChapter={goToChapter} onSkip={onSkip} />
      </div>
    </main>
  );
}
