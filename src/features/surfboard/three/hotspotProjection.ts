import type { HotspotId } from "@/features/surfboard/types";

export interface HotspotScreenPoint {
  x: number;
  y: number;
  visible: boolean;
}

const points = new Map<HotspotId, HotspotScreenPoint>();

export function publishHotspot(id: HotspotId, point: HotspotScreenPoint) {
  points.set(id, point);
}

export function readHotspot(id: HotspotId): HotspotScreenPoint {
  return points.get(id) ?? { x: 0, y: 0, visible: false };
}

export function hideAllHotspots() {
  points.forEach((_, id) => points.set(id, { x: 0, y: 0, visible: false }));
}
