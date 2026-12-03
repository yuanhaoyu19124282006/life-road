import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Group } from "three";
import { smooth } from "../config/timeline";
import { SCENE } from "../config/sceneConfig";
import type { Progress } from "../types";
export function Observer({
  progress,
  reduced,
}: {
  progress: Progress;
  reduced: boolean;
}) {
  const ref = useRef<Group>(null);
  useFrame(() => {
    ref.current?.scale.setScalar(
      reduced ? 1 : smooth((progress.current - 0.2) / 0.1),
    );
  });
  return (
    <group ref={ref} position={[0, 0, SCENE.observer.z]} name="observer">
      <mesh castShadow position={[0, 1.57, 0]}>
        <sphereGeometry args={[0.17, 16, 12]} />
        <meshStandardMaterial color="#202522" />
      </mesh>
      <mesh castShadow position={[0, 1.08, 0]}>
        <capsuleGeometry args={[0.22, 0.48, 6, 12]} />
        <meshStandardMaterial color="#252b28" />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh castShadow position={[side * 0.115, 0.43, 0]}>
            <capsuleGeometry args={[0.09, 0.66, 4, 10]} />
            <meshStandardMaterial color="#191e1b" />
          </mesh>
          <mesh
            castShadow
            position={[side * 0.29, 1.05, 0]}
            rotation={[0, 0, side * 0.1]}
          >
            <capsuleGeometry args={[0.065, 0.51, 4, 10]} />
            <meshStandardMaterial color="#202522" />
          </mesh>
          <mesh castShadow position={[side * 0.115, 0.06, -0.07]}>
            <boxGeometry args={[0.18, 0.12, 0.32]} />
            <meshStandardMaterial color="#171b19" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
