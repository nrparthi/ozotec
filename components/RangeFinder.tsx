"use client";
import { T } from "@/lib/i18n";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { bestFor } from "@/lib/data";
import { inr, lease } from "@/lib/money";

export default function RangeFinder() {
  const [km, setKm] = useState(35);
  const best = bestFor(km);
  const covers = best.v.km >= km * 1.25;

  return (
    <section className="relative overflow-hidden bg-ink text-white" aria-labelledby="range-h">
      <div className="wrap relative grid items-center gap-8 py-20 lg:grid-cols-2 lg:py-28">
        {/* the cheapest bike that fits the slider */}
        <div className="relative order-2 h-[300px] sm:h-[460px] lg:order-1 lg:h-[560px]">
          <AnimatePresence initial={false}>
            <motion.div key={best.m.id} initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-0">
              <Image src={best.m.cut} alt={best.m.name} fill sizes="(max-width:1024px) 92vw, 45vw" className="object-contain" />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="order-1 grid gap-6 lg:order-2">
          <h2 id="range-h" className="text-4xl font-extrabold leading-[1] sm:text-6xl"><T>{"How far do you ride every day?"}</T></h2>
          <p className="max-w-[46ch] text-white/65"><T>{"21 battery options, from 40 to 240 km. Move the slider and we'll pick the cheapest one that covers your day with room to spare."}</T></p>

          <div className="grid gap-4 rounded-[2rem] bg-white/[.06] p-5 ring-1 ring-white/10 backdrop-blur sm:p-6">
            <label htmlFor="km" className="flex items-baseline justify-between">
              <span className="text-sm text-white/70"><T>{"I ride about"}</T></span>
              <span className="num font-display text-5xl font-extrabold">{km}<span className="ml-1 text-lg font-medium text-white/60"><T>{"km a day"}</T></span></span>
            </label>
            <input id="km" type="range" min={10} max={190} step={5} value={km} onChange={(e) => setKm(+e.target.value)} className="h-11 w-full cursor-pointer" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={best.m.id + best.v.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}
                className="flex items-center gap-4">
                <div className="min-w-0">
                  <p className="font-display text-xl font-bold">{best.m.name}</p>
                  <p className="text-sm text-white/65">{best.v.label} · {covers ? <T v={{ km: best.v.km }}>{"{km} km covers your day"}</T> : <T v={{ km: best.v.km }}>{"max {km} km, charge midway"}</T>}</p>
                  <p className="num mt-1 text-sm"><b>{inr(best.v.mrp)}</b> <span className="text-white/55"><T>{"or"}</T></span> <b>{inr(lease(best.v.mrp, 36).total)}/mo</b> <span className="text-white/55"><T>{"lease"}</T></span></p>
                </div>
              </motion.div>
            </AnimatePresence>
            <div className="grid grid-cols-2 gap-2">
              <Link href={`/book?model=${best.m.id}&variant=${encodeURIComponent(best.v.label)}`} className="grid h-12 place-items-center rounded-full bg-signal font-semibold transition-colors hover:bg-signal-2"><T>{"Book this"}</T></Link>
              <Link href={`/models/${best.m.id}`} className="grid h-12 place-items-center rounded-full px-2 text-center leading-tight ring-1 ring-white/25 [html[lang=ta]_&]:text-sm transition-colors hover:bg-white/10"><T>{"All options"}</T></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
