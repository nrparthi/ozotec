const CREAM = "#fff6e9", DARK = "#1d1410";
/** Poster colours per model. Text on each ground passes 4.5:1. */
const POSTERS: Record<string, { photo: string; word: "flio" | "bheem"; bg: string; fg: string; wordColor: string }> = {
  "flio-pro": { photo: "/ozotec/showroom/flio-pro-v2.webp", word: "flio", bg: "#d23018", fg: CREAM, wordColor: CREAM },
  "flio-neo": { photo: "/ozotec/showroom/flio-neo.webp", word: "flio", bg: "#5b3fd6", fg: CREAM, wordColor: "#ffc93c" },
  "flio-max": { photo: "/ozotec/showroom/flio-max-v2.webp", word: "flio", bg: "#0f62c4", fg: CREAM, wordColor: "#9fd3ff" },
  "bheem-lite": { photo: "/ozotec/showroom/bheem-lite.webp", word: "bheem", bg: "#f2b01e", fg: DARK, wordColor: CREAM },
  "bheem-q7": { photo: "/ozotec/showroom/bheem.webp", word: "bheem", bg: "#f3e3c8", fg: DARK, wordColor: "#d23018" },
};
export const posterOf = (id: string) => {
  const p = POSTERS[id];
  if (!p) throw new Error(`No poster for model "${id}"`); // fails the build, not the visitor
  return p;
};
