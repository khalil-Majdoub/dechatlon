import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowDown, Search } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { getProducts } from '../services/productService';
import type { ProductWithDetails } from '../services/productService';
import { ProductGallery } from './ProductGallery';
import { ProductInformation } from './ProductInformation';
import { SportingProfileSelector } from './SportingProfileSelector';
import { SPORTING_PROFILES } from './sportingProfiles';

type CategoryFilter = 'all' | 'running' | 'cycling' | 'outdoor';
type SortOption = 'recommended' | 'price-asc' | 'price-desc';

const CATEGORY_FILTERS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'Tout le sport' },
  { id: 'running', label: 'Course' },
  { id: 'cycling', label: 'Vélo' },
  { id: 'outdoor', label: 'Plein air' },
];

function matchesCategory(product: ProductWithDetails, filter: CategoryFilter): boolean {
  const category = product.category.toLowerCase();
  if (filter === 'all') return true;
  if (filter === 'running') return category.includes('running') || category.includes('trail');
  if (filter === 'cycling') return category.includes('cycling') || category.includes('bike');
  return category.includes('camping') || category.includes('outdoor');
}

function ProductTile({
  product,
  selected,
  onSelect,
}: {
  product: ProductWithDetails;
  selected: boolean;
  onSelect: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <button
      className={`product-tile${selected ? ' is-selected' : ''}`}
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className="tile-image-wrap">
        {product.image_url && !imageFailed ? (
          <img
            src={product.image_url}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="tile-image-fallback" aria-hidden="true">DS</span>
        )}
        {selected && <span className="tile-selected">Sélectionné</span>}
      </span>
      <span className="tile-copy">
        <span className="tile-category">{product.category}</span>
        <span className="tile-name">{product.name}</span>
        <span className="tile-bottom">
          <span className="tile-price">
            {product.price !== null
              ? new Intl.NumberFormat('fr-FR', {
                  style: 'currency',
                  currency: product.currency || 'EUR',
                }).format(product.price)
              : 'Prix indisponible'}
          </span>
          <span className="tile-cta" aria-hidden="true">Voir le produit ↗</span>
        </span>
      </span>
    </button>
  );
}

export function ProductExperience() {
  const { data: products = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts,
  });
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [sort, setSort] = useState<SortOption>('recommended');
  const [search, setSearch] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState(SPORTING_PROFILES[0].id);

  const selectedProduct =
    products.find((product) => product.id === selectedProductId) ?? products[0] ?? null;
  const selectedProfileTitle =
    SPORTING_PROFILES.find((profile) => profile.id === selectedProfile)?.title ?? SPORTING_PROFILES[0].title;
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('fr');
    const matches = products.filter((product) => {
      const matchesSearch =
        !query ||
        `${product.name} ${product.category} ${product.description || ''}`
          .toLocaleLowerCase('fr')
          .includes(query);
      return matchesCategory(product, category) && matchesSearch;
    });
    if (sort === 'price-asc') {
      return matches.sort((a, b) => (a.price ?? Number.MAX_VALUE) - (b.price ?? Number.MAX_VALUE));
    }
    if (sort === 'price-desc') {
      return matches.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    }
    return matches;
  }, [category, products, search, sort]);

  return (
    <>
      <section className="editorial-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> Le bon équipement change tout</span>
          <h1 id="hero-title">Le sport<br />vous va si bien.</h1>
          <p>Des essentiels bien choisis, pour les aventures qui vous ressemblent. À votre rythme, à votre façon.</p>
          <a className="hero-cta" href="#catalog">
            Explorer la sélection
            <ArrowDown size={16} aria-hidden="true" />
          </a>
          <span className="hero-note">Bouger librement, depuis 1976.</span>
        </div>
        <div className="hero-visual">
          <img
            src="https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1600&q=88"
            alt="Coureur profitant d’un sentier en pleine nature"
          />
          <span className="hero-image-label">01 / À chacun son terrain</span>
          <div className="hero-stamp" aria-hidden="true">
            <span>MOVE</span>
            <span>YOUR</span>
            <span>WAY</span>
          </div>
        </div>
        <div className="hero-bottomline">
          <span>Équipement pensé pour la vraie vie.</span>
          <a href="#profile">Commencer par mon profil <span aria-hidden="true">↓</span></a>
        </div>
      </section>

      <main>
        <section className="profile-section section-shell" id="profile" aria-labelledby="profile-title">
          <Reveal className="section-heading">
            <div>
              <span className="eyebrow">01 — Votre pratique</span>
              <h2 id="profile-title">On part d’où ?</h2>
            </div>
            <p>Choisissez ce qui vous ressemble.<br />On adapte les conseils à votre pratique.</p>
          </Reveal>
          <Reveal delay={90}>
            <SportingProfileSelector
              selectedProfile={selectedProfile}
              onSelect={(profile) => setSelectedProfile(profile.id)}
            />
          </Reveal>
        </section>

        <section className="featured-section section-shell" id="featured" aria-label="Produit sélectionné">
          <div className="featured-section-heading">
            <span className="eyebrow">02 — Bien choisi, bien équipé</span>
            <span className="featured-count">{products.length.toString().padStart(2, '0')} essentiels</span>
          </div>

          {isLoading && (
            <div className="featured-loading" role="status" aria-label="Chargement des produits">
              <div className="loading-image" />
              <div className="loading-copy"><span /><span /><span /></div>
            </div>
          )}

          {isError && (
            <div className="state-message error-state" role="alert">
              <span className="eyebrow">Un petit contretemps</span>
              <h2>La sélection ne s’affiche pas.</h2>
              <p>{error instanceof Error ? error.message : 'Une erreur inattendue est survenue.'}</p>
              <button className="text-button" type="button" onClick={() => void refetch()}>
                Réessayer <span aria-hidden="true">↗</span>
              </button>
            </div>
          )}

          {!isLoading && !isError && !selectedProduct && (
            <div className="state-message empty-state" role="status">
              <span className="eyebrow">Sélection en préparation</span>
              <h2>De belles choses arrivent.</h2>
              <p>Il n’y a pas encore de produit à présenter. Revenez bientôt découvrir nos essentiels.</p>
            </div>
          )}

          {!isLoading && !isError && selectedProduct && (
            <Reveal className="featured-product">
              <ProductGallery key={selectedProduct.id} product={selectedProduct} />
              <ProductInformation
                product={selectedProduct}
                selectedProfile={selectedProfile}
                selectedProfileTitle={selectedProfileTitle}
              />
            </Reveal>
          )}
        </section>

        <section className="catalog-section" id="catalog" aria-labelledby="catalog-title">
          <div className="section-shell">
            <Reveal className="catalog-heading">
              <div>
                <span className="eyebrow">03 — La sélection</span>
                <h2 id="catalog-title">Les essentiels<br />du mouvement.</h2>
              </div>
              <p>Du premier pas à la grande échappée, trouvez le compagnon de votre prochaine aventure.</p>
            </Reveal>

            <div className="catalog-controls">
              <div className="category-tabs" role="group" aria-label="Filtrer par sport">
                {CATEGORY_FILTERS.map((filter) => (
                  <button
                    className={`category-tab${category === filter.id ? ' is-active' : ''}`}
                    key={filter.id}
                    type="button"
                    aria-pressed={category === filter.id}
                    onClick={() => setCategory(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
              <label className="search-field">
                <Search size={16} aria-hidden="true" />
                <span className="visually-hidden">Rechercher un produit</span>
                <input
                  type="search"
                  placeholder="Un produit, un sport…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>
              <label className="sort-field">
                <span className="visually-hidden">Trier les produits</span>
                <select value={sort} onChange={(event) => setSort(event.target.value as SortOption)}>
                  <option value="recommended">Notre sélection</option>
                  <option value="price-asc">Prix croissant</option>
                  <option value="price-desc">Prix décroissant</option>
                </select>
                <span className="select-chevron" aria-hidden="true">⌄</span>
              </label>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="product-grid">
                {filteredProducts.map((product, index) => (
                  <Reveal key={product.id} delay={index * 55}>
                    <ProductTile
                      product={product}
                      selected={selectedProduct?.id === product.id}
                      onSelect={() => {
                        setSelectedProductId(product.id);
                        document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                    />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="catalog-empty" role="status">
                <span className="eyebrow">Aucun résultat</span>
                <p>Essayez un autre mot ou une autre pratique.</p>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('all');
                  }}
                >
                  Réinitialiser les filtres <span aria-hidden="true">↗</span>
                </button>
              </div>
            )}
            <p className="catalog-result-count">
              {filteredProducts.length} {filteredProducts.length > 1 ? 'produits' : 'produit'}
            </p>
          </div>
        </section>
      </main>

      <section className="closing-note" id="esprit" aria-label="Notre philosophie">
        <Reveal>
          <span className="eyebrow">Le sport, c’est pour tout le monde.</span>
          <p>Le plus important, c’est de <em>commencer.</em></p>
        </Reveal>
        <span className="closing-mark" aria-hidden="true">D.</span>
      </section>
    </>
  );
}
