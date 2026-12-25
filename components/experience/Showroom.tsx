"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight } from "lucide-react";
import { T } from "@/lib/i18n";
import { maxKm, minPrice } from "@/lib/data";
import { inr } from "@/lib/money";
import { speedText } from "@/lib/specs";
import { BAYS, stopAt } from "./bays";

const Scene = dynamic(() => import("./ShowroomScene"), { ssr: false });
const STOPS = BAYS.length + 1;

function hasWebGL() {
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
}

export default function Showroom() {
  const box = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [stop, setStop] = useState(0);
  const [mode, setMode] = useState<"wait" | "3d" | "photo">("wait");
  const [still, setStill] = useState(false);
  const [active, setActive] = useState(true);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => { progress.current = p; setStop(Math.round(stopAt(p, STOPS))); });

  useEffect(() => {
    setMode(hasWebGL() ? "3d" : "photo");
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);

  const goTo = (i: number) => {
    const el = box.current; if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (i / (STOPS - 1)) * (el.offsetHeight - window.innerHeight) }); // smoothness comes from the CSS, which respects reduced motion
  };
  const panel = (i: number) => ({
    inert: stop !== i,
    className: `col-start-1 row-start-1 grid gap-3 self-end transition-[opacity,translate] duration-500 ease-out-expo sm:gap-4 lg:self-center ${stop === i ? "opacity-100" : "translate-y-6 opacity-0"}`,
  });

  return (
    <section ref={box} style={{ height: `${STOPS * 100}svh` }} className="relative bg-ink text-white" aria-label="3D showroom">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0" aria-hidden>
          {mode === "3d" && <Scene progress={progress} active={active} still={still} />}
          {mode === "photo" && <div className="studio-night h-full"><Image src={BAYS[Math.max(0, stop - 1)].src} alt="" fill className="object-contain p-10 pb-[45vh] lg:pb-10 lg:pl-[45vw]" /></div>}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/20 via-40% to-transparent lg:bg-gradient-to-r lg:from-ink/80 lg:via-transparent" />

        <div className="wrap pointer-events-none relative grid h-full grid-rows-[minmax(0,1fr)] pb-24 pt-24 [&_a]:pointer-events-auto lg:pb-20">
          <div {...panel(0)}>
            <p className="eyebrow"><T>{"The Ozotec showroom"}</T></p>
            <h1 className="max-w-[7ch] text-5xl font-extrabold leading-[0.95] sm:text-7xl [html[lang=ta]_&]:max-w-[14ch] [html[lang=ta]_&]:sm:text-5xl"><T>{"Scroll to walk in."}</T></h1>
            <p className="max-w-[34ch] text-white/75"><T>{"Five electric rides from Coimbatore, parked and waiting. Meet them one by one."}</T></p>
          </div>
          {BAYS.map(({ model: m }, i) => (
            <div key={m.id} {...panel(i + 1)}>
              <p className="eyebrow"><T>{m.kind}</T> · {i + 1}/{BAYS.length}</p>
              <h2 className="text-5xl font-extrabold leading-[0.95] sm:text-7xl">{m.name}</h2>
              <p className="max-w-[34ch] text-white/75"><T>{m.tagline}</T></p>
              <dl className="flex gap-6">
                {[["Range up to", maxKm(m), "km"], ["Top speed", speedText(m), "km/h"], ["From", inr(minPrice(m)), ""]].map(([k, v, u]) => (
                  <div key={k}>
                    <dt className="text-xs text-white/60"><T>{String(k)}</T></dt>
                    <dd className="num whitespace-nowrap font-display text-2xl font-bold sm:text-3xl">{v}<span className="ml-1 text-sm font-medium text-white/60">{u}</span></dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link href={`/book?model=${m.id}`} className="inline-flex h-12 items-center rounded-full bg-signal px-6 font-semibold transition-colors hover:bg-signal-2"><T>{"Book"}</T></Link>
                <Link href={`/models/${m.id}`} className="group inline-flex h-12 items-center gap-2 rounded-full px-6 ring-1 ring-white/25 transition-colors hover:bg-white/10"><T>{"Explore"}</T> <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></Link>
              </div>
            </div>
          ))}
        </div>

        <nav aria-label="Showroom bays" className="wrap absolute inset-x-0 bottom-5 flex lg:bottom-8">
          {["The line-up", ...BAYS.map((b) => b.model.name)].map((n, i) => (
            <button key={n} onClick={() => goTo(i)} aria-label={n} aria-current={stop === i ? "step" : undefined} className="group grid h-11 w-11 cursor-pointer place-items-center">
              <span className={`h-1 rounded-full transition-all duration-300 ${stop === i ? "w-9 bg-signal" : "w-6 bg-white/35 group-hover:bg-white/70"}`} />
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
