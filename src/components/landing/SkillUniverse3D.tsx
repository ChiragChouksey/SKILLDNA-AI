import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Line, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { DnaHelix } from '@/components/landing/DnaHelix';

/**
 * Hero visual: an interactive 3D "Skill Universe".
 * A central circular energy core is surrounded by six floating 3D
 * monitors — one per SkillDNA feature — all joined to the core by
 * curved energy lines with travelling light particles.
 * Separate material/lighting palettes keep it readable in both themes.
 */

/* ------------------------------------------------------------------ */
/* Theme detection + palettes                                           */
/* ------------------------------------------------------------------ */

function useIsDarkTheme(): boolean {
  const [dark, setDark] = useState(
    () => document.documentElement.classList.contains('dark')
  );
  useEffect(() => {
    const observer = new MutationObserver(() =>
      setDark(document.documentElement.classList.contains('dark'))
    );
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);
  return dark;
}

interface Palette {
  violet: string;
  electric: string;
  particleA: string;
  particleB: string;
  lineMuted: string;
  coreGlow: string;
  coreGlass: string;
  coreAttenuation: string;
  ringMetal: string;
  ringGlass: string;
  frameColor: string;
  frameMetalness: number;
  frameRoughness: number;
  bezelColor: string;
  nodeAccent: string;
  ambientColor: string;
  ambientIntensity: number;
  dirIntensity: number;
  rimIntensity: number;
  coreLightIntensity: number;
}

function makePalette(dark: boolean): Palette {
  if (dark) {
    return {
      violet: '#8b5cf6',
      electric: '#4f7dff',
      particleA: '#8fb8ff',
      particleB: '#b79cff',
      lineMuted: '#6f76a8',
      coreGlow: '#a78bfa',
      coreGlass: '#dfe6ff',
      coreAttenuation: '#b9c8ff',
      ringMetal: '#8ea2ff',
      ringGlass: '#cfd8ff',
      frameColor: '#4a3d85',
      frameMetalness: 0.75,
      frameRoughness: 0.32,
      bezelColor: '#2a2150',
      nodeAccent: '#7ea4ff',
      ambientColor: '#cfc4ff',
      ambientIntensity: 0.5,
      dirIntensity: 0.85,
      rimIntensity: 1.7,
      coreLightIntensity: 5,
    };
  }
  // Light theme — deeper violet core, electric-blue connections,
  // light metal frames with visible edges.
  return {
    violet: '#6d28d9',
    electric: '#2563eb',
    particleA: '#2563eb',
    particleB: '#6d28d9',
    lineMuted: '#8b84b8',
    coreGlow: '#7c3aed',
    coreGlass: '#c9bfe8',
    coreAttenuation: '#7a68b8',
    ringMetal: '#5b4fc0',
    ringGlass: '#b9aee0',
    frameColor: '#e8e5f4',
    frameMetalness: 0.6,
    frameRoughness: 0.4,
    bezelColor: '#3b2f6e',
    nodeAccent: '#4f46e5',
    ambientColor: '#ffffff',
    ambientIntensity: 0.9,
    dirIntensity: 1.15,
    rimIntensity: 2.4,
    coreLightIntensity: 4,
  };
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
/* Glow sprite (cheap bloom substitute)                                 */
/* ------------------------------------------------------------------ */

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

/* ------------------------------------------------------------------ */
/* Environment: procedural studio reflections                          */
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
/* Feature data — real landing-page sections                           */
/* ------------------------------------------------------------------ */

const FEATURES = [
  {
    id: 'feature-intake',
    label: 'Structured experience intake',
    desc: 'Plain-language service summaries become an organized, reviewable profile.',
    accent: '#8fb8ff',
  },
  {
    id: 'feature-skilldna',
    label: 'Explainable SkillDNA',
    desc: 'Every competency links back to your experience with a confidence estimate.',
    accent: '#b79cff',
  },
  {
    id: 'feature-career-intel',
    label: 'Career intelligence',
    desc: 'Civilian job families compared against your verified strengths.',
    accent: '#8fb8ff',
  },
  {
    id: 'feature-skill-gap',
    label: 'Skill gap analysis',
    desc: 'See which skills you have and which are worth developing.',
    accent: '#b79cff',
  },
  {
    id: 'feature-resume',
    label: 'Civilian resume builder',
    desc: 'Draft, edit and export a resume built only from verified information.',
    accent: '#8fb8ff',
  },
  {
    id: 'feature-roadmap',
    label: 'Personal learning roadmap',
    desc: 'Track objectives, activities, durations and milestones.',
    accent: '#b79cff',
  },
  {
    id: 'feature-mentorship',
    label: 'Mentorship discovery',
    desc: 'Find mentors by expertise and send structured requests.',
    accent: '#8fb8ff',
  },
  {
    id: 'feature-opportunities',
    label: 'Opportunity discovery',
    desc: 'Training, certifications and employment pathways in one place.',
    accent: '#b79cff',
  },
];

// Balanced two-column arrangement: features 0-3 on the left,
// 4-7 on the right, each column staggered in depth. Tighter vertical
// spread keeps labels inside the hero frame.
const COLUMN_Y = [-1.5, -0.5, 0.5, 1.5] as const;
const COLUMN_Z = [-0.55, -0.18, 0.22, 0.55] as const;
const COLUMN_X = 2.9;

const NODE_POSITIONS: Array<[number, number, number]> = FEATURES.map((_, i) => {
  const side = i < 4 ? -1 : 1;
  const row = i % 4;
  return [side * COLUMN_X, COLUMN_Y[row], COLUMN_Z[row]];
});

/* ------------------------------------------------------------------ */
/* Monitor screen textures — miniature UI per feature                  */
/* ------------------------------------------------------------------ */

function makeScreenTexture(index: number): THREE.CanvasTexture {
  const w = 512;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const f = FEATURES[index];
  const accent = f.accent;
  const accent2 = index % 2 === 0 ? '#b79cff' : '#8fb8ff';

  // Background — lit display UI; kept bright enough to read as a
  // screen against the dark hero background.
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#4d3f8f');
  bg.addColorStop(1, '#2a2158');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle grid
  ctx.strokeStyle = 'rgba(140,130,220,0.07)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // Title bar
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fillRect(0, 0, w, 34);
  ['#ff6b6b', '#ffcf5c', '#6ee7a0'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(18 + i * 16, 17, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(230,226,255,0.85)';
  ctx.font = '600 13px Inter, system-ui, sans-serif';
  ctx.fillText(f.label, 76, 21);

  // Mini interface — status chips
  const chips = ['INTAKE', 'DNA', 'MATCH', 'GAP', 'RESUME', 'LEARN', 'MENTOR', 'JOBS'];
  chips.forEach((c, i) => {
    const x = 20 + (i % 3) * 156;
    const y = 50 + Math.floor(i / 3) * 34;
    const active = i === index;
    ctx.fillStyle = active ? 'rgba(143,184,255,0.28)' : 'rgba(255,255,255,0.09)';
    ctx.strokeStyle = active ? accent : 'rgba(190,180,255,0.4)';
    ctx.lineWidth = 1;
    const cw = 140;
    const ch = 30;
    ctx.beginPath();
    ctx.roundRect(x, y, cw, ch, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = active ? '#eef3ff' : 'rgba(230,226,255,0.8)';
    ctx.font = '600 10px Inter, system-ui, sans-serif';
    ctx.fillText(c, x + 12, y + 19);
  });

  // Chart / visual block — differs per feature
  const bx = 20;
  const by = 158;
  const bw = w - 40;
  const bh = 130;
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  ctx.strokeStyle = 'rgba(160,150,230,0.18)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 10);
  ctx.fill();
  ctx.stroke();

  if (index % 3 === 0) {
    // Bar chart
    const bars = [0.45, 0.7, 0.55, 0.9, 0.65, 0.8];
    bars.forEach((v, i) => {
      const bh2 = (bh - 44) * v;
      ctx.fillStyle = i === 3 ? accent : 'rgba(143,184,255,0.35)';
      ctx.beginPath();
      ctx.roundRect(bx + 22 + i * 72, by + bh - 20 - bh2, 44, bh2, 5);
      ctx.fill();
    });
  } else if (index % 3 === 1) {
    // Node network
    const nodes: Array<[number, number]> = [
      [bx + 60, by + 40], [bx + 150, by + 70], [bx + 250, by + 35],
      [bx + 340, by + 80], [bx + 420, by + 45],
    ];
    ctx.strokeStyle = 'rgba(160,150,230,0.4)';
    ctx.lineWidth = 1.4;
    nodes.forEach((n, i) => {
      if (i > 0) {
        ctx.beginPath();
        ctx.moveTo(nodes[i - 1][0], nodes[i - 1][1]);
        ctx.lineTo(n[0], n[1]);
        ctx.stroke();
      }
    });
    nodes.forEach((n, i) => {
      ctx.fillStyle = i === 2 ? accent2 : accent;
      ctx.beginPath();
      ctx.arc(n[0], n[1], i === 2 ? 8 : 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.arc(n[0] - 2, n[1] - 2, 2, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // Progress rings / document lines
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(bx + 70, by + bh / 2, 34, -Math.PI / 2, Math.PI * 0.9);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(160,150,230,0.25)';
    ctx.beginPath();
    ctx.arc(bx + 70, by + bh / 2, 34, Math.PI * 0.9, Math.PI * 1.9);
    ctx.stroke();
    [0.85, 0.6, 0.75].forEach((v, i) => {
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.roundRect(bx + 130, by + 26 + i * 32, (bw - 160) * v, 14, 6);
      ctx.fill();
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ------------------------------------------------------------------ */
/* Central circular energy core                                         */
/* ------------------------------------------------------------------ */

const CORE_RINGS: Array<{ radius: number; tube: number; tilt: [number, number, number]; speed: number; axis: 'y' | 'x' | 'z' }> = [
  { radius: 0.92, tube: 0.012, tilt: [Math.PI / 2.2, 0.4, 0], speed: 0.3, axis: 'y' },
  { radius: 0.78, tube: 0.009, tilt: [Math.PI / 1.7, -0.6, 0.3], speed: -0.22, axis: 'x' },
  { radius: 1.06, tube: 0.006, tilt: [Math.PI / 2.8, 0.2, -0.4], speed: 0.16, axis: 'z' },
];

function CoreRings({ pal }: { pal: Palette }) {
  const refs = useRef<Array<THREE.Group | null>>([]);
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useFrame((state) => {
    if (reducedMotion.current) return;
    const t = state.clock.elapsedTime;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const ring = CORE_RINGS[i];
      if (ring.axis === 'y') g.rotation.y = t * ring.speed;
      else if (ring.axis === 'x') g.rotation.x = t * ring.speed;
      else g.rotation.z = t * ring.speed;
    });
  });

  return (
    <group>
      {CORE_RINGS.map((ring, i) => (
        <group
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          rotation={ring.tilt}
        >
          <mesh>
            <torusGeometry args={[ring.radius, ring.tube, 10, 96]} />
            <meshStandardMaterial
              color={i === 1 ? pal.violet : pal.ringMetal}
              metalness={0.9}
              roughness={0.22}
              envMapIntensity={1.4}
            />
          </mesh>
        </group>
      ))}
      {/* Equator glow seam */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.85, 0.005, 8, 96]} />
        <meshBasicMaterial
          color={pal.electric}
          transparent
          opacity={0.65}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function EnergyCore({ pal }: { pal: Palette }) {
  const innerRef = useRef<THREE.Group>(null);
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useFrame((state) => {
    if (reducedMotion.current || !innerRef.current) return;
    const t = state.clock.elapsedTime;
    innerRef.current.rotation.y = t * 0.4;
    innerRef.current.rotation.x = Math.sin(t * 0.3) * 0.15;
    const p = 1 + Math.sin(t * 1.4) * 0.05;
    innerRef.current.scale.setScalar(p);
  });

  return (
    <group>
      {/* Glass shell */}
      <mesh>
        <sphereGeometry args={[0.82, 48, 48]} />
        <meshPhysicalMaterial
          color={pal.coreGlass}
          transmission={0.82}
          thickness={1.1}
          roughness={0.08}
          ior={1.45}
          clearcoat={1}
          clearcoatRoughness={0.08}
          attenuationColor={pal.coreAttenuation}
          attenuationDistance={1.9}
          envMapIntensity={1.3}
        />
      </mesh>

      {/* Internal energy — counter-rotating crystalline shards */}
      <group ref={innerRef}>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            position={[
              Math.cos((i / 3) * Math.PI * 2) * 0.3,
              Math.sin((i / 3) * Math.PI * 2) * 0.3,
              (i - 1) * 0.18,
            ]}
            rotation={[i * 0.9, i * 1.3, 0]}
            scale={[0.05, 0.16, 0.05]}
          >
            <octahedronGeometry args={[1, 0]} />
            <meshBasicMaterial
              color={i === 1 ? pal.electric : pal.violet}
              transparent
              opacity={0.85}
            />
          </mesh>
        ))}
        <mesh>
          <sphereGeometry args={[0.3, 24, 24]} />
          <meshBasicMaterial color={pal.coreGlow} transparent opacity={0.4} />
        </mesh>
      </group>

      <CoreRings pal={pal} />
      <GlowSprite position={[0, 0, 0]} color={pal.violet} scale={2.8} opacity={0.45} />
      <GlowSprite position={[0, 0, 0]} color={pal.electric} scale={2.0} opacity={0.4} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Floating 3D monitor                                                  */
/* ------------------------------------------------------------------ */

const MON_W = 1.38;
const MON_H = 0.88;

function Monitor({
  index,
  hovered,
  onHover,
  pal,
}: {
  index: number;
  hovered: boolean;
  onHover: (index: number | null) => void;
  pal: Palette;
}) {
  const pos = NODE_POSITIONS[index];
  const feature = FEATURES[index];
  const groupRef = useRef<THREE.Group>(null);
  const texture = useMemo(() => makeScreenTexture(index), [index]);
  useEffect(() => () => texture.dispose(), [texture]);
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const phase = index * 1.37;

  useFrame((state) => {
    if (reducedMotion.current || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    // Parent group already sits at pos — this is only the float offset.
    groupRef.current.position.y = Math.sin(t * 0.8 + phase) * 0.09;
    groupRef.current.rotation.z = Math.sin(t * 0.6 + phase) * 0.035;
    groupRef.current.rotation.x = Math.cos(t * 0.5 + phase) * 0.03;
  });

  // Angle screens toward the viewer while keeping them oriented
  // inward toward the core — guarantees every screen is readable
  // from the front camera regardless of row depth.
  const yaw = Math.atan2(-pos[0], 6.5 - pos[2] * 0.25);

  const handleActivate = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(feature.id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <group position={pos}>
      {/* Energy connection to the core */}
      <MonitorLine index={index} hovered={hovered} pal={pal} />

      <group
        ref={groupRef}
        rotation={[0, yaw, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(index);
        }}
        onPointerOut={() => onHover(null)}
      >
        <group scale={hovered ? 1.06 : 1}>
          {/* Monitor frame */}
          <RoundedBox
            args={[MON_W, MON_H, 0.09]}
            radius={0.05}
            smoothness={4}
            position={[0, 0, -0.045]}
          >
            <meshStandardMaterial
              color={pal.frameColor}
              metalness={pal.frameMetalness}
              roughness={pal.frameRoughness}
              envMapIntensity={1}
            />
          </RoundedBox>
          {/* Bezel */}
          <mesh position={[0, 0, 0.002]}>
            <planeGeometry args={[MON_W - 0.1, MON_H - 0.1]} />
            <meshStandardMaterial
              color={pal.bezelColor}
              roughness={0.5}
              metalness={0.3}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Screen */}
          <mesh position={[0, 0, 0.008]}>
            <planeGeometry args={[MON_W - 0.16, MON_H - 0.16]} />
            <meshBasicMaterial map={texture} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
          {/* Screen under-glow */}
          <GlowSprite
            position={[0, 0, -0.12]}
            color={feature.accent}
            scale={2.0}
            opacity={hovered ? 0.5 : 0.28}
          />
          {/* Accent base-light strip */}
          <mesh position={[0, -MON_H / 2 - 0.035, 0]}>
            <boxGeometry args={[MON_W * 0.45, 0.016, 0.03]} />
            <meshBasicMaterial
              color={feature.accent}
              transparent
              opacity={hovered ? 1 : 0.75}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Feature label + hover description */}
        <Html center zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }} position={[0, MON_H / 2 + 0.28, 0]}>
          <a
            href={`#${feature.id}`}
            onClick={handleActivate}
            onMouseEnter={() => onHover(index)}
            onMouseLeave={() => onHover(null)}
            className="block whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium transition-all duration-200"
            style={{
              pointerEvents: 'auto',
              background: hovered
                ? 'color-mix(in srgb, var(--accent-primary) 18%, var(--bg-card))'
                : 'color-mix(in srgb, var(--bg-card) 88%, transparent)',
              border: `1px solid ${hovered ? 'var(--accent-primary)' : 'var(--border-color)'}`,
              color: hovered ? 'var(--accent-primary)' : 'var(--text-secondary)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              boxShadow: hovered ? '0 4px 14px rgba(0,0,0,0.12)' : 'none',
              // Anchor edge-column labels toward the core so long names
              // stay inside the hero frame.
              transform: `translateX(${pos[0] < 0 ? '52%' : '-52%'})`,
            }}
          >
            {feature.label}
          </a>
        </Html>

        {hovered && (
          <Html
            center
            zIndexRange={[30, 0]}
            style={{ pointerEvents: 'none' }}
            position={[0, MON_H / 2 + 0.85, 0]}
          >
            <div
              className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[10px] leading-snug"
              style={{
                background: 'color-mix(in srgb, var(--bg-card) 92%, transparent)',
                border: '1px solid var(--accent-border)',
                color: 'var(--text-secondary)',
                backdropFilter: 'blur(6px)',
                WebkitBackdropFilter: 'blur(6px)',
                boxShadow: '0 6px 18px rgba(0,0,0,0.18)',
                maxWidth: 220,
                whiteSpace: 'normal',
                textAlign: 'center',
                transform: `translateX(${pos[0] < 0 ? '40%' : '-40%'})`,
              }}
            >
              {feature.desc}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Curved energy connections + travelling particles                    */
/* ------------------------------------------------------------------ */

function MonitorLine({
  index,
  hovered,
  pal,
}: {
  index: number;
  hovered: boolean;
  pal: Palette;
}) {
  const { curve, points } = useMemo(() => {
    const end = NODE_POSITIONS[index];
    const dir = new THREE.Vector3(...end).normalize();
    // Start at the core surface, end at the monitor's inner edge.
    const start = new THREE.Vector3(dir.x * 1.02, dir.y * 1.02, dir.z * 1.02);
    const endV = new THREE.Vector3(end[0] * 0.82, end[1] * 0.82, end[2] * 0.82);
    const mid = start.clone().lerp(endV, 0.5);
    const chord = endV.clone().sub(start);
    const perp = new THREE.Vector3(-chord.y, chord.x, 0);
    if (perp.lengthSq() > 1e-6) perp.normalize();
    mid.addScaledVector(perp, 0.5 * (index % 2 === 0 ? 1 : -1));
    mid.z += 0.55;
    const c = new THREE.QuadraticBezierCurve3(start, mid, endV);
    return {
      curve: c,
      points: c.getPoints(28).map((v) => [v.x, v.y, v.z] as [number, number, number]),
    };
  }, [index]);

  return (
    <>
      {/* Connection point glow where the line meets the core surface */}
      {(() => {
        const d = new THREE.Vector3(...NODE_POSITIONS[index]).normalize();
        return (
          <GlowSprite
            position={[d.x * 1.12, d.y * 1.12, d.z * 1.12]}
            color={hovered ? pal.particleB : pal.electric}
            scale={hovered ? 0.9 : 0.6}
            opacity={hovered ? 0.6 : 0.4}
          />
        );
      })()}
      <Line
        points={points}
        color={hovered ? pal.particleB : pal.lineMuted}
        transparent
        opacity={hovered ? 0.95 : 0.45}
        lineWidth={hovered ? 1.8 : 1.1}
      />
      <LineParticles curve={curve} hovered={hovered} index={index} pal={pal} />
    </>
  );
}

function LineParticles({
  curve,
  hovered,
  index,
  pal,
}: {
  curve: THREE.QuadraticBezierCurve3;
  hovered: boolean;
  index: number;
  pal: Palette;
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
    const speed = hovered ? 0.55 : 0.32;
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const p = (t * speed + index * 0.17 + i / PARTICLES) % 1;
      curve.getPoint(p, tmp);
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
          <sphereGeometry args={[0.034, 10, 10]} />
          <meshBasicMaterial
            color={hovered ? pal.particleB : pal.particleA}
            transparent
            opacity={0.95}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                                */
/* ------------------------------------------------------------------ */

function UniverseScene({ pal }: { pal: Palette }) {
  const universeRef = useRef<THREE.Group>(null);
  const { size } = useThree();
  const [hovered, setHovered] = useState<number | null>(null);
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const pointer = useRef({ x: 0, y: 0 });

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
    if (universeRef.current) {
      // Compact the whole ecosystem on narrow viewports so all 8
      // monitors stay inside the frame.
      const aspect = size.width / Math.max(1, size.height);
      const s = Math.min(1, Math.max(0.6, aspect / 1.15));
      universeRef.current.scale.setScalar(s);
      universeRef.current.position.y = Math.sin(t * 0.7) * 0.06;
      universeRef.current.rotation.y = Math.sin(t * 0.1) * 0.08 + pointer.current.x * 0.12;
      universeRef.current.rotation.x = pointer.current.y * 0.04;
    }
  });

  return (
    <>
      <EnvironmentSetup />

      <ambientLight intensity={pal.ambientIntensity} color={pal.ambientColor} />
      <directionalLight position={[4, 6, 5]} intensity={pal.dirIntensity} color="#eef2ff" />
      <directionalLight position={[-5, -2, -4]} intensity={0.35} color={pal.electric} />

      {/* Violet + electric-blue core and rim lighting */}
      <pointLight position={[0, 0, 0]} intensity={pal.coreLightIntensity} distance={7} decay={2} color={pal.violet} />
      <pointLight position={[0, 0.4, 0]} intensity={pal.rimIntensity} distance={6} decay={2} color={pal.electric} />
      <pointLight position={[-4, 1, -3]} intensity={pal.rimIntensity * 0.8} distance={9} decay={2} color={pal.electric} />

      <group ref={universeRef}>
        <EnergyCore pal={pal} />
        {FEATURES.map((_, i) => (
          <Monitor
            key={FEATURES[i].id}
            index={i}
            hovered={hovered === i}
            onHover={setHovered}
            pal={pal}
          />
        ))}
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Camera rig — subtle scroll-driven drift                              */
/* ------------------------------------------------------------------ */

function CameraRig() {
  const { camera, size } = useThree();
  const reducedMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const halfFovTan = Math.tan(THREE.MathUtils.degToRad(20)); // camera fov = 40

  useFrame(() => {
    if (reducedMotion.current) return;
    const p = THREE.MathUtils.clamp(window.scrollY / (window.innerHeight * 0.85), 0, 1);

    // Fit the entire composition: two monitor columns (±3.05 + half-width)
    // plus the core, scaled down on narrow viewports.
    const aspect = size.width / Math.max(1, size.height);
    const s = Math.min(1, Math.max(0.6, aspect / 1.15));
    const halfW = 4.2 * s;
    const halfH = 3.4 * s;
    const fitDist = Math.max(
      halfW / (halfFovTan * aspect),
      halfH / halfFovTan
    );

    const targetX = Math.sin(p * Math.PI) * 0.55;
    const targetY = 0.15 + p * 0.4;
    const targetZ = fitDist - p * 0.6;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.04);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.04);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function CanvasScene() {
  const dark = useIsDarkTheme();
  const pal = useMemo(() => makePalette(dark), [dark]);
  const [webglOk] = useState(isWebGLAvailable);
  if (!webglOk) return <DnaHelix className="w-full h-full" />;
  return (
    <SceneErrorBoundary fallback={<DnaHelix className="w-full h-full" />}>
      <Canvas
        camera={{ position: [0, 0.25, 9.6], fov: 40 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <CameraRig />
        <UniverseScene pal={pal} />
      </Canvas>
    </SceneErrorBoundary>
  );
}

export default function SkillUniverse3D() {
  return <CanvasScene />;
}
