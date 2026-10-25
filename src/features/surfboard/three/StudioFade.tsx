"use client";

import { useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cinematicReduced, cinematicSeconds, ramp } from "./cinematic";

/**
 * How a piece of the studio behaves while the ocean journey plays.
 *  - selected: the board that goes to sea. The director shows its own copy.
 *  - others:   the remaining boards, which fade away and return at the end.
 *  - decor:    floor shadows and size markers, which step aside.
 */
type Role = "selected" | "others" | "decor";

interface Faded {
  original: THREE.Material | THREE.Material[];
  clones: THREE.Material[];
}

function cloneMaterials(material: THREE.Material | THREE.Material[]) {
  const list = Array.isArray(material) ? material : [material];
  const clones = list.map((entry) => {
    const copy = entry.clone();
    copy.userData.baseOpacity = entry.opacity;
    copy.transparent = true;
    return copy;
  });
  return { clones, assigned: Array.isArray(material) ? clones : clones[0] };
}

export function StudioFade({ role, children }: { role: Role; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const faded = useRef<Map<THREE.Mesh, Faded> | null>(null);

  const restore = () => {
    const map = faded.current;
    if (!map) return;
    map.forEach((entry, mesh) => {
      mesh.material = entry.original;
      entry.clones.forEach((clone) => clone.dispose());
    });
    faded.current = null;
  };

  const apply = (group: THREE.Group, alpha: number) => {
    if (!faded.current) {
      const map = new Map<THREE.Mesh, Faded>();
      group.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh || !mesh.material) return;
        const { clones, assigned } = cloneMaterials(mesh.material);
        map.set(mesh, { original: mesh.material, clones });
        mesh.material = assigned;
      });
      faded.current = map;
    }
    faded.current.forEach((entry) => {
      entry.clones.forEach((clone) => {
        clone.opacity = (clone.userData.baseOpacity ?? 1) * alpha;
      });
    });
  };

  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const s = cinematicSeconds();

    if (s === null) {
      if (faded.current) restore();
      group.visible = true;
      return;
    }

    if (role === "selected") {
      group.visible = false;
      return;
    }

    const reduced = cinematicReduced();
    if (role === "decor") {
      group.visible = reduced ? false : s < 0.9 || s > 11.4;
      return;
    }

    const alpha = reduced
      ? 1 - ramp(s, 0, 0.8) * (1 - ramp(s, 2.4, 3.2))
      : s < 6
        ? 1 - ramp(s, 0.1, 1.3)
        : ramp(s, 11.0, 12.0);
    group.visible = alpha > 0.01;
    if (alpha >= 0.995) {
      if (faded.current) restore();
    } else if (group.visible) {
      apply(group, alpha);
    }
  });

  return <group ref={ref}>{children}</group>;
}
