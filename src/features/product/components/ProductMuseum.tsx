import { lazy, Suspense, useState } from 'react';
import type { CSSProperties } from 'react';
import { MUSEUM_PRODUCTS } from './museumProducts';
import { ProductPanel } from './ProductPanel';
import './museum.css';

const MuseumStage = lazy(() =>
  import('./MuseumStage').then(({ MuseumStage: Stage }) => ({ default: Stage }))
);

export function ProductMuseum() {
  const [selectedId, setSelectedId] = useState(MUSEUM_PRODUCTS[0].id);
  const [simpleMode, setSimpleMode] = useState(false);
  const product = MUSEUM_PRODUCTS.find((item) => item.id === selectedId) ?? MUSEUM_PRODUCTS[0];
  const style = { '--spot': product.accent } as CSSProperties;
  const productIndex = MUSEUM_PRODUCTS.findIndex((item) => item.id === product.id);
  const relatedProducts = MUSEUM_PRODUCTS.filter((item) => item.id !== product.id);

  return (
    <main className="museum-page" style={style}>
      <header className="museum-intro">
        <span className="museum-eyebrow"><span /> Collection permanente · 2046</span>
        <h1>Salle Sport 2046</h1>
        <p>Des objets conçus pour le mouvement. À observer sous tous les angles.</p>
      </header>

      <section className={`museum-hall${simpleMode ? ' is-simple' : ''}`} id="hall" aria-label="Exposition interactive">
        {!simpleMode && (
          <div className="museum-gallery">
            <div className="museum-room-label">
              <span>PIÈCE {String(productIndex + 1).padStart(2, '0')}</span>
              <span>{product.room.toUpperCase()}</span>
            </div>
            <div className="museum-stage-wrap" key={product.id}>
              <div className="museum-light-cone" aria-hidden="true" />
              <Suspense fallback={<div className="museum-scene-loading" aria-hidden="true"><span /></div>}>
                <MuseumStage
                  accent={product.accent}
                  images={product.images}
                  label={product.name}
                />
              </Suspense>
              <div className="museum-floor-ring" aria-hidden="true" />
            </div>
          </div>
        )}

        <ProductPanel
          key={product.id}
          product={product}
          relatedProducts={relatedProducts}
          simpleMode={simpleMode}
          onSimpleModeChange={setSimpleMode}
          onSelectProduct={setSelectedId}
        />
      </section>

      <nav className="museum-selection" id="catalog" aria-label="Choisir une pièce">
        <div className="selection-heading">
          <span className="museum-eyebrow"><span /> Choisir une pièce</span>
          <span className="selection-count">{MUSEUM_PRODUCTS.length} socles</span>
        </div>
        <div className="plinth-list">
          {MUSEUM_PRODUCTS.map((item, index) => {
            const selected = item.id === product.id;
            return (
              <button
                className={`plinth-option${selected ? ' is-selected' : ''}`}
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedId(item.id)}
              >
                <span className="plinth-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="plinth-label">
                  <span>{item.room}</span>
                  <strong>{item.name}</strong>
                </span>
                <span className="plinth-indicator" style={{ '--spot': item.accent } as CSSProperties} />
              </button>
            );
          })}
        </div>
      </nav>
    </main>
  );
}
