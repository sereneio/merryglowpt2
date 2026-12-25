import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ChristmasTextures } from '../../utils/textures';

interface CathedralInteriorProps {
  textures: ChristmasTextures;
  reducedMotion: boolean;
}

export const CathedralInterior: React.FC<CathedralInteriorProps> = ({
  textures,
  reducedMotion,
}) => {
  const chandelierLightsRef = useRef<THREE.Group>(null);
  const raysRef = useRef<THREE.Group>(null);

  const pillarZs = useMemo(() => [6, 0, -6, -12, -18, -24], []);
  const pewZs = useMemo(() => [6.5, 4.2, 1.9, -0.4, -2.7, -5.0, -7.3, -9.6, -11.9], []);
  const windowZs = useMemo(() => [3, -3, -9, -15, -21, -27], []);
  const chandelierZs = useMemo(() => [3, -4.5, -12, -19.5], []);

  // Build graceful pointed Gothic transverse arch ribs
  const archGeom = useMemo(() => {
    const createArch = (span: number, baseHeight: number, apexHeight: number, radius: number) => {
      const half = span / 2;
      const pts: THREE.Vector3[] = [];
      const segs = 24;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const x = THREE.MathUtils.lerp(-half, half, t);
        const norm = 1 - Math.abs(x) / half;
        // Pointed Gothic lancet profile
        const y = baseHeight + (apexHeight - baseHeight) * Math.pow(norm, 0.72);
        pts.push(new THREE.Vector3(x, y, 0));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      return new THREE.TubeGeometry(curve, 32, radius, 8, false);
    };
    return createArch(10.8, 9.5, 17.6, 0.28);
  }, []);

  // Longitudinal arcade arch along pillars
  const sideArchGeom = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const z = THREE.MathUtils.lerp(-3, 3, t);
      const norm = 1 - Math.abs(z) / 3;
      const y = 7.4 + 2.6 * Math.pow(norm, 0.74);
      pts.push(new THREE.Vector3(0, y, z));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 22, 0.2, 8, false);
  }, []);

  // Curved vaulted ceiling canopy along the nave
  const vaultGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-12.4, 10.6);
    shape.quadraticCurveTo(-8.8, 16.4, 0, 18.6);
    shape.quadraticCurveTo(8.8, 16.4, 12.4, 10.6);
    shape.lineTo(12.4, 11.4);
    shape.quadraticCurveTo(8.8, 17.2, 0, 19.4);
    shape.quadraticCurveTo(-8.8, 17.2, -12.4, 11.4);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 49.5, bevelEnabled: false, curveSegments: 24 });
    g.translate(0, 0, -37.5);
    g.computeVertexNormals();
    return g;
  }, []);

  // Garland catenary draped between consecutive pillars
  const garlandData = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const z = THREE.MathUtils.lerp(-3, 3, t);
      const sag = Math.sin(t * Math.PI) * 1.15;
      pts.push(new THREE.Vector3(0, 5.95 - sag, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return {
      tube: new THREE.TubeGeometry(curve, 24, 0.14, 8, false),
      lights: curve.getPoints(16),
    };
  }, []);

  // Shared PBR Materials
  const interiorStoneMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.interiorStone.map,
        bumpMap: textures.interiorStone.bumpMap,
        bumpScale: 0.1,
        roughnessMap: textures.interiorStone.roughnessMap,
        color: '#a89a88',
        roughness: 0.82,
        metalness: 0.05,
      }),
    [textures],
  );

  const ribStoneMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#8f816f',
        bumpMap: textures.interiorStone.bumpMap,
        bumpScale: 0.06,
        roughness: 0.72,
        metalness: 0.08,
      }),
    [textures],
  );

  const oakMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.darkOak.map,
        bumpMap: textures.darkOak.bumpMap,
        bumpScale: 0.04,
        color: '#63412b',
        roughness: 0.54,
        metalness: 0.08,
      }),
    [textures],
  );

  const velvetRedMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#73111a',
        roughness: 0.84,
        metalness: 0.02,
      }),
    [],
  );

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#e5bd67',
        emissive: '#8f6116',
        emissiveIntensity: 0.42,
        roughness: 0.22,
        metalness: 0.94,
      }),
    [],
  );

  const ironMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#201e1c',
        roughness: 0.4,
        metalness: 0.86,
      }),
    [],
  );

  const waxMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f5ebd3',
        roughness: 0.6,
        emissive: '#d89b38',
        emissiveIntensity: 0.22,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      archGeom.dispose();
      sideArchGeom.dispose();
      vaultGeom.dispose();
      garlandData.tube.dispose();
      interiorStoneMat.dispose();
      ribStoneMat.dispose();
      oakMat.dispose();
      velvetRedMat.dispose();
      goldMat.dispose();
      ironMat.dispose();
      waxMat.dispose();
    };
  }, [
    archGeom,
    sideArchGeom,
    vaultGeom,
    garlandData,
    interiorStoneMat,
    ribStoneMat,
    oakMat,
    velvetRedMat,
    goldMat,
    ironMat,
    waxMat,
  ]);

  // Subtle candlelight shimmer & atmospheric god-ray pulse
  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (chandelierLightsRef.current) {
      chandelierLightsRef.current.children.forEach((child, idx) => {
        if ((child as THREE.PointLight).isPointLight) {
          const light = child as THREE.PointLight;
          light.intensity = 15 + Math.sin(t * 2.4 + idx * 1.9) * 1.4 + Math.cos(t * 5.2 + idx) * 0.6;
        }
      });
    }
    if (raysRef.current) {
      raysRef.current.children.forEach((mesh, idx) => {
        const m = (mesh as THREE.Mesh).material as THREE.MeshBasicMaterial;
        if (m) {
          m.opacity = 0.052 + Math.sin(t * 0.5 + idx * 0.8) * 0.012;
        }
      });
    }
  });

  const renderChandelier = (z: number, idx: number) => (
    <group key={`chan-${idx}`} position={[0, 8.9, z]}>
      {/* Suspension iron chain up to vault apex */}
      <mesh position={[0, 4.3, 0]} material={ironMat}>
        <cylinderGeometry args={[0.04, 0.04, 8.6, 8]} />
      </mesh>
      {/* Upper crown ring */}
      <mesh position={[0, 1.35, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
        <torusGeometry args={[0.72, 0.045, 8, 24]} />
      </mesh>
      {/* Main chandelier wheel */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
        <torusGeometry args={[1.65, 0.08, 10, 32]} />
      </mesh>
      {/* Radial iron spokes */}
      {[0, 1, 2, 3].map((s) => (
        <mesh key={s} rotation={[0, (s * Math.PI) / 4, Math.PI / 2]} material={ironMat}>
          <cylinderGeometry args={[0.032, 0.032, 3.3, 6]} />
        </mesh>
      ))}
      {/* Hanging suspension rods connecting upper crown to main wheel */}
      {[0, 1, 2, 3, 4, 5].map((s) => {
        const a = (s * Math.PI * 2) / 6;
        return (
          <mesh
            key={`rod-${s}`}
            position={[Math.cos(a) * 1.16, 0.68, Math.sin(a) * 1.16]}
            rotation={[Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6]}
            material={ironMat}
          >
            <cylinderGeometry args={[0.02, 0.02, 1.65, 6]} />
          </mesh>
        );
      })}
      {/* 12 Wax candles with warm flame glow sprites around wheel */}
      {Array.from({ length: 12 }).map((_, c) => {
        const a = (c * Math.PI * 2) / 12;
        const cx = Math.cos(a) * 1.65;
        const cz = Math.sin(a) * 1.65;
        return (
          <group key={`cc-${c}`} position={[cx, 0.24, cz]}>
            <mesh material={goldMat} position={[0, -0.14, 0]}>
              <cylinderGeometry args={[0.1, 0.05, 0.06, 8]} />
            </mesh>
            <mesh material={waxMat}>
              <cylinderGeometry args={[0.04, 0.044, 0.28, 7]} />
            </mesh>
            <mesh position={[0, 0.19, 0]}>
              <sphereGeometry args={[0.045, 6, 6]} />
              <meshBasicMaterial color="#ffe49e" />
            </mesh>
          </group>
        );
      })}
      {/* Soft overall warm chandelier halo */}
      <sprite position={[0, 0.35, 0]} scale={[5.6, 3.6, 1]}>
        <spriteMaterial
          map={textures.glowSprite}
          color="#ffca72"
          transparent
          opacity={0.28}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  );

  const renderPew = (side: -1 | 1, z: number, idx: number) => {
    const centerX = side * 3.45;
    const aisleX = side * -1.32; // relative to pew center (faces center aisle)
    return (
      <group key={`pew-${side}-${idx}`} position={[centerX, 0.45, z]}>
        {/* Bench Seat */}
        <mesh position={[0, 0.48, 0]} material={oakMat} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.09, 0.56]} />
        </mesh>
        {/* Crimson Velvet Cushion */}
        <mesh position={[0, 0.54, 0]} material={velvetRedMat} receiveShadow>
          <boxGeometry args={[2.46, 0.05, 0.46]} />
        </mesh>
        {/* Slanted Backrest */}
        <mesh position={[0, 0.9, 0.23]} rotation={[0.14, 0, 0]} material={oakMat} castShadow>
          <boxGeometry args={[2.6, 0.88, 0.08]} />
        </mesh>
        {/* Top rail trim */}
        <mesh position={[0, 1.33, 0.29]} material={oakMat}>
          <boxGeometry args={[2.66, 0.09, 0.13]} />
        </mesh>
        {/* Left & Right Carved Pew Ends */}
        {[-1.3, 1.3].map((ex, ei) => (
          <group key={ei} position={[ex, 0.68, 0.04]}>
            <mesh material={oakMat} castShadow>
              <boxGeometry args={[0.12, 1.36, 0.68]} />
            </mesh>
            <mesh position={[0, 0.72, 0]} material={oakMat}>
              <sphereGeometry args={[0.09, 8, 8]} />
            </mesh>
          </group>
        ))}
        {/* Aisle-side Christmas Bow + Hurricane Pillar Candle */}
        {idx % 2 === 0 && (
          <group position={[aisleX - side * 0.08, 1.25, 0.04]}>
            <mesh>
              <sphereGeometry args={[0.09, 8, 8]} />
              <meshStandardMaterial color="#1a472c" roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.06, 0.09]}>
              <boxGeometry args={[0.18, 0.08, 0.04]} />
              <meshStandardMaterial color="#8f1420" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.24, 0]} material={waxMat}>
              <cylinderGeometry args={[0.045, 0.048, 0.26, 8]} />
            </mesh>
            <mesh position={[0, 0.4, 0]}>
              <sphereGeometry args={[0.042, 6, 6]} />
              <meshBasicMaterial color="#ffe7a8" />
            </mesh>
            <sprite position={[0, 0.4, 0]} scale={[0.9, 0.9, 1]}>
              <spriteMaterial
                map={textures.glowSprite}
                color="#ffc96b"
                transparent
                opacity={0.42}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </sprite>
          </group>
        )}
      </group>
    );
  };

  return (
    <group name="cathedral-interior">
      {/* Polished Dark-Veined Cathedral Marble Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.45, -13.0]}
        receiveShadow
      >
        <planeGeometry args={[24.6, 49.0]} />
        <meshStandardMaterial
          map={textures.marbleFloor.map}
          bumpMap={textures.marbleFloor.bumpMap}
          bumpScale={0.025}
          roughness={0.22}
          metalness={0.18}
        />
      </mesh>

      {/* Royal Crimson & Gold Aisle Runner Carpet (offset +0.02 + polygonOffset avoids Z-fight) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.47, -6.2]}
        receiveShadow
      >
        <planeGeometry args={[2.9, 35.4]} />
        <meshStandardMaterial
          map={textures.carpet}
          roughness={0.86}
          metalness={0.04}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
        />
      </mesh>

      {/* Interior Side Walls */}
      <mesh position={[-12.15, 7.6, -13.0]} material={interiorStoneMat} receiveShadow>
        <boxGeometry args={[0.4, 14.5, 49.2]} />
      </mesh>
      <mesh position={[12.15, 7.6, -13.0]} material={interiorStoneMat} receiveShadow>
        <boxGeometry args={[0.4, 14.5, 49.2]} />
      </mesh>
      {/* Interior Apse Back Wall */}
      <mesh position={[0, 9.2, -37.2]} material={interiorStoneMat} receiveShadow>
        <boxGeometry args={[25.0, 19.0, 0.5]} />
      </mesh>

      {/* Soaring Vaulted Ribbed Ceiling Canopy */}
      <mesh geometry={vaultGeom} material={ribStoneMat} receiveShadow />

      {/* Massive Clustered Gothic Stone Pillars + Transverse Ribs */}
      {pillarZs.map((z, pi) => (
        <group key={`bay-${pi}`}>
          {[-5.4, 5.4].map((x, sideIdx) => (
            <group key={`pil-${sideIdx}`} position={[x, 0.45, z]}>
              {/* Molded Octagonal Plinth */}
              <mesh position={[0, 0.55, 0]} material={ribStoneMat} castShadow receiveShadow>
                <cylinderGeometry args={[0.92, 1.08, 1.1, 8]} />
              </mesh>
              {/* Main Column Core */}
              <mesh position={[0, 4.9, 0]} material={interiorStoneMat} castShadow receiveShadow>
                <cylinderGeometry args={[0.62, 0.68, 7.9, 12]} />
              </mesh>
              {/* 4 Clustered Engaged Colonnettes */}
              {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a, ci) => (
                <mesh
                  key={`col-${ci}`}
                  position={[Math.cos(a) * 0.62, 4.9, Math.sin(a) * 0.62]}
                  material={ribStoneMat}
                >
                  <cylinderGeometry args={[0.16, 0.16, 7.9, 8]} />
                </mesh>
              ))}
              {/* Carved Capital Band */}
              <mesh position={[0, 9.0, 0]} material={ribStoneMat}>
                <cylinderGeometry args={[0.95, 0.66, 0.65, 8]} />
              </mesh>
              <mesh position={[0, 9.36, 0]} material={goldMat}>
                <cylinderGeometry args={[0.96, 0.92, 0.12, 8]} />
              </mesh>
            </group>
          ))}
          {/* Transverse Vault Rib */}
          <mesh position={[0, 0.45, z]} geometry={archGeom} material={ribStoneMat} />
          {/* Golden Keystone Boss at Apex */}
          <mesh position={[0, 18.0, z]} material={goldMat}>
            <sphereGeometry args={[0.32, 12, 12]} />
          </mesh>
        </group>
      ))}

      {/* Longitudinal Arcade Arches & Draped Evergreen Garlands between Pillars */}
      {[-5.4, 5.4].map((x, sIdx) =>
        [3, -3, -9, -15, -21].map((z, gi) => (
          <group key={`arc-${sIdx}-${gi}`} position={[x, 0.45, z]}>
            <mesh geometry={sideArchGeom} material={ribStoneMat} />
            {/* Draped Christmas Garland */}
            <mesh geometry={garlandData.tube} position={[x < 0 ? 0.68 : -0.68, 0, 0]}>
              <meshStandardMaterial color="#184229" roughness={0.88} />
            </mesh>
            {garlandData.lights.map((pt, li) => (
              <mesh
                key={`gl-${li}`}
                position={[x < 0 ? 0.8 : -0.8, pt.y, pt.z]}
              >
                <sphereGeometry args={[0.04, 6, 6]} />
                <meshBasicMaterial color={li % 2 === 0 ? '#ffd985' : '#fff0c8'} />
              </mesh>
            ))}
            {/* Crimson bow on each pillar */}
            <mesh position={[x < 0 ? 0.72 : -0.72, 5.95, 3.0]}>
              <boxGeometry args={[0.14, 0.36, 0.42]} />
              <meshStandardMaterial color="#8e1320" roughness={0.6} />
            </mesh>
          </group>
        )),
      )}

      {/* Side Wall Stained-Glass Lancet Windows */}
      {windowZs.map((wz, wi) =>
        [-11.88, 11.88].map((wx, si) => (
          <group
            key={`win-${wi}-${si}`}
            position={[wx, 7.6, wz]}
            rotation={[0, wx < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
          >
            {/* Stone frame molding */}
            <mesh position={[0, 0, -0.06]} material={ribStoneMat}>
              <boxGeometry args={[2.7, 7.6, 0.25]} />
            </mesh>
            <mesh>
              <planeGeometry args={[2.2, 6.9]} />
              <meshStandardMaterial
                map={textures.stainedGlassLancet}
                emissiveMap={textures.stainedGlassLancet}
                emissive="#ffca72"
                emissiveIntensity={1.45}
                roughness={0.3}
              />
            </mesh>
          </group>
        )),
      )}

      {/* Grand Triple Apse Stained-Glass Windows Behind the Nativity */}
      {[-5.2, 0, 5.2].map((ax, ai) => (
        <group key={`apse-win-${ai}`} position={[ax, ai === 1 ? 10.6 : 9.2, -36.85]}>
          <mesh position={[0, 0, -0.08]} material={ribStoneMat}>
            <boxGeometry args={[ai === 1 ? 3.5 : 2.9, ai === 1 ? 10.4 : 8.6, 0.28]} />
          </mesh>
          <mesh>
            <planeGeometry args={[ai === 1 ? 2.95 : 2.35, ai === 1 ? 9.8 : 8.0]} />
            <meshStandardMaterial
              map={textures.stainedGlassLancet}
              emissiveMap={textures.stainedGlassLancet}
              emissive={ai === 1 ? '#ffe09a' : '#ffcb74'}
              emissiveIntensity={ai === 1 ? 1.85 : 1.5}
              roughness={0.28}
            />
          </mesh>
        </group>
      ))}

      {/* Monumental Golden Sanctuary Cross Behind the Apse */}
      <group position={[0, 11.4, -35.8]}>
        <mesh material={goldMat}>
          <boxGeometry args={[0.38, 6.2, 0.26]} />
        </mesh>
        <mesh position={[0, 1.15, 0]} material={goldMat}>
          <boxGeometry args={[3.1, 0.34, 0.26]} />
        </mesh>
        <sprite scale={[9.0, 9.0, 1]} position={[0, 1.15, -0.1]}>
          <spriteMaterial
            map={textures.glowSprite}
            color="#ffd27d"
            transparent
            opacity={0.3}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </group>

      {/* Volumetric Golden Light Shafts (God Rays) Angling from Stained Glass */}
      <group ref={raysRef}>
        {[-9, -15, -21].map((rz, ri) => (
          <React.Fragment key={`ray-${ri}`}>
            <mesh
              position={[-6.8, 6.4, rz]}
              rotation={[0, 0, -0.58]}
            >
              <coneGeometry args={[2.6, 15.0, 14, 1, true]} />
              <meshBasicMaterial
                color="#ffcf7d"
                transparent
                opacity={0.055}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh
              position={[6.8, 6.4, rz]}
              rotation={[0, 0, 0.58]}
            >
              <coneGeometry args={[2.6, 15.0, 14, 1, true]} />
              <meshBasicMaterial
                color="#ffcf7d"
                transparent
                opacity={0.052}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
              />
            </mesh>
          </React.Fragment>
        ))}
      </group>

      {/* Carved Oak Pews along Central Nave */}
      {pewZs.map((pz, idx) => (
        <React.Fragment key={`pewrow-${idx}`}>
          {renderPew(-1, pz, idx)}
          {renderPew(1, pz, idx)}
        </React.Fragment>
      ))}

      {/* Tiered Hanging Gothic Chandeliers + Warm Flickering Point Lights */}
      {chandelierZs.map((cz, ci) => renderChandelier(cz, ci))}
      <group ref={chandelierLightsRef}>
        {chandelierZs.map((cz, ci) => (
          <pointLight
            key={`cl-${ci}`}
            position={[0, 8.2, cz]}
            color="#ffc978"
            intensity={15}
            distance={20}
            decay={1.8}
          />
        ))}
      </group>

      {/* Raised Sanctuary / Chancel Marble Dais Steps (z = -24.4..-37.2) */}
      <mesh position={[0, 0.575, -30.8]} receiveShadow castShadow>
        <boxGeometry args={[24.4, 0.25, 12.8]} />
        <meshStandardMaterial
          map={textures.marbleFloor.map}
          bumpMap={textures.marbleFloor.bumpMap}
          bumpScale={0.02}
          color="#a89886"
          roughness={0.28}
          metalness={0.14}
        />
      </mesh>
      <mesh position={[0, 0.825, -31.3]} receiveShadow castShadow>
        <boxGeometry args={[21.5, 0.25, 11.8]} />
        <meshStandardMaterial
          map={textures.marbleFloor.map}
          color="#b5a491"
          roughness={0.26}
          metalness={0.14}
        />
      </mesh>
      <mesh position={[0, 1.1, -31.8]} receiveShadow castShadow>
        <boxGeometry args={[18.8, 0.3, 10.8]} />
        <meshStandardMaterial
          map={textures.marbleFloor.map}
          color="#c0af9c"
          roughness={0.25}
          metalness={0.15}
        />
      </mesh>

      {/* Votive Candle Racks in Flanking Side Niches */}
      {[-8.4, 8.4].map((vx, vi) => (
        <group key={`votive-${vi}`} position={[vx, 0.45, -18.5]}>
          <mesh position={[0, 0.65, 0]} material={ironMat} castShadow>
            <boxGeometry args={[1.9, 1.3, 0.55]} />
          </mesh>
          <mesh position={[0, 1.32, 0]} material={goldMat}>
            <boxGeometry args={[1.98, 0.08, 0.62]} />
          </mesh>
          {Array.from({ length: 14 }).map((_, ci) => {
            const cx = -0.78 + (ci % 7) * 0.26;
            const cz = ci < 7 ? -0.14 : 0.12;
            const h = 0.16 + ((ci * 7) % 5) * 0.03;
            return (
              <group key={ci} position={[cx, 1.36 + h / 2, cz]}>
                <mesh material={waxMat}>
                  <cylinderGeometry args={[0.04, 0.042, h, 6]} />
                </mesh>
                <mesh position={[0, h / 2 + 0.045, 0]}>
                  <sphereGeometry args={[0.032, 5, 5]} />
                  <meshBasicMaterial color="#ffe299" />
                </mesh>
              </group>
            );
          })}
          <pointLight
            position={[0, 1.85, 0.4]}
            color="#ffba5a"
            intensity={6}
            distance={8}
            decay={2}
          />
        </group>
      ))}
    </group>
  );
};
