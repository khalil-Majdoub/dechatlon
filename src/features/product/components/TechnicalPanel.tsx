import { useState } from 'react';
import { Wrench } from 'lucide-react';
import type { Product } from '@/features/product/services/productAdapter';

interface TechnicalPanelProps {
  product: Product;
}

export function TechnicalPanel({ product }: TechnicalPanelProps) {
  const [riderHeight, setRiderHeight] = useState('175');
  const height = Number(riderHeight);
  const recommendations = product.extras.sizeRecommendations;
  const recommended = recommendations.find((item, index) => {
    const includesUpperBound = index === recommendations.length - 1 && height === item.maxHeight;
    return height >= item.minHeight && (height < item.maxHeight || includesUpperBound);
  });

  return (
    <div className="variant-panel technical-panel">
      <div className="variant-heading">
        <div>
          <span className="panel-kicker">Fiche technique</span>
          <h3>Conçu pour aller plus loin.</h3>
        </div>
      </div>

      {recommendations.length > 0 && (
        <section className="frame-guide" aria-labelledby="frame-guide-title">
          <div className="frame-guide-heading">
            <div>
              <span className="panel-kicker">Géométrie & taille</span>
              <h4 id="frame-guide-title">Trouvez votre taille de cadre</h4>
            </div>
            <label>
              <span>Votre taille (cm)</span>
              <input
                type="number"
                min="130"
                max="220"
                inputMode="numeric"
                value={riderHeight}
                onChange={(event) => setRiderHeight(event.target.value)}
              />
            </label>
          </div>

          {recommended && (
            <p className="recommended-size" aria-live="polite">
              Taille conseillée : <strong>{recommended.size}</strong>
            </p>
          )}

          <div className="frame-table-wrap">
            <table className="frame-table">
              <caption className="visually-hidden">Taille de cadre recommandée selon la taille du cycliste</caption>
              <thead>
                <tr><th scope="col">Cadre</th><th scope="col">Taille cycliste</th></tr>
              </thead>
              <tbody>
                {recommendations.map((item) => (
                  <tr
                    className={recommended?.size === item.size ? 'is-recommended' : ''}
                    key={item.size}
                  >
                    <th scope="row">{item.size}</th>
                    <td>{item.minHeight}–{item.maxHeight} cm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {product.extras.components.length > 0 && (
        <section className="component-list" aria-labelledby="component-list-title">
          <span className="panel-kicker">Composants</span>
          <h4 id="component-list-title">L’essentiel de l’équipement</h4>
          <ul>
            {product.extras.components.map((component) => (
              <li key={component.title}>
                <strong>{component.title}</strong>
                <span>{component.value.split(/[\n.]/).map((part) => part.trim()).find(Boolean)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="repairability-note" aria-labelledby="repairability-title">
        <Wrench size={20} aria-hidden="true" />
        <div>
          <h4 id="repairability-title">Atelier & réparabilité</h4>
          <p>
            {product.extras.sparePartsUrl
              ? 'Consultez les pièces détachées et les informations de réparation associées.'
              : 'Un atelier Decathlon peut vous renseigner sur l’entretien et les réparations.'}
          </p>
          {product.extras.sparePartsUrl && (
            <a href={product.extras.sparePartsUrl} target="_blank" rel="noreferrer">
              Voir les pièces détachées
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
