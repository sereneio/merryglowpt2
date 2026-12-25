import React, { useEffect, useMemo, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { createChristmasTextures } from '../../utils/textures';
import { detectSoftwareGl } from '../../utils/performance';
import { ChurchExterior } from './ChurchExterior';
import { CathedralInterior } from './CathedralInterior';
import { NativityScene } from './NativityScene';
import { GrandChristmasTree } from './GrandChristmasTree';
import { CameraRig } from './CameraRig';

interface ChristmasSceneProps {
  progressRef: React.MutableRefObject<number>;
  lowQuality: boolean;
  reducedMotion: boolean;
  onReady: () => void;
}

const SceneContent: React.FC<ChristmasSceneProps> = ({
  progressRef,
  lowQuality,
  reducedMotion,
  onReady,
}) => {
  const { gl } = useThree();
  const textures = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    return createChristmasTextures(lowQuality ? 2 : maxAniso);
  }, [gl, lowQuality]);

  useEffect(() => {
    const id = window.setTimeout(() => onReady(), 250);
    return () => {
      window.clearTimeout(id);
      textures.dispose();
    };
  }, [textures, onReady]);

  return (
    <>
      <CameraRig progressRef={progressRef} reducedMotion={reducedMotion} />
      <ChurchExterior
        textures={textures}
        progressRef={progressRef}
        lowQuality={lowQuality}
        reducedMotion={reducedMotion}
      />
      <CathedralInterior textures={textures} reducedMotion={reducedMotion} />
      <NativityScene textures={textures} reducedMotion={reducedMotion} />
      <GrandChristmasTree
        textures={textures}
        lowQuality={lowQuality}
        reducedMotion={reducedMotion}
      />
    </>
  );
};

export const ChristmasScene: React.FC<ChristmasSceneProps> = (props) => {
  const isSoftwareGl = useMemo(() => detectSoftwareGl(), []);
  const [contextLost, setContextLost] = useState(false);

  const effectiveLow = props.lowQuality || isSoftwareGl;

  if (contextLost) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#060d19] text-center px-6">
        <div>
          <h2 className="font-display text-2xl tracking-[0.14em] text-[#f2d591] mb-3">
            The Christmas Journey
          </h2>
          <p className="font-editorial text-lg text-[#f7f1e3]/80 mb-6">
            The 3D view paused unexpectedly. Reload to step back inside the cathedral.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 text-xs tracking-[0.18em] uppercase border border-[#d9b468]/50 text-[#f2d591] hover:bg-[#d9b468]/15 transition-colors cursor-pointer"
          >
            Reload Experience
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 w-screen h-screen bg-[#050b16]">
      <Canvas
        shadows={!isSoftwareGl && !props.lowQuality}
        dpr={isSoftwareGl ? 1 : props.lowQuality ? [1, 1.25] : [1, 2]}
        camera={{ fov: 48, near: 0.25, far: 260, position: [0, 4.9, 44] }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const handleLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          const handleRestored = () => setContextLost(false);
          canvas.addEventListener('webglcontextlost', handleLost, false);
          canvas.addEventListener('webglcontextrestored', handleRestored, false);
        }}
      >
        <SceneContent {...props} lowQuality={effectiveLow} />
      </Canvas>
    </div>
  );
};
