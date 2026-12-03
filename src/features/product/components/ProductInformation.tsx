import { useState } from 'react';
import { ArrowUpRight, Check, Leaf, ShieldCheck, Wrench } from 'lucide-react';
import type { Json } from '@/lib/supabase/types';
import { Tooltip } from '@/components/ui/Tooltip';
import type { ProductWithDetails } from '../services/productService';

type ProductTab = 'overview' | 'details' | 'impact';

interface ProductInformationProps {
  product: ProductWithDetails;
  selectedProfile: string;
  selectedProfileTitle: string;
}

function formatValue(value: Json): string {
  if (typeof value === 'boolean') return value ? 'Oui' : 'Non';
  if (typeof value === 'object' && value !== null) return JSON.stringify(value);
  return String(value);
}

function formatLabel(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getEntries(value: Json | null): [string, Json][] {
  if (!value || Array.isArray(value) || typeof value !== 'object') return [];
  return Object.entries(value).filter((entry): entry is [string, Json] => entry[1] !== undefined);
}

export function ProductInformation({
  product,
  selectedProfile,
  selectedProfileTitle,
}: ProductInformationProps) {
  const [activeTab, setActiveTab] = useState<ProductTab>('overview');
  const tailoredDescription = product.smart_descriptions?.find(
    (description) => description.profile === selectedProfile
  )?.description;
  const specificationEntries = getEntries(product.specifications);
  const technicalEntries = getEntries(product.technical_data);

  return (
    <section className="product-information" aria-label="Informations produit">
      <div className="product-kicker">
        <span className="product-category">{product.category}</span>
        <span className="profile-reference">Profil · {selectedProfileTitle}</span>
      </div>
      <h2 className="product-name">{product.name}</h2>
      <div className="product-price-row">
        <p className="product-price">
          {product.price !== null
            ? new Intl.NumberFormat('fr-FR', {
                style: 'currency',
                currency: product.currency || 'EUR',
              }).format(product.price)
            : 'Prix indisponible'}
        </p>
        <span className="price-note">Prix affiché <Tooltip id="price-tooltip">Prix et disponibilité susceptibles de varier selon les magasins.</Tooltip></span>
      </div>

      <div className="product-tabs" role="tablist" aria-label="Informations sur le produit">
        <button
          className={`product-tab${activeTab === 'overview' ? ' is-active' : ''}`}
          id="tab-overview"
          type="button"
          role="tab"
          aria-selected={activeTab === 'overview'}
          aria-controls="product-tab-panel"
          onClick={() => setActiveTab('overview')}
        >
          Le produit
        </button>
        <button
          className={`product-tab${activeTab === 'details' ? ' is-active' : ''}`}
          id="tab-details"
          type="button"
          role="tab"
          aria-selected={activeTab === 'details'}
          aria-controls="product-tab-panel"
          onClick={() => setActiveTab('details')}
        >
          Détails
        </button>
        <button
          className={`product-tab${activeTab === 'impact' ? ' is-active' : ''}`}
          id="tab-impact"
          type="button"
          role="tab"
          aria-selected={activeTab === 'impact'}
          aria-controls="product-tab-panel"
          onClick={() => setActiveTab('impact')}
        >
          Durabilité
        </button>
      </div>

      <div
        className="product-tab-panel"
        id="product-tab-panel"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        key={`${activeTab}-${product.id}`}
      >
        {activeTab === 'overview' && (
          <>
            <p className="product-description">{tailoredDescription || product.description || 'La description de ce produit arrive bientôt.'}</p>
            {tailoredDescription && (
              <p className="tailored-note">
                <Check size={15} aria-hidden="true" />
                Description adaptée à votre profil sportif
              </p>
            )}
          </>
        )}

        {activeTab === 'details' && (
          <div className="specification-list">
            {[...specificationEntries, ...technicalEntries].length > 0 ? (
              [...specificationEntries, ...technicalEntries].map(([key, value]) => (
                <div className="specification-row" key={key}>
                  <span>{formatLabel(key)}</span>
                  <strong>{formatValue(value)}</strong>
                </div>
              ))
            ) : (
              <p className="product-description">Les informations techniques seront bientôt disponibles.</p>
            )}
          </div>
        )}

        {activeTab === 'impact' && (
          <div className="impact-list">
            {[
              { icon: ShieldCheck, title: 'Fait pour durer', text: product.durability_information },
              { icon: Wrench, title: 'Réparable', text: product.repairability_information },
              { icon: Leaf, title: 'Une seconde vie', text: product.second_life_information },
            ].map(({ icon: Icon, title, text }) => (
              <div className="impact-item" key={title}>
                <span className="impact-icon"><Icon size={17} /></span>
                <div>
                  <h3>{title}</h3>
                  <p>{text || 'Plus d’informations à venir.'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <a className="product-link" href="#catalog">
        Voir les autres essentiels
        <ArrowUpRight size={17} aria-hidden="true" />
      </a>
    </section>
  );
}
