import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface CameraRigProps {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

const EXTERIOR_FOG = new THREE.Color('#0a1528');
const INTERIOR_FOG = new THREE.Color('#19120e');
const MOON_COLOR = new THREE.Color('#9ec0f5');
const SANCTUARY_KEY_COLOR = new THREE.Color('#ffd38b');
const HEMI_SKY_EXT = new THREE.Color('#5a7fb8');
const HEMI_SKY_INT = new THREE.Color('#9e7848');
const HEMI_GROUND_EXT = new THREE.Color('#182436');
const HEMI_GROUND_INT = new THREE.Color('#2b1b12');

// Pre-allocated scratch helpers (zero GC in render loop)
const _pos = new THREE.Vector3();
const _target = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 10.6, 12);
const _fogColor = new THREE.Color();

export const CameraRig: React.FC<CameraRigProps> = ({ progressRef, reducedMotion }) => {
  const { scene, camera, gl } = useThree();
  const smoothedProgress = useRef(0);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const portalWarmLightRef = useRef<THREE.PointLight>(null);

  // Set up procedural studio PMREM environment reflection for realistic gold/ornaments/marble
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const envRT = pmrem.fromScene(room, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.45;
    pmrem.dispose();
    return () => {
      envRT.dispose();
      scene.environment = null;
    };
  }, [gl, scene]);

  // Continuous, unbroken cinematic camera position & lookAt CatmullRom curves
  const { posCurve, lookCurve } = useMemo(() => {
    const pPts = [
      new THREE.Vector3(0, 4.9, 44.0),    // 0.00 Establishing exterior wide shot
      new THREE.Vector3(0, 3.3, 27.5),    // 0.10 Slow glide down snowy path
      new THREE.Vector3(0, 2.75, 17.8),   // 0.20 Approaching Gothic portal & wreaths
      new THREE.Vector3(0, 2.65, 10.2),   // 0.30 Passing through opening oak doors
      new THREE.Vector3(0, 3.1, -1.5),    // 0.40 Majestic nave entrance
      new THREE.Vector3(0.4, 3.05, -11.5),// 0.50 Gliding down crimson aisle
      new THREE.Vector3(3.95, 2.55, -20.5),// 0.60 Curving smoothly right around tree
      new THREE.Vector3(1.8, 2.35, -27.1),// 0.70 Intimate Nativity of Jesus Christ reveal
      new THREE.Vector3(-4.7, 3.15, -22.5),// 0.80 Sweeping pullback & orbit around tree
      new THREE.Vector3(-3.0, 3.4, -13.0),// 0.90 Grand Christmas Tree front-left heroic view
      new THREE.Vector3(0.95, 3.25, -10.4),// 1.00 Final settled wishing composition
    ];

    const lPts = [
      new THREE.Vector3(0, 10.8, 12.0),   // 0.00 Twin spires & glowing rose window
      new THREE.Vector3(0, 6.4, 12.0),    // 0.10 Portal & glowing wreaths
      new THREE.Vector3(0, 4.4, 7.5),     // 0.20 Doors swinging open into golden light
      new THREE.Vector3(0, 4.3, -14.0),   // 0.30 Reveal grand cathedral interior
      new THREE.Vector3(0, 5.1, -24.0),   // 0.40 Admirations of vaulted arches & chandeliers
      new THREE.Vector3(0.2, 3.8, -26.5), // 0.50 Sanctuary & tree silhouette ahead
      new THREE.Vector3(0.2, 2.6, -31.2), // 0.60 Approaching Nativity stable
      new THREE.Vector3(0.0, 2.25, -31.5),// 0.70 Reverent gaze on Baby Jesus, Mary & Joseph
      new THREE.Vector3(0.0, 4.2, -22.5), // 0.80 Tree revealed side-on
      new THREE.Vector3(0.0, 4.35, -23.0),// 0.90 Full Grand Tree + Nativity behind
      new THREE.Vector3(0.0, 3.95, -24.2),// 1.00 Settled hero composition
    ];

    return {
      posCurve: new THREE.CatmullRomCurve3(pPts, false, 'catmullrom', 0.45),
      lookCurve: new THREE.CatmullRomCurve3(lPts, false, 'catmullrom', 0.45),
    };
  }, []);

  // Initialize camera to establishing shot immediately on mount
  useEffect(() => {
    camera.position.set(0, 4.9, 44.0);
    _currentLook.set(0, 10.8, 12.0);
    camera.lookAt(_currentLook);
  }, [camera]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetP = THREE.MathUtils.clamp(progressRef.current, 0, 1);

    // Frame-rate independent exponential damping for silky physical camera weight
    smoothedProgress.current = THREE.MathUtils.damp(
      smoothedProgress.current,
      targetP,
      reducedMotion ? 10 : 3.6,
      dt,
    );
    const p = smoothedProgress.current;

    posCurve.getPointAt(p, _pos);
    lookCurve.getPointAt(p, _target);

    // Subtle living breathing sway at the opening exterior and final Grand Tree showcase
    if (!reducedMotion) {
      const t = state.clock.elapsedTime;
      if (p < 0.08) {
        const w = 1 - p / 0.08;
        _pos.x += Math.sin(t * 0.22) * 0.45 * w;
        _pos.y += Math.sin(t * 0.18) * 0.18 * w;
      } else if (p > 0.88) {
        const w = THREE.MathUtils.clamp((p - 0.88) / 0.12, 0, 1);
        _pos.x += Math.sin(t * 0.26) * 1.15 * w;
        _pos.y += Math.sin(t * 0.19) * 0.16 * w;
      }
    }

    camera.position.copy(_pos);
    _currentLook.lerp(_target, Math.min(1, dt * (reducedMotion ? 12 : 5.5)));
    camera.lookAt(_currentLook);

    // Subtle cinematic FOV widening on nave grand reveal
    const targetFov = 48 + Math.sin(THREE.MathUtils.clamp((p - 0.25) / 0.35, 0, 1) * Math.PI) * 5;
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 2.8, dt);
      camera.updateProjectionMatrix();
    }

    // Smooth atmospheric transition: cold blue snowy midnight -> warm sacred golden sanctuary
    const insideBlend = THREE.MathUtils.smoothstep(p, 0.22, 0.4);
    _fogColor.copy(EXTERIOR_FOG).lerp(INTERIOR_FOG, insideBlend);
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(_fogColor);
      scene.fog.density = THREE.MathUtils.lerp(0.0145, 0.012, insideBlend);
    }
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(_fogColor);
    }

    if (keyLightRef.current) {
      keyLightRef.current.color.copy(MOON_COLOR).lerp(SANCTUARY_KEY_COLOR, insideBlend);
      keyLightRef.current.intensity = THREE.MathUtils.lerp(1.65, 1.35, insideBlend);
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.color.copy(HEMI_SKY_EXT).lerp(HEMI_SKY_INT, insideBlend);
      hemiLightRef.current.groundColor.copy(HEMI_GROUND_EXT).lerp(HEMI_GROUND_INT, insideBlend);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.62, 0.56, insideBlend);
    }
    // Warm sanctuary spillover light intensifies as Gothic doors swing open!
    if (portalWarmLightRef.current) {
      const doorOpen = THREE.MathUtils.clamp((p - 0.16) / 0.16, 0, 1);
      portalWarmLightRef.current.intensity = 6 + doorOpen * 26 * (1 - THREE.MathUtils.smoothstep(p, 0.36, 0.55));
    }
  });

  return (
    <>
      <color attach="background" args={['#0a1528']} />
      <fogExp2 attach="fog" args={['#0a1528', 0.0145]} />
      <hemisphereLight
        ref={hemiLightRef}
        args={['#5a7fb8', '#182436', 0.62]}
      />
      <directionalLight
        ref={keyLightRef}
        position={[-18, 28, 24]}
        color="#9ec0f5"
        intensity={1.65}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={95}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={32}
        shadow-camera-bottom={-14}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
      />
      {/* Warm doorway light spilling out onto snowy church steps when doors open */}
      <pointLight
        ref={portalWarmLightRef}
        position={[0, 3.8, 12.2]}
        color="#ffca74"
        intensity={8}
        distance={20}
        decay={1.8}
      />
    </>
  );
};
