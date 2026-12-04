import { useEffect, useState } from 'react';
import type { Era } from '../data/timeline';
import { getEraStatusLabel } from '../data/timeline';

interface TimeMachineProps {
  eras: Era[];
  year: number;
  onSelectYear: (year: number) => void;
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

function getNearestEraIndex(eras: Era[], year: number): number {
  return eras.reduce(
    (nearest, era, index) =>
      Math.abs(era.year - year) < Math.abs(eras[nearest].year - year) ? index : nearest,
    0
  );
}

function getEraValueText(era: Era, year: number): string {
  if (era.kind === 'actuel') return `Année ${year}, produit actuel`;
  if (era.kind === 'archive') return `Année ${year}, archive illustrative`;
  return `Année ${year}, vision 2046 imaginée`;
}

export function TimeMachine({ eras, year, onSelectYear }: TimeMachineProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isPaused = isHovered || isFocused;

  const firstYear = eras[0].year;
  const lastYear = eras[eras.length - 1].year;
  const currentIndex = getNearestEraIndex(eras, year);
  const currentEra = eras[currentIndex];

  useEffect(() => {
    if (!isPlaying || isPaused || reducedMotion) return undefined;
    const timer = window.setInterval(() => {
      const nextIndex = (currentIndex + 1) % eras.length;
      onSelectYear(eras[nextIndex].year);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [currentIndex, eras, isPaused, isPlaying, onSelectYear, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) setIsPlaying(false);
  }, [reducedMotion]);

  const selectYear = (nextYear: number) => {
    setIsPlaying(false);
    onSelectYear(nextYear);
  };
  const selectEra = (index: number) => {
    setIsPlaying(false);
    onSelectYear(eras[index].year);
  };

  if (!currentEra) return null;

  return (
    <section className="time-machine" aria-labelledby="time-machine-title">
      <div className="time-machine-heading">
        <div>
          <span className="museum-eyebrow"><span /> Archives du mouvement</span>
          <h2 id="time-machine-title">Machine à remonter le temps</h2>
        </div>
        <button
          className="time-machine-play"
          type="button"
          disabled={reducedMotion}
          aria-pressed={isPlaying}
          onClick={() => setIsPlaying((playing) => !playing)}
        >
          {reducedMotion ? 'Lecture désactivée' : isPlaying ? 'Pause' : 'Lecture'}
        </button>
      </div>

      <div
        className="time-machine-track"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setIsFocused(true)}
        onBlurCapture={(event) => {
          const nextTarget = event.relatedTarget;
          if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
            setIsFocused(false);
          }
        }}
      >
        <label className="visually-hidden" htmlFor="era-range">Choisir une année</label>
        <input
          id="era-range"
          className="time-machine-range"
          type="range"
          min={firstYear}
          max={lastYear}
          step={1}
          value={year}
          aria-valuetext={getEraValueText(currentEra, year)}
          onChange={(event) => selectYear(Number(event.target.value))}
        />
        <div className="time-machine-years" role="group" aria-label="Choisir une époque">
          {eras.map((era, index) => (
            <button
              className={`time-machine-year${era.year === currentEra.year ? ' is-selected' : ''}`}
              key={era.year}
              type="button"
              aria-pressed={era.year === currentEra.year}
              aria-label={`${era.year}, ${getEraStatusLabel(era)}`}
              onClick={() => selectEra(index)}
            >
              <strong>{era.year}</strong>
              <span>{era.label}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="time-machine-status" aria-live="polite">
        {isPlaying && !isPaused
          ? `Lecture en cours · ${year}`
          : `${year} · ${getEraStatusLabel(currentEra)}`}
      </p>
    </section>
  );
}