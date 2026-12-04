import type { Era } from '../data/timeline';
import type { ProductKind } from '../services/productAdapter';

interface SketchfabModel {
  id: string;
  title: string;
  author: string;
  authorUrl: string;
  modelUrl: string;
}

const MODELS: Record<ProductKind, SketchfabModel> = {
  technical: {
    id: 'e1e2914c584c4fe19c1822777d8db8d7',
    title: 'Gravel Bicycle Bike',
    author: 'bog810',
    authorUrl: 'https://sketchfab.com/bog810',
    modelUrl: 'https://sketchfab.com/3d-models/gravel-bicycle-bike-e1e2914c584c4fe19c1822777d8db8d7',
  },
  everyday: {
    id: '0a7dc77abb7d4672be845eb6f180dd3c',
    title: 'Socks (3D Icon)',
    author: 'Alexander',
    authorUrl: 'https://sketchfab.com/pravdin',
    modelUrl: 'https://sketchfab.com/3d-models/socks-3d-icon-0a7dc77abb7d4672be845eb6f180dd3c',
  },
};

function eraFilter(era: Era, dissolving: boolean): string {
  if (dissolving) return 'blur(5px)';
  switch (era.year) {
    case 2006:
      return 'sepia(0.6) saturate(0.7) contrast(0.95) brightness(0.96)';
    case 2016:
      return 'saturate(1.3) contrast(1.05)';
    case 2046:
      return `saturate(1.25) contrast(1.1) brightness(1.06) drop-shadow(0 0 22px ${era.accent})`;
    default:
      return 'none';
  }
}

export function SketchfabViewer({
  kind,
  label,
  era,
  isDissolving,
}: {
  kind: ProductKind;
  label: string;
  era: Era;
  isDissolving: boolean;
}) {
  const model = MODELS[kind];
  const params = new URLSearchParams({
    autostart: '1',
    autospin: '0.4',
    preload: '1',
    ui_infos: '0',
    ui_hint: '0',
    ui_stop: '0',
    ui_annotations: '0',
  });

  return (
    <div>
      <div
        className={`museum-canvas-wrap museum-era-${era.year}${isDissolving ? ' is-dissolving' : ''}`}
        style={{ height: 440, minHeight: 0 }}
      >
        <iframe
          className="museum-canvas"
          title={`Modèle 3D : ${label}, époque ${era.year}`}
          src={`https://sketchfab.com/models/${model.id}/embed?${params.toString()}`}
          frameBorder="0"
          allowFullScreen
          allow="autoplay; fullscreen; xr-spatial-tracking"
          style={{
            border: 0,
            borderRadius: 12,
            background: 'transparent',
            filter: eraFilter(era, isDissolving),
            transition: 'filter 600ms ease, opacity 300ms ease',
          }}
        />
      </div>
      <p style={{ margin: '6px 0 0', fontSize: 11, textAlign: 'center', color: '#52606a' }}>
        <a href={model.modelUrl} target="_blank" rel="nofollow noreferrer" style={{ fontWeight: 700 }}>
          {model.title}
        </a>{' '}
        par{' '}
        <a href={model.authorUrl} target="_blank" rel="nofollow noreferrer" style={{ fontWeight: 700 }}>
          {model.author}
        </a>{' '}
        sur{' '}
        <a href="https://sketchfab.com" target="_blank" rel="nofollow noreferrer" style={{ fontWeight: 700 }}>
          Sketchfab
        </a>
      </p>
    </div>
  );
}
