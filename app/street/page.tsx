import type { Metadata } from "next";
import BikeFilm from "@/components/experience/BikeFilm";

// Preview of the photo-real direction; not linked from the site yet.
export const metadata: Metadata = { title: "Street film preview", robots: { index: false } };

export default function Street() {
  return (
    <>
      <BikeFilm first film="street" model="flio-neo" title="Charge at home. Skip the pump." alt="Flio Neo parked on a quiet street in the morning light" />
      <BikeFilm film="farm" model="bheem-q7" title="Bheem Q7" text="Built to carry: 295 kg payload and up to 140 km a charge." alt="Bheem Q7 parked on a red-earth farm road beside paddy fields" />
      <BikeFilm still film="porch" model="flio-pro" title="Flio Pro V2" text="Built for everyone. Powered by safety. Priced for India." alt="Flio Pro V2 parked on a home porch at dusk" />
    </>
  );
}
