import { MODELS } from "@/lib/data";

/** Scene data per model. `lamp`, `front` and `rear` are measured on the cut-out photo, as shares of its size from the top left. */
const SCENE = {
  "flio-pro": { photo: "flio-pro-v2", ratio: 0.8, height: 2.3, lamp: [0.2, 0.43], front: 0.17, rear: [0.85, 0.79], glow: "#e03b3b" },
  "flio-neo": { photo: "flio-neo", ratio: 0.742, height: 2.35, lamp: [0.37, 0.2], front: 0.17, rear: [0.86, 0.78], glow: "#8f7cf0" },
  "flio-max": { photo: "flio-max-v2", ratio: 0.882, height: 2.3, lamp: [0.43, 0.15], front: 0.13, rear: [0.87, 0.79], glow: "#2f7bff" },
  "bheem-lite": { photo: "bheem-lite", ratio: 1.27, height: 1.95, lamp: [0.21, 0.23], front: 0.17, rear: [0.88, 0.65], glow: "#19b37a" },
  "bheem-q7": { photo: "bheem", ratio: 0.923, height: 2.4, lamp: [0.245, 0.29], front: 0.15, rear: [0.88, 0.75], glow: "#f0a030" },
} as const;

export const BAYS = MODELS.map((m) => {
  const s = SCENE[m.id as keyof typeof SCENE];
  if (!s) throw new Error(`No showroom scene data for model "${m.id}"`); // fails the build, not the visitor
  return { ...s, model: m, src: `/ozotec/showroom/${s.photo}.webp` };
});
export type Bay = (typeof BAYS)[number];

/** Scroll progress (0..1) → position in stops (0 = whole line-up, 1..n = one bike), resting at each stop. */
export function stopAt(progress: number, stops: number) {
  const x = Math.min(1, Math.max(0, progress)) * (stops - 1);
  const i = Math.min(stops - 2, Math.floor(x));
  const t = Math.min(1, Math.max(0, (x - i - 0.25) / 0.5));
  return i + t * t * (3 - 2 * t);
}
