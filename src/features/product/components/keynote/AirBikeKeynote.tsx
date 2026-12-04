import { useCallback, useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Era } from '../../data/timeline';
import { BIKE_DRIVE_MODES, BIKE_RELEASE_NOTES, KEYNOTE_RESERVATIONS, type BikeDriveModeId } from '../../data/keynote';
import type { MuseumProduct } from '../museumProducts';
import { MuseumStage } from '../MuseumStage';
import { Configurator, type KeynoteConfiguration } from './Configurator';
import { Dashboard } from './Dashboard';
import { DriveModes } from './DriveModes';
import { PreorderBlock } from './PreorderBlock';
import { ReleaseNotes } from './ReleaseNotes';
import { VisionBadge } from './VisionBadge';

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

export function AirBikeKeynote({
  product,
  futureEra,
}: {
  product: MuseumProduct;
  futureEra: Era;
}) {
  const basePrice = product.sizes[0]?.price;
  if (basePrice === undefined) throw new RangeError(`Product ${product.id} has no starting price.`);
  const reducedMotion = usePrefersReducedMotion();
  const [mode, setMode] = useState<BikeDriveModeId>('ground');
  const [isAirborne, setIsAirborne] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    const takeOffTimer = window.setTimeout(() => {
      setMode('air');
      setIsAirborne(true);
    }, 600);
    const landTimer = window.setTimeout(() => {
      setIsAirborne(false);
      setMode('ground');
    }, 4600);
    return () => {
      window.clearTimeout(takeOffTimer);
      window.clearTimeout(landTimer);
    };
  }, [reducedMotion]);
  const [configuration, setConfiguration] = useState<KeynoteConfiguration>({
    tint: '#76cbea',
    price: basePrice,
    summary: 'Cadre M · batterie Standard',
  });
  const selectedMode = BIKE_DRIVE_MODES.find((item) => item.id === mode);
  const onConfigurationChange = useCallback((next: KeynoteConfiguration) => {
    setConfiguration(next);
  }, []);

  if (!selectedMode) {
    throw new RangeError(`Unknown bike drive mode: ${mode}.`);
  }

  const chooseMode = (nextMode: BikeDriveModeId) => {
    setMode(nextMode);
    setIsAirborne(nextMode === 'air');
  };
  const takeOff = () => {
    setMode('air');
    setIsAirborne(true);
  };
  const land = () => {
    setIsAirborne(false);
    setMode('ground');
  };
  const stageStyle = { '--keynote-accent': selectedMode.accent } as CSSProperties;

  return (
    <div className="keynote-experience-grid">
      <div className="keynote-visual-column">
        <div className="keynote-stage-shell keynote-air-stage" style={stageStyle}>
          <div className="keynote-stage-note">
            <VisionBadge />
            <span>Vol et propulsion entièrement imaginés</span>
          </div>
          <div className={`keynote-stage-wrap${isAirborne ? ' is-airborne' : ''}`}>
            <MuseumStage
              accent={selectedMode.accent}
              era={futureEra}
              kind="technical"
              images={product.images}
              label={product.name}
              tint={configuration.tint}
              lift={isAirborne ? 1.2 : 0}
              glow={isAirborne ? 1.6 : 1}
            />
            {isAirborne && !reducedMotion && (
              <span className="keynote-flight-status" role="status" aria-live="polite">
                Vol de démonstration · altitude cible 1,2 m
              </span>
            )}
          </div>
          <div className="keynote-flight-actions">
            <button type="button" disabled={isAirborne} onClick={takeOff}>Décoller</button>
            <button type="button" disabled={!isAirborne} onClick={land}>Atterrir</button>
          </div>
          {reducedMotion && (
            <p className="keynote-disclaimer" role="status">
              Mouvement réduit activé : la position Air reste fixe, sans animation.
            </p>
          )}
        </div>

        <div className="keynote-air-callout" aria-live="polite">
          <VisionBadge />
          <p>
            {isAirborne
              ? 'Mode Air sélectionné : représentation statique ou lévitation animée selon vos préférences de mouvement.'
              : 'Le vélo reste au sol jusqu’à la sélection du mode Air.'}
          </p>
        </div>
      </div>

      <div className="keynote-content-column">
        <DriveModes
          label="Modes de conduite · vision imaginée"
          modes={BIKE_DRIVE_MODES}
          selectedMode={mode}
          onSelect={chooseMode}
        />
        <Dashboard metrics={selectedMode.metrics} title="Vitesse · altitude · batterie · autonomie" />
        <p className="keynote-config-live" aria-live="polite">
          {isAirborne ? 'Altitude simulée : 1,2 m · ' : 'Au sol · '}
          Configuration : {configuration.summary}
        </p>
        <Configurator
          kind="technical"
          basePrice={basePrice}
          onConfigurationChange={onConfigurationChange}
        />
        <p className="keynote-config-live" aria-live="polite">
          Tarif simulé : {new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR',
          }).format(configuration.price)}
        </p>
        <ReleaseNotes notes={BIKE_RELEASE_NOTES} />
        <PreorderBlock
          productName={product.name}
          reservations={KEYNOTE_RESERVATIONS.bike}
          sparePartsUrl={product.extras.sparePartsUrl}
        />
      </div>
    </div>
  );
}
