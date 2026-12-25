"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { T } from "@/lib/i18n";
import { MODELS, minPrice, type Model } from "@/lib/data";
import { inr } from "@/lib/money";
import { posterOf } from "./posters";

const kmText = (m: Model) => {
  const km = m.variants.map((v) => v.km), lo = Math.min(...km), hi = Math.max(...km);
  return lo === hi ? `${hi} km` : `${lo}–${hi} km`;
};

/** One full-screen poster that becomes five colour doors. Scrolling (or tapping a door) opens the next bike. */
export default function Doors() {
  const box = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setOpen(Math.round(p * (MODELS.length - 1))));

  const goTo = (i: number) => {
    const el = box.current; if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (i / (MODELS.length - 1)) * (el.offsetHeight - window.innerHeight) });
  };

  return (
    <section ref={box} style={{ height: `${MODELS.length * 90}svh` }} className="relative" aria-label="Meet the bikes">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden lg:flex-row">
        {MODELS.map((m, i) => {
          const p = posterOf(m.id), on = open === i, away = open === 0 && !on; // the first poster fills the screen; the doors arrive with the scroll
          const Name = i === 0 ? "h1" : "h2";
          return (
            <article key={m.id} style={{ background: p.bg, color: p.fg, flexGrow: on ? 1 : 0 }}
              className={`relative min-h-0 min-w-0 overflow-hidden transition-[flex-grow,flex-basis] duration-700 ease-out-expo ${on || away ? "basis-0" : i === 0 ? "basis-[7.5rem] lg:basis-[10vw]" : "basis-11 lg:basis-[10vw]"}`}>
              {/* giant family name behind the bike */}
              <p aria-hidden className={`pointer-events-none absolute -bottom-[0.14em] left-[2vw] select-none whitespace-nowrap font-display font-extrabold leading-[0.8] tracking-[-0.015em] [font-variant-ligatures:none] transition-[opacity,translate] duration-700 ease-out-expo max-lg:bottom-[24%] ${p.word === "flio" ? "text-[78vw] lg:text-[44vw]" : "text-[36vw] lg:text-[19vw]"} ${on ? "opacity-100" : "translate-y-1/4 opacity-0"}`} style={{ color: p.wordColor }}>{p.word}</p>

              <div className={`pointer-events-none absolute inset-x-[5%] bottom-[19%] top-[30%] transition-[opacity,scale,translate] duration-700 ease-out-expo lg:inset-x-auto lg:bottom-[7%] lg:left-1/2 lg:-translate-x-1/2 ${i === 0 ? "lg:top-[13%] lg:w-[46vw]" : "lg:top-[33%] lg:w-[42vw]"} ${on ? "lg:-translate-x-[44%]" : "max-lg:translate-x-1/2 max-lg:opacity-0 lg:-translate-y-[20%] lg:scale-[0.72]"}`}>
                <Image src={p.photo} alt={on ? `${m.name}, ${m.kind.toLowerCase()}` : ""} fill priority={i === 0} sizes="(max-width:1024px) 90vw, 46vw" className={`object-contain object-bottom ${i === 0 ? "ride-in" : ""}`} />
              </div>

              {/* closed door */}
              <button onClick={() => goTo(i)} tabIndex={on || away ? -1 : 0} aria-hidden={on || away} aria-label={m.name}
                className={`absolute inset-0 cursor-pointer transition-opacity duration-300 ${on || away ? "pointer-events-none opacity-0" : "opacity-100"}`}>
                <span className={`absolute bottom-2.5 left-4 whitespace-nowrap font-display text-xl font-extrabold tracking-tight lg:left-1/2 ${i === MODELS.length - 1 ? "lg:bottom-24" : "lg:bottom-6"} lg:-translate-x-1/2 lg:rotate-180 lg:text-4xl lg:[writing-mode:vertical-rl]`}>{m.name}</span>
              </button>

              {/* open door */}
              <div inert={!on} className={`pointer-events-none absolute inset-0 flex w-screen flex-col justify-between p-4 transition-opacity lg:w-auto lg:p-10 ${i === 0 ? "pt-24 lg:pt-32" : "lg:pt-32"} ${on ? "opacity-100 delay-200 duration-500" : "opacity-0 duration-150"}`}>
                <div className="grid gap-2 lg:max-w-[22rem] lg:gap-4">
                  <Name className="text-4xl font-extrabold leading-none lg:text-6xl [html[lang=ta]_&]:lg:text-4xl">{i === 0 ? <T>{"Charge at home. Skip the pump."}</T> : m.name}</Name>
                  <p className="max-w-[36ch] text-[0.95rem] leading-snug lg:text-lg max-lg:[@media(max-height:700px)]:hidden">{i === 0 && <b>{m.name}. </b>}<span className={i === 0 ? "[html[lang=ta]_&]:hidden" : ""}><T>{m.tagline}</T></span></p>
                </div>
                <div className="flex items-end justify-between gap-4 pr-16 lg:absolute lg:right-10 lg:top-32 lg:grid lg:justify-items-end lg:gap-5 lg:pr-0 lg:text-right">
                  <p className="num leading-tight"><span className="text-sm lg:text-lg"><T>{"From"}</T></span><br />
                    <b className="font-display text-3xl font-extrabold tracking-tight lg:text-6xl">{inr(minPrice(m))}</b><br />
                    <span className="text-sm lg:text-lg">{kmText(m)}{m.variants.length > 1 && <span className="max-lg:hidden">, <T>{"by battery"}</T></span>}</span></p>
                  <div className="pointer-events-auto flex gap-2">
                    <Link href={`/models/${m.id}`} className="hidden h-12 items-center rounded-full px-5 font-bold ring-2 ring-current lg:inline-flex"><T>{"Explore"}</T></Link>
                    <Link href={`/book?model=${m.id}`} className="inline-flex h-12 items-center rounded-full bg-[#1d1410] px-6 font-bold text-[#fff6e9] transition-transform hover:scale-105"><T>{"Book"}</T></Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
