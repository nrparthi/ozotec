import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import Doors from "@/components/experience/Doors";
import RangePoster from "@/components/experience/RangePoster";
import ScrollFilm from "@/components/experience/ScrollFilm";
import { T } from "@/lib/i18n";

const poster = Bricolage_Grotesque({ subsets: ["latin"], axes: ["wdth", "opsz"] });

export const metadata: Metadata = {
  title: "Meet the bikes",
  robots: { index: false }, // earlier design, no longer linked
  description: "Five Ozotec electric bikes in full colour. Open each one, see inside the Bheem, and find the battery that fits your ride.",
};

export default function Experience() {
  return (
    <div style={{ "--font-display": poster.style.fontFamily } as CSSProperties}>
      <Doors />
      <ScrollFilm />
      <RangePoster />
      <section className="relative overflow-hidden bg-[#1d1410] text-[#fff6e9]">
        <div className="wrap grid items-center gap-8 py-20 lg:grid-cols-2 lg:py-0">
          <div className="grid justify-items-start gap-6">
            <h2 className="max-w-[11ch] text-5xl font-extrabold leading-[0.95] sm:text-7xl"><T>{"Ride it before you decide."}</T></h2>
            <Link href="/book?mode=test" className="inline-flex h-12 items-center rounded-full bg-[#ffc93c] px-6 font-bold text-[#1d1410] transition-transform hover:scale-105"><T>{"Book a test ride"}</T></Link>
          </div>
          <div className="relative aspect-square w-full lg:my-10 lg:h-[70svh]"><Image src="/ozotec/showroom/bheem.webp" alt="" fill sizes="(max-width:1024px) 92vw, 50vw" className="object-contain" /></div>
        </div>
      </section>
    </div>
  );
}
