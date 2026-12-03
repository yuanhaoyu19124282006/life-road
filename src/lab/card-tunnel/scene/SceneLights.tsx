export function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.45} />
      <hemisphereLight args={["#fff1d5", "#727c78", 1.1]} />
      <directionalLight
        castShadow
        position={[3, 10, 5]}
        intensity={2}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
    </>
  );
}
