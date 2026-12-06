import React from 'react';
import { PokemonType, getTypeStyle } from '../lib/typeColors';

interface PixelSpriteProps {
  shaBytes: Uint8Array;
  primaryType: PokemonType;
  secondaryType: PokemonType | null;
  shape: string;
  shiny?: boolean;
  variantChar?: string | null;
  size?: number;
}

// 16x16 half-width (8 columns, mirrored to 16x16) body templates:
// 0 = empty, 1 = core body, 2 = secondary/wing/crest/fin, 3 = eye slot candidate
const SHAPE_MASKS: Record<string, string[]> = {
  Upright: [
    '........',
    '.....22.',
    '....111.',
    '...11131',
    '...11111',
    '....111.',
    '..211111',
    '.2.11111',
    '...11111',
    '...11111',
    '....111.',
    '....11.1',
    '....11.1',
    '...111..',
    '...22...',
    '........',
  ],
  Quadruped: [
    '........',
    '........',
    '......2.',
    '.....112',
    '....1131',
    '....1111',
    '.2..111.',
    '2111111.',
    '.111111.',
    '..11111.',
    '..11.11.',
    '..11.11.',
    '..11.11.',
    '..22.22.',
    '........',
    '........',
  ],
  Wings: [
    '........',
    '.22.....',
    '2222....',
    '21222.2.',
    '.111111.',
    '.2111131',
    '..211111',
    '...1111.',
    '...1111.',
    '....111.',
    '....11..',
    '...221..',
    '...2....',
    '........',
    '........',
    '........',
  ],
  Ball: [
    '........',
    '........',
    '.....22.',
    '....1111',
    '...11111',
    '..111131',
    '..111111',
    '..112211',
    '..111111',
    '..111111',
    '...11111',
    '....1111',
    '.....22.',
    '........',
    '........',
    '........',
  ],
  Serpentine: [
    '........',
    '.....22.',
    '....1131',
    '....1111',
    '.....111',
    '....111.',
    '...111..',
    '..111...',
    '..1112..',
    '...1111.',
    '....1111',
    '....2111',
    '...2211.',
    '..22....',
    '........',
    '........',
  ],
  Fish: [
    '........',
    '........',
    '......2.',
    '....211.',
    '...11111',
    '.2.11131',
    '22111111',
    '22111112',
    '.2.11111',
    '...1111.',
    '....22..',
    '........',
    '........',
    '........',
    '........',
    '........',
  ],
  Bug: [
    '........',
    '....2...',
    '.....2..',
    '....111.',
    '...11131',
    '..211111',
    '.2.11111',
    '..211111',
    '...1111.',
    '..21111.',
    '.2..111.',
    '....22..',
    '........',
    '........',
    '........',
    '........',
  ],
};

function getTemplateMask(shape: string): string[] {
  if (SHAPE_MASKS[shape]) return SHAPE_MASKS[shape];
  if (shape === 'Humanoid' || shape === 'Arms' || shape === 'Heads') return SHAPE_MASKS.Upright;
  if (shape === 'Legs' || shape === 'Blob' || shape === 'Squiggle') return SHAPE_MASKS.Ball;
  if (shape === 'Tentacles') return SHAPE_MASKS.Serpentine;
  return SHAPE_MASKS.Upright;
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 128;
  const g = parseInt(clean.slice(2, 4), 16) || 128;
  const b = parseInt(clean.slice(4, 6), 16) || 128;
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const nr = clamp(factor > 1 ? r + (255 - r) * (factor - 1) : r * factor);
  const ng = clamp(factor > 1 ? g + (255 - g) * (factor - 1) : g * factor);
  const nb = clamp(factor > 1 ? b + (255 - b) * (factor - 1) : b * factor);
  return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`;
}

export function buildPixelSpriteMatrix({
  shaBytes,
  primaryType,
  secondaryType,
  shape,
  shiny = false,
  variantChar = null,
}: Omit<PixelSpriteProps, 'size'>): string[][] {
  const primaryStyle = getTypeStyle(primaryType);
  const secondaryStyle = getTypeStyle(secondaryType ?? primaryType);

  const baseHex = shiny ? secondaryStyle.hex : primaryStyle.hex;
  const accentHex = shiny ? shadeHex(primaryStyle.hex, 1.3) : secondaryStyle.hex;

  const colLight = shadeHex(baseHex, 1.38);
  const colMid = baseHex;
  const colDark = shadeHex(baseHex, 0.62);
  const colAccent = secondaryType ? accentHex : shadeHex(baseHex, 1.55);
  const colOutline = '#18181B';
  const colEye = shiny ? '#FACC15' : variantChar ? '#FEF08A' : '#FFFFFF';

  const mask = getTemplateMask(shape);
  const gridSize = 16;
  const isVariant = Boolean(variantChar);
  const vCode = variantChar ? variantChar.charCodeAt(0) : 0;
  const patternMode = vCode % 3;

  const grid: number[][] = Array.from({ length: gridSize }, () => Array(gridSize).fill(0));

  for (let y = 0; y < gridSize; y++) {
    const rowStr = mask[y];
    for (let x = 0; x < 8; x++) {
      const ch = rowStr[x];
      const byteVal = shaBytes[(y * 8 + x) % shaBytes.length];
      let cell = 0;

      if (ch === '1') {
        if (isVariant) {
          const isRegionalMarking =
            (patternMode === 0 && (x === 6 || y === 6 || y === 9) && y >= 5 && y <= 11) ||
            (patternMode === 1 && (x + y) % 3 === 0 && y >= 4 && y <= 11) ||
            (patternMode === 2 && x <= 4 && y >= 5 && y <= 10);
          cell = isRegionalMarking ? 2 : byteVal % 4 === 0 ? 4 : byteVal % 6 === 0 ? 5 : 1;
        } else {
          cell = byteVal % 5 === 0 ? 4 : byteVal % 7 === 0 ? 5 : 1;
        }
      } else if (ch === '2') {
        if (isVariant) {
          cell = (byteVal + vCode) % 2 === 0 ? 2 : 0;
        } else {
          cell = (byteVal & 3) === 0 ? 0 : 2;
        }
      } else if (ch === '3') {
        cell = 3;
      } else if (ch === '.' && x >= 1 && y >= 0 && y <= 13) {
        const hasRightBody = x < 7 && (rowStr[x + 1] === '1' || rowStr[x + 1] === '2');
        const hasBelowBody = y < 15 && (mask[y + 1][x] === '1' || mask[y + 1][x] === '2');
        const hasAboveBody = y > 0 && (mask[y - 1][x] === '1' || mask[y - 1][x] === '2');

        if (isVariant) {
          const headHorn = y <= 4 && x >= 2 && x <= 6 && (hasBelowBody || hasRightBody) && (byteVal + vCode) % 2 === 0;
          const flankPlume = y >= 5 && y <= 12 && x >= 1 && (hasRightBody || hasAboveBody) && byteVal > 135;
          if (headHorn || flankPlume) {
            cell = 2;
          }
        } else if (x >= 3 && y >= 2 && y <= 12) {
          if ((hasRightBody || hasAboveBody) && byteVal > 224) {
            cell = 2;
          }
        }
      }

      grid[y][x] = cell;
      grid[y][15 - x] = cell;
    }
  }

  const finalGrid: string[][] = Array.from({ length: gridSize }, () => Array(gridSize).fill(''));
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const val = grid[y][x];
      if (val !== 0) {
        if (val === 3) finalGrid[y][x] = colEye;
        else if (val === 2) finalGrid[y][x] = colAccent;
        else if (val === 4 || (y < 5 && val === 1 && grid[y - 1]?.[x] === 0)) finalGrid[y][x] = colLight;
        else if (val === 5 || y > 10) finalGrid[y][x] = colDark;
        else finalGrid[y][x] = colMid;
      } else {
        const neighbors = [
          grid[y - 1]?.[x] ?? 0,
          grid[y + 1]?.[x] ?? 0,
          grid[y]?.[x - 1] ?? 0,
          grid[y]?.[x + 1] ?? 0,
        ];
        if (neighbors.some((n) => n !== 0)) {
          finalGrid[y][x] = colOutline;
        }
      }
    }
  }
  return finalGrid;
}

export const PixelSprite: React.FC<PixelSpriteProps> = ({
  shaBytes,
  primaryType,
  secondaryType,
  shape,
  shiny = false,
  variantChar = null,
  size = 112,
}) => {
  const primaryStyle = getTypeStyle(primaryType);
  const finalGrid = buildPixelSpriteMatrix({
    shaBytes,
    primaryType,
    secondaryType,
    shape,
    shiny,
    variantChar,
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="select-none shrink-0"
      role="img"
      aria-label={`Retro pixel sprite (${shape}, ${primaryStyle.label}${variantChar ? ', regional variant' : ''})`}
    >
      {/* Subtle ground shadow */}
      <ellipse cx="8" cy="14.5" rx="4.5" ry="0.9" fill="#0F172A" fillOpacity="0.16" />
      {finalGrid.map((row, y) =>
        row.map((color, x) =>
          color ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={color} /> : null
        )
      )}
    </svg>
  );
};

export const PixelPokeball: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="3" y="1" width="6" height="1" fill="#18181B" />
    <rect x="2" y="2" width="1" height="1" fill="#18181B" />
    <rect x="9" y="2" width="1" height="1" fill="#18181B" />
    <rect x="3" y="2" width="6" height="3" fill="#EF4444" />
    <rect x="4" y="2" width="2" height="1" fill="#FCA5A5" />
    <rect x="1" y="3" width="1" height="6" fill="#18181B" />
    <rect x="10" y="3" width="1" height="6" fill="#18181B" />
    <rect x="2" y="3" width="1" height="2" fill="#EF4444" />
    <rect x="9" y="3" width="1" height="2" fill="#EF4444" />
    <rect x="2" y="5" width="8" height="2" fill="#18181B" />
    <rect x="5" y="5" width="2" height="2" fill="#FFFFFF" />
    <rect x="2" y="7" width="8" height="2" fill="#FFFFFF" />
    <rect x="3" y="9" width="6" height="1" fill="#CBD5E1" />
    <rect x="2" y="9" width="1" height="1" fill="#18181B" />
    <rect x="9" y="9" width="1" height="1" fill="#18181B" />
    <rect x="3" y="10" width="6" height="1" fill="#18181B" />
  </svg>
);

export function playRetroCry(shaBytes: Uint8Array): void {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const now = ctx.currentTime;

  const baseFreq = 220 + (shaBytes[0] % 16) * 28;
  const midFreq = 320 + (shaBytes[1] % 20) * 32;
  const endFreq = 180 + (shaBytes[2] % 18) * 24;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = shaBytes[3] % 2 === 0 ? 'square' : 'sawtooth';

  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.linearRampToValueAtTime(midFreq, now + 0.09);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.24);
  osc.frequency.linearRampToValueAtTime(baseFreq * 1.15, now + 0.34);

  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.11, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.39);
  setTimeout(() => {
    ctx.close().catch(() => {});
  }, 500);
}

export const PixelArrow: React.FC<{ dir: 'left' | 'right'; size?: number }> = ({
  dir,
  size = 16,
}) => (
  <svg width={size} height={size} viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
    {dir === 'left' ? (
      <>
        <rect x="4" y="1" width="1" height="6" fill="#18181B" />
        <rect x="3" y="2" width="1" height="4" fill="#18181B" />
        <rect x="2" y="3" width="1" height="2" fill="#18181B" />
      </>
    ) : (
      <>
        <rect x="3" y="1" width="1" height="6" fill="#18181B" />
        <rect x="4" y="2" width="1" height="4" fill="#18181B" />
        <rect x="5" y="3" width="1" height="2" fill="#18181B" />
      </>
    )}
  </svg>
);

export const PixelEvoArrow: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="1" y="5" width="7" height="4" fill="#94A3B8" />
    <rect x="1" y="4" width="7" height="1" fill="#18181B" />
    <rect x="1" y="9" width="7" height="1" fill="#18181B" />
    <rect x="0" y="5" width="1" height="4" fill="#18181B" />
    <rect x="7" y="2" width="1" height="3" fill="#18181B" />
    <rect x="7" y="9" width="1" height="3" fill="#18181B" />
    <rect x="8" y="3" width="1" height="8" fill="#CBD5E1" />
    <rect x="9" y="4" width="1" height="6" fill="#CBD5E1" />
    <rect x="10" y="5" width="1" height="4" fill="#CBD5E1" />
    <rect x="11" y="6" width="1" height="2" fill="#CBD5E1" />
    <rect x="8" y="2" width="1" height="1" fill="#18181B" />
    <rect x="9" y="3" width="1" height="1" fill="#18181B" />
    <rect x="10" y="4" width="1" height="1" fill="#18181B" />
    <rect x="11" y="5" width="1" height="1" fill="#18181B" />
    <rect x="12" y="6" width="1" height="2" fill="#18181B" />
    <rect x="11" y="8" width="1" height="1" fill="#18181B" />
    <rect x="10" y="9" width="1" height="1" fill="#18181B" />
    <rect x="9" y="10" width="1" height="1" fill="#18181B" />
    <rect x="8" y="11" width="1" height="1" fill="#18181B" />
  </svg>
);

export const PixelShapeIcon: React.FC<{ shape: string; size?: number }> = ({
  shape,
  size = 44,
}) => {
  const mask = getTemplateMask(shape);
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-label={`Body shape ${shape}`}>
      {mask.map((rowStr, y) =>
        rowStr.split('').map((ch, x) => {
          if (ch === '.') return null;
          return (
            <React.Fragment key={`${x}-${y}`}>
              <rect x={x} y={y} width="1" height="1" fill="#64748B" />
              <rect x={15 - x} y={y} width="1" height="1" fill="#64748B" />
            </React.Fragment>
          );
        })
      )}
    </svg>
  );
};

export const PixelHabitatIcon: React.FC<{ habitat: string | null; size?: number }> = ({
  habitat,
  size = 48,
}) => {
  const h = (habitat ?? 'Wild').toLowerCase();
  const isWater = h.includes('sea') || h.includes('water');
  const isMount = h.includes('mountain') || h.includes('rough') || h.includes('cave');
  const isUrban = h.includes('urban');

  const sky = isMount ? '#CBD5E1' : isUrban ? '#BAE6FD' : '#E0F2FE';
  const ground = isWater ? '#0284C7' : isMount ? '#78716C' : isUrban ? '#64748B' : '#4ADE80';
  const accent = isWater ? '#7DD3FC' : isMount ? '#57534E' : isUrban ? '#334155' : '#15803D';

  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-label={`Habitat ${habitat ?? 'Wild'}`}>
      <rect x="0" y="0" width="16" height="10" fill={sky} />
      <rect x="0" y="10" width="16" height="6" fill={ground} />
      {isWater ? (
        <>
          <rect x="2" y="11" width="4" height="1" fill={accent} />
          <rect x="9" y="12" width="5" height="1" fill={accent} />
          <rect x="4" y="14" width="6" height="1" fill={accent} />
          <rect x="11" y="2" width="3" height="3" fill="#FDE047" />
        </>
      ) : isMount ? (
        <>
          <rect x="2" y="6" width="5" height="4" fill={accent} />
          <rect x="3" y="4" width="3" height="2" fill={accent} />
          <rect x="8" y="5" width="6" height="5" fill="#44403C" />
          <rect x="10" y="3" width="3" height="2" fill="#E2E8F0" />
        </>
      ) : isUrban ? (
        <>
          <rect x="1" y="4" width="4" height="6" fill={accent} />
          <rect x="2" y="5" width="1" height="1" fill="#FDE047" />
          <rect x="2" y="7" width="1" height="1" fill="#FDE047" />
          <rect x="6" y="2" width="4" height="8" fill="#475569" />
          <rect x="7" y="4" width="1" height="1" fill="#FDE047" />
          <rect x="8" y="6" width="1" height="1" fill="#FDE047" />
          <rect x="11" y="5" width="4" height="5" fill={accent} />
        </>
      ) : (
        <>
          <rect x="2" y="7" width="2" height="3" fill="#92400E" />
          <rect x="1" y="4" width="4" height="3" fill={accent} />
          <rect x="2" y="3" width="2" height="1" fill={accent} />
          <rect x="10" y="6" width="2" height="4" fill="#92400E" />
          <rect x="9" y="3" width="4" height="3" fill="#16A34A" />
          <rect x="10" y="2" width="2" height="1" fill="#16A34A" />
          <rect x="6" y="12" width="2" height="1" fill="#FDE047" />
        </>
      )}
    </svg>
  );
};

export const PixelCrest: React.FC<{
  shaBytes: Uint8Array;
  primaryType: PokemonType;
  secondaryType: PokemonType | null;
  size?: number;
}> = ({ shaBytes, primaryType, secondaryType, size = 104 }) => {
  const p = getTypeStyle(primaryType);
  const s = getTypeStyle(secondaryType ?? primaryType);

  // 16x16 symmetrical pixel identicon crest from SHA-256 bytes
  const cells: Array<{ x: number; y: number; color: string }> = [];
  for (let y = 1; y < 15; y++) {
    for (let x = 1; x < 8; x++) {
      const b = shaBytes[(y * 7 + x) % shaBytes.length];
      if ((b & 1) === 1 || (x >= 5 && y >= 5 && y <= 10)) {
        const color =
          x === 7 && (y === 7 || y === 8)
            ? '#FFFFFF'
            : b % 3 === 0
              ? s.hex
              : p.hex;
        cells.push({ x, y, color });
        cells.push({ x: 15 - x, y, color });
      }
    }
  }

  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-label="16x16 pixel SHA crest">
      <rect x="0" y="0" width="16" height="16" fill="#F1F5F9" />
      <rect x="0" y="0" width="16" height="1" fill="#18181B" />
      <rect x="0" y="15" width="16" height="1" fill="#18181B" />
      <rect x="0" y="0" width="1" height="16" fill="#18181B" />
      <rect x="15" y="0" width="1" height="16" fill="#18181B" />
      {cells.map((c, idx) => (
        <rect key={idx} x={c.x} y={c.y} width="1" height="1" fill={c.color} />
      ))}
    </svg>
  );
};
