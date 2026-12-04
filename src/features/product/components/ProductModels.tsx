/* eslint-disable react/no-unknown-property -- These JSX props are Three.js scene attributes. */
import { useMemo } from 'react';
import * as THREE from 'three';
import type { Era } from '../data/timeline';

type Vec3 = [number, number, number];

function Tube({
  start,
  end,
  radius,
  color,
  metalness = 0.4,
  roughness = 0.45,
  clearcoat = 0.4,
  emissive = '#000000',
  emissiveIntensity = 0,
}: {
  start: Vec3;
  end: Vec3;
  radius: number;
  color: string;
  metalness?: number;
  roughness?: number;
  clearcoat?: number;
  emissive?: string;
  emissiveIntensity?: number;
}) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const direction = new THREE.Vector3().subVectors(b, a);
    const len = direction.length();
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize()
    );
    return { position: mid, quaternion: quat, length: len };
  }, [start, end]);

  return (
    <mesh position={position} quaternion={quaternion} castShadow receiveShadow>
      <cylinderGeometry args={[radius, radius, length, 24]} />
      <meshPhysicalMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        clearcoat={clearcoat}
        clearcoatRoughness={0.35}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        envMapIntensity={1.1}
      />
    </mesh>
  );
}

function Wheel({ x, accent, era }: { x: number; accent: string; era: Era }) {
  const future = era.year === 2046;
  const tire = '#15181b';
  const rim = future ? accent : '#d7dade';
  const spokes = 20;
  return (
    <group position={[x, 0.66, 0]}>
      <mesh castShadow receiveShadow>
        <torusGeometry args={[0.62, 0.07, 24, 72]} />
        <meshPhysicalMaterial color={tire} roughness={0.82} metalness={0.05} clearcoat={0.15} envMapIntensity={0.6} />
      </mesh>
      <mesh castShadow>
        <torusGeometry args={[0.54, 0.028, 16, 72]} />
        <meshPhysicalMaterial
          color={rim}
          metalness={0.85}
          roughness={0.28}
          clearcoat={0.6}
          emissive={future ? accent : '#000000'}
          emissiveIntensity={future ? 0.5 : 0}
          envMapIntensity={1.4}
        />
      </mesh>
      {Array.from({ length: spokes }).map((_, index) => {
        const angle = (index / spokes) * Math.PI * 2;
        return (
          <Tube
            key={index}
            start={[0, 0, 0]}
            end={[Math.cos(angle) * 0.52, Math.sin(angle) * 0.52, 0]}
            radius={0.0045}
            color="#b9bec3"
            metalness={0.9}
            roughness={0.3}
            clearcoat={0.2}
          />
        );
      })}
      <mesh castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.18, 24]} />
        <meshPhysicalMaterial color="#9aa0a5" metalness={0.9} roughness={0.28} envMapIntensity={1.3} />
      </mesh>
      <mesh position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.012, 32]} />
        <meshPhysicalMaterial color="#6f7479" metalness={0.95} roughness={0.35} envMapIntensity={1.2} />
      </mesh>
    </group>
  );
}

export function BikeModel({ era, accent }: { era: Era; accent: string }) {
  const future = era.year === 2046;
  const frame = future ? accent : era.year === 2006 ? '#7d6f5c' : '#a85f34';
  const frameMetal = future ? 0.6 : 0.4;

  const rearHub: Vec3 = [-1.08, 0.66, 0];
  const frontHub: Vec3 = [1.08, 0.66, 0];
  const bottomBracket: Vec3 = [-0.12, 0.28, 0];
  const seatTop: Vec3 = [-0.34, 1.32, 0];
  const headTop: Vec3 = [0.84, 1.24, 0];

  return (
    <group position={[0, 0.08, 0]}>
      <Wheel x={-1.08} accent={accent} era={era} />
      <Wheel x={1.08} accent={accent} era={era} />

      <Tube start={rearHub} end={bottomBracket} radius={0.032} color={frame} metalness={frameMetal} roughness={0.4} clearcoat={0.7} />
      <Tube start={bottomBracket} end={seatTop} radius={0.038} color={frame} metalness={frameMetal} roughness={0.4} clearcoat={0.7} />
      <Tube start={seatTop} end={rearHub} radius={0.028} color={frame} metalness={frameMetal} roughness={0.4} clearcoat={0.7} />
      <Tube start={bottomBracket} end={headTop} radius={0.042} color={frame} metalness={frameMetal} roughness={0.4} clearcoat={0.7} />
      <Tube start={seatTop} end={headTop} radius={0.038} color={frame} metalness={frameMetal} roughness={0.4} clearcoat={0.7} />
      <Tube start={headTop} end={frontHub} radius={0.03} color={frame} metalness={frameMetal} roughness={0.4} clearcoat={0.7} />

      <Tube start={seatTop} end={[-0.36, 1.46, 0]} radius={0.018} color="#5c6166" metalness={0.85} roughness={0.3} />
      <mesh position={[-0.36, 1.5, 0]} scale={[0.11, 0.04, 0.26]} castShadow>
        <sphereGeometry args={[1, 24, 16]} />
        <meshPhysicalMaterial color="#1b1e21" roughness={0.55} clearcoat={0.3} envMapIntensity={0.8} />
      </mesh>

      <Tube start={headTop} end={[0.88, 1.38, 0]} radius={0.018} color="#5c6166" metalness={0.85} roughness={0.3} />
      <mesh position={[0.9, 1.4, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 0.42, 16]} />
        <meshPhysicalMaterial color="#1b1e21" roughness={0.5} metalness={0.3} />
      </mesh>

      <mesh position={bottomBracket} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.085, 0.16, 24]} />
        <meshPhysicalMaterial color="#3f4449" metalness={0.85} roughness={0.35} envMapIntensity={1.2} />
      </mesh>
      <Tube start={bottomBracket} end={[-0.12, 0.1, 0.17]} radius={0.011} color="#a7adb2" metalness={0.9} roughness={0.3} />
      <Tube start={bottomBracket} end={[-0.12, 0.46, -0.17]} radius={0.011} color="#a7adb2" metalness={0.9} roughness={0.3} />
      <mesh position={[-0.12, 0.1, 0.17]} castShadow>
        <boxGeometry args={[0.12, 0.02, 0.06]} />
        <meshPhysicalMaterial color="#26292c" roughness={0.6} />
      </mesh>
      <mesh position={[-0.12, 0.46, -0.17]} castShadow>
        <boxGeometry args={[0.12, 0.02, 0.06]} />
        <meshPhysicalMaterial color="#26292c" roughness={0.6} />
      </mesh>

      {future && (
        <mesh position={[0, 0.66, 0]}>
          <torusGeometry args={[0.92, 0.008, 8, 72]} />
          <meshBasicMaterial color={accent} transparent opacity={0.45} />
        </mesh>
      )}
    </group>
  );
}

function Sock({ accent, era }: { accent: string; era: Era }) {
  const future = era.year === 2046;
  const body = future ? accent : era.year === 2006 ? '#cfc8b8' : '#e6e8ea';
  const cuff = future ? '#0c201c' : accent;
  const heel = future ? '#0c201c' : '#c4c8cb';
  const fabric = {
    roughness: future ? 0.7 : 0.96,
    metalness: 0,
    sheen: 1,
    sheenRoughness: 0.6,
    sheenColor: future ? accent : '#ffffff',
    envMapIntensity: 0.5,
  } as const;

  return (
    <group>
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[0.15, 0.74, 12, 28]} />
        <meshPhysicalMaterial color={body} {...fabric} emissive={future ? accent : '#000000'} emissiveIntensity={future ? 0.12 : 0} />
      </mesh>
      <mesh position={[0, 0.17, 0.17]} scale={[0.17, 0.13, 0.35]} castShadow receiveShadow>
        <sphereGeometry args={[1, 28, 24]} />
        <meshPhysicalMaterial color={body} {...fabric} emissive={future ? accent : '#000000'} emissiveIntensity={future ? 0.12 : 0} />
      </mesh>
      <mesh position={[0, 0.2, -0.02]} scale={[0.16, 0.14, 0.16]} castShadow>
        <sphereGeometry args={[1, 24, 20]} />
        <meshPhysicalMaterial color={heel} roughness={0.9} sheen={0.8} sheenColor="#ffffff" envMapIntensity={0.4} />
      </mesh>
      {Array.from({ length: 5 }).map((_, index) => (
        <mesh key={index} position={[0, 1.06 + index * 0.035, 0]}>
          <torusGeometry args={[0.152, 0.012, 10, 28]} />
          <meshPhysicalMaterial color={cuff} roughness={0.85} sheen={0.6} sheenColor="#ffffff" envMapIntensity={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.06, 0.42]} scale={[0.12, 0.1, 0.1]} castShadow>
        <sphereGeometry args={[1, 20, 16]} />
        <meshPhysicalMaterial color={future ? '#0c201c' : '#d7dbde'} roughness={0.9} sheen={0.6} sheenColor="#ffffff" envMapIntensity={0.4} />
      </mesh>
    </group>
  );
}

export function SocksModel({ era, accent }: { era: Era; accent: string }) {
  return (
    <group position={[0, 0.1, 0]}>
      <group position={[-0.26, 0, 0]} rotation={[0, 0.18, 0.04]}>
        <Sock accent={accent} era={era} />
      </group>
      <group position={[0.26, 0, 0]} rotation={[0, -0.16, -0.05]}>
        <Sock accent={accent} era={era} />
      </group>
    </group>
  );
}