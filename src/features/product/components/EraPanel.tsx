import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Era } from '../data/timeline';
import { getEraStatusLabel } from '../data/timeline';
import type { MuseumProduct } from './museumProducts';
import { EraCompare } from './EraCompare';
import { requestProductVision, type VisionProfile } from '../services/visionService';

interface EraPanelProps {
  product: MuseumProduct;
  eras: Era[];
  era: Era;
  previousEra: Era | null;
  simpleMode: boolean;
}

function usePrefersReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  return reducedMotion;
}

function useAnimatedNumber(target: number, reducedMotion: boolean, precision: number): number {
  const [value, setValue] = useState(target);
  const previous = useRef(target);

  useEffect(() => {
    const startValue = previous.current;
    previous.current = target;
    if (reducedMotion) {
      setValue(target);
      return undefined;
    }

    let frame = 0;
    let startTime: number | null = null;
    const animate = (time: number) => {
      if (startTime === null) startTime = time;
      const progress = Math.min((time - startTime) / 600, 1);
      const eased = 1 - (1 - progress) ** 3;
      const current = startValue + (target - startValue) * eased;
      setValue(Math.round(current * precision) / precision);
      if (progress < 1) frame = window.requestAnimationFrame(animate);
    };
    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [precision, reducedMotion, target]);

  return value;
}

function formatWeight(weightGrams: number): string {
  if (weightGrams >= 1000) {
    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(weightGrams / 1000)} kg`;
  }
  return `${weightGrams} g`;
}

function formatCo2(co2Kg: number): string {
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(co2Kg)} kg CO2e`;
}

function AnimatedMetric({
  value,
  reducedMotion,
  format,
  precision = 1,
}: {
  value: number;
  reducedMotion: boolean;
  format: (value: number) => string;
  precision?: number;
}) {
  const animatedValue = useAnimatedNumber(value, reducedMotion, precision);
  return <>{format(animatedValue)}</>;
}

function getStaticVision(product: MuseumProduct, profile: VisionProfile): string {
  if (product.kind === 'everyday') {
    return profile === 'beginner'
      ? 'Une maille douce en fibres biosourcées épouse le pied et renforce les zones de contact. Les zones usées se réparent avec un fil remplaçable.'
      : 'Une maille technique à zones modulaires optimise le maintien sans superflu. Des renforts remplaçables et une fibre recyclable prolongent chaque cycle sportif.';
  }
  return profile === 'beginner'
    ? 'Un gravel stable et facile à régler s’adapte aux sorties du quotidien comme aux premières aventures. Ses pièces standardisées se remplacent facilement dans un atelier.'
    : 'Un cadre léger en matière recyclée s’associe à des modules de transmission et de freinage remplaçables. Un diagnostic d’usure guide l’entretien et la seconde vie du vélo.';
}

function ComparisonTable({
  eras,
  currentYear,
}: {
  eras: Era[];
  currentYear: Era['year'];
}) {
  return (
    <div className="era-table-wrap">
      <table className="era-comparison-table">
        <caption>Comparaison des époques — archives et visions signalées comme illustratives</caption>
        <thead>
          <tr>
            <th scope="col">Indicateur</th>
            {eras.map((era) => (
              <th className={era.year === currentYear ? 'is-current' : ''} scope="col" key={era.year}>
                <span>{era.year}</span>
                <small>{getEraStatusLabel(era)}</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Poids</th>
            {eras.map((era) => <td key={era.year}>{formatWeight(era.weightGrams)}</td>)}
          </tr>
          <tr>
            <th scope="row">Impact carbone</th>
            {eras.map((era) => <td key={era.year}>{era.co2Kg === null ? 'Non renseigné' : formatCo2(era.co2Kg)}</td>)}
          </tr>
          <tr>
            <th scope="row">Durée de vie / garantie</th>
            {eras.map((era) => <td key={era.year}>{era.lifespan}</td>)}
          </tr>
          <tr>
            <th scope="row">Réparabilité</th>
            {eras.map((era) => (
              <td key={era.year}>{era.repairability === null ? 'Non renseignée' : `${era.repairability} / 5`}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export function EraPanel({ product, eras, era, previousEra, simpleMode }: EraPanelProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [profile, setProfile] = useState<VisionProfile>('beginner');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedVision, setGeneratedVision] = useState('');
  const [visionMessage, setVisionMessage] = useState('');
  const [visionSource, setVisionSource] = useState<'generated' | 'fallback' | null>(null);

  const selectProfile = (nextProfile: VisionProfile) => {
    setProfile(nextProfile);
    setGeneratedVision('');
    setVisionMessage('');
    setVisionSource(null);
  };

  const handleProfileKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const nextProfile = profile === 'beginner' ? 'expert' : 'beginner';
    selectProfile(nextProfile);
    event.currentTarget
      .querySelector<HTMLButtonElement>(`[data-profile="${nextProfile}"]`)
      ?.focus();
  };

  const imagineVersion = async () => {
    setIsLoading(true);
    setVisionMessage('');
    try {
      const result = await requestProductVision({
        productName: product.name,
        kind: product.kind,
        profile,
      });
      setGeneratedVision(result.description);
      setVisionSource('generated');
      setVisionMessage('Projection générée par le service serveur.');
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Erreur serveur inconnue.';
      setGeneratedVision(getStaticVision(product, profile));
      setVisionSource('fallback');
      setVisionMessage(`Service indisponible (${reason}) — texte de vision illustratif affiché.`);
    } finally {
      setIsLoading(false);
    }
  };

  if (simpleMode) {
    return (
      <section className="era-panel era-panel-simple" aria-labelledby="era-simple-title" aria-live="polite">
        <div className="era-panel-simple-heading">
          <h3 id="era-simple-title">Évolution du produit</h3>
          <span className={`era-status-badge is-${era.kind}`}>{getEraStatusLabel(era)}</span>
        </div>
        <ComparisonTable eras={eras} currentYear={era.year} />
      </section>
    );
  }

  const previousFeatures = new Set(previousEra?.features ?? []);
  const animatedCo2 = era.co2Kg ?? 0;
  const repairabilityLabel = era.repairability === null
    ? 'Non renseignée'
    : `${era.repairability} / 5`;
  const repairability = era.repairability;

  return (
    <section className="era-panel" aria-labelledby="era-panel-title" aria-live="polite">
      <div className="era-panel-heading">
        <div className="era-panel-heading-copy">
          <span className={`era-status-badge is-${era.kind}`}>{getEraStatusLabel(era)}</span>
          <p className="era-panel-year">{era.year}</p>
          <h3 id="era-panel-title">{era.label}</h3>
          <p className="era-panel-story">{era.story}</p>
        </div>
        <p className="era-kind-note">
          {product.kind === 'everyday'
            ? 'Matière · résistance · durée'
            : 'Cadre · transmission · entretien'}
        </p>
      </div>

      <EraCompare eras={eras} currentYear={era.year} />

      <dl className="era-facts">
        <div>
          <dt>Poids</dt>
          <dd><AnimatedMetric value={era.weightGrams} reducedMotion={reducedMotion} format={formatWeight} /></dd>
        </div>
        <div>
          <dt>Impact carbone</dt>
          <dd>
            {era.co2Kg === null
              ? 'Non renseigné'
              : <AnimatedMetric value={animatedCo2} reducedMotion={reducedMotion} format={formatCo2} precision={100} />}
          </dd>
        </div>
        <div><dt>Durée de vie / garantie</dt><dd>{era.lifespan}</dd></div>
        <div>
          <dt>Réparabilité</dt>
          <dd>
            <span className="repairability-value">{repairabilityLabel}</span>
            {repairability !== null && (
              <span className="repairability-dots" aria-hidden="true">
                {Array.from({ length: 5 }, (_, index) => (
                  <span className={index < repairability ? 'is-filled' : ''} key={index} />
                ))}
              </span>
            )}
          </dd>
        </div>
        <div className="era-materials">
          <dt>Matières</dt>
          <dd>{era.materials.join(' · ')}</dd>
        </div>
      </dl>

      <div className="era-features">
        <h4>Ce qui change</h4>
        <ul>
          {era.features.map((feature) => {
            const isNew = previousEra !== null && !previousFeatures.has(feature);
            return (
              <li key={feature}>
                {isNew ? <strong>{feature} <span>(nouveau)</span></strong> : feature}
              </li>
            );
          })}
        </ul>
      </div>

      {era.year === 2046 && (
        <div className="vision-generator">
          <h4>Projetez votre pratique en 2046</h4>
          <div
            className="vision-profile-options"
            role="radiogroup"
            aria-label="Profil pour la projection"
            onKeyDown={handleProfileKeyDown}
          >
            {([
              ['beginner', 'Débutant'],
              ['expert', 'Expert'],
            ] as const).map(([id, label]) => (
              <button
                className={`vision-profile-option${profile === id ? ' is-selected' : ''}`}
                data-profile={id}
                key={id}
                type="button"
                role="radio"
                aria-checked={profile === id}
                disabled={isLoading}
                onClick={() => selectProfile(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            className="vision-generate-button"
            type="button"
            disabled={isLoading}
            onClick={imagineVersion}
          >
            {isLoading ? 'Une idée se dessine…' : 'Imaginer ma version'}
          </button>
          {visionMessage && (
            <p className="vision-status" role="status" aria-live="polite">{visionMessage}</p>
          )}
          {generatedVision && (
            <blockquote className={`vision-result is-${visionSource}`}>
              {generatedVision}
            </blockquote>
          )}
        </div>
      )}
    </section>
  );
}
