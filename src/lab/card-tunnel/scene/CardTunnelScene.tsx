import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MathUtils } from "three";
import { useEffect, type RefObject } from "react";
import { SCENE } from "../config/sceneConfig";
import { activeChapter, extraction } from "../config/timeline";
import type { Progress } from "../types";
import { CameraRig } from "./CameraRig";
import { TunnelWall } from "./TunnelWall";
import { Observer } from "./Observer";
import { Ground } from "./Ground";
import { SceneLights } from "./SceneLights";
function World({
  progress: progressRef,
  target,
  reduced,
  hud: hudRef,
}: {
  progress: Progress;
  target: Progress;
  reduced: boolean;
  hud: RefObject<HTMLDivElement | null>;
}) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const refresh = () => invalidate();
    window.addEventListener("scroll", refresh, { passive: true });
    window.addEventListener("journey-progress", refresh);
    return () => {
      window.removeEventListener("scroll", refresh);
      window.removeEventListener("journey-progress", refresh);
    };
  }, [invalidate]);
  useFrame((_, delta) => {
    progressRef.current = reduced
      ? target.current
      : MathUtils.damp(
          progressRef.current,
          target.current,
          8,
          Math.min(delta, 0.1),
        );
    if (Math.abs(progressRef.current - target.current) > 0.00001) invalidate();
    else progressRef.current = target.current;
  }, -2);
  useFrame(({ camera, gl, scene }) => {
    const p = progressRef.current;
    const active = activeChapter(p);
    const root = hudRef.current;
    if (root) {
      root.dataset.progress = p.toFixed(4);
      root.dataset.active = String(active);
      root
        .querySelectorAll<HTMLElement>("[data-chapter]")
        .forEach((el, index) => {
          el.style.opacity = String(extraction(p, index));
          el.setAttribute(
            "aria-hidden",
            String(index !== active || p < 0.46 || p > 0.92),
          );
        });
      root.querySelectorAll("nav button").forEach((el, index) => {
        if (index === active) el.setAttribute("aria-current", "step");
        else el.removeAttribute("aria-current");
      });
      const bar = root.querySelector("progress");
      if (bar) bar.value = Math.round(p * 100);
      const value = root.querySelector("[data-percent]");
      if (value) value.textContent = `${Math.round(p * 100)}%`;
      const number = root.querySelector(".current-number");
      if (number) number.textContent = String(active + 1).padStart(2, "0");
      root.dataset.meshes = String(gl.info.render.calls);
      root.dataset.camera = camera.position
        .toArray()
        .map((v) => v.toFixed(3))
        .join(",");
      root.dataset.wall = String(
        scene.getObjectByName("persistent-wall")?.children.length ?? 0,
      );
    }
  });
  return (
    <>
      <CameraRig progress={progressRef} reduced={reduced} />
      <SceneLights />
      <TunnelWall progress={progressRef} />
      <Observer progress={progressRef} reduced={reduced} />
      <Ground progress={progressRef} reduced={reduced} />
    </>
  );
}
export function CardTunnelScene(props: Parameters<typeof World>[0]) {
  return (
    <Canvas
      shadows
      frameloop="demand"
      dpr={1}
      camera={{ ...SCENE.camera, position: [-10, 3, 0] }}
      gl={{ antialias: true }}
      fallback={<p>三维渲染不可用，请切换 Classic Timeline 阅读全部章节。</p>}
    >
      <color attach="background" args={["#c5c4ba"]} />
      <fog attach="fog" args={["#c5c4ba", 24, 65]} />
      <World {...props} />
    </Canvas>
  );
}
