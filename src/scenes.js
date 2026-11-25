// Camera path through the world (x, y, z). The camera glides along this
// curve as the visitor scrolls (progress 0 → 1).
export const PATH = [
  [0, 0.25, 9],
  [0, 0.15, -4],
  [1.2, 0.6, -24],
  [-1.4, 1.2, -42],
  [1.5, 2.0, -62],
  [-0.6, 1.2, -84],
  [0, 0.9, -100],
  [-1.6, 1.4, -118],
  [1.6, 1.4, -138],
  [0, 1.1, -156],
  [0, 0.9, -172],
  [0.4, 0.7, -192],
  [0, 0.8, -212],
  [0, 0.7, -234],
];

// Progress values where the camera passes through a thin gold gate
// between environments.
export const GATES = [0.15, 0.44, 0.7, 0.905];

// Navigation stops + the progress window in which each caption is visible.
export const SCENES = [
  { id: 'threshold', label: 'Threshold', at: 0.0 },
  { id: 'index', label: 'Index', at: 0.17, from: 0.17, to: 0.4 },
  { id: 'works', label: 'Works', at: 0.47, from: 0.46, to: 0.68 },
  { id: 'tide', label: 'Tide', at: 0.73, from: 0.715, to: 0.885 },
  { id: 'gate', label: 'Gate', at: 0.95, from: 0.925, to: 1.01 },
];
