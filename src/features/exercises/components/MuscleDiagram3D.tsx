'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, OrbitControls, PerspectiveCamera, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { Box } from '@mui/material';
import { darken } from '@mui/material/styles';
import { NEUTRAL, PINE } from '@/constants/colors';
import { MODEL_REGIONS, modelRegionsFor, type ModelRegion } from '../muscles';

const MODEL_PATH = '/models/human-anatomy.glb';

const REGION_BY_NODE = new Map<string, ModelRegion>(
  Object.entries(MODEL_REGIONS).map(([region, node]) => [node, region as ModelRegion]),
);

type MeshState = 'active' | 'inactive' | 'body';

// WebGL needs raw colours rather than theme tokens.
const MATERIALS: Record<MeshState, THREE.MeshStandardMaterialParameters> = {
  active: { color: PINE[600], emissive: PINE[600], emissiveIntensity: 0.7, opacity: 1 },
  inactive: {
    color: NEUTRAL.tonal,
    emissive: NEUTRAL.muted,
    emissiveIntensity: 0.05,
    opacity: 0.6,
  },
  body: { color: PINE[200], emissive: NEUTRAL.muted, emissiveIntensity: 0.05, opacity: 0.4 },
};

function MuscleModel({ regions }: { regions: Set<ModelRegion> }) {
  const { scene } = useGLTF(MODEL_PATH);
  // useGLTF caches one scene per URL; every diagram recolours its own copy.
  const model = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.4;
    }
  });

  useEffect(() => {
    const created: THREE.Material[] = [];
    model.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const region = REGION_BY_NODE.get(child.name);
      const state: MeshState = !region ? 'body' : regions.has(region) ? 'active' : 'inactive';
      const material = new THREE.MeshStandardMaterial({
        ...MATERIALS[state],
        metalness: 0.3,
        roughness: 0.6,
        transparent: true,
      });
      created.push(material);
      child.material = material;
      child.castShadow = true;
      child.receiveShadow = true;
    });
    return () => created.forEach((material) => material.dispose());
  }, [model, regions]);

  return (
    <group ref={groupRef}>
      <primitive object={model} />
    </group>
  );
}

function LoadingPlaceholder() {
  return (
    <mesh>
      <boxGeometry args={[0.5, 1.5, 0.3]} />
      <meshStandardMaterial color={PINE[200]} opacity={0.3} transparent />
    </mesh>
  );
}

/** Body model with the regions for `muscles` highlighted; drag to orbit, scroll to zoom. */
export function MuscleDiagram3D({ muscles }: { muscles: string[] }) {
  const key = muscles.join('|');
  const regions = useMemo(() => modelRegionsFor(key.split('|')), [key]);

  return (
    <Box
      sx={(theme) => ({
        width: 200,
        height: 280,
        mx: 'auto',
        borderRadius: '12px',
        overflow: 'hidden',
        background: `linear-gradient(135deg, ${theme.palette.brand.forest} 0%, ${darken(theme.palette.brand.forest, 0.3)} 100%)`,
      })}
    >
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 1, 3]} fov={45} />
        <OrbitControls
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.8}
          dampingFactor={0.05}
        />
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[5, 5, 5]}
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <directionalLight position={[-3, 3, -3]} intensity={0.5} />
        <pointLight position={[0, 2, 2]} intensity={0.5} color={PINE[200]} />
        <Environment preset="studio" />
        <Suspense fallback={<LoadingPlaceholder />}>
          <MuscleModel regions={regions} />
        </Suspense>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
          <planeGeometry args={[10, 10]} />
          <shadowMaterial opacity={0.3} />
        </mesh>
      </Canvas>
    </Box>
  );
}

if (typeof window !== 'undefined') {
  useGLTF.preload(MODEL_PATH);
}
