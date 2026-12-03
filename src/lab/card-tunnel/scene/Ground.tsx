import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshStandardMaterial } from "three";
import { smooth } from "../config/timeline";
import type { Progress } from "../types";
export function Ground({
  progress,
  reduced,
}: {
  progress: Progress;
  reduced: boolean;
}) {
  const material = useRef<MeshStandardMaterial>(null);
  useFrame(() => {
    if (material.current)
      material.current.opacity = reduced
        ? 1
        : smooth((progress.current - 0.2) / 0.07);
  });
  return (
    <mesh
      receiveShadow
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -0.02, 0]}
    >
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial
        ref={material}
        color="#9a978c"
        roughness={0.85}
        transparent
      />
    </mesh>
  );
}
