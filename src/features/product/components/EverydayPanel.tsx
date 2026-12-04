import type { Product } from '@/features/product/services/productAdapter';

interface EverydayPanelProps {
  product: Product;
  lotCount: number;
  onLotCountChange: (count: number) => void;
}

export function EverydayPanel({
  product,
  lotCount,
  onLotCountChange,
}: EverydayPanelProps) {
  const feature = product.extras.features[0];
  const summary = feature?.value
    .split(/[\n.]/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
    .slice(0, 2)
    .join('. ');

  return (
    <div className="variant-panel everyday-panel">
      <div className="variant-heading">
        <div>
          <span className="panel-kicker">Pensé pour le quotidien</span>
          <h3>Confort et résistance, à chaque échange.</h3>
        </div>
        <label className="lot-selector">
          <span>Nombre de lots</span>
          <select
            aria-label="Nombre de lots"
            value={lotCount}
            onChange={(event) => onLotCountChange(Number(event.target.value))}
          >
            {[1, 2, 3].map((count) => (
              <option key={count} value={count}>{count} lot{count > 1 ? 's' : ''}</option>
            ))}
          </select>
        </label>
      </div>

      {summary && (
        <p className="everyday-feature">
          <strong>{feature.title}</strong>
          {summary.endsWith('.') ? summary : `${summary}.`}
        </p>
      )}

      <div className="accessory-suggestions">
        <span>À associer</span>
        {product.extras.suggestedAccessories.map((accessory) => (
          <span className="accessory-chip" key={accessory}>{accessory}</span>
        ))}
      </div>
    </div>
  );
}
