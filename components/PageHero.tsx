import { T } from "@/lib/i18n";
import Image from "next/image";
import { Reveal } from "./Reveal";

/** Page opener with a real photo or bike scene. Phones: picture on top, words below. Wide screens: words over the dark left side.
    `people`: the photo starts below the menu, so it never covers a face. */
export default function PageHero({ photo, people, title, sub, children }: { photo: string; people?: boolean; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-white">
      <div className={`absolute inset-x-0 -z-20 lg:bottom-0 lg:h-auto ${people ? "top-20 h-72 lg:left-[32%]" : "top-0 h-[23rem]"}`}>
        <Image src={photo} alt="" fill priority sizes="100vw" className={`object-cover ${people ? "object-top" : "object-[70%_50%]"}`} />
      </div>
      <div className={`absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,transparent_10rem,var(--color-ink)_22rem)] ${people ? "lg:bg-[linear-gradient(to_right,var(--color-ink)_32%,transparent_75%)]" : "lg:bg-[linear-gradient(to_right,rgb(0_8_20/.92),transparent_70%)]"}`} />
      <div className="wrap grid min-h-[56svh] content-end pb-12 pt-[18rem] sm:pb-16 lg:pt-40">
        <Reveal className="grid gap-5">
          <h1 className="max-w-[16ch] text-5xl font-extrabold leading-[0.95] sm:text-7xl"><T>{title}</T></h1>
          {sub && <p className="max-w-[56ch] text-lg text-white/80"><T>{sub}</T></p>}
          {children}
          {photo.includes("/film/") && <p className="text-xs text-white/75"><T>{"Scene made with AI from a photo of the bike."}</T></p>}
        </Reveal>
      </div>
    </section>
  );
}
