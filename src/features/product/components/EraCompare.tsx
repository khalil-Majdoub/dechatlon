import type { Era } from '../data/timeline';

interface EraCompareProps {
  eras: Era[];
  currentYear: Era['year'];
}

function formatWeight(weightGrams: number): string {
  if (weightGrams >= 1000) {
    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(weightGrams / 1000)} kg`;
  }
  return `${weightGrams} g`;
}

function formatCo2(co2Kg: number | null): string {
  if (co2Kg === null) return 'Non renseigné';
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(co2Kg)} kg`;
}

export function EraCompare({ eras, currentYear }: EraCompareProps) {
  const maxWeight = Math.max(...eras.map((era) => era.weightGrams));
  const maxCo2 = Math.max(0, ...eras.map((era) => era.co2Kg ?? 0));

  return (
    <div className="era-comparison-bars" aria-label="Comparaison du poids et de l’impact carbone">
      <MetricBars
        eras={eras}
        currentYear={currentYear}
        title="Poids"
        valueFor={(era) => era.weightGrams}
        maxValue={maxWeight}
        formatValue={(era) => formatWeight(era.weightGrams)}
      />
      <MetricBars
        eras={eras}
        currentYear={currentYear}
        title="Impact carbone"
        valueFor={(era) => era.co2Kg}
        maxValue={maxCo2}
        formatValue={(era) => formatCo2(era.co2Kg)}
      />
    </div>
  );
}

function MetricBars({
  eras,
  currentYear,
  title,
  valueFor,
  maxValue,
  formatValue,
}: {
  eras: Era[];
  currentYear: Era['year'];
  title: string;
  valueFor: (era: Era) => number | null;
  maxValue: number;
  formatValue: (era: Era) => string;
}) {
  return (
    <section className="era-metric-bars" aria-label={`${title} par époque`}>
      <h4>{title}</h4>
      {eras.map((era) => {
        const value = valueFor(era);
        const width = value === null || maxValue <= 0 ? 0 : (value / maxValue) * 100;
        return (
          <div
            className={`era-metric-row${era.year === currentYear ? ' is-current' : ''}${value === null ? ' is-unavailable' : ''}`}
            key={era.year}
          >
            <span className="era-metric-year">{era.year}</span>
            <span className="era-metric-track" aria-hidden="true">
              <span style={{ width: `${width}%` }} />
            </span>
            <strong>{formatValue(era)}</strong>
          </div>
        );
      })}
    </section>
  );
}
