"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { T } from "@/lib/i18n";
import { MODELS, minPrice } from "@/lib/data";
import { inr } from "@/lib/money";

// First 2.7 s of each clip in film-kit. Never use more of shot-1: up close, the AI drew another maker's logo on the badge.
const FRAMES = 65;

/** Coarse to fine: every 16th frame first, so the film can be scrubbed early and sharpens as it loads. */
function loadOrder(total: number, step: number) {
  const seen = new Set<number>();
  for (let s = step * 16; s >= step; s /= 2) for (let i = 0; i < total; i += s) seen.add(i);
  return [...seen];
}

type Props = { film: "street" | "farm" | "porch"; still?: boolean; model: string; title: string; text?: string; alt: string; first?: boolean };

/** One full screen of real-looking film, played by the scroll. `still` has no clip: the single picture zooms gently instead. */
export default function BikeFilm({ film, model, title, text, alt, first, still }: Props) {
  const m = MODELS.find((x) => x.id === model)!;
  const km = m.variants.map((v) => v.km);
  const Title = first ? "h1" : "h2";
  const box = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef(() => {}), want = useRef(0);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 1], still ? [1, 1.12] : [1, 1]);
  useMotionValueEvent(scrollYProgress, "change", (p) => { want.current = Math.round(p * (FRAMES - 1)); draw.current(); });

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d"), el = box.current;
    if (!ctx || !el) return;
    const small = window.matchMedia("(max-width: 767px)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const frames: (HTMLImageElement | undefined)[] = [];
    let raf = 0, stopped = false;
    const paint = () => {
      raf = 0;
      for (let d = 0; d < FRAMES; d++) {
        const img = frames[want.current - d] ?? frames[want.current + d];
        if (img) return ctx.drawImage(img, 0, 0, 1280, 720);
      }
    };
    draw.current = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const order = loadOrder(FRAMES, saveData ? 8 : 2); // the small set has even frames only
    if (!small && !saveData) for (let i = 1; i < FRAMES; i += 2) order.push(i);
    const next = async (): Promise<void> => {
      const i = order.shift();
      if (i === undefined || stopped) return;
      const img = new Image();
      img.src = `/ozotec/film/${film}/${small ? "sm" : "lg"}/${String(i).padStart(3, "0")}.webp`;
      try { await img.decode(); frames[i] = img; draw.current(); } catch { /* a missing frame is covered by its neighbour */ }
      return next();
    };
    // Download only when the film is about a screen and a half away.
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); for (let k = 0; k < 4; k++) next(); } }, { rootMargin: "150% 0px" });
    io.observe(el);
    return () => { stopped = true; io.disconnect(); cancelAnimationFrame(raf); };
  }, [film]);

  // phones: film on top, words below on the road colour; wide screens: words over the empty side of the street
  const fill = `absolute inset-x-0 top-0 h-[64svh] w-full object-cover lg:h-full lg:object-center ${film === "street" ? "object-[77%_50%]" : "object-[67%_50%]"}`;
  return (
    <section ref={box} className="relative h-[220svh] text-white" aria-label={m.name}>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-ink">
        <motion.img style={{ scale }} src={`/ozotec/film/${film}/lg/000.webp`} alt={alt} fetchPriority={first ? "high" : "auto"} loading={first ? "eager" : "lazy"} className={`${fill} motion-reduce:!transform-none`} />
        {!still && <canvas ref={canvas} width={1280} height={720} aria-hidden className={fill} />}
        <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-ink)_36%,transparent_52%)] lg:bg-[linear-gradient(to_right,rgb(0_8_20/.85),transparent_55%)]" />
        <div className="wrap relative grid h-full content-end gap-3 pb-8 lg:content-center lg:gap-5 lg:pb-0">
          <Title className="max-w-[11ch] text-4xl font-bold leading-[1.02] md:text-5xl lg:text-7xl [html[lang=ta]_&]:max-w-none [html[lang=ta]_&]:text-2xl [html[lang=ta]_&]:lg:max-w-[14ch] [html[lang=ta]_&]:lg:text-4xl"><T>{title}</T></Title>
          <p className="num lg:max-w-[24rem] lg:text-xl">{text ? <T>{text}</T> : <b>{m.name}</b>}<br /><T>{"From"}</T> {inr(minPrice(m))}{km.length > 1 && <>, {Math.min(...km)}–{Math.max(...km)} km <T>{"by battery"}</T></>}</p>
          <Link href={`/book?model=${m.id}`} className="inline-flex h-12 items-center justify-self-start rounded-full bg-white px-7 font-bold text-[#1d1410] transition-transform hover:scale-105"><T>{"Book"}</T></Link>
          <p className="pr-16 text-xs text-white/75"><T>{"Scene made with AI from a photo of the bike."}</T></p>
        </div>
      </div>
    </section>
  );
}
