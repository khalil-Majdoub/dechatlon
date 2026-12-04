import { CSSProperties, ReactNode, useEffect, useRef } from 'react';
import { animate, inView } from 'motion';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  style?: CSSProperties;
}

export function Reveal({ children, className = '', delay = 0, y = 18, style }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      element.style.opacity = '1';
      return undefined;
    }

    element.style.opacity = '0';
    const stop = inView(
      element,
      () => {
        animate(
          element,
          { opacity: [0, 1], y: [y, 0] },
          { duration: 0.62, delay: delay / 1000, easing: [0.2, 0.65, 0.3, 1] as [number, number, number, number] }
        );
      },
      { amount: 0.15 }
    );

    return stop;
  }, [delay, y]);

  return (
    <div
      ref={ref}
      className={className}
      style={{ opacity: 0, willChange: 'transform, opacity', ...style }}
    >
      {children}
    </div>
  );
}