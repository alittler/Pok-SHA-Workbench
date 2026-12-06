import React from 'react';
import { PokemonType, getTypeStyle } from '../lib/typeColors';

interface SpecimenCrestProps {
  shaHex: string;
  crestSeed: number;
  primaryType: PokemonType;
  secondaryType: PokemonType | null;
  shape: string;
  size?: number;
}

export const SpecimenCrest: React.FC<SpecimenCrestProps> = ({
  shaHex,
  crestSeed,
  primaryType,
  secondaryType,
  shape,
  size = 200,
}) => {
  const primary = getTypeStyle(primaryType);
  const secondary = getTypeStyle(secondaryType ?? primaryType);

  const cx = 100;
  const cy = 100;

  // Determine symmetry folds from shape + crestSeed
  const shapeFoldMap: Record<string, number> = {
    Ball: 8,
    Wings: 4,
    Quadruped: 4,
    Upright: 5,
    Serpentine: 6,
    Fish: 6,
    Tentacles: 7,
    Heads: 3,
    Arms: 4,
    Humanoid: 5,
    Bug: 6,
    Blob: 5,
    Legs: 4,
  };
  const baseFolds = shapeFoldMap[shape] ?? (4 + (crestSeed % 5));
  const folds = Math.max(3, Math.min(8, baseFolds));

  // 64 nibbles around outer cryptographic ring
  const nibbles = shaHex.split('').map((ch) => parseInt(ch, 16) || 0);

  // Inner polygon vertices driven by SHA registers
  const innerPoints: string[] = [];
  const midPoints: string[] = [];
  for (let i = 0; i < folds; i++) {
    const angle = (i * 2 * Math.PI) / folds - Math.PI / 2;
    const nVal = nibbles[(i * 3) % nibbles.length];
    const rOuter = 38 + (nVal % 14);
    const rInner = 18 + (nibbles[(i * 5 + 2) % nibbles.length] % 10);

    const x1 = cx + Math.cos(angle) * rOuter;
    const y1 = cy + Math.sin(angle) * rOuter;
    innerPoints.push(`${x1.toFixed(1)},${y1.toFixed(1)}`);

    const midAngle = angle + Math.PI / folds;
    const x2 = cx + Math.cos(midAngle) * rInner;
    const y2 = cy + Math.sin(midAngle) * rInner;
    innerPoints.push(`${x2.toFixed(1)},${y2.toFixed(1)}`);

    const rMid = 52 + (nibbles[(i * 7 + 1) % nibbles.length] % 8);
    midPoints.push(
      `${(cx + Math.cos(angle) * rMid).toFixed(1)},${(cy + Math.sin(angle) * rMid).toFixed(1)}`
    );
  }

  // Orbit nodes
  const orbitNodes = [0, 1, 2, 3].map((idx) => {
    const n = nibbles[(idx * 11 + 4) % nibbles.length];
    const angle = ((n / 16) * 2 * Math.PI) + idx * (Math.PI / 2);
    const radius = 58 + (nibbles[(idx * 7) % nibbles.length] % 6);
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
      r: 2.2 + (n % 3) * 0.7,
    };
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className="shrink-0 select-none"
      role="img"
      aria-label={`Deterministic cryptographic crest for ${primary.label} type specimen`}
    >
      <defs>
        <radialGradient id={`crest-bg-${shaHex.slice(0, 8)}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={primary.hex} stopOpacity="0.14" />
          <stop offset="70%" stopColor={secondary.hex} stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Subtle calibrated field */}
      <circle cx={cx} cy={cy} r="94" fill={`url(#crest-bg-${shaHex.slice(0, 8)})`} />

      {/* Coordinate crosshair axes */}
      <line x1="16" y1={cy} x2="184" y2={cy} stroke="#CBD5E1" strokeWidth="0.75" strokeDasharray="2 3" />
      <line x1={cx} y1="16" x2={cx} y2="184" stroke="#CBD5E1" strokeWidth="0.75" strokeDasharray="2 3" />
      <circle cx={cx} cy={cy} r="62" fill="none" stroke="#E2E8F0" strokeWidth="1" />
      <circle cx={cx} cy={cy} r="34" fill="none" stroke="#E2E8F0" strokeWidth="0.75" />

      {/* 64-segment SHA-256 nibble ring */}
      {nibbles.map((val, idx) => {
        const angle = (idx * 2 * Math.PI) / 64 - Math.PI / 2;
        const rStart = 72;
        const rEnd = 74 + (val / 15) * 14;
        const x1 = cx + Math.cos(angle) * rStart;
        const y1 = cy + Math.sin(angle) * rStart;
        const x2 = cx + Math.cos(angle) * rEnd;
        const y2 = cy + Math.sin(angle) * rEnd;
        const strokeColor = idx % 2 === 0 ? primary.hex : secondary.hex;
        const opacity = 0.25 + (val / 15) * 0.65;
        return (
          <line
            key={idx}
            x1={x1.toFixed(1)}
            y1={y1.toFixed(1)}
            x2={x2.toFixed(1)}
            y2={y2.toFixed(1)}
            stroke={strokeColor}
            strokeWidth={idx % 8 === 0 ? '1.8' : '1.1'}
            strokeOpacity={opacity.toFixed(2)}
            strokeLinecap="round"
          />
        );
      })}

      {/* Outer taxonomic hull */}
      <polygon
        points={midPoints.join(' ')}
        fill={secondary.hex}
        fillOpacity="0.08"
        stroke={secondary.hex}
        strokeWidth="1.1"
        strokeDasharray="3 2"
      />

      {/* Primary morphological star/hull */}
      <polygon
        points={innerPoints.join(' ')}
        fill={primary.hex}
        fillOpacity="0.2"
        stroke={primary.hex}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />

      {/* Radial spoke lines */}
      {midPoints.map((pt, idx) => {
        const [px, py] = pt.split(',');
        return (
          <line
            key={idx}
            x1={cx}
            y1={cy}
            x2={px}
            y2={py}
            stroke={primary.hex}
            strokeWidth="0.75"
            strokeOpacity="0.35"
          />
        );
      })}

      {/* Orbiting register nodes */}
      {orbitNodes.map((node, idx) => (
        <circle
          key={idx}
          cx={node.x.toFixed(1)}
          cy={node.y.toFixed(1)}
          r={node.r.toFixed(1)}
          fill={idx % 2 === 0 ? primary.hex : secondary.hex}
          stroke="#FFFFFF"
          strokeWidth="1"
        />
      ))}

      {/* Core specimen nucleus */}
      <circle cx={cx} cy={cy} r="9" fill="#FFFFFF" stroke={primary.hex} strokeWidth="2" />
      <circle cx={cx} cy={cy} r="4" fill={secondary.hex} />
    </svg>
  );
};
