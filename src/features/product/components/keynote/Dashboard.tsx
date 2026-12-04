import type { KeynoteMetric } from '../../data/keynote';
import { VisionBadge } from './VisionBadge';

export function Dashboard({
  metrics,
  title,
}: {
  metrics: KeynoteMetric[];
  title: string;
}) {
  return (
    <section className="keynote-card keynote-dashboard" aria-labelledby="keynote-dashboard-title" aria-live="polite">
      <div className="keynote-section-heading">
        <div>
          <p className="keynote-overline">Télémétrie de démonstration</p>
          <h3 id="keynote-dashboard-title">{title}</h3>
        </div>
        <VisionBadge />
      </div>
      <div className="keynote-gauges">
        {metrics.map((metric) => {
          const circumference = 2 * Math.PI * 33;
          const progress = circumference * (1 - metric.progress / 100);
          return (
            <div className="keynote-gauge" key={metric.label}>
              <svg viewBox="0 0 80 80" role="img" aria-label={`${metric.label}: ${metric.value} ${metric.unit}`}>
                <circle className="keynote-gauge-track" cx="40" cy="40" r="33" />
                <circle
                  className="keynote-gauge-progress"
                  cx="40"
                  cy="40"
                  r="33"
                  style={{
                    strokeDasharray: circumference,
                    strokeDashoffset: progress,
                  }}
                />
                <text x="40" y="43" textAnchor="middle">{metric.value}</text>
                <text className="keynote-gauge-unit" x="40" y="54" textAnchor="middle">{metric.unit}</text>
              </svg>
              <span>{metric.label}</span>
            </div>
          );
        })}
      </div>
      <p className="keynote-disclaimer">Valeurs de démonstration imaginées, non issues de mesures réelles.</p>
    </section>
  );
}
