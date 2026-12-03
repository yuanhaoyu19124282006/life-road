export const SCENE = {
  camera: { fov: 65, near: 0.1, far: 200 },
  wall: {
    radius: 14,
    rows: 5,
    columns: 20,
    angularStep: (Math.PI / 180) * 14,
    rowSpacing: 2.05,
    cardWidth: 3.3,
    cardHeight: 1.86,
  },
  featured: { width: 5.6, height: 3.15, forwardOffset: 5 },
  observer: { height: 1.75, z: 1.4 },
  scroll: { pages: 7, damping: 0.18 },
};
