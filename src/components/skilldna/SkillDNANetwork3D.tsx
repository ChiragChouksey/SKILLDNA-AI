import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls, Sphere } from '@react-three/drei';
import { RotateCcw } from 'lucide-react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useTheme } from '@/contexts/ThemeContext';
import type { UserSkill } from '@/types';

class Skill3DErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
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

/**
 * Restrained, print-friendly category colours. Mid-tone values read acceptably
 * against both the light and dark surfaces.
 */
const CATEGORY_COLORS: Record<string, string> = {
  Leadership: '#7ea4ff',
  Operations: '#8b5cf6',
  Logistics: '#5b7fe0',
  Planning: '#a78bfa',
  Communication: '#6ea8ff',
  'Resource Management': '#9d7bff',
  Technical: '#4f7dff',
};

interface PositionedSkill {
  skill: UserSkill;
  position: [number, number, number];
  color: string;
}

function SceneNodes({
  nodes,
  selectedId,
  onSelect,
  userName,
  dark,
}: {
  nodes: PositionedSkill[];
  selectedId: string | null;
  onSelect: (skill: UserSkill) => void;
  userName: string;
  dark: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const center = useMemo(() => [0, 0, 0] as [number, number, number], []);
  const coreColor = dark ? '#b79cff' : '#3a63d8';

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Central SkillDNA identity node */}
      <Sphere args={[0.6, 32, 32]} position={center}>
        <meshStandardMaterial
          color={coreColor}
          emissive={coreColor}
          emissiveIntensity={dark ? 0.22 : 0.08}
          roughness={0.4}
          metalness={0.25}
        />
      </Sphere>
      <Html center zIndexRange={[10, 0]} distanceFactor={7} position={[0, -0.92, 0]}>
        <div
          className="px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap pointer-events-none"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-strong)',
            color: 'var(--text-primary)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          {userName}&apos;s SkillDNA
        </div>
      </Html>

      {nodes.map(({ skill, position, color }) => {
        const isSelected = selectedId === skill.id;
        return (
          <group key={skill.id}>
            <Line
              points={[center, position]}
              color={isSelected ? coreColor : color}
              lineWidth={isSelected ? 2 : 1}
              transparent
              opacity={isSelected ? 0.8 : 0.3}
            />
            <Sphere
              args={[isSelected ? 0.32 : 0.24, 24, 24]}
              position={position}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(skill);
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={isSelected ? 0.4 : 0.12}
                roughness={0.5}
              />
            </Sphere>
            <Html
              center
              zIndexRange={[10, 0]}
              distanceFactor={8}
              position={[position[0], position[1] + 0.42, position[2]]}
            >
              <button
                type="button"
                onClick={() => onSelect(skill)}
                className="px-2 py-0.5 rounded-md text-[10px] font-medium whitespace-nowrap transition"
                style={{
                  background: isSelected ? 'var(--accent-primary)' : 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                }}
              >
                {skill.skillName}
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

export function Accessible2DFallback({
  skills,
  selectedId,
  onSelect,
  userName,
}: {
  skills: UserSkill[];
  selectedId: string | null;
  onSelect: (skill: UserSkill) => void;
  userName: string;
}) {
  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p
            className="text-[11px] uppercase tracking-[0.12em] font-semibold"
            style={{ color: 'var(--accent-secondary)' }}
          >
            Accessible skill map
          </p>
          <p className="text-sm text-[var(--text-muted)]">
            Central identity: <strong className="text-[var(--text-primary)]">{userName}</strong>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {skills.map((sk) => {
          const selected = sk.id === selectedId;
          return (
            <button
              key={sk.id}
              type="button"
              onClick={() => onSelect(sk)}
              className="text-left p-4 rounded-lg transition-colors"
              style={{
                background: selected ? 'var(--accent-soft)' : 'var(--bg-secondary)',
                border: `1px solid ${selected ? 'var(--accent-primary)' : 'var(--border-color)'}`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-[var(--text-primary)]">
                  {sk.skillName}
                </span>
                <span className="text-[11px] font-mono text-[var(--accent-secondary)]">
                  {sk.confidenceLevel}%
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-1">{sk.category}</p>
              <p className="text-[11px] text-[var(--text-muted)] mt-2 capitalize">
                Status: {sk.verificationStatus}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SkillDNANetwork3D({
  skills,
  selectedId,
  onSelect,
  userName,
}: {
  skills: UserSkill[];
  selectedId: string | null;
  onSelect: (skill: UserSkill) => void;
  userName: string;
}) {
  const { resolvedMode } = useTheme();
  const dark = resolvedMode === 'dark';
  const [webglOk] = useState(() => isWebGLAvailable());
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const activeSkills = useMemo(
    () => skills.filter((s) => s.verificationStatus !== 'rejected'),
    [skills]
  );

  const positioned: PositionedSkill[] = useMemo(() => {
    const count = Math.max(1, activeSkills.length);
    return activeSkills.map((skill, idx) => {
      const phi = Math.acos(1 - (2 * (idx + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * idx;
      const radius = 2.45;
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.cos(phi) * 0.8;
      const z = radius * Math.sin(phi) * Math.sin(theta);
      return {
        skill,
        position: [x, y, z],
        color: CATEGORY_COLORS[skill.category] || '#8f96c4',
      };
    });
  }, [activeSkills]);

  const resetCamera = () => {
    controlsRef.current?.reset();
  };

  const fallback = (
    <Accessible2DFallback
      skills={activeSkills}
      selectedId={selectedId}
      onSelect={onSelect}
      userName={userName}
    />
  );

  if (!webglOk) return fallback;

  return (
    <Skill3DErrorBoundary fallback={fallback}>
      <div
        className="relative w-full h-[440px] rounded-xl overflow-hidden"
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
        }}
      >
        <Canvas
          camera={{ position: [0, 0.5, 6.2], fov: 48 }}
          dpr={[1, 1.5]}
          gl={{ alpha: true, antialias: true }}
        >
          <ambientLight intensity={dark ? 1.1 : 1.5} />
          <pointLight position={[6, 6, 6]} intensity={dark ? 0.9 : 0.7} />
          <pointLight position={[-6, -4, -4]} intensity={dark ? 0.5 : 0.35} />
          <SceneNodes
            nodes={positioned}
            selectedId={selectedId}
            onSelect={onSelect}
            userName={userName}
            dark={dark}
          />
          <OrbitControls ref={controlsRef} enablePan={false} minDistance={3.5} maxDistance={10} />
        </Canvas>

        <button
          type="button"
          onClick={resetCamera}
          className="absolute top-3 right-3 btn-secondary px-3 py-1.5 text-xs"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset camera
        </button>

        <div className="absolute bottom-3 left-4 text-[11px] text-[var(--text-muted)] pointer-events-none">
          Select any skill node to inspect its supporting experience.
        </div>
      </div>
    </Skill3DErrorBoundary>
  );
}
