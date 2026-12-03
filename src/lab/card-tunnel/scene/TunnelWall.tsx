import { useEffect, useMemo } from "react";
import {
  CanvasTexture,
  Euler,
  PlaneGeometry,
  Quaternion,
  SRGBColorSpace,
  Vector3,
} from "three";
import { SCENE } from "../config/sceneConfig";
import { chapters } from "../data/chapters";
import type { Progress } from "../types";
import { WallCard } from "./WallCard";
import { FeaturedCard } from "./FeaturedCard";

function makeTexture(index: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 432;
  const ctx = canvas.getContext("2d")!;
  const palettes = [
    ["#b77c59", "#e5c7a0"],
    ["#548582", "#b6d4c6"],
    ["#b29a62", "#eee0b2"],
    ["#66708d", "#bac9df"],
    ["#987c98", "#dfc9d9"],
    ["#607e57", "#d2d9a7"],
  ];
  const [dark, light] = palettes[index];
  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, 768, 432);
  const gradient = ctx.createRadialGradient(390, 180, 10, 390, 180, 340);
  gradient.addColorStop(0, light);
  gradient.addColorStop(1, dark);
  ctx.fillStyle = gradient;
  ctx.fillRect(12, 12, 744, 408);
  ctx.strokeStyle = light;
  ctx.lineWidth = 3;
  for (let ring = 0; ring < 8; ring++) {
    ctx.beginPath();
    ctx.ellipse(
      384,
      200,
      65 + ring * 25,
      60 + ring * 12,
      index * 0.3,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(384 + index * 10, 190, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff4dc";
  ctx.font = "26px sans-serif";
  ctx.fillText(chapters[index].title, 32, 380);
  ctx.font = "14px sans-serif";
  ctx.fillText(chapters[index].theme, 32, 40);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
export function TunnelWall({ progress }: { progress: Progress }) {
  const resources = useMemo(
    () => ({
      geometry: new PlaneGeometry(SCENE.wall.cardWidth, SCENE.wall.cardHeight),
      textures: chapters.map((_, i) => makeTexture(i)),
    }),
    [],
  );
  useEffect(
    () => () => {
      resources.geometry.dispose();
      resources.textures.forEach((t) => t.dispose());
    },
    [resources],
  );
  const slots = useMemo(
    () =>
      Array.from(
        { length: SCENE.wall.rows * SCENE.wall.columns },
        (_, index) => {
          const row = Math.floor(index / SCENE.wall.columns);
          const column = index % SCENE.wall.columns;
          const theta =
            (column - (SCENE.wall.columns - 1) / 2) * SCENE.wall.angularStep;
          return {
            position: new Vector3(
              SCENE.wall.radius * Math.sin(theta),
              5 + (2 - row) * SCENE.wall.rowSpacing,
              -SCENE.wall.radius * Math.cos(theta),
            ),
            rotation: new Quaternion().setFromEuler(new Euler(0, -theta, 0)),
          };
        },
      ),
    [],
  );
  return (
    <group name="persistent-wall">
      {slots.map((slot, index) => {
        const chapterIndex = chapters.findIndex((c) =>
          c.wallCardIds.includes(`wall-${index}`),
        );
        const Component = chapterIndex >= 0 ? FeaturedCard : WallCard;
        return (
          <Component
            key={index}
            {...slot}
            geometry={resources.geometry}
            texture={
              resources.textures[
                chapterIndex >= 0 ? chapterIndex : index % chapters.length
              ]
            }
            progress={progress}
            chapterIndex={chapterIndex >= 0 ? chapterIndex : undefined}
          />
        );
      })}
    </group>
  );
}
