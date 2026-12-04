import type { CSSProperties } from 'react';
import { getProductTimeline } from '../../data/timeline';
import type { MuseumProduct } from '../museumProducts';
import { AirBikeKeynote } from './AirBikeKeynote';
import { SockKeynote } from './SockKeynote';
import { VisionBadge } from './VisionBadge';

export function KeynoteMode({
  product,
  onExit,
}: {
  product: MuseumProduct;
  onExit: () => void;
}) {
  const futureEra = getProductTimeline(product.id).find((era) => era.year === 2046);
  if (!futureEra) {
    throw new RangeError(`A 2046 vision is missing for product ${product.id}.`);
  }

  const title = product.kind === 'everyday'
    ? 'Chaussette 2046 : le produit qui se met à jour'
    : 'Van Rysel Gravel AIR 2046 : le vélo qui décolle';

  return (
    <section
      className="keynote-mode"
      aria-labelledby="keynote-title"
      style={{ '--keynote-accent': product.accent } as CSSProperties}
    >
      <header className="keynote-mode-header">
        <div>
          <p className="keynote-overline">Édition spéciale · 2046</p>
          <h2 id="keynote-title">{title}</h2>
          <p>Un lancement prospectif, entièrement imaginé à partir du produit actuel.</p>
        </div>
        <div className="keynote-header-actions">
          <VisionBadge />
          <button className="keynote-return-button" type="button" onClick={onExit}>
            Retour à la fiche
          </button>
        </div>
      </header>
      {product.kind === 'everyday'
        ? <SockKeynote product={product} futureEra={futureEra} />
        : <AirBikeKeynote product={product} futureEra={futureEra} />}
    </section>
  );
}
