/* eslint-disable react/no-unknown-property -- These JSX props are Three.js scene attributes. */
import { Component, Suspense, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { MTLLoader, OBJLoader, toCreasedNormals } from 'three-stdlib';
import type { Era } from '../data/timeline';
import type { ProductKind } from '../services/productAdapter';

const BASE = import.meta.env.BASE_URL ?? '/';

const MODEL_FILES: Record<ProductKind, { obj: string; mtl: string; size: number; axis: 'x' | 'y' }> = {
  technical: { obj: 'gravel_bike_3d.obj', mtl: 'gravel_bike_3d.mtl', size: 2.9, axis: 'x' },
  everyday: { obj: 'cycling_socks_3d.obj', mtl: 'cycling_socks_3d.mtl', size: 1.55, axis: 'y' },
};

function styleMaterial(source: THREE.Material, era: Era, accent: string): THREE.Material {
  const name = source.name;
  const base = (source as THREE.MeshPhongMaterial).color?.clone() ?? new THREE.Color('#cccccc');
  const future = era.year === 2046;
  const past = era.year === 2006;
  const accentColor = new THREE.Color(accent);

  const material = new THREE.MeshPhysicalMaterial({ color: base, name });

  if (name === 'FrameBeige' || name === 'SockBeige') {
    const sock = name === 'SockBeige';
    material.roughness = sock ? 0.92 : 0.38;
    material.metalness = sock ? 0 : 0.25;
    material.clearcoat = sock ? 0 : 0.8;
    material.clearcoatRoughness = 0.28;
    if (sock) {
      material.sheen = 1;
      material.sheenRoughness = 0.8;
      material.sheenColor = new THREE.Color('#ffffff');
    }
    if (future) {
      material.color.lerp(accentColor, 0.55);
      material.emissive = accentColor.clone();
      material.emissiveIntensity = 0.28;
      material.metalness = sock ? 0.1 : 0.6;
    } else if (past) {
      material.color.lerp(new THREE.Color('#a8876a'), 0.45);
    }
  } else if (name === 'MetalSilver') {
    material.metalness = 0.95;
    material.roughness = 0.22;
    material.envMapIntensity = 1.5;
  } else if (name === 'TireRubber') {
    material.roughness = 0.88;
    material.metalness = 0.02;
  } else {
    // CarbonBlack / HeelToeBlack
    material.roughness = 0.42;
    material.metalness = 0.3;
    material.clearcoat = 0.5;
    material.clearcoatRoughness = 0.3;
    if (future) {
      material.emissive = accentColor.clone();
      material.emissiveIntensity = 0.08;
    }
  }
  return material;
}

function ObjScene({ kind, era, accent }: { kind: ProductKind; era: Era; accent: string }) {
  const spec = MODEL_FILES[kind];
  const materials = useLoader(MTLLoader, `${BASE}models/${spec.mtl}`);
  const raw = useLoader(OBJLoader, `${BASE}models/${spec.obj}`, (loader) => {
    materials.preload();
    loader.setMaterials(materials);
  });

  const { object, scale, offset } = useMemo(() => {
    const clone = raw.clone(true);
    clone.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      // The OBJ files ship without normals: rebuild smooth ones while keeping hard edges.
      mesh.geometry = toCreasedNormals(mesh.geometry, Math.PI / 4);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map((m) => styleMaterial(m, era, accent))
        : styleMaterial(mesh.material, era, accent);
    });
    const box = new THREE.Box3().setFromObject(clone);
    const dims = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const s = spec.size / (spec.axis === 'x' ? dims.x : dims.y);
    return {
      object: clone,
      scale: s,
      offset: new THREE.Vector3(-center.x * s, -box.min.y * s, -center.z * s),
    };
  }, [raw, era, accent, spec.axis, spec.size]);

  return (
    <group position={[offset.x, 0.075 + offset.y, offset.z]} scale={scale}>
      <primitive object={object} />
    </group>
  );
}

class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function ObjProduct({
  kind,
  era,
  accent,
  fallback,
}: {
  kind: ProductKind;
  era: Era;
  accent: string;
  fallback: ReactNode;
}) {
  return (
    <ModelBoundary fallback={fallback}>
      <Suspense fallback={null}>
        <ObjScene kind={kind} era={era} accent={accent} />
      </Suspense>
    </ModelBoundary>
  );
}
