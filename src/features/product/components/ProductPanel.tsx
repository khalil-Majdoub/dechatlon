import { useState, type KeyboardEvent } from 'react';
import { usePersistentState } from '@/hooks/usePersistentState';
import {
  ArrowUpRight,
  BadgeCheck,
  Recycle,
  ShieldCheck,
} from 'lucide-react';
import type { Era } from '../data/timeline';
import type { MuseumProduct } from './museumProducts';
import { EverydayPanel } from './EverydayPanel';
import { EraPanel } from './EraPanel';
import { TechnicalPanel } from './TechnicalPanel';

interface ProductPanelProps {
  product: MuseumProduct;
  relatedProducts: MuseumProduct[];
  eras: Era[];
  era: Era;
  previousEra: Era | null;
  simpleMode: boolean;
  onSimpleModeChange: (enabled: boolean) => void;
  onStartKeynote: () => void;
  onSelectProduct: (id: string) => void;
}

type SizeChoice = string | 'all';

function formatPrice(value: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(value);
}

function getDiscount(price: number, initialPrice: number | null): number | null {
  if (!initialPrice || initialPrice <= price) return null;
  return Math.round(((initialPrice - price) / initialPrice) * 100);
}

export function ProductPanel({
  product,
  relatedProducts,
  eras,
  era,
  previousEra,
  simpleMode,
  onSimpleModeChange,
  onStartKeynote,
  onSelectProduct,
}: ProductPanelProps) {
  const [selectedSize, setSelectedSize] = usePersistentState<SizeChoice>(`panel:${product.id}:size`, 'all');
  const [lotCount, setLotCount] = usePersistentState(`panel:${product.id}:lots`, 1);
  const [notice, setNotice] = useState('');
  const activeSize = selectedSize === 'all'
    ? product.sizes.find((size) => size.available) ?? product.sizes[0]
    : product.sizes.find((size) => size.label === selectedSize) ?? product.sizes[0];
  const packPrice = activeSize.price;
  const initialPrice = activeSize.initialPrice;
  const totalPrice = packPrice * (product.kind === 'everyday' ? lotCount : 1);
  const totalInitialPrice = initialPrice === null
    ? null
    : initialPrice * (product.kind === 'everyday' ? lotCount : 1);
  const unitPrice = activeSize.unitPrice;

  const handleSizeKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
    const enabledOptions = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)')
    );
    if (enabledOptions.length === 0) return;
    event.preventDefault();

    if (!(event.target instanceof HTMLButtonElement)) return;
    const currentIndex = enabledOptions.indexOf(event.target);
    if (currentIndex < 0) return;
    const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex = (currentIndex + direction + enabledOptions.length) % enabledOptions.length;
    const nextOption = enabledOptions[nextIndex];
    nextOption.focus();
    const nextValue = nextOption.dataset.sizeChoice;
    if (nextValue) setSelectedSize(nextValue === 'all' ? 'all' : nextValue);
  };

  const handleAddToCart = () => {
    const chosenSize = selectedSize === 'all'
      ? product.sizes.find((size) => size.available)
      : product.sizes.find((size) => size.label === selectedSize);

    if (!chosenSize?.available) {
      setNotice('Aucune taille n’est disponible en ligne pour le moment. Consultez la disponibilité en magasin.');
      return;
    }

    setNotice(`${product.name} ajouté au panier de démonstration. Aucun paiement n’a été effectué.`);
  };

  const handleStoreAvailability = () => {
    setNotice('La disponibilité dépend du magasin choisi. Consultez Decathlon pour vérifier le stock local.');
  };

  return (
    <article className={`product-panel${simpleMode ? ' is-simple' : ''}`}>
      <div className="product-panel-tools">
        <span className="product-room">{product.room}</span>
        <div className="product-panel-actions">
          <button className="keynote-launch-trigger" type="button" onClick={onStartKeynote}>
            Voir le lancement 2046
          </button>
          <button
            className="simple-mode-toggle"
            type="button"
            aria-pressed={simpleMode}
            onClick={() => onSimpleModeChange(!simpleMode)}
          >
            {simpleMode ? 'Quitter la lecture simplifiée' : 'Lecture simplifiée'}
          </button>
        </div>
      </div>

      <nav className="product-breadcrumb" aria-label="Fil d’Ariane du produit">
        {product.extras.categoryPath.map((category, index) => (
          <span key={`${category}-${index}`}>
            {index > 0 && <span aria-hidden="true"> / </span>}
            {category}
          </span>
        ))}
      </nav>

      <div className="product-heading-live" aria-live="polite" aria-atomic="false">
        <p className="product-brand">{product.brand}</p>
        <h2>{product.name}</h2>
        {product.kind === 'everyday' && product.extras.quantityPerPack > 1 && (
          <span className="sale-type-badge">
            Lot de {product.extras.quantityPerPack} paires
          </span>
        )}
        <p className="product-catchline">{product.catchline}</p>
      </div>

      {simpleMode ? (
        <div className="simple-reading-content">
          <p>{product.designedFor}</p>
          <EraPanel
            product={product}
            eras={eras}
            era={era}
            previousEra={previousEra}
            simpleMode
          />
          <SizeSelector
            product={product}
            selectedSize={selectedSize}
            onSelect={setSelectedSize}
            onKeyDown={handleSizeKeyDown}
          />
          <PriceBlock
            price={totalPrice}
            initialPrice={totalInitialPrice}
            unitPrice={unitPrice}
            quantityPerPack={product.extras.quantityPerPack}
            showUnitPrice={product.kind === 'everyday'}
          />
        </div>
      ) : (
        <>
          <EraPanel
            product={product}
            eras={eras}
            era={era}
            previousEra={previousEra}
            simpleMode={false}
          />
          <SizeSelector
            product={product}
            selectedSize={selectedSize}
            onSelect={setSelectedSize}
            onKeyDown={handleSizeKeyDown}
          />

          <PriceBlock
            price={totalPrice}
            initialPrice={totalInitialPrice}
            unitPrice={unitPrice}
            quantityPerPack={product.extras.quantityPerPack}
            showUnitPrice={product.kind === 'everyday'}
          />

          {product.kind === 'everyday' ? (
            <EverydayPanel
              product={product}
              lotCount={lotCount}
              onLotCountChange={setLotCount}
            />
          ) : (
            <TechnicalPanel product={product} />
          )}

          <div className="purchase-actions">
            <button className="purchase-primary" type="button" onClick={handleAddToCart}>
              Ajouter au panier
            </button>
            <button className="purchase-secondary" type="button" onClick={handleStoreAvailability}>
              Disponibilité en magasin
            </button>
          </div>
          <p className="purchase-notice" role="status" aria-live="polite">{notice}</p>

          <div className="trust-row" aria-label="Engagements produit">
            <div><BadgeCheck size={18} aria-hidden="true" /><span>Testé en laboratoire</span></div>
            <div>
              <ShieldCheck size={18} aria-hidden="true" />
              <span>
                {product.guarantee
                  ? product.guarantee.toLocaleLowerCase('fr').startsWith('garantie')
                    ? product.guarantee
                    : `Garantie ${product.guarantee}`
                  : 'Garantie selon conditions'}
              </span>
            </div>
            <div><Recycle size={18} aria-hidden="true" /><span>Réparable / seconde vie</span></div>
          </div>

          <ProductDetails product={product} />
          <RelatedProducts products={relatedProducts} onSelect={onSelectProduct} />
          {product.extras.productUrl && (
            <a className="product-source-link" href={product.extras.productUrl} target="_blank" rel="noreferrer">
              Voir la fiche Decathlon <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </>
      )}
    </article>
  );
}

function SizeSelector({
  product,
  selectedSize,
  onSelect,
  onKeyDown,
}: {
  product: MuseumProduct;
  selectedSize: SizeChoice;
  onSelect: (size: SizeChoice) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
}) {
  const prices = product.sizes.map((size) => size.price);
  const lowestPrice = Math.min(...prices);
  const hasAvailableSize = product.sizes.some((size) => size.available);

  return (
    <section className="size-section" aria-labelledby="size-heading">
      <div className="size-heading-row">
        <h3 id="size-heading">{product.kind === 'technical' ? 'Taille du cadre' : 'Choisir une taille'}</h3>
        <span>{product.sizes.length} tailles</span>
      </div>
      <div
        className="size-grid"
        role="radiogroup"
        aria-labelledby="size-heading"
        onKeyDown={onKeyDown}
      >
        <button
          className={`size-tile${selectedSize === 'all' ? ' is-selected' : ''}`}
          type="button"
          role="radio"
          aria-checked={selectedSize === 'all'}
          data-size-choice="all"
          onClick={() => onSelect('all')}
        >
          <strong>Toutes</strong>
          <span>Dès {formatPrice(lowestPrice)}</span>
        </button>
        {product.sizes.map((size) => (
          <button
            className={`size-tile${selectedSize === size.label ? ' is-selected' : ''}${size.available ? '' : ' is-unavailable'}`}
            key={size.label}
            type="button"
            role="radio"
            aria-checked={selectedSize === size.label}
            aria-label={`${size.label}, ${formatPrice(size.price)}${size.available ? '' : ', indisponible'}`}
            data-size-choice={size.label}
            disabled={!size.available}
            onClick={() => onSelect(size.label)}
          >
            <strong>{size.label}</strong>
            <span>{formatPrice(size.price)}</span>
          </button>
        ))}
      </div>
      {!hasAvailableSize && (
        <p className="availability-note">Toutes les tailles sont actuellement indisponibles en ligne.</p>
      )}
    </section>
  );
}

function PriceBlock({
  price,
  initialPrice,
  unitPrice,
  quantityPerPack,
  showUnitPrice,
}: {
  price: number;
  initialPrice: number | null;
  unitPrice: number | null;
  quantityPerPack: number;
  showUnitPrice: boolean;
}) {
  const discount = getDiscount(price, initialPrice);

  return (
    <section className="price-block" aria-labelledby="price-heading">
      <div className="price-main-row">
        <div>
          <h3 id="price-heading" className="visually-hidden">Prix</h3>
          <p className="product-price">{formatPrice(price)}</p>
          {showUnitPrice && unitPrice !== null && (
            <p className="unit-price">{formatPrice(unitPrice)} / paire · lot de {quantityPerPack}</p>
          )}
        </div>
        {initialPrice !== null && initialPrice > price && (
          <div className="previous-price">
            <del>{formatPrice(initialPrice)}</del>
            {discount !== null && <span>-{discount} %</span>}
          </div>
        )}
      </div>
    </section>
  );
}

function ProductDetails({ product }: { product: MuseumProduct }) {
  return (
    <div className="product-accordions">
      <details className="product-accordion" open>
        <summary>Détails du produit</summary>
        <dl className="product-spec-list">
          {product.specs.map((spec) => (
            <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>
          ))}
        </dl>
        {product.extras.components.length > 0 && (
          <ul className="detailed-components">
            {product.extras.components.map((component) => (
              <li key={component.title}><strong>{component.title}</strong><p>{component.value}</p></li>
            ))}
          </ul>
        )}
      </details>
      <details className="product-accordion">
        <summary>Entretien</summary>
        {product.care.length > 0 ? (
          <ul className="plain-list">{product.care.map((instruction) => <li key={instruction}>{instruction}</li>)}</ul>
        ) : (
          <p className="accordion-empty">Aucune consigne d’entretien n’est renseignée dans la fiche source.</p>
        )}
      </details>
      <details className="product-accordion">
        <summary>Tests réalisés</summary>
        <p>{product.labTests || 'Aucun test de laboratoire n’est renseigné dans la fiche source.'}</p>
      </details>
    </div>
  );
}

function RelatedProducts({
  products,
  onSelect,
}: {
  products: MuseumProduct[];
  onSelect: (id: string) => void;
}) {
  if (products.length === 0) return null;

  return (
    <section className="related-products" aria-labelledby="related-products-title">
      <h3 id="related-products-title">Vous aimerez aussi</h3>
      <div className="related-product-list">
        {products.map((product) => (
          <button
            className="related-product"
            key={product.id}
            type="button"
            onClick={() => onSelect(product.id)}
          >
            <img src={product.images[0]} alt="" loading="lazy" />
            <span><strong>{product.name}</strong><small>{formatPrice(product.sizes[0].price)}</small></span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}
