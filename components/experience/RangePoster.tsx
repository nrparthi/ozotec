"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { T } from "@/lib/i18n";
import { bestFor } from "@/lib/data";
import { inr } from "@/lib/money";
import { posterOf } from "./posters";

/** "How far do you ride?" as a poster: the ground takes the colour of the bike that fits. */
export default function RangePoster() {
  const [km, setKm] = useState(35);
  const { m, v } = bestFor(km);
  const p = posterOf(m.id);
  return (
    <section style={{ background: p.bg, color: p.fg }} className="overflow-hidden transition-colors duration-500" aria-labelledby="ride-h">
      <div className="wrap grid items-center gap-6 py-20 lg:min-h-[100svh] lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div className="grid gap-6">
          <h2 id="ride-h" className="text-4xl font-extrabold leading-none sm:text-6xl"><T>{"How far do you ride every day?"}</T></h2>
          <p className="num whitespace-nowrap font-display text-[34vw] font-extrabold leading-[0.8] tracking-[-0.05em] lg:text-[17vw]" aria-hidden>{km}<span className="ml-2 text-3xl tracking-normal sm:text-5xl">km</span></p>
          <input type="range" min={5} max={190} step={5} value={km} onChange={(e) => setKm(+e.target.value)} aria-labelledby="ride-h" aria-valuetext={`${km} km`}
            className="h-11 w-full cursor-pointer !accent-[#1d1410]" />
        </div>
        <div className="grid gap-4">
          <div className="relative aspect-[5/4] w-full lg:aspect-square lg:max-h-[56svh]"><Image src={p.photo} alt="" fill sizes="(max-width:1024px) 92vw, 45vw" className="object-contain" /></div>
          <div className="flex flex-wrap items-end justify-between gap-4" aria-live="polite">
            <p className="leading-snug"><b className="font-display text-3xl font-extrabold">{m.name}</b><br />{v.label}: {v.km >= km * 1.25 ? <T v={{ km: v.km }}>{"{km} km covers your day"}</T> : <T v={{ km: v.km }}>{"max {km} km, charge midway"}</T>}<br /><b className="num text-xl">{inr(v.mrp)}</b></p>
            <Link href={`/book?model=${m.id}&variant=${encodeURIComponent(v.label)}`} className="inline-flex h-12 items-center rounded-full bg-[#1d1410] px-6 font-bold text-[#fff6e9] transition-transform hover:scale-105"><T>{"Book this"}</T></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
