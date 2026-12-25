import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ChristmasTextures } from '../../utils/textures';

interface NativitySceneProps {
  textures: ChristmasTextures;
  reducedMotion: boolean;
}

/**
 * Respectful, classically sculpted 3D Nativity Scene on the raised sanctuary dais:
 * - Weathered timber stable shelter draped in pine boughs & hanging lanterns
 * - Baby Jesus in a woven wooden manger with golden straw & radiant halo
 * - Mary in deep sapphire-blue mantle kneeling in gentle reverence
 * - Joseph standing watchfully with carved staff & warm brass lantern
 * - Flanking bowing shepherds/magi silhouettes & curled ivory lambs
 * - Heavenly descending golden light shaft & radiant Star of Bethlehem
 */
export const NativityScene: React.FC<NativitySceneProps> = ({ textures, reducedMotion }) => {
  const haloRef = useRef<THREE.Sprite>(null);
  const starRef = useRef<THREE.Group>(null);
  const jesusGlowRef = useRef<THREE.PointLight>(null);

  // Build sculpted classical robe LatheGeometry profiles for Mary, Joseph, and flanking figures
  const { robeKneelGeom, robeStandGeom, cloakGeom, starGeom } = useMemo(() => {
    const kneelPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.56, 0.0),
      new THREE.Vector2(0.5, 0.35),
      new THREE.Vector2(0.4, 0.72),
      new THREE.Vector2(0.28, 1.05),
      new THREE.Vector2(0.18, 1.24),
      new THREE.Vector2(0.0, 1.26),
    ];
    const standPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.44, 0.0),
      new THREE.Vector2(0.4, 0.48),
      new THREE.Vector2(0.36, 1.0),
      new THREE.Vector2(0.32, 1.48),
      new THREE.Vector2(0.18, 1.72),
      new THREE.Vector2(0.0, 1.74),
    ];
    const cloakPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.52, 0.0),
      new THREE.Vector2(0.46, 0.45),
      new THREE.Vector2(0.38, 1.05),
      new THREE.Vector2(0.26, 1.54),
      new THREE.Vector2(0.14, 1.66),
    ];

    // 8-point Star of Bethlehem
    const starShape = new THREE.Shape();
    const spikes = 8;
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      const isLong = i % 4 === 0;
      const r = i % 2 === 0 ? (isLong ? 0.92 : 0.62) : 0.22;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(px, py);
      else starShape.lineTo(px, py);
    }
    starShape.closePath();

    return {
      robeKneelGeom: new THREE.LatheGeometry(kneelPts, 20),
      robeStandGeom: new THREE.LatheGeometry(standPts, 20),
      cloakGeom: new THREE.LatheGeometry(cloakPts, 18, Math.PI * 0.15, Math.PI * 1.7),
      starGeom: new THREE.ExtrudeGeometry(starShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.04,
        bevelSegments: 2,
      }),
    };
  }, []);

  const timberMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.darkOak.map,
        bumpMap: textures.darkOak.bumpMap,
        bumpScale: 0.08,
        color: '#6b472d',
        roughness: 0.84,
        metalness: 0.04,
      }),
    [textures],
  );

  const skinMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#e6c3a4',
        roughness: 0.68,
        metalness: 0.02,
      }),
    [],
  );

  const ivoryMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f2ead8',
        roughness: 0.72,
        metalness: 0.02,
        emissive: '#594218',
        emissiveIntensity: 0.12,
      }),
    [],
  );

  const maryBlueMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1e3e72',
        roughness: 0.74,
        metalness: 0.06,
      }),
    [],
  );

  const josephBrownMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#573620',
        roughness: 0.8,
        metalness: 0.04,
      }),
    [],
  );

  const strawMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d4a84f',
        roughness: 0.9,
        metalness: 0.02,
      }),
    [],
  );

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f5d17a',
        emissive: '#d89b2c',
        emissiveIntensity: 0.85,
        roughness: 0.18,
        metalness: 0.92,
      }),
    [],
  );

  const burgundyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#6b1a24',
        roughness: 0.76,
      }),
    [],
  );

  const emeraldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1e4a35',
        roughness: 0.78,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      robeKneelGeom.dispose();
      robeStandGeom.dispose();
      cloakGeom.dispose();
      starGeom.dispose();
      timberMat.dispose();
      skinMat.dispose();
      ivoryMat.dispose();
      maryBlueMat.dispose();
      josephBrownMat.dispose();
      strawMat.dispose();
      goldMat.dispose();
      burgundyMat.dispose();
      emeraldMat.dispose();
    };
  }, [
    robeKneelGeom,
    robeStandGeom,
    cloakGeom,
    starGeom,
    timberMat,
    skinMat,
    ivoryMat,
    maryBlueMat,
    josephBrownMat,
    strawMat,
    goldMat,
    burgundyMat,
    emeraldMat,
  ]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (haloRef.current) {
      const s = 2.6 + Math.sin(t * 1.4) * 0.22;
      haloRef.current.scale.set(s, s, 1);
    }
    if (starRef.current) {
      starRef.current.rotation.z = Math.sin(t * 0.6) * 0.04;
    }
    if (jesusGlowRef.current) {
      jesusGlowRef.current.intensity = 16 + Math.sin(t * 1.7) * 1.8;
    }
  });

  const renderLamb = (pos: [number, number, number], rotY: number) => (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.22, 0]} scale={[1.15, 0.72, 0.78]} material={ivoryMat} castShadow>
        <sphereGeometry args={[0.28, 12, 10]} />
      </mesh>
      <mesh position={[0.3, 0.34, 0]} material={ivoryMat} castShadow>
        <sphereGeometry args={[0.13, 10, 10]} />
      </mesh>
      <mesh position={[0.26, 0.36, 0.11]} rotation={[0.4, 0, -0.4]} scale={[0.7, 1.4, 0.5]} material={ivoryMat}>
        <sphereGeometry args={[0.045, 6, 6]} />
      </mesh>
      <mesh position={[0.26, 0.36, -0.11]} rotation={[-0.4, 0, -0.4]} scale={[0.7, 1.4, 0.5]} material={ivoryMat}>
        <sphereGeometry args={[0.045, 6, 6]} />
      </mesh>
    </group>
  );

  return (
    <group name="nativity-scene" position={[0, 1.25, -31.8]}>
      {/* Warm Heavenly Contact Shadow Grounding Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <planeGeometry args={[10.5, 6.8]} />
        <meshBasicMaterial
          map={textures.contactShadow}
          transparent
          opacity={0.4}
          depthWrite={false}
        />
      </mesh>

      {/* Low Golden Straw & Timber Platform */}
      <mesh position={[0, 0.09, 0.2]} receiveShadow castShadow material={timberMat}>
        <boxGeometry args={[7.4, 0.18, 4.4]} />
      </mesh>
      <mesh position={[0, 0.2, 0.2]} receiveShadow material={strawMat}>
        <boxGeometry args={[6.8, 0.06, 3.8]} />
      </mesh>

      {/* Weathered Cedar Timber Stable Shelter */}
      <group>
        {/* 4 Corner Posts + 2 Mid Rear Posts */}
        {[
          [-3.45, -1.75],
          [3.45, -1.75],
          [-3.45, 1.85],
          [3.45, 1.85],
          [-1.55, -1.75],
          [1.55, -1.75],
        ].map(([px, pz], i) => (
          <mesh key={`spost-${i}`} position={[px, 2.35, pz]} material={timberMat} castShadow>
            <boxGeometry args={[0.24, 4.5, 0.24]} />
          </mesh>
        ))}

        {/* Horizontal Eave Beams */}
        <mesh position={[0, 4.35, 1.85]} material={timberMat} castShadow>
          <boxGeometry args={[7.4, 0.24, 0.24]} />
        </mesh>
        <mesh position={[0, 4.35, -1.75]} material={timberMat} castShadow>
          <boxGeometry args={[7.4, 0.24, 0.24]} />
        </mesh>
        <mesh position={[-3.45, 4.35, 0.05]} material={timberMat}>
          <boxGeometry args={[0.24, 0.24, 3.9]} />
        </mesh>
        <mesh position={[3.45, 4.35, 0.05]} material={timberMat}>
          <boxGeometry args={[0.24, 0.24, 3.9]} />
        </mesh>

        {/* Pitched Timber Gable Roof */}
        <mesh
          position={[-1.95, 5.15, 0.05]}
          rotation={[0, 0, 0.44]}
          material={timberMat}
          castShadow
        >
          <boxGeometry args={[4.55, 0.22, 4.65]} />
        </mesh>
        <mesh
          position={[1.95, 5.15, 0.05]}
          rotation={[0, 0, -0.44]}
          material={timberMat}
          castShadow
        >
          <boxGeometry args={[4.55, 0.22, 4.65]} />
        </mesh>

        {/* Decorative Diagonal Timber Braces */}
        {[-3.05, 3.05].map((bx, bi) => (
          <mesh
            key={`brace-${bi}`}
            position={[bx, 3.9, 1.85]}
            rotation={[0, 0, bx < 0 ? 0.78 : -0.78]}
            material={timberMat}
          >
            <boxGeometry args={[0.16, 1.05, 0.16]} />
          </mesh>
        ))}

        {/* Soft evergreen garland & fairy bulbs across stable front beam */}
        <mesh position={[0, 4.28, 2.02]}>
          <boxGeometry args={[7.0, 0.2, 0.2]} />
          <meshStandardMaterial color="#184229" roughness={0.88} />
        </mesh>
        {Array.from({ length: 19 }).map((_, i) => (
          <mesh key={`sb-${i}`} position={[-3.2 + i * 0.355, 4.24, 2.15]}>
            <sphereGeometry args={[0.04, 6, 6]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#ffe099' : '#fff3cf'} />
          </mesh>
        ))}

        {/* Hanging Warm Brass Oil Lanterns on Both Sides */}
        {[-2.85, 2.85].map((lx, i) => (
          <group key={`hlan-${i}`} position={[lx, 3.55, 1.85]}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.9, 6]} />
              <meshStandardMaterial color="#2a221b" metalness={0.85} roughness={0.4} />
            </mesh>
            <mesh material={goldMat}>
              <cylinderGeometry args={[0.16, 0.13, 0.36, 6]} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.11, 0.09, 0.24, 6]} />
              <meshBasicMaterial color="#ffe7a6" />
            </mesh>
            <sprite scale={[1.8, 1.8, 1]}>
              <spriteMaterial
                map={textures.glowSprite}
                color="#ffc96b"
                transparent
                opacity={0.55}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </sprite>
            <pointLight color="#ffbf66" intensity={8} distance={9} decay={2} />
          </group>
        ))}
      </group>

      {/* Radiant Star of Bethlehem Hovering Above Stable Peak */}
      <group ref={starRef} position={[0, 7.15, 1.6]}>
        <mesh geometry={starGeom} position={[0, 0, -0.07]} material={goldMat} />
        <sprite scale={[4.8, 4.8, 1]} position={[0, 0, 0.2]}>
          <spriteMaterial
            map={textures.glowSprite}
            color="#ffe08c"
            transparent
            opacity={0.78}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
        <pointLight color="#ffd982" intensity={18} distance={18} decay={2} />
      </group>

      {/* Soft Descending Heavenly Volumetric Light Beam onto the Manger */}
      <mesh position={[0, 3.85, 0.65]}>
        <coneGeometry args={[2.35, 7.2, 20, 1, true]} />
        <meshBasicMaterial
          color="#ffe099"
          transparent
          opacity={0.095}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* ===== THE HOLY FAMILY ===== */}

      {/* 1. BABY JESUS IN THE MANGER (Centerpiece) */}
      <group position={[0, 0.22, 0.72]}>
        {/* Carved wooden X-frame manger legs */}
        {[-0.45, 0.45].map((mx, i) => (
          <React.Fragment key={`mleg-${i}`}>
            <mesh position={[mx, 0.34, 0]} rotation={[0.45, 0, 0]} material={timberMat} castShadow>
              <boxGeometry args={[0.08, 0.85, 0.08]} />
            </mesh>
            <mesh position={[mx, 0.34, 0]} rotation={[-0.45, 0, 0]} material={timberMat} castShadow>
              <boxGeometry args={[0.08, 0.85, 0.08]} />
            </mesh>
          </React.Fragment>
        ))}
        {/* Slatted manger cradle trough */}
        <mesh position={[0, 0.56, 0]} material={timberMat} castShadow>
          <boxGeometry args={[1.08, 0.26, 0.62]} />
        </mesh>
        {/* Golden straw bed */}
        <mesh position={[0, 0.7, 0]} scale={[1.02, 0.42, 0.7]} material={strawMat}>
          <sphereGeometry args={[0.48, 12, 8]} />
        </mesh>
        {/* Swaddled Baby Jesus */}
        <group position={[0, 0.84, 0]} rotation={[0, 0.14, 0]}>
          {/* Linen swaddling body */}
          <mesh scale={[1.38, 0.68, 0.76]} material={ivoryMat} castShadow>
            <sphereGeometry args={[0.2, 14, 12]} />
          </mesh>
          {/* Tender head */}
          <mesh position={[-0.25, 0.08, 0]} material={skinMat} castShadow>
            <sphereGeometry args={[0.125, 14, 12]} />
          </mesh>
          {/* Delicate golden halo ring */}
          <mesh position={[-0.28, 0.12, -0.05]} rotation={[0.2, 0.35, 0]} material={goldMat}>
            <torusGeometry args={[0.21, 0.018, 8, 24]} />
          </mesh>
          {/* Soft radiant light emanating upward from the Christ Child */}
          <sprite ref={haloRef} position={[-0.1, 0.2, 0.1]} scale={[2.6, 2.6, 1]}>
            <spriteMaterial
              map={textures.glowSprite}
              color="#ffe5a3"
              transparent
              opacity={0.62}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        </group>
        <pointLight
          ref={jesusGlowRef}
          position={[0, 1.35, 0.25]}
          color="#ffda8c"
          intensity={16}
          distance={12}
          decay={2}
        />
      </group>

      {/* 2. MARY — Kneeling in Sapphire Mantle at His Left */}
      <group position={[-1.18, 0.22, 0.42]} rotation={[0, 0.56, 0]}>
        {/* Inner ivory tunic */}
        <mesh geometry={robeKneelGeom} material={ivoryMat} castShadow receiveShadow />
        {/* Deep Marian blue outer mantle */}
        <mesh
          geometry={robeKneelGeom}
          scale={[1.05, 0.94, 1.05]}
          position={[-0.04, 0, -0.06]}
          material={maryBlueMat}
          castShadow
        />
        {/* Bowed serene head */}
        <group position={[0.06, 1.44, 0.08]} rotation={[0.24, 0, 0]}>
          <mesh material={skinMat} castShadow>
            <sphereGeometry args={[0.17, 14, 12]} />
          </mesh>
          {/* Flowing blue veil */}
          <mesh position={[0, 0.02, -0.05]} scale={[1.15, 1.18, 1.15]} material={maryBlueMat}>
            <sphereGeometry args={[0.17, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
          </mesh>
          {/* Subtle delicate halo */}
          <mesh position={[0, 0.06, -0.14]} rotation={[0.15, 0, 0]} material={goldMat}>
            <torusGeometry args={[0.24, 0.015, 8, 24]} />
          </mesh>
        </group>
        {/* Folded hands in prayer */}
        <mesh position={[0.18, 1.02, 0.28]} rotation={[0.4, 0, 0]} material={skinMat}>
          <sphereGeometry args={[0.075, 8, 8]} />
        </mesh>
      </group>

      {/* 3. JOSEPH — Standing Watchfully with Staff at His Right */}
      <group position={[1.28, 0.22, 0.34]} rotation={[0, -0.52, 0]}>
        {/* Ochre inner robe */}
        <mesh geometry={robeStandGeom} material={ivoryMat} castShadow receiveShadow />
        {/* Warm chestnut woolen outer cloak */}
        <mesh geometry={cloakGeom} position={[0, 0.02, -0.03]} scale={[1.06, 1.02, 1.06]} material={josephBrownMat} castShadow />
        {/* Serene head slightly bowed toward the manger */}
        <group position={[0, 1.94, 0.04]} rotation={[0.18, 0, 0]}>
          <mesh material={skinMat} castShadow>
            <sphereGeometry args={[0.18, 14, 12]} />
          </mesh>
          {/* Sculpted hood & warm beard silhouette */}
          <mesh position={[0, 0.04, -0.05]} scale={[1.12, 1.15, 1.12]} material={josephBrownMat}>
            <sphereGeometry args={[0.18, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          </mesh>
          <mesh position={[0, -0.1, 0.12]} scale={[0.92, 0.88, 0.72]} material={josephBrownMat}>
            <sphereGeometry args={[0.11, 10, 8]} />
          </mesh>
        </group>
        {/* Carved wooden shepherd's staff */}
        <mesh position={[0.48, 1.12, 0.18]} rotation={[0.08, 0, -0.06]} material={timberMat} castShadow>
          <cylinderGeometry args={[0.032, 0.038, 2.28, 8]} />
        </mesh>
      </group>

      {/* 4. Subtle Respectful Flanking Worshippers (Shepherd & Magus) */}
      <group position={[-2.55, 0.22, -0.68]} rotation={[0, 0.72, 0]}>
        <mesh geometry={robeStandGeom} scale={[0.92, 0.92, 0.92]} material={burgundyMat} castShadow />
        <mesh position={[0, 1.78, 0.02]} material={skinMat}>
          <sphereGeometry args={[0.16, 12, 10]} />
        </mesh>
        <mesh position={[0, 1.88, 0]} material={goldMat}>
          <torusGeometry args={[0.16, 0.03, 6, 14]} />
        </mesh>
      </group>
      <group position={[2.55, 0.22, -0.7]} rotation={[0, -0.72, 0]}>
        <mesh geometry={robeStandGeom} scale={[0.92, 0.94, 0.92]} material={emeraldMat} castShadow />
        <mesh position={[0, 1.82, 0.02]} material={skinMat}>
          <sphereGeometry args={[0.16, 12, 10]} />
        </mesh>
        <mesh position={[0, 1.92, 0]} material={goldMat}>
          <torusGeometry args={[0.16, 0.03, 6, 14]} />
        </mesh>
      </group>

      {/* Curled Peaceful Lambs */}
      {renderLamb([-1.95, 0.22, 1.38], 0.45)}
      {renderLamb([1.92, 0.22, 1.32], -2.6)}

      {/* Golden Hay Bales & Sanctuary Pillar Candles Framing Base */}
      {[-3.05, 3.05].map((hx, i) => (
        <group key={`candelabra-${i}`} position={[hx, 0.22, 1.5]}>
          <mesh position={[0, 0.48, 0]} material={goldMat}>
            <cylinderGeometry args={[0.045, 0.16, 0.96, 10]} />
          </mesh>
          <mesh position={[0, 1.18, 0]}>
            <cylinderGeometry args={[0.075, 0.08, 0.48, 10]} />
            <meshStandardMaterial color="#f8f0dc" emissive="#d89b38" emissiveIntensity={0.28} roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.48, 0]}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshBasicMaterial color="#ffeaad" />
          </mesh>
          <sprite position={[0, 1.48, 0]} scale={[1.2, 1.2, 1]}>
            <spriteMaterial
              map={textures.glowSprite}
              color="#ffc96b"
              transparent
              opacity={0.48}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        </group>
      ))}
    </group>
  );
};
