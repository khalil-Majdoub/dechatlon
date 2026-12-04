import { useCallback, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Era } from '../../data/timeline';
import { SOCK_DRIVE_MODES, SOCK_RELEASE_NOTES, KEYNOTE_RESERVATIONS, type SockDriveModeId } from '../../data/keynote';
import type { MuseumProduct } from '../museumProducts';
import { MuseumStage } from '../MuseumStage';
import { Configurator, type KeynoteConfiguration } from './Configurator';
import { Dashboard } from './Dashboard';
import { DriveModes } from './DriveModes';
import { PreorderBlock } from './PreorderBlock';
import { ReleaseNotes } from './ReleaseNotes';
import { VisionBadge } from './VisionBadge';

export function SockKeynote({
  product,
  futureEra,
}: {
  product: MuseumProduct;
  futureEra: Era;
}) {
  const basePrice = product.sizes[0]?.price;
  if (basePrice === undefined) throw new RangeError(`Product ${product.id} has no starting price.`);
  const [mode, setMode] = useState<SockDriveModeId>('daily');
  const [updated, setUpdated] = useState(false);
  const [configuration, setConfiguration] = useState<KeynoteConfiguration>({
    tint: '#76cbea',
    price: basePrice,
    summary: 'Tennis · amorti 2/3 · 1 lot',
  });
  const selectedMode = SOCK_DRIVE_MODES.find((item) => item.id === mode);
  const bouclette = product.extras.features.find((feature) => /bouclette/i.test(feature.title));
  const onConfigurationChange = useCallback((next: KeynoteConfiguration) => {
    setConfiguration(next);
  }, []);

  if (!selectedMode) {
    throw new RangeError(`Unknown sock drive mode: ${mode}.`);
  }

  return (
    <div className="keynote-experience-grid">
      <div className="keynote-visual-column">
        <div
          className="keynote-stage-shell"
          style={{ '--keynote-accent': selectedMode.accent } as CSSProperties}
        >
          <div className="keynote-stage-note">
            <VisionBadge />
            <span>Édition logicielle simulée</span>
          </div>
          <div className="keynote-stage-wrap">
            <MuseumStage
              accent={selectedMode.accent}
              era={futureEra}
              kind="everyday"
              images={product.images}
              label={product.name}
              tint={configuration.tint}
              glow={updated ? 1.6 : 1}
            />
            <div className={`sock-update-zones${updated ? ' is-active' : ''}`} aria-hidden="true">
              <span className="sock-zone-heel" />
              <span className="sock-zone-toe" />
              <span className="sock-zone-sole" />
            </div>
          </div>
          <button
            className="sock-update-button"
            type="button"
            aria-pressed={updated}
            onClick={() => setUpdated((current) => !current)}
          >
            {updated ? 'Version 2046 activée' : 'Mettre à jour'}
          </button>
          <p className="keynote-disclaimer">Capteurs et mise à jour logicielle imaginés.</p>
        </div>

        <section className="keynote-card sock-bouclette" aria-labelledby="sock-bouclette-title">
          <div className="keynote-section-heading">
            <div>
              <p className="keynote-overline">Point de départ réel</p>
              <h3 id="sock-bouclette-title">{bouclette?.title ?? 'La bouclette'}</h3>
            </div>
            <span className="keynote-current-badge">Données actuelles · JSON</span>
          </div>
          <p>{bouclette?.value ?? 'La fiche actuelle ne détaille pas cette fonctionnalité.'}</p>
          {updated && (
            <p className="sock-update-status" role="status" aria-live="polite">
              Zones de renfort lumineuses activées : talon, orteils et plante du pied.
            </p>
          )}
        </section>
      </div>

      <div className="keynote-content-column">
        <DriveModes
          label="Modes de pratique · vision imaginée"
          modes={SOCK_DRIVE_MODES}
          selectedMode={mode}
          onSelect={setMode}
        />
        <Dashboard metrics={selectedMode.metrics} title="Confort · résistance · usure" />
        <Configurator
          kind="everyday"
          basePrice={basePrice}
          onConfigurationChange={onConfigurationChange}
        />
        <p className="keynote-config-live" aria-live="polite">
          Configuration : {configuration.summary} · tarif simulé {new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR',
          }).format(configuration.price)}
        </p>
        <ReleaseNotes notes={SOCK_RELEASE_NOTES} />
        <PreorderBlock
          productName={product.name}
          reservations={KEYNOTE_RESERVATIONS.socks}
          sparePartsUrl={product.extras.sparePartsUrl}
        />
      </div>
    </div>
  );
}
