/* eslint-disable react/no-unknown-property -- These JSX props are Three.js scene attributes. */
import { useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Billboard, ContactShadows, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

type ViewMode = '3d' | 'photos';

interface MuseumStageProps {
  accent: string;
  images: string[];
  label: string;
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
}: {
  image: string;
  onLoadError: () => void;
}) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let active = true;
    let currentTexture: THREE.CanvasTexture | null = null;
    const source = new Image();
    source.crossOrigin = 'anonymous';

    source.onload = () => {
      if (!active) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = source.naturalWidth;
        canvas.height = source.naturalHeight;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context) throw new Error('Canvas 2D context is unavailable.');

        context.drawImage(source, 0, 0);
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
        const { data } = pixels;

        for (let index = 0; index < data.length; index += 4) {
          const red = data[index];
          const green = data[index + 1];
          const blue = data[index + 2];
          const neutral = Math.max(red, green, blue) - Math.min(red, green, blue) < 18;
          const brightness = (red + green + blue) / 3;

          if (neutral && brightness >= 244) {
            data[index + 3] = 0;
          } else if (neutral && brightness >= 229) {
            data[index + 3] = Math.round(data[index + 3] * ((244 - brightness) / 15));
          }
        }

        context.putImageData(pixels, 0, 0);
        currentTexture = new THREE.CanvasTexture(canvas);
        currentTexture.colorSpace = THREE.SRGBColorSpace;
        currentTexture.needsUpdate = true;
        setTexture(currentTexture);
      } catch {
        if (active) onLoadError();
      }
    };

    source.onerror = () => {
      if (active) onLoadError();
    };
    source.src = image;

    return () => {
      active = false;
      source.onload = null;
      source.onerror = null;
      currentTexture?.dispose();
    };
  }, [image, onLoadError]);

  if (!texture) return null;

  return (
    <Float speed={1.1} rotationIntensity={0.1} floatIntensity={0.12}>
      <Billboard>
        <mesh position={[0, 0.96, 0]} castShadow>
          <planeGeometry args={[1.8, 1.8]} />
          <meshBasicMaterial
            map={texture}
            transparent
            side={THREE.DoubleSide}
            toneMapped={false}
            alphaTest={0.015}
          />
        </mesh>
      </Billboard>
    </Float>
  );
}

function MuseumPlinth({ accent }: { accent: string }) {
  return (
    <>
      <mesh position={[0, -0.105, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.15, 1.22, 0.26, 72]} />
        <meshStandardMaterial color="#dedbd1" roughness={0.42} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.07, 1.13, 0.07, 72]} />
        <meshStandardMaterial color="#f3f0e7" roughness={0.32} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.073, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.04, 0.014, 8, 72]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2.2} />
      </mesh>
    </>
  );
}

function MuseumScene({
  accent,
  image,
  onTextureError,
  reducedMotion,
}: {
  accent: string;
  image: string;
  onTextureError: () => void;
  reducedMotion: boolean;
}) {
  return (
    <>
      <ambientLight intensity={1.05} />
      <hemisphereLight args={['#ffffff', '#b6b0a5', 1.1]} />
      <spotLight
        color={accent}
        position={[0.8, 4.8, 2.6]}
        intensity={72}
        angle={0.48}
        penumbra={0.88}
        distance={8}
        decay={2}
        castShadow
      />
      <MuseumPlinth accent={accent} />
      <TransparentProductImage image={image} onLoadError={onTextureError} />
      <ContactShadows
        position={[0, -0.235, 0]}
        opacity={0.36}
        scale={3.5}
        blur={2.2}
        far={2.4}
        color="#242c32"
      />
      <OrbitControls
        target={[0, 0.72, 0]}
        enableZoom={false}
        enablePan={false}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.7}
        minPolarAngle={0.76}
        maxPolarAngle={1.58}
        makeDefault
      />
    </>
  );
}

function PhotoGallery({
  images,
  label,
  selectedIndex,
  onSelect,
}: {
  images: string[];
  label: string;
  selectedIndex: number;
  onSelect: (index: number) => void;
}) {
  const movePhoto = (direction: number) => {
    onSelect((selectedIndex + direction + images.length) % images.length);
  };

  return (
    <div
      className="museum-photo-gallery"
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
      <div className="museum-photo-main">
        {images.length > 0 ? (
          <img src={images[selectedIndex]} alt={`${label}, photo ${selectedIndex + 1}`} />
        ) : (
          <p>Aucune photo disponible.</p>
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
              onClick={() => onSelect(index)}
            >
              <img src={image} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MuseumStage({ accent, images, label }: MuseumStageProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [mode, setMode] = useState<ViewMode>('3d');
  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const [textureError, setTextureError] = useState(false);
  const handleTextureError = useCallback(() => {
    setTextureError(true);
    setMode('photos');
  }, []);
  const firstImage = images[0] ?? '';

  useEffect(() => {
    setMode('3d');
    setSelectedPhoto(0);
    setTextureError(false);
  }, [firstImage]);

  return (
    <div className="museum-stage" role="group" aria-label={`Présentation visuelle de ${label}`}>
      <div className="museum-stage-toggle" role="group" aria-label="Mode de présentation">
        <button
          type="button"
          aria-pressed={mode === '3d'}
          disabled={textureError || !firstImage}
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
      </div>

      {mode === '3d' && firstImage ? (
        <div className="museum-canvas-wrap" role="img" aria-label={`Vue 3D de ${label}, glissez pour faire tourner`}>
          <Canvas
            className="museum-canvas"
            shadows="basic"
            dpr={[1, 1.6]}
            camera={{ position: [3.15, 2.45, 4.2], fov: 37 }}
            gl={{ alpha: true, antialias: true }}
            onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
          >
            <MuseumScene
              accent={accent}
              image={firstImage}
              onTextureError={handleTextureError}
              reducedMotion={reducedMotion}
            />
          </Canvas>
          <p className="museum-drag-hint">Glissez ou faites pivoter pour observer</p>
        </div>
      ) : (
        <PhotoGallery
          images={images}
          label={label}
          selectedIndex={selectedPhoto}
          onSelect={setSelectedPhoto}
        />
      )}

      {textureError && (
        <p className="museum-image-notice" role="status">
          La photo ne peut pas être détourée ici ; affichage en mode Photos.
        </p>
      )}
    </div>
  );
}
