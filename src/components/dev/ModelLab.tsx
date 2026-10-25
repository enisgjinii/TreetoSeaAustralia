"use client";

import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import { Suspense, useMemo } from "react";
import * as THREE from "three";

function Model() {
  const { scene } = useGLTF("/models/fish-body.glb");
  const group = useMemo(() => {
    const g = new THREE.Group();
    const body = scene.getObjectByName("SurfboardBody") as THREE.Mesh | undefined;
    if (body) {
      const m = body.clone();
      const geom = m.geometry.clone();
      geom.computeVertexNormals();
      geom.computeBoundingBox();
      const b = geom.boundingBox!;
      geom.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -(b.min.z + b.max.z) / 2);
      m.geometry = geom;
      m.material = new THREE.MeshStandardMaterial({
        color: "#c99a66",
        roughness: 0.4,
        metalness: 0,
      });
      g.add(m);
    }
    return g;
  }, [scene]);

  return <primitive object={group} />;
}

export default function ModelLab() {
  return (
    <main className="h-dvh w-full bg-neutral-200">
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: [1.6, 0.5, 3.2], fov: 32 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={["#e9e7e1"]} />
        <Suspense fallback={null}>
          <Model />
          <Environment resolution={256}>
            <Lightformer intensity={2} position={[0, 3, 2]} scale={[5, 2, 1]} />
            <Lightformer intensity={1} position={[-3, 1, 1]} scale={[2, 3, 1]} />
            <Lightformer intensity={1.5} position={[3, 1, -1]} scale={[2, 3, 1]} />
          </Environment>
        </Suspense>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 4]} intensity={2} castShadow />
        <ContactShadows position={[0, -1.2, 0]} opacity={0.4} scale={6} blur={2.6} far={3} />
        <OrbitControls makeDefault target={[0, 0, 0]} />
      </Canvas>
    </main>
  );
}
