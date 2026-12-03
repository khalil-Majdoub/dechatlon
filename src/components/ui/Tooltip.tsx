import { Info } from 'lucide-react';

interface TooltipProps {
  id: string;
  children: string;
}

export function Tooltip({ id, children }: TooltipProps) {
  return (
    <span className="tooltip-root">
      <button className="tooltip-trigger" type="button" aria-label="Plus d’informations" aria-describedby={id}>
        <Info size={14} aria-hidden="true" />
      </button>
      <span className="tooltip-content" id={id} role="tooltip">{children}</span>
    </span>
  );
}
