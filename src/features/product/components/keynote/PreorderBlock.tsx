import { useState } from 'react';
import { ArrowUpRight, Recycle } from 'lucide-react';
import { VisionBadge } from './VisionBadge';

interface PreorderBlockProps {
  productName: string;
  reservations: number;
  sparePartsUrl: string | null;
}

export function PreorderBlock({
  productName,
  reservations,
  sparePartsUrl,
}: PreorderBlockProps) {
  const [notice, setNotice] = useState('');

  return (
    <section className="keynote-card keynote-preorder" aria-labelledby="keynote-preorder-title">
      <div className="keynote-section-heading">
        <div>
          <p className="keynote-overline">La suite, ensemble</p>
          <h3 id="keynote-preorder-title">Réservation de démonstration</h3>
        </div>
        <VisionBadge />
      </div>
      <p className="keynote-reservation-count">
        {new Intl.NumberFormat('fr-FR').format(reservations)} exemplaires réservés
      </p>
      <p className="keynote-disclaimer">Compteur statique imaginaire, sans réservation réelle.</p>
      <button
        className="keynote-preorder-button"
        type="button"
        onClick={() => setNotice(`${productName} réservé dans cette démonstration. Aucun paiement n’a été effectué.`)}
      >
        Réserver pour 1 €
      </button>
      <p className="keynote-action-notice" role="status" aria-live="polite">{notice}</p>
      <div className="keynote-second-life">
        <Recycle size={19} aria-hidden="true" />
        <div>
          <strong>Seconde vie</strong>
          <p>Pièces remplaçables et accompagnement en atelier Decathlon, dans cette vision du produit.</p>
          {sparePartsUrl && (
            <a href={sparePartsUrl} target="_blank" rel="noreferrer">
              Voir les pièces actuelles <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
