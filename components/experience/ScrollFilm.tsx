"use client";
import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { T } from "@/lib/i18n";

// Frames cut from Ozotec's own Bheem CAD film: 0-59 the bike turns, 60-129 the battery opens, 130-179 the motor opens.
const FRAMES = 180;
const CHAPTERS = [
  { from: 0, eyebrow: "Bheem Q7 · MUV", title: "Walk around it.", text: "Built to carry: 295 kg payload and up to 140 km a charge." },
  { from: 60, eyebrow: "The battery", title: "Now open the pack.", text: "LiFePO4 cells, layer by layer, in a sealed IP67 case." },
  { from: 130, eyebrow: "The motor", title: "3 kW, taken apart.", text: "Rotor, stator, housing and chain drive. Up to 65 km/h." },
];

/** Coarse to fine: every 16th frame first, so the film can be scrubbed early and sharpens as it loads. */
export function loadOrder(total: number, step: number) {
  const seen = new Set<number>();
  for (let s = step * 16; s >= step; s /= 2) for (let i = 0; i < total; i += s) seen.add(i);
  return [...seen];
}

export default function ScrollFilm() {
  const box = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<(HTMLImageElement | undefined)[]>([]);
  const want = useRef(0);
  const [chapter, setChapter] = useState(0);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end end"] });

  const draw = useRef(() => {});
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    want.current = Math.round(p * (FRAMES - 1));
    setChapter(CHAPTERS.findLastIndex((c) => want.current >= c.from));
    draw.current();
  });

  useEffect(() => {
    const cv = canvas.current, el = box.current;
    if (!cv || !el) return;
    const ctx = cv.getContext("2d")!;
    const small = window.matchMedia("(max-width: 767px)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let raf = 0, stopped = false;

    const paint = () => {
      raf = 0;
      // nearest frame that is ready, without crossing into another chapter
      const c = CHAPTERS.findLastIndex((x) => want.current >= x.from);
      const lo = CHAPTERS[c].from, hi = (CHAPTERS[c + 1]?.from ?? FRAMES) - 1;
      let img: HTMLImageElement | undefined;
      for (let d = 0; d < FRAMES && !img; d++) {
        if (want.current - d >= lo) img = frames.current[want.current - d];
        if (!img && want.current + d <= hi) img = frames.current[want.current + d];
      }
      if (!img) return;
      // cover on wide screens; on tall ones stop at 1.4 screen widths so the loose parts stay in view
      const s = Math.min(Math.max(cv.width / img.width, cv.height / img.height), (cv.width * 1.4) / img.width);
      const w = img.width * s, h = img.height * s;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const y = h < cv.height ? (cv.height - h) * 0.46 : (cv.height - h) / 2; // tall screens: leave the top for the words
      ctx.drawImage(img, (cv.width - w) / 2, y, w, h);
      if (h < cv.height) {
        // melt the film's top and bottom edges into the section colour
        const g = ctx.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, "#000"); g.addColorStop(0.18, "transparent"); g.addColorStop(0.82, "transparent"); g.addColorStop(1, "#000");
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = g; ctx.fillRect(0, y - 1, cv.width, h + 2);
        ctx.globalCompositeOperation = "source-over";
      }
    };
    draw.current = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const fit = () => {
      const r = Math.min(1.5, devicePixelRatio);
      cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r;
      draw.current();
    };
    const ro = new ResizeObserver(fit);
    ro.observe(cv);

    const order = loadOrder(FRAMES, 2 * (saveData ? 4 : 1)); // even frames: both sizes have them
    if (!small && !saveData) for (let i = 1; i < FRAMES; i += 2) order.push(i);
    const next = async (): Promise<void> => {
      const i = order.shift();
      if (i === undefined || stopped) return;
      const img = new Image();
      img.src = `/ozotec/film/${small ? "sm" : "lg"}/${String(i).padStart(3, "0")}.webp`;
      try { await img.decode(); frames.current[i] = img; draw.current(); } catch { /* a missing frame is covered by its neighbour */ }
      return next();
    };
    // Download only when the film is about a screen and a half away.
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); for (let k = 0; k < 4; k++) next(); } }, { rootMargin: "150% 0px" });
    io.observe(el);
    return () => { stopped = true; io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); frames.current = []; };
  }, []);

  return (
    <section ref={box} className="relative h-[500svh] text-[#1d1410]" aria-label="Inside the Bheem">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#f2b01e]">
        {/* the film's grey studio is lifted to white, then multiplied away into the poster yellow */}
        <canvas ref={canvas} className="absolute inset-0 h-full w-full mix-blend-multiply brightness-[1.6]" role="img" aria-label="The Bheem Q7 turns, then its battery and motor come apart as you scroll" />
        <div className="wrap pointer-events-none relative grid h-full pb-10 pt-24">
          {CHAPTERS.map((c, i) => (
            <div key={c.title} aria-hidden={chapter !== i} className={`col-start-1 row-start-1 grid content-start gap-3 transition-[opacity,translate] duration-500 ease-out-expo lg:content-end ${chapter === i ? "opacity-100" : "translate-y-6 opacity-0"}`}>
              <p className="font-bold"><T>{c.eyebrow}</T></p>
              <h2 className="max-w-[12ch] text-4xl font-extrabold leading-[0.95] sm:text-6xl"><T>{c.title}</T></h2>
              <p className="max-w-[36ch] font-medium"><T>{c.text}</T></p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
