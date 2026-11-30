import React, { useEffect, useRef } from 'react';
import MaterialStar from './MaterialStar';
import './SectionAccent.css';

const materials = {
  intro: ['aurora', 'clay'],
  gallery: ['titanium', 'jelly'],
  contact: ['sunset', 'quicksand'],
};

export default function SectionAccent({ variant = 'intro', className = '' }) {
  const accentRef = useRef(null);
  const kind = Object.hasOwn(materials, variant) ? variant : 'intro';
  const [primary, secondary] = materials[kind];

  useEffect(() => {
    const accent = accentRef.current;
    if (!accent || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { entry.target.dataset.inView = String(entry.isIntersecting); });
    }, { threshold: .1 });
    observer.observe(accent);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={accentRef} className={`section-accent section-accent--${kind} ${className}`.trim()} aria-hidden="true">
      <i className="section-accent-glow" />
      <i className="section-accent-grid" />
      <i className="section-accent-orbit" />
      <MaterialStar variant={primary} className="section-accent-primary" />
      <MaterialStar variant={secondary} className="section-accent-secondary" />
      <svg className="section-accent-spark" viewBox="0 0 24 24" fill="none" focusable="false">
        <path d="M12 1v22M1 12h22M4.3 4.3l15.4 15.4M4.3 19.7 19.7 4.3" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </span>
  );
}
