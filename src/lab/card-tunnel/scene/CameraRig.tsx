import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3 } from "three";
import { smooth } from "../config/timeline";
import type { Progress } from "../types";
const anchors = [
  [-10, 3, 0],
  [-2.5, 6.8, 4.5],
  [0, 8.5, 2],
  [0, 2.2, 8],
  [-9, 3.8, 1],
].map((p) => new Vector3(...p));
const targets = [
  [2, 3, -12],
  [0, 0.7, -3],
  [0, 0, -2.5],
  [0, 1.8, -5.5],
  [1, 3, -12],
].map((p) => new Vector3(...p));
export function CameraRig({
  progress,
  reduced,
}: {
  progress: Progress;
  reduced: boolean;
}) {
  const target = useMemo(() => new Vector3(), []);
  useFrame(({ camera }) => {
    const p = progress.current;
    const segment =
      p < 0.24 ? 0 : p < 0.36 ? 1 : p < 0.46 ? 2 : p < 0.86 ? 3 : 4;
    const starts = [0, 0.24, 0.36, 0.46, 0.86];
    const ends = [0.24, 0.36, 0.46, 0.86, 1];
    const from = segment === 4 ? 3 : segment;
    const to = segment === 3 ? 3 : from + 1;
    const t = smooth((p - starts[segment]) / (ends[segment] - starts[segment]));
    if (reduced) {
      camera.position.copy(anchors[3]);
      target.copy(targets[3]);
    } else {
      camera.position.lerpVectors(anchors[from], anchors[to], t);
      target.lerpVectors(targets[from], targets[to], t);
    }
    camera.lookAt(target);
  }, -1);
  return null;
}
