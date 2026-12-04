import type { KeyboardEvent } from 'react';
import type { KeynoteDriveMode } from '../../data/keynote';

interface DriveModesProps<Id extends string> {
  label: string;
  modes: readonly KeynoteDriveMode<Id>[];
  selectedMode: Id;
  onSelect: (id: Id) => void;
}

export function DriveModes<Id extends string>({
  label,
  modes,
  selectedMode,
  onSelect,
}: DriveModesProps<Id>) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
    if (!(event.target instanceof HTMLButtonElement)) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
    const index = buttons.indexOf(event.target);
    if (index < 0 || buttons.length === 0) return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    const nextButton = buttons[(index + direction + buttons.length) % buttons.length];
    nextButton.focus();
    const nextMode = modes.find((mode) => mode.id === nextButton.dataset.mode);
    if (nextMode) onSelect(nextMode.id);
  };

  return (
    <div className="keynote-mode-control">
      <span className="keynote-sub-label">{label}</span>
      <div
        className="keynote-mode-options"
        role="radiogroup"
        aria-label={label}
        onKeyDown={handleKeyDown}
      >
        {modes.map((mode) => (
          <button
            className={`keynote-mode-option${selectedMode === mode.id ? ' is-selected' : ''}`}
            data-mode={mode.id}
            key={mode.id}
            type="button"
            role="radio"
            aria-checked={selectedMode === mode.id}
            onClick={() => onSelect(mode.id)}
          >
            {mode.label}
          </button>
        ))}
      </div>
    </div>
  );
}
