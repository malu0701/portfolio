import React from 'react';
import './MaterialStar.css';

const sheetWidth = 752;
const sheetHeight = 1200;
const starCrops = {
  frosted: [15, 170, 240],
  quicksand: [250, 161, 240],
  cathode: [488, 169, 240],
  titanium: [36, 483, 240],
  clay: [258, 483, 240],
  aurora: [486, 475, 240],
  sunset: [33, 802, 240],
  jelly: [268, 807, 236],
  toon: [485, 803, 240],
};

export default function MaterialStar({ variant = 'aurora', className = '' }) {
  const [left, top, cropSize] = starCrops[variant] ?? starCrops.aurora;
  // Background percentages use the distance between the image and tile edges.
  const x = 100 * left / (sheetWidth - cropSize);
  const y = 100 * top / (sheetHeight - cropSize);

  return (
    <span
      className={`material-star ${className}`.trim()}
      aria-hidden="true"
      style={{
        backgroundSize: `${100 * sheetWidth / cropSize}% auto`,
        backgroundPosition: `${x}% ${y}%`,
      }}
    />
  );
}
