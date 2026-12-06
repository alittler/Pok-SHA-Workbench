import React from 'react';
import { IndividualValues, NatureSpec, PokemonRecord } from '../lib/pokemonCompiler';

interface StatsProfileProps {
  baseStats: PokemonRecord['stats'];
  effectiveStats: PokemonRecord['stats'];
  ivs: IndividualValues;
  nature: NatureSpec;
  accentHex: string;
}

const STAT_KEYS: Array<{ key: keyof Omit<PokemonRecord['stats'], 'total'>; label: string }> = [
  { key: 'hp', label: 'HP' },
  { key: 'atk', label: 'ATK' },
  { key: 'def', label: 'DEF' },
  { key: 'spa', label: 'SPA' },
  { key: 'spd', label: 'SPD' },
  { key: 'spe', label: 'SPE' },
];

export const StatsProfile: React.FC<StatsProfileProps> = ({
  baseStats,
  effectiveStats,
  ivs,
  nature,
  accentHex,
}) => {
  const cx = 110;
  const cy = 100;
  const maxR = 68;
  const maxStatScale = 180;

  const getPolygonPoints = (stats: PokemonRecord['stats']) =>
    STAT_KEYS.map(({ key }, i) => {
      const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2;
      const val = Math.min(stats[key], maxStatScale);
      const r = (val / maxStatScale) * maxR;
      return `${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`;
    }).join(' ');

  return (
    <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-6 items-center">
      <div className="flex justify-center">
        <svg width="220" height="200" viewBox="0 0 220 200" className="select-none" aria-label="6-axis base and compiled stat radar">
          {[0.33, 0.66, 1].map((ratio) => {
            const ringPts = STAT_KEYS.map((_, i) => {
              const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2;
              const r = maxR * ratio;
              return `${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`;
            }).join(' ');
            return (
              <polygon
                key={ratio}
                points={ringPts}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="1"
              />
            );
          })}

          {STAT_KEYS.map(({ label }, i) => {
            const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2;
            const xEnd = cx + Math.cos(angle) * maxR;
            const yEnd = cy + Math.sin(angle) * maxR;
            const lx = cx + Math.cos(angle) * (maxR + 18);
            const ly = cy + Math.sin(angle) * (maxR + 14);
            return (
              <g key={label}>
                <line x1={cx} y1={cy} x2={xEnd.toFixed(1)} y2={yEnd.toFixed(1)} stroke="#E2E8F0" strokeWidth="1" />
                <text
                  x={lx.toFixed(1)}
                  y={ly.toFixed(1)}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-slate-500 text-[10px] font-mono font-medium"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Base species outline */}
          <polygon
            points={getPolygonPoints(baseStats)}
            fill="#94A3B8"
            fillOpacity="0.15"
            stroke="#64748B"
            strokeWidth="1.25"
            strokeDasharray="3 2"
          />

          {/* Compiled specimen polygon */}
          <polygon
            points={getPolygonPoints(effectiveStats)}
            fill={accentHex}
            fillOpacity="0.22"
            stroke={accentHex}
            strokeWidth="2"
          />
        </svg>
      </div>

      <div className="space-y-2">
        <div className="grid grid-cols-[44px_1fr_44px_44px_44px] gap-2 pb-1.5 border-b border-slate-200 text-[11px] font-medium text-slate-500">
          <span>Stat</span>
          <span>Distribution</span>
          <span className="text-right">Base</span>
          <span className="text-right">IV</span>
          <span className="text-right">Spec.</span>
        </div>
        {STAT_KEYS.map(({ key, label }) => {
          const base = baseStats[key];
          const spec = effectiveStats[key];
          const iv = ivs[key];
          const isBoosted = nature.boosted === key;
          const isLowered = nature.lowered === key;
          const pct = Math.min(100, (spec / 200) * 100);

          return (
            <div
              key={key}
              className="grid grid-cols-[44px_1fr_44px_44px_44px] gap-2 items-center text-xs font-mono tabular-nums"
            >
              <span className="font-semibold text-slate-700">
                {label}
                {isBoosted ? '+' : isLowered ? '-' : ''}
              </span>
              <div className="h-2 w-full bg-slate-100 rounded-sm overflow-hidden">
                <div
                  className="h-full rounded-sm transition-all duration-200"
                  style={{ width: `${pct}%`, backgroundColor: accentHex }}
                />
              </div>
              <span className="text-right text-slate-500">{base}</span>
              <span className="text-right text-slate-500">{iv}</span>
              <span
                className={`text-right font-semibold ${
                  isBoosted
                    ? 'text-emerald-700'
                    : isLowered
                      ? 'text-amber-700'
                      : 'text-slate-900'
                }`}
              >
                {spec}
              </span>
            </div>
          );
        })}
        <div className="grid grid-cols-[44px_1fr_44px_44px_44px] gap-2 pt-1.5 border-t border-slate-200 text-xs font-mono tabular-nums">
          <span className="font-semibold text-slate-900">BST</span>
          <span className="text-slate-500 font-sans text-[11px]">Nature: {nature.name}</span>
          <span className="text-right text-slate-500">{baseStats.total}</span>
          <span className="text-right text-slate-500">{ivs.sum}</span>
          <span className="text-right font-bold text-slate-900">{effectiveStats.total}</span>
        </div>
      </div>
    </div>
  );
};
