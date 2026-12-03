import { useEffect, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import type { ProductWithDetails } from '../services/productService';

interface ProductGalleryProps {
  product: ProductWithDetails;
}

export function ProductGallery({ product }: ProductGalleryProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [product.image_url]);

  useEffect(() => {
    if (!isExpanded) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsExpanded(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExpanded]);

  return (
    <>
      <figure className="product-gallery">
        <div className="product-gallery-image-wrap">
          {product.image_url && !imageFailed ? (
            <img
              className="product-gallery-image"
              src={product.image_url}
              alt={product.name}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="image-placeholder" role="img" aria-label={`Image indisponible pour ${product.name}`}>
              Image à venir
            </div>
          )}
          {product.image_url && !imageFailed && (
            <button
              className="gallery-expand"
              type="button"
              aria-label={`Agrandir l’image de ${product.name}`}
              onClick={() => setIsExpanded(true)}
            >
              <Maximize2 size={17} />
            </button>
          )}
          <span className="gallery-index">01 <span>/ 01</span></span>
        </div>
        <figcaption className="gallery-caption">
          <span>Conçu pour bouger, pensé pour durer.</span>
          <span className="gallery-caption-mark" aria-hidden="true">DS</span>
        </figcaption>
      </figure>

      {isExpanded && product.image_url && !imageFailed && (
        <div
          className="image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Image de ${product.name}`}
          onClick={() => setIsExpanded(false)}
        >
          <button
            className="lightbox-close"
            type="button"
            aria-label="Fermer l’image agrandie"
            autoFocus
            onClick={() => setIsExpanded(false)}
          >
            <X size={21} />
          </button>
          <img
            className="lightbox-image"
            src={product.image_url}
            alt={product.name}
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
