export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const COLORS = {
  midnight: "#080D17",
  surface: "#111827",
  green: "#22C55E",
  blue: "#2563EB",
  amber: "#F59E0B",
  red: "#EF4444",
  text: "#F8FAFC",
  muted: "#94A3B8",
} as const;

export const SCENE_WINDOWS = {
  s1: { from: 0, duration: 360 },     // 00:00 - 00:12
  s2: { from: 360, duration: 390 },   // 00:12 - 00:25
  s3: { from: 750, duration: 450 },   // 00:25 - 00:40
  s4: { from: 1200, duration: 540 },  // 00:40 - 00:58
  s5: { from: 1740, duration: 420 },  // 00:58 - 01:12
  s6: { from: 2160, duration: 420 },  // 01:12 - 01:26
  s7: { from: 2580, duration: 420 },  // 01:26 - 01:40
  s8: { from: 3000, duration: 360 },  // 01:40 - 01:52
  s9: { from: 3360, duration: 240 },  // 01:52 - 02:00 (Total 3600 = 120s)
} as const;
