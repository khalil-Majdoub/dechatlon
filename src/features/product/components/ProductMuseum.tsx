import { lazy, Suspense, useState } from 'react';
import type { CSSProperties } from 'react';
import { getProductTimeline } from '../data/timeline';
import { TimeMachine } from './TimeMachine';
import { MUSEUM_PRODUCTS } from './museumProducts';
import { ProductPanel } from './ProductPanel';
import { Reveal } from '@/components/ui/Reveal';

const MuseumStage = lazy(() =>
  import('./MuseumStage').then(({ MuseumStage: Stage }) => ({ default: Stage }))
);

const LazyKeynoteMode = lazy(() =>
  import('./keynote/KeynoteMode').then(({ KeynoteMode: Mode }) => ({ default: Mode }))
);

export function ProductMuseum() {
  const [selectedId, setSelectedId] = useState(MUSEUM_PRODUCTS[0].id);
  const [simpleMode, setSimpleMode] = useState(false);
  const [keynoteMode, setKeynoteMode] = useState(false);
  const [timelineSelection, setTimelineSelection] = useState({
    productId: MUSEUM_PRODUCTS[0].id,
    year: 2026,
  });
  const product = MUSEUM_PRODUCTS.find((item) => item.id === selectedId) ?? MUSEUM_PRODUCTS[0];
  const eras = getProductTimeline(product.id);
  const firstYear = eras[0].year;
  const lastYear = eras[eras.length - 1].year;
  const rawYear = timelineSelection.productId === product.id ? timelineSelection.year : 2026;
  const year = Math.min(Math.max(rawYear, firstYear), lastYear);
  const eraIndex = eras.reduce(
    (nearest, era, index) =>
      Math.abs(era.year - year) < Math.abs(eras[nearest].year - year) ? index : nearest,
    0
  );
  const era = eras[eraIndex];
  const previousEra = eraIndex > 0 ? eras[eraIndex - 1] : null;
  const style = { '--spot': era.accent } as CSSProperties;
  const productIndex = MUSEUM_PRODUCTS.findIndex((item) => item.id === product.id);
  const relatedProducts = MUSEUM_PRODUCTS.filter((item) => item.id !== product.id);
  const selectYear = (nextYear: number) => {
    setTimelineSelection({ productId: product.id, year: nextYear });
  };

  return (
    <main className="museum-page" style={style}>
      <header className="museum-intro">
        <Reveal>
          <span className="museum-eyebrow"><span /> Collection permanente · 2046</span>
          <h1>Salle Sport 2046</h1>
          <p>Des objets conçus pour le mouvement. À observer sous tous les angles.</p>
        </Reveal>
      </header>

      {keynoteMode ? (
        <Suspense fallback={<div className="keynote-loading" role="status">Préparation du lancement…</div>}>
          <LazyKeynoteMode
            key={product.id}
            product={product}
            onExit={() => setKeynoteMode(false)}
          />
        </Suspense>
      ) : (
        <>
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
                      accent={era.accent}
                      era={era}
                      kind={product.kind}
                      images={product.images}
                      label={product.name}
                      persistKey={`hall:${product.id}`}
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
              eras={eras}
              era={era}
              previousEra={previousEra}
              simpleMode={simpleMode}
              onSimpleModeChange={setSimpleMode}
              onStartKeynote={() => setKeynoteMode(true)}
              onSelectProduct={setSelectedId}
            />
          </section>

          <Reveal>
            <TimeMachine
              eras={eras}
              year={year}
              onSelectYear={selectYear}
            />
          </Reveal>
        </>
      )}

      <nav className="museum-selection" id="catalog" aria-label="Choisir une pièce">
        <Reveal>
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
        </Reveal>
      </nav>
    </main>
  );
}
