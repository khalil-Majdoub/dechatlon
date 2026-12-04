import { useEffect, useState } from 'react';
import type { Era } from '../data/timeline';
import { getEraStatusLabel } from '../data/timeline';

interface TimeMachineProps {
  eras: Era[];
  currentIndex: number;
  onSelect: (index: number) => void;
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

function getEraValueText(era: Era): string {
  if (era.kind === 'actuel') return `Année ${era.year}, produit actuel`;
  if (era.kind === 'archive') return `Année ${era.year}, archive illustrative`;
  return `Année ${era.year}, vision 2046 imaginée`;
}

export function TimeMachine({ eras, currentIndex, onSelect }: TimeMachineProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isPaused = isHovered || isFocused;

  useEffect(() => {
    if (!isPlaying || isPaused || reducedMotion) return undefined;
    const timer = window.setInterval(() => {
      onSelect((currentIndex + 1) % eras.length);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [currentIndex, eras.length, isPaused, isPlaying, onSelect, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) setIsPlaying(false);
  }, [reducedMotion]);

  const selectEra = (index: number) => {
    setIsPlaying(false);
    onSelect(index);
  };
  const currentEra = eras[currentIndex];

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
          min={0}
          max={eras.length - 1}
          step={1}
          value={currentIndex}
          aria-valuetext={getEraValueText(currentEra)}
          onChange={(event) => selectEra(Number(event.target.value))}
        />
        <div className="time-machine-years" role="group" aria-label="Choisir une époque">
          {eras.map((era, index) => (
            <button
              className={`time-machine-year${index === currentIndex ? ' is-selected' : ''}`}
              key={era.year}
              type="button"
              aria-pressed={index === currentIndex}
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
          ? `Lecture en cours · ${currentEra.year}`
          : `${currentEra.year} · ${getEraStatusLabel(currentEra)}`}
      </p>
    </section>
  );
}
