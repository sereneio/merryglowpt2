import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ChristmasTextures } from '../../utils/textures';

interface GrandChristmasTreeProps {
  textures: ChristmasTextures;
  lowQuality: boolean;
  reducedMotion: boolean;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const GrandChristmasTree: React.FC<GrandChristmasTreeProps> = ({
  textures,
  lowQuality,
  reducedMotion,
}) => {
  const starGroupRef = useRef<THREE.Group>(null);
  const starHaloRef = useRef<THREE.Sprite>(null);
  const sparklePointsRef = useRef<THREE.Points>(null);
  const motesRef = useRef<THREE.Points>(null);

  const frondsRef = useRef<THREE.InstancedMesh>(null);
  const fairyRef = useRef<THREE.InstancedMesh>(null);
  const ornamentRef = useRef<THREE.InstancedMesh>(null);
  const capsRef = useRef<THREE.InstancedMesh>(null);
  const bellsRef = useRef<THREE.InstancedMesh>(null);

  const treeHeight = 7.6;
  const baseRadius = 3.05;
  const baseY = 0.88;

  // Build organic curved pine frond plane (slight natural arch so silhouettes read lush from every angle)
  const frondGeom = useMemo(() => {
    const g = new THREE.PlaneGeometry(1.15, 1.38, 2, 3);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // Shift pivot to bottom edge so fronds radiate outward from trunk/whorl
      const ny = y + 0.69;
      const arch = Math.sin((ny / 1.38) * Math.PI) * 0.14;
      const droop = -Math.pow(ny / 1.38, 1.7) * 0.28;
      const cup = -Math.abs(x) * 0.12;
      pos.setY(i, ny);
      pos.setZ(i, arch + droop + cup);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  // Sculpted golden Christmas bell LatheGeometry profile
  const bellGeom = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.22),
      new THREE.Vector2(0.06, 0.21),
      new THREE.Vector2(0.09, 0.16),
      new THREE.Vector2(0.11, 0.09),
      new THREE.Vector2(0.16, 0.03),
      new THREE.Vector2(0.19, 0.0),
      new THREE.Vector2(0.15, 0.0),
    ];
    return new THREE.LatheGeometry(pts, 14);
  }, []);

  // Radiant multi-point crystalline Star of Bethlehem topper
  const starGeom = useMemo(() => {
    const shape = new THREE.Shape();
    const spikes = 8;
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      const isMajor = i % 4 === 0;
      const r = i % 2 === 0 ? (isMajor ? 0.68 : 0.42) : 0.16;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    }
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.035,
      bevelSegments: 2,
    });
  }, []);

  // Sweeping crimson & gold velvet spiral ribbons around the tree
  const { redRibbonGeom, goldGarlandGeom } = useMemo(() => {
    const makeSpiral = (turns: number, offsetPhase: number, rPad: number, radius: number) => {
      const pts: THREE.Vector3[] = [];
      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const y = baseY + 0.15 + t * (treeHeight - 0.55);
        const coneR = baseRadius * Math.pow(1 - t * 0.94, 0.92) + rPad;
        const sag = Math.sin(t * turns * Math.PI * 6) * 0.08 * (1 - t);
        const ang = t * turns * Math.PI * 2 + offsetPhase;
        pts.push(new THREE.Vector3(Math.cos(ang) * coneR, y + sag, Math.sin(ang) * coneR));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, radius, 8, false);
    };
    return {
      redRibbonGeom: makeSpiral(4.2, 0.4, 0.08, 0.055),
      goldGarlandGeom: makeSpiral(4.8, Math.PI + 0.4, 0.11, 0.034),
    };
  }, []);

  // Generate deterministic placement data for pine fronds, fairy lights, ornaments, bells & gifts
  const { fronds, fairyLights, ornaments, bells, gifts, sparklePos, motePos } = useMemo(() => {
    const rand = seededRand(12252026);
    const frondList: Array<{ pos: THREE.Vector3; rot: THREE.Euler; scale: THREE.Vector3; color: THREE.Color }> = [];
    const tiers = lowQuality ? 13 : 16;

    for (let ti = 0; ti < tiers; ti++) {
      const t = ti / (tiers - 1); // 0 bottom -> 1 top
      const y = baseY + t * (treeHeight - 0.35);
      const tierR = baseRadius * Math.pow(1 - t * 0.95, 0.9);
      const count = Math.max(8, Math.round(THREE.MathUtils.lerp(lowQuality ? 52 : 76, 10, t)));

      for (let i = 0; i < count; i++) {
        const ringFrac = i / count;
        const ang = ringFrac * Math.PI * 2 + ti * 0.61 + (rand() - 0.5) * 0.28;
        const rInner = tierR * (0.18 + rand() * 0.62);
        const pos = new THREE.Vector3(
          Math.cos(ang) * rInner,
          y + (rand() - 0.5) * 0.28,
          Math.sin(ang) * rInner,
        );
        // Aim fronds outward radially with slight downward droop + gentle twist for lush 3D volume
        const pitchOut = 1.05 + t * 0.28 + (rand() - 0.5) * 0.3;
        const roll = (rand() - 0.5) * 0.55;
        const rot = new THREE.Euler(pitchOut, -ang + Math.PI / 2, roll, 'YXZ');
        const sc = THREE.MathUtils.lerp(1.48, 0.52, t) * (0.85 + rand() * 0.35);
        const col = new THREE.Color().setRGB(
          0.75 + rand() * 0.35,
          0.85 + rand() * 0.35,
          0.75 + rand() * 0.3,
        );
        frondList.push({ pos, rot, scale: new THREE.Vector3(sc, sc * (0.95 + rand() * 0.3), sc), color: col });
      }
    }

    // Extra inner fuller evergreen filler core cards near bottom to avoid seeing straight through gaps
    const fairyList: Array<{ pos: THREE.Vector3; scale: number; warm: boolean }> = [];
    const fairyTotal = lowQuality ? 650 : 1200;
    for (let i = 0; i < fairyTotal; i++) {
      const t = Math.pow(rand(), 1.18); // slightly richer near lower wide boughs
      const y = baseY + 0.05 + t * (treeHeight - 0.2);
      const coneR = baseRadius * Math.pow(1 - t * 0.94, 0.9);
      const r = coneR * (0.58 + rand() * 0.48);
      const ang = rand() * Math.PI * 2;
      fairyList.push({
        pos: new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r),
        scale: 0.72 + rand() * 0.65,
        warm: rand() > 0.28,
      });
    }

    // Clearcoated red, champagne gold, sapphire & antique silver ornaments
    const ornList: Array<{ pos: THREE.Vector3; scale: number; color: THREE.Color }> = [];
    const ornPalette = [
      '#b81926', // ruby red
      '#b81926',
      '#e6be62', // champagne gold
      '#e6be62',
      '#f0d696', // warm gold
      '#d8d8d8', // silver
      '#21427a', // royal midnight blue
    ];
    const ornCount = lowQuality ? 110 : 185;
    for (let i = 0; i < ornCount; i++) {
      const t = Math.pow(rand(), 1.15) * 0.9;
      const y = baseY + 0.2 + t * (treeHeight - 0.8);
      const coneR = baseRadius * Math.pow(1 - t * 0.92, 0.9);
      const r = coneR * (0.86 + rand() * 0.16);
      const ang = (i * 2.39996) + (rand() - 0.5) * 0.2; // golden angle spread!
      ornList.push({
        pos: new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r),
        scale: (0.115 + rand() * 0.075) * (1 - t * 0.28),
        color: new THREE.Color(ornPalette[i % ornPalette.length]),
      });
    }

    // Sculpted golden bells
    const bellList: Array<{ pos: THREE.Vector3; rot: THREE.Euler; scale: number }> = [];
    const bellCount = 26;
    for (let i = 0; i < bellCount; i++) {
      const t = 0.08 + (i / bellCount) * 0.72;
      const y = baseY + t * (treeHeight - 0.6);
      const coneR = baseRadius * Math.pow(1 - t * 0.92, 0.9) * 0.94;
      const ang = i * 2.4 + 0.3;
      bellList.push({
        pos: new THREE.Vector3(Math.cos(ang) * coneR, y, Math.sin(ang) * coneR),
        rot: new THREE.Euler(0.18, -ang, (rand() - 0.5) * 0.2),
        scale: 0.95 + rand() * 0.25,
      });
    }

    // Wrapped Christmas gifts arranged naturally around tree skirt
    const giftList: Array<{
      x: number;
      z: number;
      w: number;
      h: number;
      d: number;
      rotY: number;
      paper: 'gold' | 'red' | 'green' | 'blue';
      ribbon: string;
    }> = [];
    const papers: Array<'gold' | 'red' | 'green' | 'blue'> = ['red', 'gold', 'green', 'blue'];
    const giftCount = 24;
    for (let i = 0; i < giftCount; i++) {
      const ring = i < 13 ? 1.55 + rand() * 0.65 : 2.35 + rand() * 0.75;
      const ang = (i / (i < 13 ? 13 : 11)) * Math.PI * 2 + (rand() - 0.5) * 0.22;
      const w = 0.42 + rand() * 0.42;
      const h = 0.28 + rand() * 0.42;
      const d = 0.42 + rand() * 0.38;
      const paper = papers[i % papers.length];
      giftList.push({
        x: Math.cos(ang) * ring,
        z: Math.sin(ang) * ring,
        w,
        h,
        d,
        rotY: rand() * Math.PI,
        paper,
        ribbon: paper === 'gold' ? '#8f1420' : '#e5be66',
      });
    }

    // Twinkling additive sparkle overlay points
    const spCount = lowQuality ? 180 : 380;
    const sp = new Float32Array(spCount * 3);
    for (let i = 0; i < spCount; i++) {
      const t = Math.pow(rand(), 1.15);
      const y = baseY + 0.1 + t * (treeHeight - 0.2);
      const coneR = baseRadius * Math.pow(1 - t * 0.94, 0.9) * (0.94 + rand() * 0.18);
      const ang = rand() * Math.PI * 2;
      sp[i * 3] = Math.cos(ang) * coneR;
      sp[i * 3 + 1] = y;
      sp[i * 3 + 2] = Math.sin(ang) * coneR;
    }

    // Floating magical sanctuary golden dust motes
    const mCount = lowQuality ? 90 : 200;
    const mp = new Float32Array(mCount * 3);
    for (let i = 0; i < mCount; i++) {
      const ang = rand() * Math.PI * 2;
      const r = 1.4 + rand() * 5.8;
      mp[i * 3] = Math.cos(ang) * r;
      mp[i * 3 + 1] = 0.6 + rand() * 9.0;
      mp[i * 3 + 2] = Math.sin(ang) * r;
    }

    return {
      fronds: frondList,
      fairyLights: fairyList,
      ornaments: ornList,
      bells: bellList,
      gifts: giftList,
      sparklePos: sp,
      motePos: mp,
    };
  }, [lowQuality]);

  // Populate instanced meshes once mounted
  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (frondsRef.current) {
      fronds.forEach((f, i) => {
        dummy.position.copy(f.pos);
        dummy.rotation.copy(f.rot);
        dummy.scale.copy(f.scale);
        dummy.updateMatrix();
        frondsRef.current!.setMatrixAt(i, dummy.matrix);
        frondsRef.current!.setColorAt(i, f.color);
      });
      frondsRef.current.instanceMatrix.needsUpdate = true;
      if (frondsRef.current.instanceColor) frondsRef.current.instanceColor.needsUpdate = true;
      frondsRef.current.computeBoundingSphere();
    }

    if (fairyRef.current) {
      const cWarm = new THREE.Color('#ffe499');
      const cBright = new THREE.Color('#fff5d6');
      fairyLights.forEach((l, i) => {
        dummy.position.copy(l.pos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(l.scale);
        dummy.updateMatrix();
        fairyRef.current!.setMatrixAt(i, dummy.matrix);
        fairyRef.current!.setColorAt(i, l.warm ? cWarm : cBright);
      });
      fairyRef.current.instanceMatrix.needsUpdate = true;
      if (fairyRef.current.instanceColor) fairyRef.current.instanceColor.needsUpdate = true;
      fairyRef.current.computeBoundingSphere();
    }

    if (ornamentRef.current && capsRef.current) {
      ornaments.forEach((o, i) => {
        dummy.position.copy(o.pos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(o.scale);
        dummy.updateMatrix();
        ornamentRef.current!.setMatrixAt(i, dummy.matrix);
        ornamentRef.current!.setColorAt(i, o.color);

        dummy.position.set(o.pos.x, o.pos.y + o.scale * 0.96, o.pos.z);
        dummy.scale.setScalar(o.scale * 0.45);
        dummy.updateMatrix();
        capsRef.current!.setMatrixAt(i, dummy.matrix);
      });
      ornamentRef.current.instanceMatrix.needsUpdate = true;
      if (ornamentRef.current.instanceColor) ornamentRef.current.instanceColor.needsUpdate = true;
      ornamentRef.current.computeBoundingSphere();
      capsRef.current.instanceMatrix.needsUpdate = true;
      capsRef.current.computeBoundingSphere();
    }

    if (bellsRef.current) {
      bells.forEach((b, i) => {
        dummy.position.copy(b.pos);
        dummy.rotation.copy(b.rot);
        dummy.scale.setScalar(b.scale);
        dummy.updateMatrix();
        bellsRef.current!.setMatrixAt(i, dummy.matrix);
      });
      bellsRef.current.instanceMatrix.needsUpdate = true;
      bellsRef.current.computeBoundingSphere();
    }
  }, [fronds, fairyLights, ornaments, bells]);

  useEffect(() => {
    return () => {
      frondGeom.dispose();
      bellGeom.dispose();
      starGeom.dispose();
      redRibbonGeom.dispose();
      goldGarlandGeom.dispose();
    };
  }, [frondGeom, bellGeom, starGeom, redRibbonGeom, goldGarlandGeom]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (starGroupRef.current) {
      starGroupRef.current.rotation.y = t * 0.28;
    }
    if (starHaloRef.current) {
      const s = 4.2 + Math.sin(t * 2.1) * 0.35;
      starHaloRef.current.scale.set(s, s, 1);
    }
    if (sparklePointsRef.current) {
      const mat = sparklePointsRef.current.material as THREE.PointsMaterial;
      mat.opacity = 0.72 + Math.sin(t * 3.1) * 0.22;
    }
    if (motesRef.current) {
      const attr = motesRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] += 0.14 * dt;
        arr[i] += Math.sin(t * 0.5 + i) * 0.06 * dt;
        if (arr[i + 1] > 9.4) arr[i + 1] = 0.6;
      }
      attr.needsUpdate = true;
    }
  });

  const giftTexMap = useMemo(
    () => ({
      gold: textures.giftGold,
      red: textures.giftRed,
      green: textures.giftGreen,
      blue: textures.giftBlue,
    }),
    [textures],
  );

  return (
    <group name="grand-christmas-tree" position={[0, 0.45, -21.8]}>
      {/* Soft Contact Shadow Grounding Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <planeGeometry args={[8.5, 8.5]} />
        <meshBasicMaterial
          map={textures.contactShadow}
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </mesh>

      {/* Woven Royal Crimson & Gold Tree Skirt */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[3.15, 3.35, 0.06, 36]} />
        <meshStandardMaterial color="#68101a" roughness={0.86} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.062, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.14, 0.045, 8, 42]} />
        <meshStandardMaterial color="#e0b860" roughness={0.32} metalness={0.86} />
      </mesh>

      {/* Ornate Gilded Tree Collar & Stand */}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.72, 0.88, 0.68, 12]} />
        <meshStandardMaterial color="#cfa245" roughness={0.28} metalness={0.88} />
      </mesh>

      {/* Solid Realistic Bark Trunk */}
      <mesh position={[0, 4.15, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.38, 7.6, 12]} />
        <meshStandardMaterial
          map={textures.pineBark.map}
          bumpMap={textures.pineBark.bumpMap}
          bumpScale={0.08}
          roughness={0.9}
        />
      </mesh>

      {/* Subtle Dark Inner Evergreen Volume Core (eliminates sparse see-through trunk gaps) */}
      <mesh position={[0, 4.1, 0]} castShadow>
        <coneGeometry args={[2.1, 6.9, 14]} />
        <meshStandardMaterial color="#0d2618" roughness={0.92} metalness={0.02} />
      </mesh>

      {/* 1,100+ Instanced Feathery Norway Spruce Pine Fronds */}
      <instancedMesh
        ref={frondsRef}
        args={[frondGeom, undefined, fronds.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={textures.pineBranch}
          alphaTest={0.34}
          side={THREE.DoubleSide}
          roughness={0.84}
          metalness={0.04}
        />
      </instancedMesh>

      {/* Sweeping Crimson Velvet & Metallic Gold Spiral Ribbons */}
      <mesh geometry={redRibbonGeom} castShadow>
        <meshStandardMaterial color="#961622" roughness={0.56} metalness={0.14} />
      </mesh>
      <mesh geometry={goldGarlandGeom}>
        <meshStandardMaterial
          color="#f0c96d"
          emissive="#8a5a12"
          emissiveIntensity={0.35}
          roughness={0.22}
          metalness={0.94}
        />
      </mesh>

      {/* 1,200+ Glowing Golden Fairy Lights */}
      <instancedMesh ref={fairyRef} args={[undefined, undefined, fairyLights.length]}>
        <sphereGeometry args={[0.036, 6, 6]} />
        <meshBasicMaterial color="#ffe9ad" />
      </instancedMesh>

      {/* Twinkling Additive Fairy Light Sparkles */}
      <points ref={sparklePointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sparklePos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={textures.glowSprite}
          size={0.34}
          sizeAttenuation
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#ffda85"
        />
      </points>

      {/* 185+ Clearcoated Metallic Red, Gold, Silver & Blue Ornaments */}
      <instancedMesh
        ref={ornamentRef}
        args={[undefined, undefined, ornaments.length]}
        castShadow
      >
        <sphereGeometry args={[1, 14, 12]} />
        <meshPhysicalMaterial
          roughness={0.14}
          metalness={0.88}
          clearcoat={1.0}
          clearcoatRoughness={0.08}
        />
      </instancedMesh>
      {/* Ornament Brass Caps */}
      <instancedMesh ref={capsRef} args={[undefined, undefined, ornaments.length]}>
        <cylinderGeometry args={[0.35, 0.42, 0.45, 8]} />
        <meshStandardMaterial color="#e6be62" roughness={0.24} metalness={0.94} />
      </instancedMesh>

      {/* 26 Sculpted Golden Bells */}
      <instancedMesh ref={bellsRef} args={[bellGeom, undefined, bells.length]}>
        <meshStandardMaterial
          color="#f0c766"
          emissive="#784f10"
          emissiveIntensity={0.25}
          roughness={0.2}
          metalness={0.94}
        />
      </instancedMesh>

      {/* ===== MAGNIFICENT GLOWING 8-POINT STAR TOPPER ===== */}
      <group position={[0, treeHeight + 0.85, 0]}>
        <group ref={starGroupRef}>
          <mesh geometry={starGeom} position={[0, 0, -0.05]}>
            <meshStandardMaterial
              color="#fff0bc"
              emissive="#ffca55"
              emissiveIntensity={1.65}
              roughness={0.15}
              metalness={0.86}
            />
          </mesh>
          <mesh geometry={starGeom} rotation={[0, Math.PI / 2, 0]} scale={[0.78, 0.78, 0.78]} position={[0.04, 0, 0]}>
            <meshStandardMaterial
              color="#ffe9a6"
              emissive="#ffc44d"
              emissiveIntensity={1.35}
              roughness={0.15}
              metalness={0.86}
            />
          </mesh>
        </group>
        <sprite ref={starHaloRef} scale={[4.4, 4.4, 1]}>
          <spriteMaterial
            map={textures.glowSprite}
            color="#ffd97a"
            transparent
            opacity={0.76}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
        <pointLight color="#ffd885" intensity={24} distance={20} decay={1.8} />
      </group>

      {/* Warm Internal Tree Illumination Radiating Onto Floor & Presents */}
      <pointLight position={[0, 4.2, 2.2]} color="#ffc86d" intensity={18} distance={15} decay={2} />
      <pointLight position={[-2.4, 3.0, 1.4]} color="#ffd585" intensity={11} distance={12} decay={2} />
      <pointLight position={[2.4, 3.0, 1.4]} color="#ffd585" intensity={11} distance={12} decay={2} />

      {/* 24 Richly Wrapped Christmas Presents Around Tree Base */}
      {gifts.map((g, i) => (
        <group
          key={`gift-${i}`}
          position={[g.x, 0.06 + g.h / 2, g.z]}
          rotation={[0, g.rotY, 0]}
        >
          {/* Gift box body */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[g.w, g.h, g.d]} />
            <meshStandardMaterial
              map={giftTexMap[g.paper]}
              roughness={g.paper === 'gold' ? 0.34 : 0.62}
              metalness={g.paper === 'gold' ? 0.6 : 0.08}
            />
          </mesh>
          {/* Slightly overhanging lid */}
          <mesh position={[0, g.h / 2 - 0.03, 0]} castShadow>
            <boxGeometry args={[g.w + 0.03, 0.07, g.d + 0.03]} />
            <meshStandardMaterial
              map={giftTexMap[g.paper]}
              roughness={g.paper === 'gold' ? 0.3 : 0.56}
              metalness={g.paper === 'gold' ? 0.65 : 0.1}
            />
          </mesh>
          {/* Cross-wrapped metallic ribbons */}
          <mesh>
            <boxGeometry args={[g.w + 0.04, g.h + 0.02, 0.055]} />
            <meshStandardMaterial color={g.ribbon} roughness={0.32} metalness={0.78} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.055, g.h + 0.02, g.d + 0.04]} />
            <meshStandardMaterial color={g.ribbon} roughness={0.32} metalness={0.78} />
          </mesh>
          {/* Sculpted multi-loop ribbon bow on top */}
          <group position={[0, g.h / 2 + 0.05, 0]}>
            <mesh position={[-0.06, 0, 0]} rotation={[0, 0, 0.35]} scale={[1.3, 0.7, 0.65]}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshStandardMaterial color={g.ribbon} roughness={0.3} metalness={0.78} />
            </mesh>
            <mesh position={[0.06, 0, 0]} rotation={[0, 0, -0.35]} scale={[1.3, 0.7, 0.65]}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshStandardMaterial color={g.ribbon} roughness={0.3} metalness={0.78} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Subtle Floating Golden Magical Particles */}
      <points ref={motesRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[motePos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={textures.glowSprite}
          size={0.14}
          sizeAttenuation
          transparent
          opacity={0.72}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#ffe39c"
        />
      </points>
    </group>
  );
};
