import { useEffect, useState } from 'react';
import type { ProductKind } from '../../services/productAdapter';
import { VisionBadge } from './VisionBadge';

export interface KeynoteConfiguration {
  tint: string;
  price: number;
  summary: string;
}

interface ConfiguratorProps {
  kind: ProductKind;
  basePrice: number;
  onConfigurationChange: (configuration: KeynoteConfiguration) => void;
}

const COLORS = [
  { label: 'Bleu glacier', value: '#76cbea' },
  { label: 'Corail solaire', value: '#ed8b72' },
  { label: 'Vert sauge', value: '#8fc5a6' },
];

export function Configurator({ kind, basePrice, onConfigurationChange }: ConfiguratorProps) {
  const [color, setColor] = useState(COLORS[0].value);
  const [sport, setSport] = useState('Tennis');
  const [cushion, setCushion] = useState(2);
  const [packCount, setPackCount] = useState(1);
  const [frameSize, setFrameSize] = useState('M');
  const [batteryPack, setBatteryPack] = useState('Standard');

  const adjustment = kind === 'everyday'
    ? (cushion - 1) * 0.5
    : batteryPack === 'Grande capacité' ? 199 : batteryPack === 'Ultra' ? 349 : 0;
  const price = (basePrice + adjustment) * (kind === 'everyday' ? packCount : 1);
  const summary = kind === 'everyday'
    ? `${sport} · amorti ${cushion}/3 · ${packCount} lot${packCount > 1 ? 's' : ''}`
    : `Cadre ${frameSize} · batterie ${batteryPack}`;

  useEffect(() => {
    onConfigurationChange({ tint: color, price, summary });
  }, [color, onConfigurationChange, price, summary]);

  return (
    <section className="keynote-card keynote-configurator" aria-labelledby="keynote-configurator-title">
      <div className="keynote-section-heading">
        <div>
          <p className="keynote-overline">À votre mesure</p>
          <h3 id="keynote-configurator-title">Configurateur</h3>
        </div>
        <VisionBadge />
      </div>

      <label className="keynote-field">
        <span>Couleur</span>
        <select value={color} onChange={(event) => setColor(event.target.value)}>
          {COLORS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>

      {kind === 'everyday' ? (
        <>
          <label className="keynote-field">
            <span>Pratique</span>
            <select value={sport} onChange={(event) => setSport(event.target.value)}>
              <option>Running</option>
              <option>Tennis</option>
              <option>Trail</option>
            </select>
          </label>
          <label className="keynote-field">
            <span>Amorti · niveau {cushion} / 3</span>
            <input
              type="range"
              min="1"
              max="3"
              step="1"
              value={cushion}
              aria-label={`Niveau d’amorti ${cushion} sur 3`}
              onChange={(event) => setCushion(Number(event.target.value))}
            />
          </label>
          <label className="keynote-field">
            <span>Lots de 3 paires</span>
            <select value={packCount} onChange={(event) => setPackCount(Number(event.target.value))}>
              <option value={1}>1 lot</option>
              <option value={2}>2 lots</option>
              <option value={3}>3 lots</option>
            </select>
          </label>
        </>
      ) : (
        <>
          <label className="keynote-field">
            <span>Taille du cadre</span>
            <select value={frameSize} onChange={(event) => setFrameSize(event.target.value)}>
              <option>XS</option>
              <option>S</option>
              <option>M</option>
              <option>L</option>
              <option>XL</option>
              <option>XXL</option>
            </select>
          </label>
          <label className="keynote-field">
            <span>Pack batterie</span>
            <select value={batteryPack} onChange={(event) => setBatteryPack(event.target.value)}>
              <option>Standard</option>
              <option>Grande capacité</option>
              <option>Ultra</option>
            </select>
          </label>
        </>
      )}

      <div className="keynote-config-summary" aria-live="polite">
        <span>{summary}</span>
        <strong>{new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price)}</strong>
      </div>
      <p className="keynote-disclaimer">Prix simulé à partir du tarif actuel, options futures imaginées.</p>
    </section>
  );
}
