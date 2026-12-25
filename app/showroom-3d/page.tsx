import type { Metadata } from "next";
import Link from "next/link";
import RangeFinder from "@/components/RangeFinder";
import ScrollFilm from "@/components/experience/ScrollFilm";
import Showroom from "@/components/experience/Showroom";
import { T } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "3D showroom",
  robots: { index: false }, // earlier dark design, kept for comparison; not linked anywhere
  description: "Walk through the Ozotec showroom in 3D, see the Bheem's battery and motor come apart, and find the battery that fits your ride.",
};

export default function Showroom3D() {
  return (
    <>
      <Showroom />
      <ScrollFilm />
      <RangeFinder />
      <section className="bg-signal text-white">
        <div className="wrap grid justify-items-start gap-6 py-20 sm:py-28">
          <h2 className="max-w-[14ch] text-4xl font-extrabold sm:text-7xl"><T>{"Ride it before you decide."}</T></h2>
          <Link href="/book?mode=test" className="inline-flex h-12 items-center rounded-full bg-white px-6 font-semibold text-ink transition-colors hover:bg-white/85"><T>{"Book a test ride"}</T></Link>
        </div>
      </section>
    </>
  );
}
