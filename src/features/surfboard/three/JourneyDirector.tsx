"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { BoardConfig } from "@/features/surfboard/types";
import { SurfboardModel, type BoardPose } from "./SurfboardModel";
import { OceanWorld, type WorldApi, type WorldFrame } from "./OceanWorld";
import { SHORE_Z, seaHeight, terrainY } from "./ocean";
import { cinematicReduced, cinematicSeconds, lerp, ramp, smoother } from "./cinematic";

/**
 * The director of the ocean journey. It owns the camera and one presentation
 * copy of the selected board while the film plays, and hands both back exactly
 * as it found them: the camera's pose, lens and clip planes are saved at the
 * first frame and restored at the last, and nothing in the store is touched.
 *
 * The film is a pure function of the master clock, so a replay is identical.
 */

export interface JourneyBoard {
  config: BoardConfig;
  /** Where the board stands in the studio. */
  x: number;
  y: number;
  lengthM: number;
  widthM: number;
  thicknessM: number;
  /** How far the origin sits above the board's flat middle, from its rocker. */
  rockerLift: number;
  pose?: BoardPose;
}

interface JourneyDirectorProps {
  board: JourneyBoard;
}

// Route: walk down the beach and a little way into the shallows.
const EYE_HEIGHT = 1.62;
const START_Z = SHORE_Z + 5.2;
const END_Z = SHORE_Z - 3.1;
const PLACE_X = 0.12;
const PLACE_Z = END_Z - 2.6;
const CONTACT = 8.1;
const HOVER_AT = 7.7;
const JOURNEY_FOV = 52;
const JOURNEY_FAR = 3000;
const REDUCED_POSE = 10.2;
const STRIDE = 0.75;

const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const FLOAT_Q = new THREE.Quaternion().setFromAxisAngle(X_AXIS, -Math.PI / 2);

/** The board as it rests in a hand: nose forward, deck turned toward the walker. */
const CARRY_Q = (() => {
  const nose = new THREE.Vector3(0.2, 0.06, -1).normalize();
  const deck = new THREE.Vector3(-0.5, 0.78, 0.35);
  const side = new THREE.Vector3().crossVectors(nose, deck).normalize();
  const trueDeck = new THREE.Vector3().crossVectors(side, nose).normalize();
  const matrix = new THREE.Matrix4().makeBasis(side, nose, trueDeck);
  return new THREE.Quaternion().setFromRotationMatrix(matrix);
})();

// Scratch values, allocated once so the film never creates garbage per frame.
const tmpA = new THREE.Vector3();
const tmpB = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
const tmpQ2 = new THREE.Quaternion();
const tmpEuler = new THREE.Euler();
const tmpMatrix = new THREE.Matrix4();
const savedPos = new THREE.Vector3();
const savedQuat = new THREE.Quaternion();
const camPos = new THREE.Vector3();
const camTarget = new THREE.Vector3();
const camQuat = new THREE.Quaternion();
const freePos = new THREE.Vector3();
const freeQuat = new THREE.Quaternion();
const hoverPos = new THREE.Vector3();
const hoverQuat = new THREE.Quaternion();
const boardPos = new THREE.Vector3();
const boardQuat = new THREE.Quaternion();
const studioPos = new THREE.Vector3();
const studioQuat = new THREE.Quaternion();
const frame: WorldFrame = {
  mix: 0,
  time: 0,
  sun: 0,
  boardX: 0,
  boardZ: 0,
  headX: 0,
  headZ: -1,
  halfLength: 1,
  halfWidth: 0.25,
  waterY: 0,
  floating: 0,
  impactAge: -1,
  glide: 0,
  feetX: 0,
  feetZ: 0,
  feetOn: 0,
};

interface Saved {
  fov: number;
  near: number;
  far: number;
}

/** The board as the water carries it, independent of the camera. */
function floatPose(
  s: number,
  board: JourneyBoard,
  outPos: THREE.Vector3,
  outQuat: THREE.Quaternion,
  info: { waterY: number },
) {
  const glide = 0.5 * (1 - Math.exp(-0.9 * Math.max(0, s - 8.3)));
  const x = PLACE_X + 0.04 * Math.sin(0.6 * (s - 8));
  const z = PLACE_Z - glide;
  const half = board.lengthM / 2;
  const reach = Math.max(board.widthM, 0.4);
  const bow = seaHeight(x, z - half, s);
  const stern = seaHeight(x, z + half, s);
  const port = seaHeight(x - reach, z, s);
  const starboard = seaHeight(x + reach, z, s);
  const waterY = (bow + stern + port + starboard) / 4;
  info.waterY = waterY;

  const thick = board.thicknessM;
  const rest = waterY + thick * 0.15 + board.rockerLift;
  let y: number;
  let pitch: number;
  if (s < HOVER_AT) {
    y = waterY + thick / 2 + board.rockerLift + 0.115;
    pitch = -0.32;
  } else if (s < CONTACT) {
    const u = (s - HOVER_AT) / (CONTACT - HOVER_AT);
    y = waterY + thick / 2 + board.rockerLift + 0.115 * (1 - u * u);
    pitch = lerp(-0.32, -0.04, u);
  } else {
    const tau = s - CONTACT;
    const decay = Math.exp(-3 * tau);
    // Momentum carries the board a little under before buoyancy pushes it back.
    y = rest + decay * (thick * 0.35 * Math.cos(8 * tau) - 0.07 * Math.sin(8 * tau));
    pitch = -0.04 * decay;
  }
  const settled = ramp(s, HOVER_AT, CONTACT + 0.4);
  pitch += Math.atan((bow - stern) / board.lengthM) * 0.85 * settled;
  const roll = Math.atan((starboard - port) / (reach * 2)) * settled + 0.02 * Math.sin(s * 1.3);
  const yaw = 0.08 * Math.sin(0.5 * s);

  outPos.set(x, y, z);
  tmpEuler.set(pitch, yaw, roll, "ZXY");
  outQuat.setFromEuler(tmpEuler).multiply(FLOAT_Q);
}

export function JourneyDirector({ board }: JourneyDirectorProps) {
  const groupRef = useRef<THREE.Group>(null);
  const worldRef = useRef<WorldApi>(null);
  const saved = useRef<Saved | null>(null);
  const info = useRef({ waterY: 0 });
  const latest = useRef(board);

  useEffect(() => {
    latest.current = board;
  }, [board]);

  useFrame((state) => {
    const { camera, size } = state;
    const perspective = camera as THREE.PerspectiveCamera;
    const group = groupRef.current;
    if (!group) return;

    const s = cinematicSeconds();
    if (s === null) {
      if (saved.current) {
        // Hand the camera back exactly as it was found.
        camera.position.copy(savedPos);
        camera.quaternion.copy(savedQuat);
        perspective.fov = saved.current.fov;
        perspective.near = saved.current.near;
        perspective.far = saved.current.far;
        perspective.updateProjectionMatrix();
        saved.current = null;
        group.visible = false;
        worldRef.current?.hide();
      }
      return;
    }

    const current = latest.current;
    if (!saved.current) {
      saved.current = { fov: perspective.fov, near: perspective.near, far: perspective.far };
      savedPos.copy(camera.position);
      savedQuat.copy(camera.quaternion);
    }

    const reduced = cinematicReduced();
    const poseTime = reduced ? REDUCED_POSE : s;
    const aspect = size.width / Math.max(1, size.height);

    // Where the board stands in the studio, and how it is turned there.
    studioPos.set(current.x, current.y, 0);
    if (current.pose) {
      tmpEuler.set(current.pose.x, current.pose.y, current.pose.z, "ZXY");
      studioQuat.setFromEuler(tmpEuler);
    } else {
      studioQuat.identity();
    }

    floatPose(poseTime, current, freePos, freeQuat, info.current);
    const waterY = info.current.waterY;

    // --- Camera -------------------------------------------------------------
    const walk = smoother(poseTime, 1.8, 7.0);
    const z = lerp(START_Z, END_Z, walk);
    const travelled = START_Z - z;
    const moving = Math.sin(Math.PI * Math.min(1, Math.max(0, (poseTime - 1.8) / 5.2)));
    const stepPhase = (travelled / STRIDE) * Math.PI * 2;
    const swayAmount = reduced ? 0 : ramp(moving, 0.05, 0.5);
    const eye = EYE_HEIGHT - 0.4 * ramp(poseTime, 6.5, 9.0);
    const sway = 0.012 * Math.sin(stepPhase * 0.5) * swayAmount;
    const eyeY = terrainY(z) + eye + 0.016 * Math.sin(stepPhase) * swayAmount;

    camPos.set(sway - 0.9 * smoother(poseTime, 6.8, 8.6), eyeY, z);
    camTarget.set(0, eyeY - 1.1, z - 6);
    const lookAtBoard = ramp(poseTime, 7.2, 8.6);
    if (lookAtBoard > 0) {
      tmpA.set(PLACE_X, waterY + 0.05, PLACE_Z + 0.2);
      camTarget.lerp(tmpA, lookAtBoard);
    }

    // After the placing, drift to a low three-quarter view that follows the board.
    const hero = smoother(poseTime, 9.0, 10.6);
    if (hero > 0) {
      // Narrow screens need more room to keep the whole board in frame.
      const room = Math.min(1.9, Math.max(1, 1.2 / aspect) ** 0.8);
      tmpA.set(freePos.x - 1.0 * room, waterY + 0.38 + 0.12 * (room - 1), freePos.z + 2.0 * room);
      camPos.lerp(tmpA, hero);
      tmpB.set(freePos.x + 0.05, waterY + 0.1, freePos.z - 0.55);
      camTarget.lerp(tmpB, hero);
    }

    tmpMatrix.lookAt(camPos, camTarget, Y_AXIS);
    camQuat.setFromRotationMatrix(tmpMatrix);

    // How much of the journey camera is in play: in over the pickup, out at the end.
    let weight: number;
    if (reduced) weight = ramp(s, 0, 1.0) * (1 - ramp(s, 2.3, 3.1));
    else if (s < 3) weight = Math.pow(ramp(s, 0, 3), 2);
    else weight = 1 - smoother(s, 10.9, 12);

    camera.position.lerpVectors(savedPos, camPos, weight);
    camera.quaternion.slerpQuaternions(savedQuat, camQuat, weight);
    const lens = saved.current;
    perspective.fov = lerp(lens.fov, JOURNEY_FOV, weight);
    perspective.far = lens.far + (JOURNEY_FAR - lens.far) * (weight > 0.001 ? 1 : 0);
    perspective.updateProjectionMatrix();
    camera.updateMatrixWorld();

    // --- Board --------------------------------------------------------------
    if (reduced) {
      boardPos.lerpVectors(studioPos, freePos, weight);
      boardQuat.slerpQuaternions(studioQuat, freeQuat, weight);
    } else if (s >= 10.9) {
      // Back to the display stand, with a small lift on the way.
      const back = smoother(s, 10.9, 12);
      boardPos.lerpVectors(freePos, studioPos, back);
      boardPos.y += 0.3 * Math.sin(Math.PI * back);
      boardQuat.slerpQuaternions(freeQuat, studioQuat, back);
    } else if (s >= HOVER_AT) {
      boardPos.copy(freePos);
      boardQuat.copy(freeQuat);
    } else {
      // The carry pose lives in camera space, so it follows every step.
      const sideOffset = 0.16 + 0.26 * Math.min(1, Math.max(0.3, aspect / 1.6));
      const lift = 0.95 + current.lengthM * 0.5 * 0.96;
      const bobAmount = reduced ? 0 : swayAmount;
      tmpA.set(
        sideOffset + 0.01 * Math.sin(stepPhase * 0.5) * bobAmount,
        -0.42 + 0.014 * Math.sin(stepPhase * 2 + 1) * bobAmount,
        -lift,
      );
      tmpA.applyMatrix4(camera.matrixWorld);
      tmpQ.setFromEuler(tmpEuler.set(0, 0, 0.02 * Math.sin(stepPhase * 0.5) * bobAmount));
      tmpQ2.copy(camera.quaternion).multiply(CARRY_Q).multiply(tmpQ);

      if (s < 3.0) {
        const pick = smoother(s, 1.2, 3.0);
        boardPos.lerpVectors(studioPos, tmpA, pick);
        boardPos.y += 0.32 * Math.sin(Math.PI * pick);
        boardQuat.slerpQuaternions(studioQuat, tmpQ2, pick);
      } else {
        boardPos.copy(tmpA);
        boardQuat.copy(tmpQ2);
      }

      if (s > 7.0) {
        floatPose(HOVER_AT, current, hoverPos, hoverQuat, { waterY: 0 });
        const place = smoother(s, 7.0, HOVER_AT);
        boardPos.lerp(hoverPos, place);
        boardPos.y += 0.18 * Math.sin(Math.PI * place);
        boardQuat.slerp(hoverQuat, place);
      }
    }

    group.visible = true;
    group.position.copy(boardPos);
    group.quaternion.copy(boardQuat);

    // --- Water --------------------------------------------------------------
    tmpA.set(0, 1, 0).applyQuaternion(boardQuat);
    const headLength = Math.hypot(tmpA.x, tmpA.z) || 1;
    const inWater = reduced ? 1 : ramp(s, CONTACT, CONTACT + 0.35);
    const wading = z < SHORE_Z ? 1 : 0;

    frame.mix = reduced ? weight : ramp(s, 2.8, 5.0) * (1 - ramp(s, 10.9, 11.9));
    frame.time = reduced ? REDUCED_POSE : s;
    frame.sun = frame.mix;
    frame.boardX = boardPos.x;
    frame.boardZ = boardPos.z;
    frame.headX = tmpA.x / headLength;
    frame.headZ = tmpA.z / headLength;
    frame.halfLength = current.lengthM / 2;
    frame.halfWidth = current.widthM / 2;
    frame.waterY = waterY;
    frame.floating = inWater;
    frame.impactAge = reduced || s < CONTACT ? -1 : s - CONTACT;
    frame.glide = reduced ? 0 : ramp(s, 8.2, 8.8) * (1 - ramp(s, 10.0, 11.4)) * 0.8;
    frame.feetX = camPos.x;
    frame.feetZ = camPos.z - 0.2;
    frame.feetOn = reduced ? 0 : wading * ramp(moving, 0.1, 0.4) * (1 - ramp(s, 7.4, 8.2));
    worldRef.current?.update(frame);
  });

  // Never leave the camera borrowed if the scene goes away mid-film.
  const camera = useThree((state) => state.camera);
  useEffect(
    () => () => {
      const lens = saved.current;
      if (!lens) return;
      const perspective = camera as THREE.PerspectiveCamera;
      camera.position.copy(savedPos);
      camera.quaternion.copy(savedQuat);
      perspective.fov = lens.fov;
      perspective.near = lens.near;
      perspective.far = lens.far;
      perspective.updateProjectionMatrix();
      saved.current = null;
    },
    [camera],
  );

  return (
    <>
      <OceanWorld apiRef={worldRef} />
      <group ref={groupRef} visible={false}>
        <SurfboardModel config={board.config} autoRotate={false} interactive={false} />
      </group>
    </>
  );
}
