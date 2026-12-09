import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Hero visual: a cinematic 3D career pathway.
 * Service experience (bottom) flows through transferable skills
 * into civilian career nodes and professional growth (top).
 * All motion is subtle, continuous, and respects reduced-motion.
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

function PathwayScene() {
  const groupRef = useRef<THREE.Group>(null);
  const satelliteRef = useRef<THREE.Group>(null);
  const waypointRefs = useRef<Array<THREE.Mesh | null>>([]);
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const accent = cssVar('--accent-primary', '#52745c');
  const lime = cssVar('--accent-lime', '#c5d68b');
  const muted = cssVar('--text-muted', '#67746d');

  const curve = useMemo(() => {
    const pts = PATH_POINTS.map((p) => new THREE.Vector3(...p));
    return new THREE.CatmullRomCurve3(pts);
  }, []);

  const pathSamples = useMemo(
    () => curve.getPoints(64).map((p) => [p.x, p.y, p.z] as [number, number, number]),
    [curve]
  );

  const waypoints = useMemo(() => {
    const fractions = [0.32, 0.58, 0.84];
    return fractions.map((f, i) => {
      const p = curve.getPoint(f);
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

  const satellites = useMemo(() => {
    const rng = (() => {
      let seed = 42;
      return () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
    })();
    return Array.from({ length: 16 }, (_, i) => {
      const t = rng();
      const p = curve.getPoint(t);
      return {
        pos: [
          p.x + (rng() - 0.5) * 4.6,
          p.y + (rng() - 0.5) * 1.7,
          p.z + (rng() - 0.5) * 2.6,
        ] as [number, number, number],
        size: 0.05 + rng() * 0.08,
        bobOffset: rng() * Math.PI * 2,
        key: i,
      };
    });
  }, [curve]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (reducedMotion.current) return;
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.18) * 0.4;
      groupRef.current.rotation.x = Math.sin(t * 0.1) * 0.06;
      groupRef.current.position.y = Math.sin(t * 0.6) * 0.08;
    }
    if (satelliteRef.current) {
      satelliteRef.current.rotation.y = -t * 0.05;
    }
    waypointRefs.current.forEach((mesh, i) => {
      if (mesh) {
        const pulse = 1 + Math.sin(t * 1.4 + i * 1.7) * 0.12;
        mesh.scale.setScalar(pulse);
      }
    });
  });

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 7, 4]} intensity={1.05} />
      <directionalLight position={[-5, -3, -5]} intensity={0.35} color={lime} />
      <pointLight position={[0, 3, 3]} intensity={0.3} color={lime} />

      <group ref={groupRef}>
        {/* The pathway itself */}
        <Line points={pathSamples} color={muted} transparent opacity={0.45} lineWidth={1.5} />

        {/* Start: service experience */}
        <mesh position={PATH_POINTS[0]}>
          <sphereGeometry args={[0.34, 24, 24]} />
          <meshStandardMaterial color={accent} roughness={0.4} metalness={0.15} />
        </mesh>
        <mesh position={PATH_POINTS[0]}>
          <sphereGeometry args={[0.46, 24, 24]} />
          <meshBasicMaterial color={accent} transparent opacity={0.14} />
        </mesh>

        {/* End: career & growth */}
        <mesh position={PATH_POINTS[PATH_POINTS.length - 1]}>
          <sphereGeometry args={[0.4, 28, 28]} />
          <meshStandardMaterial color={lime} roughness={0.35} metalness={0.2} emissive={lime} emissiveIntensity={0.15} />
        </mesh>
        <mesh position={PATH_POINTS[PATH_POINTS.length - 1]}>
          <sphereGeometry args={[0.58, 28, 28]} />
          <meshBasicMaterial color={lime} transparent opacity={0.16} />
        </mesh>

        {/* Waypoint nodes (pulse gently) */}
        {waypoints.map((wp, i) => (
          <group key={wp.label} position={wp.pos}>
            <mesh
              ref={(el) => {
                waypointRefs.current[i] = el;
              }}
            >
              <sphereGeometry args={[0.22, 20, 20]} />
              <meshStandardMaterial color={accent} roughness={0.45} metalness={0.15} emissive={accent} emissiveIntensity={0.12} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.32, 20, 20]} />
              <meshBasicMaterial color={accent} transparent opacity={0.16} />
            </mesh>
          </group>
        ))}

        {/* Satellite skill particles — counter-rotate and bob */}
        <group ref={satelliteRef}>
          {satellites.map((s) => (
            <Satellite key={s.key} sat={s} lime={lime} muted={muted} accent={accent} />
          ))}
        </group>
      </group>
    </>
  );
}

function Satellite({
  sat,
  lime,
  muted,
  accent,
}: {
  sat: { pos: [number, number, number]; size: number; bobOffset: number; key: number };
  lime: string;
  muted: string;
  accent: string;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  useFrame((state) => {
    if (!ref.current || reducedMotion.current) return;
    ref.current.position.y =
      sat.pos[1] + Math.sin(state.clock.elapsedTime * 0.9 + sat.bobOffset) * 0.18;
  });
  const color = sat.key % 4 === 0 ? lime : sat.key % 3 === 0 ? accent : muted;
  return (
    <mesh ref={ref} position={sat.pos}>
      <sphereGeometry args={[sat.size, 12, 12]} />
      <meshStandardMaterial color={color} roughness={0.6} transparent opacity={0.8} />
    </mesh>
  );
}

function CanvasScene() {
  const [webglOk] = useState(isWebGLAvailable);
  if (!webglOk) return null;
  return (
    <SceneErrorBoundary fallback={null}>
      <Canvas
        camera={{ position: [0, 0.2, 7.6], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <PathwayScene />
      </Canvas>
    </SceneErrorBoundary>
  );
}

export default function HeroPathway3D() {
  return <CanvasScene />;
}
