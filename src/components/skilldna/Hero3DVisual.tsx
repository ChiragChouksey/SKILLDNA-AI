import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, Line, OrbitControls, Sphere } from '@react-three/drei';
import * as THREE from 'three';

class WebGLErrorBoundary extends React.Component<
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

function canUseWebGL(): boolean {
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

const HERO_NODES = [
  { label: 'Leadership', pos: [1.9, 1.1, 0.4] as [number, number, number], color: '#3B82F6' },
  { label: 'Operations', pos: [-1.8, 1.0, 0.7] as [number, number, number], color: '#22D3EE' },
  { label: 'Logistics', pos: [1.7, -1.0, -0.6] as [number, number, number], color: '#8B5CF6' },
  { label: 'Planning', pos: [-1.7, -0.9, -0.5] as [number, number, number], color: '#22C55E' },
  { label: 'Communication', pos: [0.1, 1.8, -0.9] as [number, number, number], color: '#22D3EE' },
  { label: 'Resource Mgmt', pos: [-0.2, -1.7, 0.8] as [number, number, number], color: '#3B82F6' },
];

function HeroConstellation() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.22;
    }
  });

  const center = useMemo(() => [0, 0, 0] as [number, number, number], []);

  return (
    <group ref={groupRef}>
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.4}>
        <Sphere args={[0.58, 32, 32]} position={center}>
          <meshStandardMaterial
            color="#3B82F6"
            emissive="#22D3EE"
            emissiveIntensity={0.65}
            roughness={0.2}
            metalness={0.6}
          />
        </Sphere>
        <Html center zIndexRange={[10, 0]} distanceFactor={6} position={[0, -0.85, 0]}>
          <div className="px-2.5 py-1 rounded-full bg-[#080D1B]/90 border border-[#22D3EE]/50 text-[11px] font-semibold text-[#F8FAFC] whitespace-nowrap pointer-events-none">
            SkillDNA Core
          </div>
        </Html>
      </Float>

      {HERO_NODES.map((node) => (
        <group key={node.label}>
          <Line
            points={[center, node.pos]}
            color={node.color}
            lineWidth={1.5}
            transparent
            opacity={0.55}
          />
          <Float speed={2} floatIntensity={0.3}>
            <Sphere args={[0.24, 24, 24]} position={node.pos}>
              <meshStandardMaterial
                color={node.color}
                emissive={node.color}
                emissiveIntensity={0.55}
                roughness={0.25}
              />
            </Sphere>
            <Html center zIndexRange={[10, 0]} distanceFactor={7} position={[node.pos[0], node.pos[1] + 0.42, node.pos[2]]}>
              <div className="px-2 py-0.5 rounded-md bg-[#10182B]/90 border border-white/15 text-[10px] font-medium text-[#E2E8F0] whitespace-nowrap pointer-events-none">
                {node.label}
              </div>
            </Html>
          </Float>
        </group>
      ))}
    </group>
  );
}

function HeroFallbackSVG() {
  return (
    <div className="w-full h-full flex items-center justify-center p-6">
      <div className="relative w-full max-w-sm aspect-square rounded-full border border-[#3B82F6]/30 bg-gradient-to-br from-[#10182B] to-[#080D1B] flex items-center justify-center shadow-glow">
        <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#22D3EE] flex items-center justify-center text-center p-3 shadow-glow-cyan">
          <span className="font-display font-bold text-sm text-white">SkillDNA Core</span>
        </div>
        {HERO_NODES.map((n, idx) => {
          const angle = (idx / HERO_NODES.length) * Math.PI * 2;
          const x = 50 + Math.cos(angle) * 38;
          const y = 50 + Math.sin(angle) * 38;
          return (
            <div
              key={n.label}
              style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
              className="absolute px-3 py-1.5 rounded-xl bg-[#151F35] border border-white/15 text-xs font-medium text-[#F8FAFC] shadow-lg"
            >
              {n.label}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Hero3DVisual() {
  const [webglSupported] = useState(() => canUseWebGL());

  if (!webglSupported) {
    return <HeroFallbackSVG />;
  }

  return (
    <WebGLErrorBoundary fallback={<HeroFallbackSVG />}>
      <div className="w-full h-[360px] sm:h-[420px] rounded-3xl overflow-hidden border border-white/10 bg-[#10182B]/60 relative">
        <Canvas camera={{ position: [0, 0.3, 5.2], fov: 46 }} dpr={[1, 1.5]}>
          <ambientLight intensity={0.7} />
          <pointLight position={[5, 5, 5]} intensity={1.4} color="#22D3EE" />
          <pointLight position={[-5, -4, -3]} intensity={1.1} color="#8B5CF6" />
          <HeroConstellation />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
        </Canvas>
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] text-[#94A3B8] pointer-events-none">
          <span>Interactive 3D Transferable Skill Network</span>
          <span>Drag to rotate</span>
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}
