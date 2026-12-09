import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Hero visual: a restrained 3D career pathway.
 * Service experience (bottom) flows through transferable skills
 * into civilian career nodes and professional growth (top).
 */

function cssVar(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

const PATH_POINTS: [number, number, number][] = [
  [0, -2.6, 0],
  [-0.9, -1.7, 0.4],
  [0.8, -0.9, -0.3],
  [-0.6, -0.1, 0.5],
  [0.9, 0.8, -0.4],
  [-0.5, 1.6, 0.3],
  [0, 2.5, 0],
];

const WAYPOINT_LABELS = ['Skills', 'Careers', 'Growth'];

function PathwayScene() {
  const groupRef = useRef<THREE.Group>(null);
  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const accent = cssVar('--accent-primary', '#52745c');
  const sand = cssVar('--accent-secondary', '#8a6238');
  const muted = cssVar('--text-muted', '#63757b');

  const curve = useMemo(() => {
    const pts = PATH_POINTS.map((p) => new THREE.Vector3(...p));
    return new THREE.CatmullRomCurve3(pts);
  }, []);

  const pathSamples = useMemo(
    () => curve.getPoints(64).map((p) => [p.x, p.y, p.z] as [number, number, number]),
    [curve]
  );

  // Waypoint positions along the curve (skills → careers → growth)
  const waypoints = useMemo(() => {
    const fractions = [0.32, 0.58, 0.84];
    return fractions.map((f, i) => {
      const p = curve.getPoint(f);
      // offset perpendicular-ish for visual separation
      const offset: [number, number, number] = [
        (i % 2 === 0 ? 1 : -1) * 1.15,
        0,
        i === 1 ? -0.9 : 0.7,
      ];
      return {
        pos: [p.x + offset[0], p.y + offset[1], p.z + offset[2]] as [number, number, number],
        label: WAYPOINT_LABELS[i],
      };
    });
  }, [curve]);

  // Small floating skill nodes scattered around the path
  const satellites = useMemo(() => {
    const rng = (() => {
      let seed = 42;
      return () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
    })();
    return Array.from({ length: 14 }, (_, i) => {
      const t = rng();
      const p = curve.getPoint(t);
      return {
        pos: [
          p.x + (rng() - 0.5) * 4.4,
          p.y + (rng() - 0.5) * 1.6,
          p.z + (rng() - 0.5) * 2.4,
        ] as [number, number, number],
        size: 0.05 + rng() * 0.07,
        key: i,
      };
    });
  }, [curve]);

  useFrame((state, delta) => {
    if (!groupRef.current || reducedMotion) return;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.35;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.06;
    void delta;
  });

  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 7, 4]} intensity={1.0} />
      <directionalLight position={[-5, -3, -5]} intensity={0.3} color={sand} />

      <group ref={groupRef}>
        {/* The pathway itself */}
        <Line points={pathSamples} color={muted} transparent opacity={0.4} lineWidth={1.5} />

        {/* Start: service experience */}
        <mesh position={PATH_POINTS[0]}>
          <sphereGeometry args={[0.34, 24, 24]} />
          <meshStandardMaterial color={accent} roughness={0.4} metalness={0.15} />
        </mesh>
        <mesh position={PATH_POINTS[0]}>
          <sphereGeometry args={[0.46, 24, 24]} />
          <meshBasicMaterial color={accent} transparent opacity={0.12} />
        </mesh>

        {/* End: career & growth */}
        <mesh position={PATH_POINTS[PATH_POINTS.length - 1]}>
          <sphereGeometry args={[0.4, 28, 28]} />
          <meshStandardMaterial color={sand} roughness={0.35} metalness={0.2} />
        </mesh>
        <mesh position={PATH_POINTS[PATH_POINTS.length - 1]}>
          <sphereGeometry args={[0.55, 28, 28]} />
          <meshBasicMaterial color={sand} transparent opacity={0.14} />
        </mesh>

        {/* Waypoint nodes */}
        {waypoints.map((wp) => (
          <group key={wp.label} position={wp.pos}>
            <mesh>
              <sphereGeometry args={[0.22, 20, 20]} />
              <meshStandardMaterial color={accent} roughness={0.45} metalness={0.15} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.3, 20, 20]} />
              <meshBasicMaterial color={accent} transparent opacity={0.15} />
            </mesh>
          </group>
        ))}

        {/* Satellite skill particles */}
        {satellites.map((s) => (
          <mesh key={s.key} position={s.pos}>
            <sphereGeometry args={[s.size, 12, 12]} />
            <meshStandardMaterial
              color={s.key % 3 === 0 ? sand : muted}
              roughness={0.6}
              transparent
              opacity={0.75}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

export default function HeroPathway3D() {
  return (
    <Canvas
      camera={{ position: [0, 0.2, 7.4], fov: 45 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <PathwayScene />
    </Canvas>
  );
}
