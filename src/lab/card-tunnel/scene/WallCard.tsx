import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  DoubleSide,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
} from "three";
import type { PlaneGeometry, Texture } from "three";
import { SCENE } from "../config/sceneConfig";
import { extraction } from "../config/timeline";
import type { Progress } from "../types";
const heroPosition = new Vector3(0, 3.5, -5);
const heroRotation = new Quaternion();
export interface WallCardProps {
  geometry: PlaneGeometry;
  texture: Texture;
  position: Vector3;
  rotation: Quaternion;
  progress: Progress;
  chapterIndex?: number;
}
export function WallCard({
  geometry,
  texture,
  position,
  rotation,
  progress,
  chapterIndex,
}: WallCardProps) {
  const mesh = useRef<Mesh>(null);
  const material = useRef<MeshStandardMaterial>(null);
  useFrame(() => {
    if (!mesh.current || !material.current) return;
    const t =
      chapterIndex === undefined
        ? 0
        : extraction(progress.current, chapterIndex);
    mesh.current.position.lerpVectors(position, heroPosition, t);
    mesh.current.quaternion.slerpQuaternions(rotation, heroRotation, t);
    mesh.current.scale.setScalar(
      1 + t * (SCENE.featured.width / SCENE.wall.cardWidth - 1),
    );
    material.current.color.setScalar(0.65 + t * 0.35);
  });
  return (
    <mesh
      ref={mesh}
      geometry={geometry}
      position={position}
      quaternion={rotation}
    >
      <meshStandardMaterial
        ref={material}
        map={texture}
        side={DoubleSide}
        roughness={0.85}
      />
    </mesh>
  );
}
