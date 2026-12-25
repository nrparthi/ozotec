"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { BAYS, stopAt, type Bay } from "./bays";

const GAP = 4.6, WALL_Z = -4, FOV = 35, CAM_Y = 1.9;
const STOPS = BAYS.length + 1;

function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const blob = () => paint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#fff"); g.addColorStop(0.35, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
});
/** Light wall: brightest at the floor, soft at every edge. */
const wall = () => paint(256, 256, (c) => {
  const up = c.createLinearGradient(0, 256, 0, 0);
  up.addColorStop(0, "#fff"); up.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = up; c.fillRect(0, 0, 256, 256);
  c.globalCompositeOperation = "destination-in";
  const side = c.createLinearGradient(0, 0, 256, 0);
  side.addColorStop(0, "transparent"); side.addColorStop(0.3, "#000"); side.addColorStop(0.7, "#000"); side.addColorStop(1, "transparent");
  c.fillStyle = side; c.fillRect(0, 0, 256, 256);
});
/** The photo upside down, fading out with distance from the tyre. */
const mirror = (img: HTMLImageElement) => paint(256, 256, (c) => {
  c.scale(1, -1); c.drawImage(img, 0, -256, 256, 256); c.scale(1, -1);
  c.globalCompositeOperation = "destination-in";
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "rgba(0,0,0,.5)"); g.addColorStop(0.45, "transparent");
  c.fillStyle = g; c.fillRect(0, 0, 256, 256);
});
const nameplate = (text: string) => {
  const family = getComputedStyle(document.body).getPropertyValue("--font-outfit") || "sans-serif";
  return paint(1024, 256, (c) => {
    c.font = `900 230px ${family}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff";
    c.fillText(text, 512, 138, 1000);
  });
};

type Shared = { blob: THREE.Texture; wall: THREE.Texture };

function BayView({ bay, index, stop, start, still, shared }: { bay: Bay; index: number; stop: RefObject<number>; start: RefObject<number>; still: boolean; shared: Shared }) {
  const photo = useTexture(bay.src);
  const tex = useMemo(() => {
    photo.colorSpace = THREE.SRGBColorSpace;
    photo.anisotropy = 4;
    return { mirror: mirror(photo.image as HTMLImageElement), name: nameplate(bay.model.name.split(" ")[0].toUpperCase()) };
  }, [photo, bay]);
  useEffect(() => () => { tex.mirror.dispose(); tex.name.dispose(); }, [tex]);

  const bike = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null);
  const wallMat = useRef<THREE.MeshBasicMaterial>(null), nameMat = useRef<THREE.MeshBasicMaterial>(null);
  const poolMat = useRef<THREE.MeshBasicMaterial>(null), bikeMat = useRef<THREE.MeshBasicMaterial>(null), lampMat = useRef<THREE.SpriteMaterial>(null);

  const h = bay.height, w = h * bay.ratio, x0 = index * GAP;
  const frontX = (bay.front - 0.5) * w, rearX = (bay.rear[0] - 0.5) * w;
  // The rear tyre sits higher in the photo because it is further away. Lay its shadow where that point meets the floor.
  const rise = (1 - bay.rear[1]) * h, rearZ = (-6.4 * rise) / (CAM_Y - rise);
  const len = Math.hypot(rearX - frontX, rearZ);

  useFrame(({ camera, clock }, dt) => {
    if (!bike.current || !body.current) return;
    // Ride in from the right, brake, dip the nose, settle. Runs on time, so scrolling can't freeze a bike half way.
    const t = still ? 9 : clock.elapsedTime - start.current - 0.2 - index * 0.28;
    const left = 1 - Math.min(1, Math.max(0, t / 1.7));
    bike.current.position.x = x0 + 16 * left ** 3;
    const since = t - 1.5;
    body.current.rotation.z = since > 0 && since < 3 ? 0.035 * Math.exp(-4 * since) * Math.cos(10 * since) : 0;
    bike.current.rotation.y = Math.atan2(camera.position.x - bike.current.position.x, camera.position.z) * 0.9;

    const s = stop.current, overview = Math.max(0, 1 - s);
    const on = Math.max(overview * 0.75, 1 - Math.min(1, Math.abs(s - 1 - index)));
    const go = (m: { opacity: number } | null, v: number) => { if (m) m.opacity = THREE.MathUtils.damp(m.opacity, v, 6, dt); };
    go(wallMat.current, 0.12 + on * 0.75);
    go(nameMat.current, Math.max(0, on - overview) * 0.95);
    go(poolMat.current, 0.08 + on * 0.4);
    go(lampMat.current, 0.15 + on * 0.6);
    if (bikeMat.current) { const c = 0.4 + on * 0.6; bikeMat.current.color.setScalar(THREE.MathUtils.damp(bikeMat.current.color.r, c, 6, dt)); }
  });

  const tall = useThree((s) => s.size.width / s.size.height < 0.9);
  const flat = { transparent: true, depthWrite: false, toneMapped: false } as const;
  return (
    <>
      <mesh position={[x0, 2.1, WALL_Z]} renderOrder={1}>
        <planeGeometry args={[4.4, 4.2]} />
        <meshBasicMaterial ref={wallMat} map={shared.wall} color={bay.glow} opacity={0} {...flat} />
      </mesh>
      <mesh position={[x0, tall ? 2.7 : 2.35, WALL_Z + 0.3]} scale={tall ? 0.68 : 1} renderOrder={2}>
        <planeGeometry args={[6.4, 1.6]} />
        <meshBasicMaterial ref={nameMat} map={tex.name} opacity={0} {...flat} />
      </mesh>
      <mesh position={[x0, 0.01, -1.4]} rotation-x={-Math.PI / 2} renderOrder={1}>
        <planeGeometry args={[6, 6.4]} />
        <meshBasicMaterial ref={poolMat} map={shared.blob} color={bay.glow} opacity={0} {...flat} />
      </mesh>
      <group ref={bike} position={[x0, 0, 0]}>
        <mesh position={[0, -h / 2, 0]} renderOrder={2}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={tex.mirror} depthTest={false} {...flat} />
        </mesh>
        <mesh position={[(frontX + rearX) / 2, 0.02, rearZ / 2]} rotation={[-Math.PI / 2, 0, Math.atan2(-rearZ, rearX - frontX)]} renderOrder={3}>
          <planeGeometry args={[len + 1.2, 1.1]} />
          <meshBasicMaterial map={shared.blob} color="#000" opacity={0.95} {...flat} />
        </mesh>
        <group ref={body}>
          <mesh position={[0, h / 2, 0]} renderOrder={4}>
            <planeGeometry args={[w, h]} />
            <meshBasicMaterial ref={bikeMat} map={photo} {...flat} />
          </mesh>
          <sprite position={[(bay.lamp[0] - 0.5) * w, (1 - bay.lamp[1]) * h, 0.05]} scale={1.1} renderOrder={5}>
            <spriteMaterial ref={lampMat} map={shared.blob} color="#dfeaff" opacity={0} blending={THREE.AdditiveBlending} {...flat} />
          </sprite>
        </group>
      </group>
    </>
  );
}

function Hall({ progress, still }: { progress: RefObject<number>; still: boolean }) {
  const { camera, size, clock } = useThree();
  const stop = useRef(0), start = useRef(1e9);
  const look = useRef(new THREE.Vector3(4, 1, 0));
  const shared = useMemo(() => ({ blob: blob(), wall: wall() }), []);
  useEffect(() => () => { shared.blob.dispose(); shared.wall.dispose(); }, [shared]);
  // Hall mounts only once every photo is loaded (Suspense), so the ride-in starts with all bikes ready.
  useEffect(() => { start.current = clock.elapsedTime; }, [clock]);

  const poses = useMemo(() => {
    const aspect = size.width / size.height, tall = aspect < 0.9;
    const view = 2 * Math.tan((FOV * Math.PI) / 360); // height seen per metre of distance
    // Upright screens: the bike must fit the width, and the space between the header (70px) and the words (340px).
    const dist = Math.max(6.4, 3 / (view * aspect), tall ? (2.5 * size.height) / (Math.max(150, size.height - 410) * view) : 0);
    const lift = (135 * view * dist) / size.height;
    const shift = tall ? 0 : Math.min(1.35, 0.7 * aspect); // words on the left, bike on the right
    return [
      tall ? { at: [-9, 2.4, 6], to: [2.1, 0.1, -0.7] } : { at: [-6.8, 2, 4.8], to: [-0.2, 1, 0.27] },
      ...BAYS.map((_, i) => ({ at: [i * GAP - shift, CAM_Y, dist], to: [i * GAP - shift, tall ? 1.2 - lift : 1.15, 0] })),
    ].map((p) => ({ at: new THREE.Vector3(...(p.at as [number, number, number])), to: new THREE.Vector3(...(p.to as [number, number, number])) }));
  }, [size.width, size.height]);

  const goal = useMemo(() => ({ at: new THREE.Vector3(), to: new THREE.Vector3() }), []);
  const placed = useRef(false);
  useFrame(({ pointer }, dt) => {
    const s = stopAt(progress.current, STOPS), i = Math.min(STOPS - 2, Math.floor(s));
    stop.current = s;
    goal.at.lerpVectors(poses[i].at, poses[i + 1].at, s - i);
    goal.to.lerpVectors(poses[i].to, poses[i + 1].to, s - i);
    if (!still) { goal.at.x += pointer.x * 0.35; goal.at.y += pointer.y * 0.12; }
    const k = still || !placed.current ? 1 : 1 - Math.exp(-7 * dt);
    placed.current = true;
    camera.position.lerp(goal.at, k);
    look.current.lerp(goal.to, k);
    camera.lookAt(look.current);
  });

  const mid = ((BAYS.length - 1) * GAP) / 2;
  return (
    <>
      <mesh position={[mid, 0, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[90, 60]} />
        <meshBasicMaterial color="#04102a" />
      </mesh>
      {/* light strips between the bays, and one along the ceiling */}
      {Array.from({ length: BAYS.length + 1 }, (_, i) => (
        <mesh key={i} position={[(i - 0.5) * GAP, 2.2, WALL_Z]}>
          <boxGeometry args={[0.05, 4.4, 0.05]} />
          <meshBasicMaterial color="#a9c4ff" toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[mid, 4.45, WALL_Z]}>
        <boxGeometry args={[BAYS.length * GAP, 0.06, 0.06]} />
        <meshBasicMaterial color="#e03b3b" toneMapped={false} />
      </mesh>
      {BAYS.map((b, i) => <BayView key={b.model.id} bay={b} index={i} stop={stop} start={start} still={still} shared={shared} />)}
    </>
  );
}

export default function ShowroomScene({ progress, active, still }: { progress: RefObject<number>; active: boolean; still: boolean }) {
  return (
    <Canvas frameloop={active ? "always" : "never"} dpr={[1, 1.5]} camera={{ fov: FOV, near: 0.1, far: 80, position: [-6.8, 2, 4.8] }}
      gl={{ antialias: true, powerPreference: "low-power" }}>
      <color attach="background" args={["#01091c"]} />
      <fog attach="fog" args={["#01091c", 16, 40]} />
      <Suspense fallback={null}><Hall progress={progress} still={still} /></Suspense>
    </Canvas>
  );
}
