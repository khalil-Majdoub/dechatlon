/* eslint-disable react/no-unknown-property -- These JSX props are Three.js scene attributes. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer, OrbitControls, Sparkles } from '@react-three/drei';
import { ZoomIn, ZoomOut } from 'lucide-react';
import * as THREE from 'three';
import type { Era } from '../data/timeline';
import type { ProductKind } from '../services/productAdapter';
import { usePersistentState } from '@/hooks/usePersistentState';
import { cutoutAndTrim, fitRelic } from './cutout';
import { BikeModel, SocksModel } from './ProductModels';
import { ObjProduct } from './ObjProduct';
import { SketchfabViewer } from './SketchfabViewer';

type ViewMode = '3d' | 'photos';

interface MuseumStageProps {
  accent: string;
  era: Era;
  kind: ProductKind;
  images: string[];
  label: string;
  tint?: string;
  lift?: number;
  glow?: number;
  /** When set, the view (3D/photos, photo, rotation) is remembered across remounts. */
  persistKey?: string;
}

function usePrefersReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  return reducedMotion;
}

function TransparentProductImage({
  image,
  onLoadError,
  reducedMotion,
  rotation,
  era,
  kind,
  tint,
  lift,
}: {
  image: string;
  onLoadError: (error: Error) => void;
  reducedMotion: boolean;
  rotation: number;
  era: Era;
  kind: ProductKind;
  tint?: string;
  lift: number;
}) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);
  const [aspect, setAspect] = useState<number | null>(null);
  const [dimensions, setDimensions] = useState({ w: 1.8, h: 1.8 });
  const { camera, size } = useThree();
  const relic = useRef<THREE.Group>(null);
  const liftFrom = useRef(0.05);
  const liftTarget = useRef(0.05);
  const liftElapsed = useRef(2);

  useEffect(() => {
    liftFrom.current = relic.current?.position.y ?? liftTarget.current;
    liftTarget.current = 0.05 + lift;
    liftElapsed.current = reducedMotion ? 2 : 0;
    if (reducedMotion && relic.current) relic.current.position.y = liftTarget.current;
  }, [lift, reducedMotion]);

  useFrame((_, delta) => {
    if (!relic.current) return;
    if (reducedMotion) {
      relic.current.position.y = liftTarget.current;
      return;
    }
    liftElapsed.current = Math.min(liftElapsed.current + delta, 2);
    const progress = liftElapsed.current / 2;
    const eased = progress * progress * (3 - 2 * progress);
    relic.current.position.y = THREE.MathUtils.lerp(liftFrom.current, liftTarget.current, eased);
  });

  useEffect(() => {
    let active = true;
    let currentTexture: THREE.CanvasTexture | null = null;
    setAspect(null);
    const source = new Image();
    source.crossOrigin = 'anonymous';

    source.onload = () => {
      if (!active) return;
      try {
        const canvas = cutoutAndTrim(source);
        setAspect(canvas.width / canvas.height);
        currentTexture = new THREE.CanvasTexture(canvas);
        currentTexture.colorSpace = THREE.SRGBColorSpace;
        currentTexture.needsUpdate = true;
        setTexture(currentTexture);
      } catch (error) {
        if (active) {
          onLoadError(error instanceof Error ? error : new Error('The image could not be processed.'));
        }
      }
    };

    source.onerror = () => {
      if (active) onLoadError(new Error('The product image could not be loaded.'));
    };
    source.src = image;

    return () => {
      active = false;
      source.onload = null;
      source.onerror = null;
      currentTexture?.dispose();
    };
  }, [image, kind, onLoadError]);

  useEffect(() => {
    if (aspect === null) return;
    const perspectiveCamera = camera instanceof THREE.PerspectiveCamera ? camera : null;
    const fov = THREE.MathUtils.degToRad(perspectiveCamera?.fov ?? 37);
    const visibleWidth = 2 * Math.abs(camera.position.z) * Math.tan(fov / 2) * (size.width / size.height);
    const productMaxWidth = kind === 'technical' ? 3.8 : 2.6;
    const framingRatio = kind === 'technical' ? 0.9 : 0.82;
    setDimensions(fitRelic(aspect, Math.min(productMaxWidth, visibleWidth * framingRatio), 2.6));
  }, [aspect, camera, kind, size.height, size.width]);

  if (!texture) return null;

  const imagePlane = (
    <group ref={relic} position={[0, 0.05, 0]} rotation={[0, (rotation * Math.PI) / 180, 0]}>
      <mesh position={[0, dimensions.h / 2 + 0.07, 0]} castShadow>
        <planeGeometry args={[dimensions.w, dimensions.h]} />
        <meshStandardMaterial
          map={texture}
          color={tint ?? (era.year === 2006 ? '#c8a77a' : era.year === 2046 ? '#c4f2ee' : '#ffffff')}
          emissive={era.year === 2046 ? era.accent : '#000000'}
          emissiveIntensity={era.year === 2046 ? 0.32 : 0}
          metalness={era.year === 2046 ? 0.42 : 0}
          roughness={era.year === 2046 ? 0.28 : 0.82}
          transparent
          side={THREE.DoubleSide}
          alphaTest={0.015}
        />
      </mesh>
    </group>
  );

  return reducedMotion
    ? imagePlane
    : <Float speed={1.1} rotationIntensity={0.1} floatIntensity={0.12}>{imagePlane}</Float>;
}

function MuseumPlinth({
  accent,
  eraYear,
  kind,
  glow,
}: {
  accent: string;
  eraYear: Era['year'];
  kind: ProductKind;
  glow: number;
}) {
  const future = eraYear === 2046;
  const radius = kind === 'technical' ? 1.6 : 1.22;
  return (
    <>
      <mesh position={[0, -0.105, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius - 0.07, radius, 0.26, 72]} />
        <meshStandardMaterial color="#dedbd1" roughness={future ? 0.22 : 0.42} metalness={future ? 0.58 : 0.08} />
      </mesh>
      <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius - 0.15, radius - 0.09, 0.07, 72]} />
        <meshStandardMaterial color="#f3f0e7" roughness={future ? 0.18 : 0.32} metalness={future ? 0.48 : 0.12} />
      </mesh>
      <mesh position={[0, 0.073, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius - 0.18, 0.014, 8, 72]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={(future ? 5 : 2.2) * glow} />
      </mesh>
    </>
  );
}

function FlightRings({ accent }: { accent: string }) {
  const rings = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!rings.current) return;
    const pulse = 1 + Math.sin(clock.elapsedTime * 2.4) * 0.035;
    rings.current.scale.set(pulse, 1, pulse);
  });

  return (
    <group ref={rings} position={[0, 0.06, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.72, 0.018, 8, 96]} />
        <meshBasicMaterial color={accent} transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.9, 0.008, 8, 96]} />
        <meshBasicMaterial color={accent} transparent opacity={0.3} />
      </mesh>
    </group>
  );
}

function CameraFlight({
  lift,
  reducedMotion,
}: {
  lift: number;
  reducedMotion: boolean;
}) {
  const cameraFrom = useRef(2.45);
  const cameraTarget = useRef(2.45);
  const elapsed = useRef(2);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const targetY = 2.45 - lift * 0.28;
    if (cameraTarget.current !== targetY) {
      cameraFrom.current = state.camera.position.y;
      cameraTarget.current = targetY;
      elapsed.current = 0;
    }
    elapsed.current = Math.min(elapsed.current + delta, 2);
    const progress = elapsed.current / 2;
    const eased = progress * progress * (3 - 2 * progress);
    state.camera.position.y = THREE.MathUtils.lerp(cameraFrom.current, targetY, eased);
  });
  return null;
}

function ModelRelic({
  rotation,
  reducedMotion,
  children,
}: {
  rotation: number;
  reducedMotion: boolean;
  children: ReactNode;
}) {
  const content = (
    <group rotation={[0, (rotation * Math.PI) / 180, 0]}>{children}</group>
  );
  return reducedMotion ? content : (
    <Float speed={1.1} rotationIntensity={0.1} floatIntensity={0.12}>{content}</Float>
  );
}

function MuseumScene({
  accent,
  image,
  onTextureError,
  reducedMotion,
  rotation,
  era,
  kind,
  tint,
  lift,
  glow,
  autoRotate,
}: {
  accent: string;
  image: string;
  onTextureError: (error: Error) => void;
  reducedMotion: boolean;
  rotation: number;
  era: Era;
  kind: ProductKind;
  tint?: string;
  lift: number;
  glow: number;
  autoRotate: boolean;
}) {
  const plinthRadius = kind === 'technical' ? 1.6 : 1.22;
  return (
    <>
      <Environment key={accent} resolution={256} frames={1}>
        <Lightformer intensity={2.4} position={[0, 3.2, 2.4]} scale={[7, 5, 1]} color="#ffffff" />
        <Lightformer intensity={1.3} position={[-3.2, 1.4, 1.6]} scale={[3, 4, 1]} color={accent} />
        <Lightformer intensity={1.1} position={[3.2, 1.2, 1.4]} scale={[3, 4, 1]} color="#d6e6ff" />
        <Lightformer intensity={0.8} position={[0, -1.5, 2]} scale={[6, 2, 1]} color="#9aa3ab" />
      </Environment>
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#ffffff', '#b6b0a5', 0.7]} />
      <spotLight
        color={accent}
        position={[0.8, 4.8, 2.6]}
        intensity={72 * glow}
        angle={0.48}
        penumbra={0.88}
        distance={8}
        decay={2}
        castShadow
      />
      <MuseumPlinth accent={accent} eraYear={era.year} kind={kind} glow={glow} />
      {kind === 'technical' ? (
        <ModelRelic rotation={rotation} reducedMotion={reducedMotion}>
          <ObjProduct kind={kind} era={era} accent={accent} fallback={<BikeModel era={era} accent={accent} />} />
        </ModelRelic>
      ) : kind === 'everyday' ? (
        <ModelRelic rotation={rotation} reducedMotion={reducedMotion}>
          <ObjProduct kind={kind} era={era} accent={accent} fallback={<SocksModel era={era} accent={accent} />} />
        </ModelRelic>
      ) : (
        <TransparentProductImage
          image={image}
          onLoadError={onTextureError}
          reducedMotion={reducedMotion}
          rotation={rotation}
          era={era}
          kind={kind}
          tint={tint}
          lift={lift}
        />
      )}
      {era.year === 2046 && !reducedMotion && (
        <Sparkles
          count={24}
          scale={[plinthRadius * 2, 2.1, plinthRadius * 2]}
          size={2.4}
          speed={0.25}
          color={accent}
          opacity={0.7}
        />
      )}
      {lift > 0.05 && !reducedMotion && <FlightRings accent={accent} />}
      <ContactShadows
        position={[0, -0.235, 0]}
        opacity={Math.max(0.12, 0.36 - lift * 0.16)}
        scale={(kind === 'technical' ? 4.8 : 3.5) + lift * 0.65}
        blur={2.2}
        far={2.4}
        color="#242c32"
      />
      <OrbitControls
        target={[0, 0.72, 0]}
        enableRotate
        enableZoom={false}
        enablePan={false}
        autoRotate={autoRotate}
        autoRotateSpeed={0.7}
        minPolarAngle={0.76}
        maxPolarAngle={1.58}
        makeDefault
      />
      <CameraFlight lift={lift} reducedMotion={reducedMotion} />
    </>
  );
}

function PhotoGallery({
  images,
  label,
  selectedIndex,
  onSelect,
  eraYear,
}: {
  images: string[];
  label: string;
  selectedIndex: number;
  onSelect: (index: number) => void;
  eraYear: Era['year'];
}) {
  const [zoomed, setZoomed] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ pointerId: number; x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const didDrag = useRef(false);

  const movePhoto = (direction: number) => {
    if (images.length === 0) return;
    setZoomed(false);
    setOffset({ x: 0, y: 0 });
    onSelect((selectedIndex + direction + images.length) % images.length);
  };

  const selectPhoto = (index: number) => {
    setZoomed(false);
    setOffset({ x: 0, y: 0 });
    onSelect(index);
  };

  return (
    <div
      className={`museum-photo-gallery museum-era-${eraYear}`}
      tabIndex={0}
      aria-label={`Galerie photos de ${label}. Utilisez les flèches gauche et droite pour naviguer.`}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          movePhoto(1);
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          movePhoto(-1);
        }
      }}
    >
      <div className={`museum-photo-main${zoomed ? ' is-zoomed' : ''}`}>
        {images.length > 0 ? (
          <img
            src={images[selectedIndex]}
            alt={`${label}, photo ${selectedIndex + 1}`}
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoomed ? 1.6 : 1})`,
            }}
            onClick={() => {
              if (didDrag.current) {
                didDrag.current = false;
                return;
              }
              setZoomed((current) => !current);
              if (zoomed) setOffset({ x: 0, y: 0 });
            }}
            onPointerDown={(event) => {
              if (!zoomed || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = {
                pointerId: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                offsetX: offset.x,
                offsetY: offset.y,
              };
              didDrag.current = false;
            }}
            onPointerMove={(event) => {
              const activeDrag = drag.current;
              if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
              const deltaX = event.clientX - activeDrag.x;
              const deltaY = event.clientY - activeDrag.y;
              if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) didDrag.current = true;
              const bounds = event.currentTarget.parentElement?.getBoundingClientRect();
              const maxX = (bounds?.width ?? 0) * 0.3;
              const maxY = (bounds?.height ?? 0) * 0.3;
              setOffset({
                x: THREE.MathUtils.clamp(activeDrag.offsetX + deltaX, -maxX, maxX),
                y: THREE.MathUtils.clamp(activeDrag.offsetY + deltaY, -maxY, maxY),
              });
            }}
            onPointerUp={(event) => {
              if (drag.current?.pointerId === event.pointerId) drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
              didDrag.current = false;
            }}
          />
        ) : (
          <p>Aucune photo disponible.</p>
        )}
        {images.length > 0 && (
          <button
            className="photo-zoom-toggle"
            type="button"
            aria-pressed={zoomed}
            aria-label={zoomed ? 'Réduire la photo' : 'Agrandir la photo'}
            onClick={() => {
              setZoomed((current) => !current);
              setOffset({ x: 0, y: 0 });
            }}
          >
            {zoomed ? <ZoomOut size={17} aria-hidden="true" /> : <ZoomIn size={17} aria-hidden="true" />}
          </button>
        )}
        {images.length > 1 && (
          <>
            <button type="button" className="photo-nav photo-nav-previous" aria-label="Photo précédente" onClick={() => movePhoto(-1)}>‹</button>
            <button type="button" className="photo-nav photo-nav-next" aria-label="Photo suivante" onClick={() => movePhoto(1)}>›</button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="museum-photo-thumbnails" aria-label="Miniatures du produit">
          {images.map((image, index) => (
            <button
              className={`museum-photo-thumbnail${selectedIndex === index ? ' is-selected' : ''}`}
              key={image}
              type="button"
              aria-label={`Afficher la photo ${index + 1}`}
              aria-pressed={selectedIndex === index}
              onClick={() => selectPhoto(index)}
            >
              <img src={image} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MuseumStage({
  accent,
  era,
  kind,
  images,
  label,
  tint,
  lift = 0,
  glow = 1,
  persistKey,
}: MuseumStageProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [mode, setMode] = usePersistentState<ViewMode>(persistKey && `${persistKey}:mode`, '3d');
  const [rotation, setRotation] = usePersistentState(persistKey && `${persistKey}:rotation`, 0);
  const [autoRotate, setAutoRotate] = usePersistentState(persistKey && `${persistKey}:autoRotate`, true);
  const [selectedPhoto, setSelectedPhoto] = usePersistentState(persistKey && `${persistKey}:photo`, 0);
  const [textureError, setTextureError] = useState(false);
  const [textureErrorMessage, setTextureErrorMessage] = useState('');
  const [isDissolving, setIsDissolving] = useState(false);
  const handleTextureError = useCallback((error: Error) => {
    setTextureError(true);
    setTextureErrorMessage(error.message);
    setMode('photos');
  }, []);
  const firstImage = images[0] ?? '';

  // Reset the view only when the product image actually changes, never on first mount.
  const previousImage = useRef(firstImage);
  useEffect(() => {
    if (previousImage.current === firstImage) return;
    previousImage.current = firstImage;
    setMode('3d');
    setRotation(0);
    setSelectedPhoto(0);
    setTextureError(false);
    setTextureErrorMessage('');
  }, [firstImage, setMode, setRotation, setSelectedPhoto]);

  useEffect(() => {
    if (reducedMotion) setAutoRotate(false);
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      setIsDissolving(false);
      return undefined;
    }
    setIsDissolving(true);
    const timer = window.setTimeout(() => setIsDissolving(false), 300);
    return () => window.clearTimeout(timer);
  }, [era.year, reducedMotion]);

  return (
    <div
      className="museum-stage"
      role="group"
      aria-label={`Présentation visuelle de ${label}, époque ${era.year}`}
    >
      <div className="museum-stage-controls">
        <div className="museum-stage-toggle" role="group" aria-label="Mode de présentation">
          <button
            type="button"
            aria-pressed={mode === '3d'}
            disabled={textureError}
            onClick={() => setMode('3d')}
          >
            Vue 3D
          </button>
          <button
            type="button"
            aria-pressed={mode === 'photos'}
            onClick={() => setMode('photos')}
          >
            Photos
          </button>
          <button
            type="button"
            aria-pressed={autoRotate}
            disabled={reducedMotion || mode !== '3d' || textureError}
            onClick={() => setAutoRotate((current) => !current)}
          >
            Rotation auto
          </button>
        </div>
      </div>

      {mode === '3d' && (kind === 'technical' || kind === 'everyday') ? (
        <SketchfabViewer kind={kind} label={label} era={era} isDissolving={isDissolving} />
      ) : mode === '3d' ? (
        <>
          <div
            className={`museum-canvas-wrap museum-era-${era.year}${isDissolving ? ' is-dissolving' : ''}`}
            role="img"
            aria-label={`Vue 3D de ${label} en ${era.year}, glissez pour faire tourner`}
          >
            <Canvas
              className="museum-canvas"
              shadows="soft"
              dpr={[1, 1.6]}
              camera={kind === 'technical'
                ? { position: [0, 2.45, 5.5], fov: 34 }
                : { position: [0, 2.45, 5.1], fov: 37 }}
              gl={{ alpha: true, antialias: true }}
              onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
            >
              <MuseumScene
                accent={accent}
                image={firstImage}
                onTextureError={handleTextureError}
                reducedMotion={reducedMotion}
                rotation={rotation}
                era={era}
                kind={kind}
                tint={tint}
                lift={lift}
                glow={glow}
                autoRotate={autoRotate && !isDissolving}
              />
            </Canvas>
            <p className="museum-drag-hint">Glissez dans la scène ou utilisez le curseur pour tourner</p>
          </div>
          <label className="museum-rotation-slider">
            <span>Rotation du produit</span>
            <input
              type="range"
              min="0"
              max="360"
              step="1"
              value={rotation}
              aria-label="Angle de rotation du produit"
              aria-valuetext={`${rotation} degrés`}
              onChange={(event) => setRotation(Number(event.target.value))}
            />
            <output>{rotation}°</output>
          </label>
        </>
      ) : (
        <PhotoGallery
          images={images}
          label={label}
          selectedIndex={selectedPhoto}
          onSelect={setSelectedPhoto}
          eraYear={era.year}
        />
      )}

      {textureError && (
        <p className="museum-image-notice" role="status">
          Le détourage de la photo a échoué ; affichage en mode Photos. {textureErrorMessage}
        </p>
      )}
    </div>
  );
}
