import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ChristmasTextures } from '../../utils/textures';

interface ChurchExteriorProps {
  textures: ChristmasTextures;
  progressRef: React.MutableRefObject<number>;
  lowQuality: boolean;
  reducedMotion: boolean;
}

const SKY_VERTEX = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAGMENT = `
  varying vec3 vWorldPos;
  uniform vec3 uZenithColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uMoonDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y, 0.0, 1.0);
    vec3 col = mix(uHorizonColor, uZenithColor, pow(h, 0.58));

    // Soft moon halo glow
    float moonDot = max(dot(dir, normalize(uMoonDir)), 0.0);
    col += vec3(0.45, 0.62, 0.9) * pow(moonDot, 22.0) * 0.45;
    col += vec3(0.92, 0.95, 1.0) * pow(moonDot, 240.0) * 0.9;

    // Subtle polar blue-teal winter veil
    float veil = smoothstep(0.08, 0.45, h) * (1.0 - smoothstep(0.45, 0.85, h));
    float wave = 0.5 + 0.5 * sin(dir.x * 5.0 + dir.z * 2.5);
    col += vec3(0.04, 0.09, 0.16) * veil * wave * 0.45;

    // Crisp twinkling starfield above horizon
    if (dir.y > 0.05) {
      vec3 cell = floor(dir * 260.0);
      float s = hash(cell);
      if (s > 0.9965) {
        float brightness = smoothstep(0.9965, 1.0, s) * smoothstep(0.05, 0.22, dir.y);
        col += vec3(0.95, 0.93, 0.86) * brightness * 1.4;
      }
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const ChurchExterior: React.FC<ChurchExteriorProps> = ({
  textures,
  progressRef,
  lowQuality,
  reducedMotion,
}) => {
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const snowRef = useRef<THREE.Points>(null);

  // Build pierced Gothic front facade geometry (genuine portal arch opening)
  const facadeGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-10.2, 0);
    shape.lineTo(10.2, 0);
    shape.lineTo(10.2, 13.8);
    shape.lineTo(5.8, 15.8);
    shape.lineTo(0, 20.6);
    shape.lineTo(-5.8, 15.8);
    shape.lineTo(-10.2, 13.8);
    shape.closePath();

    // Central Gothic pointed doorway cutout
    const door = new THREE.Path();
    door.moveTo(-2.35, 0.42);
    door.lineTo(2.35, 0.42);
    door.lineTo(2.35, 5.2);
    door.quadraticCurveTo(2.35, 7.2, 0, 8.2);
    door.quadraticCurveTo(-2.35, 7.2, -2.35, 5.2);
    door.closePath();
    shape.holes.push(door);

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 1.2,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 2,
      curveSegments: 24,
    });
    // Center depth around z = 0 (facade placed at z = 12.0 -> outer 12.6, inner 11.4)
    geom.translate(0, 0, -0.6);
    geom.computeVertexNormals();
    return geom;
  }, []);

  // Stepped archivolt trim rings around the portal
  const portalArchGeom = useMemo(() => {
    const buildRing = (innerW: number, outerW: number, innerH: number, apexH: number, depth: number) => {
      const s = new THREE.Shape();
      s.moveTo(-outerW, 0.42);
      s.lineTo(-outerW, innerH);
      s.quadraticCurveTo(-outerW, apexH - 0.8, 0, apexH + 0.55);
      s.quadraticCurveTo(outerW, apexH - 0.8, outerW, innerH);
      s.lineTo(outerW, 0.42);
      s.lineTo(innerW, 0.42);
      s.lineTo(innerW, innerH);
      s.quadraticCurveTo(innerW, apexH - 1.15, 0, apexH);
      s.quadraticCurveTo(-innerW, apexH - 1.15, -innerW, innerH);
      s.lineTo(-innerW, 0.42);
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, {
        depth,
        bevelEnabled: true,
        bevelSize: 0.05,
        bevelThickness: 0.06,
        bevelSegments: 2,
        curveSegments: 22,
      });
      return g;
    };
    return [
      buildRing(2.35, 2.75, 5.2, 8.2, 0.45),
      buildRing(2.75, 3.22, 5.3, 8.75, 0.65),
      buildRing(3.22, 3.72, 5.4, 9.3, 0.4),
    ];
  }, []);

  // Portal Christmas garland curve
  const portalGarlandGeom = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = THREE.MathUtils.lerp(-2.85, 2.85, t);
      let y = 5.4;
      if (t < 0.14) {
        y = THREE.MathUtils.lerp(1.4, 5.4, t / 0.14);
      } else if (t > 0.86) {
        y = THREE.MathUtils.lerp(5.4, 1.4, (t - 0.86) / 0.14);
      } else {
        const u = (t - 0.14) / 0.72;
        const arch = Math.sin(u * Math.PI);
        y = 5.4 + arch * 3.55;
      }
      pts.push(new THREE.Vector3(x, y, 13.05));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return {
      tube: new THREE.TubeGeometry(curve, 52, 0.22, 10, false),
      bulbs: curve.getPoints(42),
    };
  }, []);

  // Sky dome shader material
  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenithColor: { value: new THREE.Color('#040a16') },
        uHorizonColor: { value: new THREE.Color('#13233e') },
        uMoonDir: { value: new THREE.Vector3(-22, 38, -36).normalize() },
      },
    });
  }, []);

  // Surrounding snow-covered evergreen forest (instanced composite trees)
  const forestData = useMemo(() => {
    const items: Array<{ x: number; z: number; scale: number; rot: number; tint: number }> = [];
    let s = 4123;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    const count = 90;
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      let x = side * (11.5 + rand() * 38);
      let z = -34 + rand() * 88;
      // Keep the church footprint & approach pathway completely clear
      if (Math.abs(x) < 13.5 && z > -38 && z < 16) {
        x = side * (14.5 + rand() * 28);
      }
      if (Math.abs(x) < 6.8 && z >= 14) {
        x = side * (7.2 + rand() * 24);
      }
      items.push({
        x,
        z,
        scale: 0.72 + rand() * 0.95,
        rot: rand() * Math.PI * 2,
        tint: 0.86 + rand() * 0.24,
      });
    }
    return items;
  }, []);

  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const foliage1Ref = useRef<THREE.InstancedMesh>(null);
  const foliage2Ref = useRef<THREE.InstancedMesh>(null);
  const foliage3Ref = useRef<THREE.InstancedMesh>(null);
  const snowCap1Ref = useRef<THREE.InstancedMesh>(null);
  const snowCap2Ref = useRef<THREE.InstancedMesh>(null);
  const snowCap3Ref = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const cPine = new THREE.Color();
    forestData.forEach((t, i) => {
      cPine.setRGB(0.11 * t.tint, 0.23 * t.tint, 0.16 * t.tint);

      // Trunk
      dummy.position.set(t.x, 1.3 * t.scale, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(i, dummy.matrix);

      // Tier 1
      dummy.position.set(t.x, 3.2 * t.scale, t.z);
      dummy.updateMatrix();
      foliage1Ref.current?.setMatrixAt(i, dummy.matrix);
      foliage1Ref.current?.setColorAt(i, cPine);
      dummy.position.set(t.x, 3.45 * t.scale, t.z);
      dummy.updateMatrix();
      snowCap1Ref.current?.setMatrixAt(i, dummy.matrix);

      // Tier 2
      dummy.position.set(t.x, 5.1 * t.scale, t.z);
      dummy.updateMatrix();
      foliage2Ref.current?.setMatrixAt(i, dummy.matrix);
      foliage2Ref.current?.setColorAt(i, cPine);
      dummy.position.set(t.x, 5.32 * t.scale, t.z);
      dummy.updateMatrix();
      snowCap2Ref.current?.setMatrixAt(i, dummy.matrix);

      // Tier 3
      dummy.position.set(t.x, 6.8 * t.scale, t.z);
      dummy.updateMatrix();
      foliage3Ref.current?.setMatrixAt(i, dummy.matrix);
      foliage3Ref.current?.setColorAt(i, cPine);
      dummy.position.set(t.x, 7.0 * t.scale, t.z);
      dummy.updateMatrix();
      snowCap3Ref.current?.setMatrixAt(i, dummy.matrix);
    });

    [trunkRef, foliage1Ref, foliage2Ref, foliage3Ref, snowCap1Ref, snowCap2Ref, snowCap3Ref].forEach(
      (ref) => {
        if (ref.current) {
          ref.current.instanceMatrix.needsUpdate = true;
          if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
          ref.current.computeBoundingSphere();
        }
      },
    );
  }, [forestData]);

  // Falling snow particles
  const snowCount = lowQuality ? 900 : 2200;
  const { snowPositions, snowSpeeds, snowPhases } = useMemo(() => {
    const pos = new Float32Array(snowCount * 3);
    const spd = new Float32Array(snowCount);
    const ph = new Float32Array(snowCount);
    let s = 991;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < snowCount; i++) {
      pos[i * 3] = (rand() - 0.5) * 68;
      pos[i * 3 + 1] = rand() * 34;
      pos[i * 3 + 2] = 11.8 + rand() * 44; // keep snow mostly outdoors!
      spd[i] = 1.0 + rand() * 1.45;
      ph[i] = rand() * Math.PI * 2;
    }
    return { snowPositions: pos, snowSpeeds: spd, snowPhases: ph };
  }, [snowCount]);

  // Dispose procedural geometries/materials on unmount
  useEffect(() => {
    return () => {
      facadeGeom.dispose();
      portalArchGeom.forEach((g) => g.dispose());
      portalGarlandGeom.tube.dispose();
      skyMaterial.dispose();
    };
  }, [facadeGeom, portalArchGeom, portalGarlandGeom, skyMaterial]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = progressRef.current;

    // Smooth cathedral double oak door opening (progress 0.16 -> 0.31)
    const tDoor = THREE.MathUtils.clamp((p - 0.16) / 0.15, 0, 1);
    const easedDoor = tDoor * tDoor * (3 - 2 * tDoor);
    const targetAngle = easedDoor * 1.62;
    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = THREE.MathUtils.damp(
        leftDoorRef.current.rotation.y,
        targetAngle,
        4.8,
        dt,
      );
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = THREE.MathUtils.damp(
        rightDoorRef.current.rotation.y,
        -targetAngle,
        4.8,
        dt,
      );
    }

    // Exterior snowfall simulation (pauses drift gracefully under reduced motion)
    if (snowRef.current && !reducedMotion && p < 0.48) {
      const attr = snowRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const t = state.clock.elapsedTime;
      for (let i = 0; i < snowCount; i++) {
        const i3 = i * 3;
        arr[i3 + 1] -= snowSpeeds[i] * dt;
        arr[i3] += Math.sin(t * 0.45 + snowPhases[i]) * 0.42 * dt;
        if (arr[i3 + 1] < 0) {
          arr[i3 + 1] = 33.5;
        }
      }
      attr.needsUpdate = true;
    }
  });

  // Stone material & oak material instances
  const exteriorStoneMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.stone.map,
        bumpMap: textures.stone.bumpMap,
        bumpScale: 0.12,
        roughnessMap: textures.stone.roughnessMap,
        roughness: 0.88,
        metalness: 0.04,
      }),
    [textures],
  );

  const trimStoneMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#8f887d',
        bumpMap: textures.stone.bumpMap,
        bumpScale: 0.06,
        roughness: 0.78,
        metalness: 0.05,
      }),
    [textures],
  );

  const darkOakMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.darkOak.map,
        bumpMap: textures.darkOak.bumpMap,
        bumpScale: 0.05,
        roughness: 0.68,
        metalness: 0.08,
      }),
    [textures],
  );

  const ironMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1b1d22',
        roughness: 0.42,
        metalness: 0.88,
      }),
    [],
  );

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#e6be68',
        emissive: '#a4701c',
        emissiveIntensity: 0.45,
        roughness: 0.24,
        metalness: 0.94,
      }),
    [],
  );

  const snowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.snow.map,
        bumpMap: textures.snow.bumpMap,
        bumpScale: 0.08,
        color: '#e8f0f9',
        roughness: 0.85,
        metalness: 0.04,
      }),
    [textures],
  );

  useEffect(() => {
    return () => {
      exteriorStoneMat.dispose();
      trimStoneMat.dispose();
      darkOakMat.dispose();
      ironMat.dispose();
      goldMat.dispose();
      snowMat.dispose();
    };
  }, [exteriorStoneMat, trimStoneMat, darkOakMat, ironMat, goldMat, snowMat]);

  const lanternPositions: Array<[number, number]> = [
    [-3.8, 36],
    [3.8, 36],
    [-3.8, 28],
    [3.8, 28],
    [-3.8, 20.5],
    [3.8, 20.5],
    [-3.6, 14.8],
    [3.6, 14.8],
  ];

  const renderDoorWreath = (xOffset: number) => (
    <group position={[xOffset, 3.85, 0.14]}>
      <mesh rotation={[0, 0, 0]} castShadow>
        <torusGeometry args={[0.62, 0.17, 12, 24]} />
        <meshStandardMaterial color="#184028" roughness={0.86} metalness={0.02} />
      </mesh>
      {/* Red berries / baubles around wreath */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
        const a = (idx * Math.PI * 2) / 8;
        return (
          <mesh key={idx} position={[Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.14]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#a81b25' : '#e6bd64'}
              roughness={0.22}
              metalness={idx % 2 === 0 ? 0.35 : 0.9}
              emissive={idx % 2 === 0 ? '#2b0205' : '#785012'}
              emissiveIntensity={0.4}
            />
          </mesh>
        );
      })}
      {/* Tiny glowing fairy bulbs on wreath */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((idx) => {
        const a = (idx * Math.PI * 2) / 10 + 0.2;
        return (
          <mesh key={`w-${idx}`} position={[Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0.19]}>
            <sphereGeometry args={[0.032, 6, 6]} />
            <meshBasicMaterial color="#ffe5a3" />
          </mesh>
        );
      })}
      {/* Crimson velvet bow at top */}
      <group position={[0, 0.68, 0.18]}>
        <mesh position={[-0.18, 0, 0]} rotation={[0, 0, 0.32]} scale={[1.4, 0.85, 0.45]}>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial color="#8f1420" roughness={0.62} />
        </mesh>
        <mesh position={[0.18, 0, 0]} rotation={[0, 0, -0.32]} scale={[1.4, 0.85, 0.45]}>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial color="#8f1420" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshStandardMaterial color="#a61826" roughness={0.55} />
        </mesh>
        <mesh position={[-0.11, -0.32, 0]} rotation={[0, 0, 0.18]}>
          <boxGeometry args={[0.11, 0.5, 0.03]} />
          <meshStandardMaterial color="#8f1420" roughness={0.65} />
        </mesh>
        <mesh position={[0.11, -0.32, 0]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[0.11, 0.5, 0.03]} />
          <meshStandardMaterial color="#8f1420" roughness={0.65} />
        </mesh>
      </group>
    </group>
  );

  return (
    <group name="church-exterior">
      {/* Starry Night Sky Dome */}
      <mesh material={skyMaterial} scale={[160, 160, 160]} frustumCulled={false}>
        <sphereGeometry args={[1, 32, 24]} />
      </mesh>

      {/* Luminous Moon */}
      <group position={[-28, 44, -46]}>
        <mesh>
          <sphereGeometry args={[4.4, 24, 24]} />
          <meshBasicMaterial color="#eef4ff" />
        </mesh>
        <sprite scale={[24, 24, 1]}>
          <spriteMaterial
            map={textures.glowSprite}
            color="#a9c8f5"
            transparent
            opacity={0.45}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </group>

      {/* Expansive Snow-Covered Grounds */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 12]}
        receiveShadow
        material={snowMat}
      >
        <planeGeometry args={[220, 220, 1, 1]} />
      </mesh>

      {/* Gentle Outer Snowdrift Mounds */}
      {[
        [-16, -0.6, 28, 12, 1.4, 9],
        [18, -0.6, 24, 14, 1.5, 10],
        [-22, -0.7, 8, 16, 2.0, 14],
        [24, -0.7, 6, 16, 2.1, 14],
      ].map(([x, y, z, sx, sy, sz], i) => (
        <mesh
          key={`drift-${i}`}
          position={[x, y, z]}
          scale={[sx, sy, sz]}
          material={snowMat}
          receiveShadow
        >
          <sphereGeometry args={[1, 18, 12]} />
        </mesh>
      ))}

      {/* Flagstone Approach Pathway */}
      <mesh position={[0, 0.03, 31.5]} receiveShadow>
        <boxGeometry args={[5.4, 0.06, 36]} />
        <meshStandardMaterial
          map={textures.stone.map}
          bumpMap={textures.stone.bumpMap}
          bumpScale={0.05}
          color="#787570"
          roughness={0.8}
        />
      </mesh>
      {/* Low snow borders edging the stone walkway */}
      {[-2.85, 2.85].map((bx, i) => (
        <mesh key={`curb-${i}`} position={[bx, 0.14, 31.5]} receiveShadow material={snowMat}>
          <boxGeometry args={[0.55, 0.28, 35]} />
        </mesh>
      ))}

      {/* Broad Stone Entrance Steps (y: 0 -> 0.45) */}
      {[
        { z: 14.5, y: 0.08, w: 9.2, d: 1.0 },
        { z: 13.7, y: 0.24, w: 8.2, d: 1.0 },
        { z: 12.9, y: 0.36, w: 7.4, d: 1.2 },
      ].map((step, i) => (
        <mesh
          key={`step-${i}`}
          position={[0, step.y, step.z]}
          receiveShadow
          castShadow
          material={trimStoneMat}
        >
          <boxGeometry args={[step.w, step.y * 2, step.d]} />
        </mesh>
      ))}

      {/* Main Cathedral Front Facade with Authentic Portal Arch Opening */}
      <mesh
        position={[0, 0, 12.0]}
        geometry={facadeGeom}
        material={exteriorStoneMat}
        castShadow
        receiveShadow
      />

      {/* Snow ledges capping gable roof */}
      <mesh position={[-3.3, 18.2, 12.0]} rotation={[0, 0, 0.69]} material={snowMat} receiveShadow>
        <boxGeometry args={[8.1, 0.32, 1.55]} />
      </mesh>
      <mesh position={[3.3, 18.2, 12.0]} rotation={[0, 0, -0.69]} material={snowMat} receiveShadow>
        <boxGeometry args={[8.1, 0.32, 1.55]} />
      </mesh>

      {/* Recessed Gothic Portal Archivolts */}
      {portalArchGeom.map((g, idx) => (
        <mesh
          key={`arch-${idx}`}
          position={[0, 0, 12.2 + idx * 0.22]}
          geometry={g}
          material={trimStoneMat}
          castShadow
          receiveShadow
        />
      ))}

      {/* Warm Glowing Transom Window above Portal Doors */}
      <mesh position={[0, 6.95, 12.02]}>
        <circleGeometry args={[1.65, 24, 0, Math.PI]} />
        <meshBasicMaterial color="#ffcf78" side={THREE.DoubleSide} />
      </mesh>

      {/* Central Golden Cross on Gable Apex */}
      <group position={[0, 21.6, 12.1]}>
        <mesh material={goldMat}>
          <boxGeometry args={[0.26, 2.5, 0.26]} />
        </mesh>
        <mesh position={[0, 0.55, 0]} material={goldMat}>
          <boxGeometry args={[1.35, 0.24, 0.24]} />
        </mesh>
        <pointLight color="#ffd885" intensity={2.2} distance={9} decay={2} />
      </group>

      {/* Magnificent Glowing Rose Window */}
      <group position={[0, 13.0, 12.72]}>
        <mesh>
          <torusGeometry args={[2.98, 0.28, 12, 40]} />
          <primitive object={trimStoneMat} attach="material" />
        </mesh>
        <mesh>
          <circleGeometry args={[2.86, 40]} />
          <meshStandardMaterial
            map={textures.roseWindow}
            emissiveMap={textures.roseWindow}
            emissive="#ffcb72"
            emissiveIntensity={1.65}
            roughness={0.35}
            metalness={0.1}
          />
        </mesh>
        <sprite scale={[9.5, 9.5, 1]} position={[0, 0, 0.25]}>
          <spriteMaterial
            map={textures.glowSprite}
            color="#ffba5a"
            transparent
            opacity={0.32}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
        <pointLight
          position={[0, 0, 1.4]}
          color="#ffca74"
          intensity={14}
          distance={20}
          decay={2}
        />
      </group>

      {/* Portal Christmas Garland & Warm Fairy Lights */}
      <group>
        <mesh geometry={portalGarlandGeom.tube} castShadow>
          <meshStandardMaterial color="#183f28" roughness={0.86} />
        </mesh>
        {portalGarlandGeom.bulbs.map((pt, i) => (
          <mesh key={`pb-${i}`} position={[pt.x, pt.y, pt.z + 0.22]}>
            <sphereGeometry args={[0.045, 6, 6]} />
            <meshBasicMaterial color={i % 3 === 0 ? '#ffd884' : '#fff0c4'} />
          </mesh>
        ))}
        {/* Key crimson velvet bow at arch apex */}
        <group position={[0, 9.0, 13.38]}>
          <mesh position={[-0.36, 0, 0]} rotation={[0, 0, 0.28]} scale={[1.5, 0.85, 0.45]}>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial color="#8e1320" roughness={0.6} />
          </mesh>
          <mesh position={[0.36, 0, 0]} rotation={[0, 0, -0.28]} scale={[1.5, 0.85, 0.45]}>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial color="#8e1320" roughness={0.6} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshStandardMaterial color="#a61928" roughness={0.52} />
          </mesh>
        </group>
      </group>

      {/* Massive Double Hinged Carved Oak Gothic Doors */}
      {/* LEFT LEAF — hinged at x = -2.35, swings inward (+Y rotation moves leaf into -Z) */}
      <group ref={leftDoorRef} position={[-2.35, 0.42, 12.02]}>
        <mesh position={[1.175, 2.95, 0]} material={darkOakMat} castShadow receiveShadow>
          <boxGeometry args={[2.35, 5.9, 0.18]} />
        </mesh>
        {/* Raised linenfold wood moldings */}
        {[1.1, 2.6, 4.35].map((py, idx) => (
          <mesh key={`lp-${idx}`} position={[1.175, py, 0.11]} material={darkOakMat}>
            <boxGeometry args={[1.68, 1.05, 0.06]} />
          </mesh>
        ))}
        {/* Wrought-iron strap hinges */}
        {[1.0, 2.8, 4.6].map((hy, idx) => (
          <mesh key={`lh-${idx}`} position={[0.8, hy, 0.13]} material={ironMat}>
            <boxGeometry args={[1.55, 0.1, 0.04]} />
          </mesh>
        ))}
        {/* Heavy brass ring handle */}
        <mesh position={[1.95, 2.05, 0.15]} material={goldMat}>
          <torusGeometry args={[0.14, 0.032, 8, 16]} />
        </mesh>
        {renderDoorWreath(1.18)}
      </group>

      {/* RIGHT LEAF — hinged at x = +2.35 */}
      <group ref={rightDoorRef} position={[2.35, 0.42, 12.02]}>
        <mesh position={[-1.175, 2.95, 0]} material={darkOakMat} castShadow receiveShadow>
          <boxGeometry args={[2.35, 5.9, 0.18]} />
        </mesh>
        {[1.1, 2.6, 4.35].map((py, idx) => (
          <mesh key={`rp-${idx}`} position={[-1.175, py, 0.11]} material={darkOakMat}>
            <boxGeometry args={[1.68, 1.05, 0.06]} />
          </mesh>
        ))}
        {[1.0, 2.8, 4.6].map((hy, idx) => (
          <mesh key={`rh-${idx}`} position={[-0.8, hy, 0.13]} material={ironMat}>
            <boxGeometry args={[1.55, 0.1, 0.04]} />
          </mesh>
        ))}
        <mesh position={[-1.95, 2.05, 0.15]} material={goldMat}>
          <torusGeometry args={[0.14, 0.032, 8, 16]} />
        </mesh>
        {renderDoorWreath(-1.18)}
      </group>

      {/* Twin Towering Gothic Bell Towers & Spires */}
      {[-8.4, 8.4].map((tx, idx) => (
        <group key={`tower-${idx}`} position={[tx, 0, 11.4]}>
          {/* Lower Tower Shaft */}
          <mesh position={[0, 10.2, 0]} material={exteriorStoneMat} castShadow receiveShadow>
            <boxGeometry args={[5.2, 20.4, 5.6]} />
          </mesh>
          {/* Corner Buttresses */}
          {[
            [-2.5, 2.6],
            [2.5, 2.6],
            [-2.5, -2.6],
            [2.5, -2.6],
          ].map(([bx, bz], bi) => (
            <group key={`but-${bi}`} position={[bx, 0, bz]}>
              <mesh position={[0, 6.5, 0]} material={trimStoneMat} castShadow>
                <boxGeometry args={[1.15, 13.0, 1.15]} />
              </mesh>
              <mesh position={[0, 15.2, 0]} material={trimStoneMat} castShadow>
                <boxGeometry args={[0.85, 5.6, 0.85]} />
              </mesh>
              {/* Corner Spire Pinnacle */}
              <mesh position={[0, 22.0, 0]} material={trimStoneMat} castShadow>
                <coneGeometry args={[0.68, 4.4, 4]} />
              </mesh>
              <mesh position={[0, 24.45, 0]} material={goldMat}>
                <sphereGeometry args={[0.14, 8, 8]} />
              </mesh>
            </group>
          ))}
          {/* Horizontal Gothic Cornices */}
          {[7.5, 14.0, 20.3].map((cy, ci) => (
            <mesh key={`cor-${ci}`} position={[0, cy, 0]} material={trimStoneMat}>
              <boxGeometry args={[5.7, 0.45, 6.1]} />
            </mesh>
          ))}
          {/* Glowing Front Lancet Windows on each Tower */}
          <mesh position={[0, 10.6, 2.84]}>
            <planeGeometry args={[1.6, 4.8]} />
            <meshStandardMaterial
              map={textures.stainedGlassLancet}
              emissiveMap={textures.stainedGlassLancet}
              emissive="#ffca6d"
              emissiveIntensity={1.35}
            />
          </mesh>
          <mesh position={[0, 16.8, 2.84]}>
            <planeGeometry args={[1.35, 3.6]} />
            <meshStandardMaterial
              map={textures.stainedGlassLancet}
              emissiveMap={textures.stainedGlassLancet}
              emissive="#ffb955"
              emissiveIntensity={1.15}
            />
          </mesh>
          {/* Tower Snow-Dusted Cornice Rim */}
          <mesh position={[0, 20.6, 0]} material={snowMat}>
            <boxGeometry args={[5.55, 0.25, 5.95]} />
          </mesh>
          {/* Steep Octagonal Gothic Spire */}
          <mesh position={[0, 27.6, 0]} material={exteriorStoneMat} castShadow>
            <coneGeometry args={[2.9, 14.0, 8]} />
          </mesh>
          {/* Spire Cross Finial */}
          <group position={[0, 35.4, 0]}>
            <mesh material={goldMat}>
              <boxGeometry args={[0.22, 2.1, 0.22]} />
            </mesh>
            <mesh position={[0, 0.45, 0]} material={goldMat}>
              <boxGeometry args={[1.1, 0.2, 0.2]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Exterior Nave Side Stone Shell & Pitched Snow Roof */}
      <mesh position={[-12.6, 8.2, -13.0]} material={exteriorStoneMat} receiveShadow castShadow>
        <boxGeometry args={[0.8, 16.4, 49.0]} />
      </mesh>
      <mesh position={[12.6, 8.2, -13.0]} material={exteriorStoneMat} receiveShadow castShadow>
        <boxGeometry args={[0.8, 16.4, 49.0]} />
      </mesh>
      <mesh position={[-6.8, 18.4, -13.0]} rotation={[0, 0, 0.46]} material={snowMat}>
        <boxGeometry args={[15.0, 0.55, 50.0]} />
      </mesh>
      <mesh position={[6.8, 18.4, -13.0]} rotation={[0, 0, -0.46]} material={snowMat}>
        <boxGeometry args={[15.0, 0.55, 50.0]} />
      </mesh>
      {/* Rear Exterior Apse Wall */}
      <mesh position={[0, 9.5, -37.8]} material={exteriorStoneMat}>
        <boxGeometry args={[26, 19, 1.2]} />
      </mesh>

      {/* Ornate Wrought-Iron Christmas Pathway Lanterns */}
      {lanternPositions.map(([lx, lz], idx) => (
        <group key={`lan-${idx}`} position={[lx, 0, lz]}>
          {/* Stone plinth base */}
          <mesh position={[0, 0.25, 0]} material={trimStoneMat} castShadow>
            <cylinderGeometry args={[0.24, 0.32, 0.5, 8]} />
          </mesh>
          {/* Tapered wrought-iron post */}
          <mesh position={[0, 1.75, 0]} material={ironMat} castShadow>
            <cylinderGeometry args={[0.06, 0.1, 2.7, 10]} />
          </mesh>
          {/* Lantern housing */}
          <mesh position={[0, 3.2, 0]} material={ironMat}>
            <cylinderGeometry args={[0.24, 0.18, 0.55, 6]} />
          </mesh>
          {/* Warm glowing lantern glass core */}
          <mesh position={[0, 3.2, 0]}>
            <cylinderGeometry args={[0.17, 0.13, 0.4, 6]} />
            <meshBasicMaterial color="#ffe2a0" />
          </mesh>
          {/* Lantern cap */}
          <mesh position={[0, 3.58, 0]} material={ironMat}>
            <coneGeometry args={[0.28, 0.32, 6]} />
          </mesh>
          {/* Small pine ribbon collar on post */}
          <mesh position={[0, 2.85, 0]}>
            <torusGeometry args={[0.13, 0.05, 6, 12]} />
            <meshStandardMaterial color="#184028" roughness={0.85} />
          </mesh>
          <sprite position={[0, 3.2, 0]} scale={[2.6, 2.6, 1]}>
            <spriteMaterial
              map={textures.glowSprite}
              color="#ffc364"
              transparent
              opacity={0.48}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
          {idx >= 2 && (
            <pointLight
              position={[0, 3.2, 0]}
              color="#ffbf66"
              intensity={idx >= 6 ? 12 : 8}
              distance={14}
              decay={2}
            />
          )}
        </group>
      ))}

      {/* Instanced Snow-Covered Evergreen Forest Surrounding Church */}
      <group>
        <instancedMesh ref={trunkRef} args={[undefined, undefined, forestData.length]} castShadow>
          <cylinderGeometry args={[0.26, 0.4, 2.8, 7]} />
          <meshStandardMaterial color="#362418" roughness={0.92} />
        </instancedMesh>
        <instancedMesh ref={foliage1Ref} args={[undefined, undefined, forestData.length]} castShadow receiveShadow>
          <coneGeometry args={[2.6, 3.8, 8]} />
          <meshStandardMaterial roughness={0.88} metalness={0.02} />
        </instancedMesh>
        <instancedMesh ref={foliage2Ref} args={[undefined, undefined, forestData.length]} castShadow receiveShadow>
          <coneGeometry args={[2.05, 3.3, 8]} />
          <meshStandardMaterial roughness={0.88} metalness={0.02} />
        </instancedMesh>
        <instancedMesh ref={foliage3Ref} args={[undefined, undefined, forestData.length]} castShadow receiveShadow>
          <coneGeometry args={[1.45, 2.8, 8]} />
          <meshStandardMaterial roughness={0.88} metalness={0.02} />
        </instancedMesh>
        <instancedMesh ref={snowCap1Ref} args={[undefined, undefined, forestData.length]} material={snowMat}>
          <coneGeometry args={[2.25, 1.8, 8]} />
        </instancedMesh>
        <instancedMesh ref={snowCap2Ref} args={[undefined, undefined, forestData.length]} material={snowMat}>
          <coneGeometry args={[1.75, 1.6, 8]} />
        </instancedMesh>
        <instancedMesh ref={snowCap3Ref} args={[undefined, undefined, forestData.length]} material={snowMat}>
          <coneGeometry args={[1.2, 1.4, 8]} />
        </instancedMesh>
      </group>

      {/* Falling Exterior Snow Simulation */}
      <points ref={snowRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[snowPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          map={textures.snowSprite}
          size={0.28}
          sizeAttenuation
          transparent
          opacity={0.86}
          depthWrite={false}
          color="#edf4ff"
        />
      </points>
    </group>
  );
};
