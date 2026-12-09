import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { DnaHelix } from '@/components/landing/DnaHelix';

/**
 * Hero visual: a premium "Crystal Orbital Chandelier".
 * Two counter-rotating glass hemispheres with a visible equatorial gap,
 * hanging crystal prisms, tilted orbital rings, a warm golden core light,
 * and six feature nodes connected by animated particle lines.
 * All motion is continuous and subtle; the parent swaps to an SVG fallback
 * when the user prefers reduced motion.
 */

const SPHERE_R = 1.35;
const GAP = 0.36;

const GOLD = '#8fb8ff';
const LIME = '#b79cff';
const VIOLET = '#8b5cf6';
const ELECTRIC = '#4f7dff';
const MUTED_LINE = '#6f76a8';

/** Soft radial glow sprite — cheap stand-in for bloom on key light sources. */
function makeGlowTexture(color: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, color);
    g.addColorStop(0.25, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function GlowSprite({
  position,
  color,
  scale = 1,
  opacity = 0.5,
}: {
  position: [number, number, number];
  color: string;
  scale?: number;
  opacity?: number;
}) {
  const texture = useMemo(() => makeGlowTexture(color), [color]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite position={position} scale={[scale, scale, 1]}>
      <spriteMaterial
        map={texture}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </sprite>
  );
}

function cssVar(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

/* ------------------------------------------------------------------ */
/* Environment: procedural studio reflections for the glass material   */
/* ------------------------------------------------------------------ */

function EnvironmentSetup() {
  const { gl, scene } = useThree();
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

/* ------------------------------------------------------------------ */
/* Crystal prisms (children of each rotating hemisphere group)         */
/* ------------------------------------------------------------------ */

interface PrismSpec {
  pos: [number, number, number];
  scale: number;
  phase: number;
  speed: number;
}

function buildPrisms(upper: boolean): PrismSpec[] {
  const specs: PrismSpec[] = [];
  let seed = upper ? 7 : 19;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  // Rim ring — prisms hang in the equatorial gap like a chandelier.
  const rimCount = 12;
  for (let i = 0; i < rimCount; i++) {
    const a = (i / rimCount) * Math.PI * 2 + rand() * 0.2;
    const r = 1.14 + rand() * 0.16;
    const y = upper ? -0.38 - rand() * 0.14 : 0.38 + rand() * 0.14;
    specs.push({
      pos: [Math.cos(a) * r, y, Math.sin(a) * r],
      scale: 0.75 + rand() * 0.5,
      phase: rand() * Math.PI * 2,
      speed: 0.8 + rand() * 0.7,
    });
  }
  // Dome ring — crystals studded on the curved surface near the pole.
  const domeCount = 8;
  for (let i = 0; i < domeCount; i++) {
    const a = (i / domeCount) * Math.PI * 2 + Math.PI / domeCount;
    const r = 0.68 + rand() * 0.12;
    const y = (upper ? 1 : -1) * (1.0 + rand() * 0.14);
    specs.push({
      pos: [Math.cos(a) * r, y, Math.sin(a) * r],
      scale: 0.55 + rand() * 0.35,
      phase: rand() * Math.PI * 2,
      speed: 0.9 + rand() * 0.8,
    });
  }
  return specs;
}

function PrismField({ upper }: { upper: boolean }) {
  const specs = useMemo(() => buildPrisms(upper), [upper]);
  const refs = useRef<Array<THREE.Mesh | null>>([]);
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useFrame((state) => {
    if (reducedMotion.current) return;
    const t = state.clock.elapsedTime;
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const s = specs[i];
      mesh.position.y = s.pos[1] + Math.sin(t * s.speed + s.phase) * 0.045;
      mesh.rotation.y = Math.sin(t * 0.4 + s.phase) * 0.35;
    });
  });

  return (
    <group>
      {specs.map((s, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={s.pos}
          rotation={[Math.PI, 0.25 * (i % 3 - 1), 0]}
          scale={[s.scale, s.scale * 2.4, s.scale]}
        >
          <octahedronGeometry args={[0.085, 0]} />
          <meshPhysicalMaterial
            color="#eef2ff"
            transmission={0.82}
            thickness={0.5}
            roughness={0.12}
            ior={1.4}
            clearcoat={0.8}
            envMapIntensity={1.4}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Crystal hemisphere (glass shell + facet overlay + prisms)           */
/* ------------------------------------------------------------------ */

function useHemisphereGeometry(upper: boolean) {
  return useMemo(
    () =>
      new THREE.SphereGeometry(
        SPHERE_R,
        64,
        48,
        0,
        Math.PI * 2,
        upper ? 0 : Math.PI / 2,
        Math.PI / 2
      ),
    [upper]
  );
}

function Hemisphere({ upper }: { upper: boolean }) {
  const geometry = useHemisphereGeometry(upper);
  const groupRef = useRef<THREE.Group>(null);
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  // Independent counter-rotation: upper spins one way, lower the other.
  useFrame((_, delta) => {
    if (reducedMotion.current || !groupRef.current) return;
    groupRef.current.rotation.y += (upper ? 1 : -1) * delta * (upper ? 0.28 : 0.2);
  });

  return (
    <group
      ref={groupRef}
      position={[0, upper ? GAP / 2 : -GAP / 2, 0]}
      rotation={[upper ? 0.12 : -0.1, 0, upper ? -0.06 : 0.08]}
    >
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color="#e9edff"
          transmission={0.9}
          thickness={1.6}
          roughness={0.07}
          ior={1.45}
          clearcoat={1}
          clearcoatRoughness={0.08}
          attenuationColor="#b9c8ff"
          attenuationDistance={2.8}
          envMapIntensity={1.15}
          specularIntensity={0.6}
        />
      </mesh>
      {/* Subtle facet definition */}
      <mesh geometry={geometry}>
        <meshBasicMaterial
          color="#ccd6ff"
          wireframe
          transparent
          opacity={0.05}
          depthWrite={false}
        />
      </mesh>
      {/* Glowing equator edge where the two halves almost meet */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[SPHERE_R * 0.995, 0.006, 8, 96]} />
        <meshBasicMaterial
          color={upper ? GOLD : LIME}
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <PrismField upper={upper} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Orbital rings                                                        */
/* ------------------------------------------------------------------ */

const RINGS: Array<{ radius: number; tube: number; tilt: [number, number, number]; speed: number }> = [
  { radius: 2.05, tube: 0.014, tilt: [Math.PI / 2.4, 0.3, 0], speed: 0.22 },
  { radius: 2.4, tube: 0.01, tilt: [Math.PI / 1.9, -0.5, 0.2], speed: -0.16 },
  { radius: 2.75, tube: 0.007, tilt: [Math.PI / 2.7, 0.7, -0.15], speed: 0.11 },
];

function OrbitalRings() {
  const refs = useRef<Array<THREE.Group | null>>([]);
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useFrame((state) => {
    if (reducedMotion.current) return;
    const t = state.clock.elapsedTime;
    refs.current.forEach((g, i) => {
      if (g) g.rotation.y = t * RINGS[i].speed;
    });
  });

  const goldColor = cssVar('--accent-secondary', '#b79cff');

  return (
    <group>
      {RINGS.map((ring, i) => (
        <group
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          rotation={ring.tilt}
        >
          <mesh>
            <torusGeometry args={[ring.radius, ring.tube, 12, 128]} />
            <meshStandardMaterial
              color={i === 0 ? GOLD : i === 1 ? LIME : goldColor}
              metalness={0.85}
              roughness={0.3}
              envMapIntensity={1.2}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Feature nodes + connecting particle lines                           */
/* ------------------------------------------------------------------ */

const FEATURES = [
  { id: 'skill-translation', label: 'AI Skill Translation' },
  { id: 'career-explorer', label: 'Career Explorer' },
  { id: 'resume-studio', label: 'Resume Builder' },
  { id: 'training', label: 'Training & Certs' },
  { id: 'mentorship', label: 'Mentorship' },
  { id: 'employers', label: 'Employers' },
];

const NODE_POSITIONS: Array<[number, number, number]> = FEATURES.map((_, i) => {
  const a = -Math.PI / 2 + (i / FEATURES.length) * Math.PI * 2;
  const x = Math.cos(a) * 3.15;
  const y = Math.sin(a) * 2.35;
  const z = Math.sin(i * 2.1) * 0.65;
  return [x, y, z];
});

interface FeatureNodeProps {
  index: number;
  hovered: boolean;
  onHover: (index: number | null) => void;
}

function FeatureNode({ index, hovered, onHover }: FeatureNodeProps) {
  const pos = NODE_POSITIONS[index];
  const accent = cssVar('--accent-primary', '#52745c');
  const label = FEATURES[index].label;

  const handleActivate = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(FEATURES[index].id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <group position={pos}>
      <FeatureLine index={index} hovered={hovered} />

      {/* Node sphere */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(index);
        }}
        onPointerOut={() => onHover(null)}
      >
        <sphereGeometry args={[0.11, 20, 20]} />
        <meshStandardMaterial
          color={hovered ? LIME : accent}
          emissive={hovered ? LIME : accent}
          emissiveIntensity={hovered ? 0.9 : 0.35}
          roughness={0.35}
          metalness={0.2}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshBasicMaterial
          color={hovered ? LIME : accent}
          transparent
          opacity={hovered ? 0.28 : 0.14}
        />
      </mesh>
      <GlowSprite
        position={[0, 0, 0]}
        color={hovered ? LIME : GOLD}
        scale={hovered ? 1.5 : 1.0}
        opacity={hovered ? 0.55 : 0.3}
      />

      {/* HTML label — real link to the matching page section */}
      <Html center zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
        <a
          href={`#${FEATURES[index].id}`}
          onClick={handleActivate}
          onMouseEnter={() => onHover(index)}
          onMouseLeave={() => onHover(null)}
          className="block whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium transition-all duration-200"
          style={{
            pointerEvents: 'auto',
            background: hovered
              ? 'color-mix(in srgb, var(--accent-primary) 18%, var(--bg-card))'
              : 'color-mix(in srgb, var(--bg-card) 88%, transparent)',
            border: `1px solid ${
              hovered ? 'var(--accent-primary)' : 'var(--border-color)'
            }`,
            color: hovered ? 'var(--accent-primary)' : 'var(--text-secondary)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            boxShadow: hovered ? '0 4px 14px rgba(0,0,0,0.12)' : 'none',
            transform: 'translateY(-30px)',
          }}
        >
          {label}
        </a>
      </Html>
    </group>
  );
}

function FeatureLine({ index, hovered }: { index: number; hovered: boolean }) {
  // Fine curved connector — quadratic bezier bowed gently outward.
  const { curve, points } = useMemo(() => {
    const end = NODE_POSITIONS[index];
    const dir = new THREE.Vector3(...end).normalize();
    const start = new THREE.Vector3(dir.x * 1.72, dir.y * 1.72, dir.z * 1.72);
    const endV = new THREE.Vector3(end[0] * 0.86, end[1] * 0.86, end[2] * 0.86);
    const mid = start.clone().lerp(endV, 0.5);
    const chord = endV.clone().sub(start);
    const perp = new THREE.Vector3(-chord.y, chord.x, 0);
    if (perp.lengthSq() > 1e-6) perp.normalize();
    mid.addScaledVector(perp, 0.55 * (index % 2 === 0 ? 1 : -1));
    mid.z += 0.7;
    const c = new THREE.QuadraticBezierCurve3(start, mid, endV);
    return {
      curve: c,
      points: c.getPoints(28).map((v) => [v.x, v.y, v.z] as [number, number, number]),
    };
  }, [index]);

  return (
    <>
      <Line
        points={points}
        color={hovered ? LIME : MUTED_LINE}
        transparent
        opacity={hovered ? 0.95 : 0.4}
        lineWidth={hovered ? 1.8 : 1.1}
      />
      <LineParticles curve={curve} hovered={hovered} index={index} />
    </>
  );
}

function LineParticles({
  curve,
  hovered,
  index,
}: {
  curve: THREE.QuadraticBezierCurve3;
  hovered: boolean;
  index: number;
}) {
  const PARTICLES = 3;
  const refs = useRef<Array<THREE.Mesh | null>>([]);
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    if (reducedMotion.current) return;
    const t = state.clock.elapsedTime;
    const speed = hovered ? 0.55 : 0.3;
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const p = (t * speed + index * 0.17 + i / PARTICLES) % 1;
      curve.getPoint(p, tmp);
      // Gentle perpendicular drift so particles feel alive, not on rails.
      tmp.y += Math.sin(p * Math.PI * 3 + i) * 0.03;
      mesh.position.copy(tmp);
      mesh.scale.setScalar(0.8 + Math.sin(p * Math.PI) * 0.5);
    });
  });

  return (
    <group>
      {Array.from({ length: PARTICLES }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshBasicMaterial color={hovered ? LIME : GOLD} transparent opacity={0.95} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Inner energy glow — soft purple + electric-blue illumination        */
/* ------------------------------------------------------------------ */

function InnerGlow() {
  const ref = useRef<THREE.Group>(null);
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useFrame((state) => {
    if (reducedMotion.current || !ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.scale.setScalar(1 + Math.sin(t * 1.1) * 0.06);
  });

  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.98, 32, 32]} />
        <meshBasicMaterial
          color={VIOLET}
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.74, 32, 32]} />
        <meshBasicMaterial
          color={ELECTRIC}
          transparent
          opacity={0.13}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <GlowSprite position={[0, 0, 0]} color={VIOLET} scale={2.8} opacity={0.32} />
      <GlowSprite position={[0, 0, 0]} color={ELECTRIC} scale={1.9} opacity={0.3} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                                */
/* ------------------------------------------------------------------ */

function ChandelierScene() {
  const chandelierRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const accent = cssVar('--accent-primary', '#52745c');
  const pointer = useRef({ x: 0, y: 0 });

  // Subtle pointer parallax — the scene drifts gently toward the cursor
  // without ever depending on it.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (reducedMotion.current) return;
    // Gentle floating movement + subtle pointer parallax.
    if (chandelierRef.current) {
      chandelierRef.current.position.y = Math.sin(t * 0.7) * 0.07;
      chandelierRef.current.rotation.y = Math.sin(t * 0.12) * 0.12 + pointer.current.x * 0.14;
      chandelierRef.current.rotation.x = pointer.current.y * 0.05;
    }
  });

  return (
    <>
      <EnvironmentSetup />

      <ambientLight intensity={0.5} color="#cfc4ff" />
      <directionalLight position={[4, 6, 5]} intensity={0.85} color="#eef2ff" />
      <directionalLight position={[-5, -2, -4]} intensity={0.35} color={accent} />

      {/* Deep purple ambient + electric-blue rim lighting */}
      <pointLight position={[0, 0.5, 0]} intensity={4} distance={6} decay={2} color={VIOLET} />
      <pointLight position={[0, -0.5, 0]} intensity={3.5} distance={6} decay={2} color={ELECTRIC} />
      <pointLight position={[-4, 1, -3]} intensity={1.6} distance={9} decay={2} color={ELECTRIC} />

      {/* Warm core replaced by cool energy core in the equatorial gap */}
      <pointLight position={[0, 0, 0]} intensity={4} distance={7} decay={2} color="#8fb8ff" />
      <mesh>
        <sphereGeometry args={[0.16, 20, 20]} />
        <meshBasicMaterial color="#d6e6ff" />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.3, 20, 20]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.16} />
      </mesh>

      {/* Purple + electric-blue energy glowing inside the sphere */}
      <InnerGlow />

      <group ref={chandelierRef}>
        <Hemisphere upper />
        <Hemisphere upper={false} />
        <OrbitalRings />
      </group>

      {/* Feature network */}
      {FEATURES.map((_, i) => (
        <FeatureNode
          key={FEATURES[i].id}
          index={i}
          hovered={hovered === i}
          onHover={setHovered}
        />
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Camera rig — subtle scroll-driven drift                              */
/* ------------------------------------------------------------------ */

function CameraRig() {
  const { camera } = useThree();
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useFrame(() => {
    if (reducedMotion.current) return;
    const p = THREE.MathUtils.clamp(window.scrollY / (window.innerHeight * 0.85), 0, 1);
    const targetX = Math.sin(p * Math.PI) * 0.55;
    const targetY = 0.25 + p * 0.45;
    const targetZ = 9.4 - p * 0.7;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.04);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.04);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function CanvasScene() {
  const [webglOk] = useState(isWebGLAvailable);
  if (!webglOk) return <DnaHelix className="w-full h-full" />;
  return (
    <SceneErrorBoundary fallback={null}>
      <Canvas
        camera={{ position: [0, 0.25, 9.4], fov: 40 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <CameraRig />
        <ChandelierScene />
      </Canvas>
    </SceneErrorBoundary>
  );
}

export default function CrystalChandelier3D() {
  return <CanvasScene />;
}
