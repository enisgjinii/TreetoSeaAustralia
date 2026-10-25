import type { HotspotDefinition, HotspotId } from "@/features/surfboard/types";

export const HOTSPOTS: Record<HotspotId, HotspotDefinition> = {
  timber: {
    id: "timber",
    index: "01",
    title: "Timber grain",
    shortTitle: "Grain",
    description:
      "A study in tone, figure and direction. Each finish is chosen to let the natural character of the timber lead.",
    note: "Illustrative material study. Final timber selection to be confirmed.",
    side: "deck",
  },
  rail: {
    id: "rail",
    index: "02",
    title: "The rail",
    shortTitle: "Rail",
    description:
      "The meeting point of deck and bottom. A continuous, softly resolved line that defines how the board reads in the hand.",
    note: "Concept observation — not a manufacturing specification.",
    side: "rail",
  },
  fins: {
    id: "fins",
    index: "03",
    title: "Fin system",
    shortTitle: "Fins",
    description:
      "Twin, thruster or quad. Each arrangement shifts the balance and character of the board beneath your feet.",
    note: "Illustrative fin configurations. Availability to be confirmed.",
    side: "bottom",
  },
  profile: {
    id: "profile",
    index: "04",
    title: "Rocker & profile",
    shortTitle: "Profile",
    description:
      "The nose-to-tail curve gives the board its stance. Length, width and rocker are considered as one continuous gesture.",
    note: "Concept silhouette — final dimensions to be confirmed.",
    side: "nose",
  },
  finish: {
    id: "finish",
    index: "05",
    title: "Surface finish",
    shortTitle: "Finish",
    description:
      "From natural oil to high gloss. The surface changes how light moves across the timber and how the board feels in the hand.",
    note: "Illustrative finishes. Final specification to be confirmed.",
    side: "deck",
  },
};

export const HOTSPOT_LIST = [
  HOTSPOTS.timber,
  HOTSPOTS.rail,
  HOTSPOTS.fins,
  HOTSPOTS.profile,
  HOTSPOTS.finish,
];
