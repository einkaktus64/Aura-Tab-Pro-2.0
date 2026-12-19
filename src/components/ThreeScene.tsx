import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls, useGLTF } from '@react-three/drei';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { getFinish, type FinishId } from '../finishes';

const MODEL_URL = `${import.meta.env.BASE_URL}models/aura-tab-pro.glb`;

/** Parts whose material follows the selected finish. */
const FINISH_PARTS = ['chassis', 'stylus'] as const;

/** Orbit around the model footprint center (stylus extends to x=-0.142
 *  while the chassis stops at +0.125, so the origin is off-center). */
const ORBIT_TARGET = new THREE.Vector3(-0.0086, 0, 0);

/** Match OrbitControls autoRotateSpeed=0.6: one revolution in 30/0.6 s. */
const AUTO_ROTATE_SPEED = 0.6;
const AUTO_ROTATE_RAD_PER_SEC = (Math.PI * 2 * AUTO_ROTATE_SPEED) / 30;

/** Local studio environment: RoomEnvironment baked through PMREM (no CDN). */
function StudioEnvironment() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    return () => {
      scene.environment = null;
      envTexture.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

interface TabletProps {
  finish: FinishId;
  /** 0 = assembled, 1 = fully exploded */
  explode: number;
  autoRotate: boolean;
  reduced: boolean;
}

interface PartEntry {
  node: THREE.Object3D;
  base: THREE.Vector3;
  vec: THREE.Vector3;
}

function Tablet({ finish, explode, autoRotate, reduced }: TabletProps) {
  const { nodes, scene } = useGLTF(MODEL_URL);

  // One shared finish material swapped onto the real GLB parts.
  const finishMat = useMemo(() => {
    const f = getFinish('space-black');
    return new THREE.MeshStandardMaterial({
      color: f.color,
      metalness: f.metalness,
      roughness: f.roughness,
      envMapIntensity: 1.1,
    });
  }, []);

  useEffect(() => {
    const f = getFinish(finish);
    finishMat.color.set(f.color);
    finishMat.metalness = f.metalness;
    finishMat.roughness = f.roughness;
  }, [finish, finishMat]);

  useEffect(() => {
    for (const id of FINISH_PARTS) {
      const node = nodes[id];
      if (node instanceof THREE.Mesh) node.material = finishMat;
    }
  }, [nodes, finishMat]);

  // Capture base positions + radial explode vectors from the real geometry.
  const parts = useMemo(() => {
    const chassis = nodes.chassis;
    const chassisCenter = new THREE.Box3().setFromObject(chassis).getCenter(
      new THREE.Vector3(),
    );
    const entries: PartEntry[] = [];
    for (const [name, node] of Object.entries(nodes)) {
      if (!(node instanceof THREE.Mesh)) continue;
      const center = new THREE.Box3().setFromObject(node).getCenter(
        new THREE.Vector3(),
      );
      const d = new THREE.Vector3().subVectors(center, chassisCenter);
      const len = d.length();
      const dir = len > 1e-4 ? d.clone().normalize() : new THREE.Vector3(0, 1, 0);
      const mag = 0.025 + len * 0.9;
      const vec = dir.multiplyScalar(mag);
      if (name === 'stylus') vec.multiplyScalar(1.5);
      // Magic Key sits on the chassis top edge; keep it close by so it
      // doesn't collide with the exploded-view caption at full spread.
      if (name === 'magic_key') vec.multiplyScalar(0.45);
      if (name === 'chassis') vec.set(0, 0, 0); // chassis is the anchor
      entries.push({ node, base: node.position.clone(), vec });
    }
    return entries;
  }, [nodes]);

  const explodeCurrent = useRef(0);

  /** Touch devices must keep native scrolling: OrbitControls' connect()
   *  sets touch-action:none on the canvas (even when enabled={false}),
   *  which would block page swipes. Detect a coarse pointer and skip the
   *  controls entirely; rotate the camera manually instead. */
  const coarse = useMemo(
    () => window.matchMedia('(pointer: coarse)').matches,
    [],
  );
  const orbit = useRef<THREE.Spherical | null>(null);

  useFrame((state, delta) => {
    // Explode amount: snap when reduced motion, otherwise damp toward target.
    const target = explode;
    explodeCurrent.current = reduced
      ? target
      : THREE.MathUtils.damp(explodeCurrent.current, target, 5, delta);

    for (const p of parts) {
      p.node.position.copy(p.base).addScaledVector(p.vec, explodeCurrent.current);
    }

    // Adaptive framing: widen the projection on narrow viewports so the
    // whole device stays in frame (zoom < 1 widens; OrbitControls never
    // touches camera.zoom, so this does not fight the controls).
    const cam = state.camera as THREE.PerspectiveCamera;
    const aspect = state.size.width / state.size.height;
    const wantZoom = Math.min(1, Math.max(0.4, aspect));
    cam.zoom = THREE.MathUtils.lerp(cam.zoom, wantZoom, Math.min(1, delta * 4));
    cam.updateProjectionMatrix();

    // Manual turntable when OrbitControls is skipped (touch devices):
    // keeps the same framing/auto-rotation without hijacking scroll.
    if (coarse) {
      if (!orbit.current) {
        orbit.current = new THREE.Spherical().setFromVector3(
          cam.position.clone().sub(ORBIT_TARGET),
        );
      }
      const orbitS = orbit.current;
      if (autoRotate && !reduced) {
        orbitS.theta += AUTO_ROTATE_RAD_PER_SEC * delta;
      }
      cam.position.setFromSpherical(orbitS).add(ORBIT_TARGET);
      cam.lookAt(ORBIT_TARGET);
    }
  });

  return (
    <>
      <primitive object={scene} />
      {!coarse && (
        <OrbitControls
          // Orbit around the model footprint center (stylus extends to
          // x=-0.142 while the chassis stops at +0.125, off-center).
          target={[ORBIT_TARGET.x, ORBIT_TARGET.y, ORBIT_TARGET.z]}
          enablePan={false}
          enableZoom={false}
          enableDamping={!reduced}
          dampingFactor={0.08}
          autoRotate={autoRotate && !reduced}
          autoRotateSpeed={AUTO_ROTATE_SPEED}
          minPolarAngle={Math.PI * 0.2}
          maxPolarAngle={Math.PI * 0.62}
        />
      )}
    </>
  );
}

export function ThreeScene({
  finish,
  explode,
  autoRotate,
  reduced,
}: TabletProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0.14, 0.26, 0.5], fov: 32, near: 0.01, far: 20 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.15;
      }}
    >
      <Suspense fallback={null}>
        <StudioEnvironment />
        <directionalLight position={[2, 3, 2]} intensity={1.4} />
        <directionalLight position={[-2, 1, -1.5]} intensity={0.4} />
        <Tablet finish={finish} explode={explode} autoRotate={autoRotate} reduced={reduced} />
        <ContactShadows
          position={[0, -0.09, 0]}
          opacity={0.45}
          scale={1.4}
          blur={2.4}
          far={0.6}
          resolution={512}
          color="#000000"
        />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(MODEL_URL);
