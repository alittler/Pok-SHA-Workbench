import React, { useMemo } from 'react';
import worldBitmapRaw from '../data/worldBitmap.json';
import {
  latLngToMapPixel,
  TAXONOMIC_REGIONS,
  TaxonomicRegion,
} from '../lib/worldRegions';

interface PixelWorldMapProps {
  originRegion: TaxonomicRegion;
  userRegion: TaxonomicRegion | null;
  userCoords?: { lat: number; lng: number } | null;
}

const WORLD_BITMAP: string[] = worldBitmapRaw as string[];
const GRID_W = WORLD_BITMAP[0]?.length ?? 160;
const GRID_H = WORLD_BITMAP.length ?? 80;

export const PixelWorldMap: React.FC<PixelWorldMapProps> = ({
  originRegion,
  userRegion,
  userCoords = null,
}) => {
  const scale = 5;
  const width = GRID_W * scale; // 800
  const height = GRID_H * scale; // 400

  const originPx = useMemo(
    () => latLngToMapPixel(originRegion.lat, originRegion.lng),
    [originRegion.lat, originRegion.lng]
  );

  const userPx = useMemo(() => {
    if (!userRegion) return null;
    if (userCoords) {
      return latLngToMapPixel(userCoords.lat, userCoords.lng);
    }
    return latLngToMapPixel(userRegion.lat, userRegion.lng);
  }, [userRegion, userCoords]);

  const hasVariantShift = Boolean(userRegion && userRegion.id !== originRegion.id);

  // Merge adjacent land cells per row into horizontal SVG rects for sharp rendering & speed
  const landRuns = useMemo(() => {
    const runs: Array<{ x: number; y: number; w: number; coastalSouth: boolean }> = [];
    for (let y = 0; y < GRID_H; y++) {
      const row = WORLD_BITMAP[y];
      let x = 0;
      while (x < GRID_W) {
        if (row[x] === '#') {
          const startX = x;
          while (x < GRID_W && row[x] === '#') {
            x++;
          }
          runs.push({
            x: startX,
            y,
            w: x - startX,
            coastalSouth: false,
          });
        } else {
          x++;
        }
      }
    }
    return runs;
  }, []);

  const coastalEdges = useMemo(() => {
    const edges: Array<{ x: number; y: number; type: 'south' | 'east' }> = [];
    for (let y = 0; y < GRID_H; y++) {
      const row = WORLD_BITMAP[y];
      const nextRow = WORLD_BITMAP[y + 1];
      for (let x = 0; x < GRID_W; x++) {
        if (row[x] !== '#') continue;
        if (!nextRow || nextRow[x] !== '#') {
          edges.push({ x, y, type: 'south' });
        }
        if (row[x + 1] !== '#') {
          edges.push({ x, y, type: 'east' });
        }
      }
    }
    return edges;
  }, []);

  const labeledRegions = useMemo(
    () => TAXONOMIC_REGIONS.filter((r) => r.mapLabel),
    []
  );

  return (
    <div className="pixel-gba-outer bg-[#1B6CA8]">
      <div className="border-2 border-zinc-900 bg-[#3B96DC] overflow-hidden relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block select-none"
          shapeRendering="crispEdges"
          role="img"
          aria-label={`Static pixelated world map showing ${originRegion.pokemonRegion}${
            hasVariantShift && userRegion ? ` and local region ${userRegion.pokemonRegion}` : ''
          }`}
        >
          {/* Ocean Backdrop */}
          <rect x="0" y="0" width={width} height={height} fill="#3B96DC" />

          {/* Retro Pixel Map Grid Lines */}
          {Array.from({ length: 16 }).map((_, i) => (
            <line
              key={`v-${i}`}
              x1={i * 10 * scale}
              y1={0}
              x2={i * 10 * scale}
              y2={height}
              stroke="#2D82C7"
              strokeWidth="1"
            />
          ))}
          {Array.from({ length: 8 }).map((_, i) => (
            <line
              key={`h-${i}`}
              x1={0}
              y1={i * 10 * scale}
              x2={width}
              y2={i * 10 * scale}
              stroke="#2D82C7"
              strokeWidth="1"
            />
          ))}

          {/* Equator subtle pixel guide */}
          <line
            x1={0}
            y1={(84 / 144) * height}
            x2={width}
            y2={(84 / 144) * height}
            stroke="#50A8EA"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Landmasses */}
          {landRuns.map((run, idx) => (
            <rect
              key={`r-${idx}`}
              x={run.x * scale}
              y={run.y * scale}
              width={run.w * scale}
              height={scale}
              fill="#68CE50"
            />
          ))}

          {/* Crisp 1px Coastal Shading */}
          {coastalEdges.map((edge, idx) =>
            edge.type === 'south' ? (
              <rect
                key={`cs-${idx}`}
                x={edge.x * scale}
                y={(edge.y + 1) * scale - 2}
                width={scale}
                height={2}
                fill="#286E26"
              />
            ) : (
              <rect
                key={`ce-${idx}`}
                x={(edge.x + 1) * scale - 1.5}
                y={edge.y * scale}
                width={1.5}
                height={scale}
                fill="#3E9432"
              />
            )
          )}

          {/* Migration / Variant Trajectory Line */}
          {hasVariantShift && userPx && (
            <line
              x1={originPx.x * scale}
              y1={originPx.y * scale}
              x2={userPx.x * scale}
              y2={userPx.y * scale}
              stroke="#FEF08A"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          )}

          {/* Taxonomic Pokémon Region Markers & Labels */}
          {labeledRegions.map((reg) => {
            const p = latLngToMapPixel(reg.lat, reg.lng);
            const px = p.x * scale;
            const py = p.y * scale;
            const lx = (p.x + (reg.labelDx ?? 0)) * scale;
            const ly = (p.y + (reg.labelDy ?? 0)) * scale;
            const isOrigin = reg.id === originRegion.id;
            const isUser = userRegion?.id === reg.id;
            const labelText = reg.pokemonRegion.toUpperCase();

            const fillColor = isOrigin
              ? '#FACC15'
              : isUser
              ? '#67E8F9'
              : '#FFFFFF';

            return (
              <g key={reg.id}>
                <rect
                  x={px - 2}
                  y={py - 2}
                  width={4}
                  height={4}
                  fill={fillColor}
                  stroke="#18181B"
                  strokeWidth="1.25"
                />
                <text
                  x={lx}
                  y={ly}
                  textAnchor={reg.labelAlign ?? 'middle'}
                  dominantBaseline="middle"
                  style={{
                    fontFamily: '"Silkscreen", monospace',
                    fontSize: isOrigin || isUser ? '13px' : '11.5px',
                    fontWeight: 700,
                  }}
                  fill="#18181B"
                  stroke="#18181B"
                  strokeWidth="4"
                  paintOrder="stroke"
                >
                  {labelText}
                </text>
                <text
                  x={lx}
                  y={ly}
                  textAnchor={reg.labelAlign ?? 'middle'}
                  dominantBaseline="middle"
                  style={{
                    fontFamily: '"Silkscreen", monospace',
                    fontSize: isOrigin || isUser ? '13px' : '11.5px',
                    fontWeight: 700,
                  }}
                  fill={fillColor}
                >
                  {labelText}
                </text>
              </g>
            );
          })}

          {/* If Origin Region doesn't have a static label (e.g. Johto, Hoenn, Sinnoh), draw its badge */}
          {!originRegion.mapLabel && (
            <g>
              <text
                x={originPx.x * scale + 12}
                y={originPx.y * scale - 12}
                textAnchor="start"
                dominantBaseline="middle"
                style={{
                  fontFamily: '"Silkscreen", monospace',
                  fontSize: '13px',
                  fontWeight: 700,
                }}
                fill="#18181B"
                stroke="#18181B"
                strokeWidth="4"
                paintOrder="stroke"
              >
                {originRegion.pokemonRegion.toUpperCase()}
              </text>
              <text
                x={originPx.x * scale + 12}
                y={originPx.y * scale - 12}
                textAnchor="start"
                dominantBaseline="middle"
                style={{
                  fontFamily: '"Silkscreen", monospace',
                  fontSize: '13px',
                  fontWeight: 700,
                }}
                fill="#FACC15"
              >
                {originRegion.pokemonRegion.toUpperCase()}
              </text>
            </g>
          )}

          {/* Native Origin Reticle */}
          <g>
            <rect
              x={originPx.x * scale - 9}
              y={originPx.y * scale - 9}
              width={18}
              height={18}
              fill="none"
              stroke="#DC2626"
              strokeWidth="2.5"
            />
            <rect
              x={originPx.x * scale - 11}
              y={originPx.y * scale - 11}
              width={22}
              height={22}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.25"
              strokeDasharray="4 4"
            />
            <rect
              x={originPx.x * scale - 3}
              y={originPx.y * scale - 3}
              width={6}
              height={6}
              fill="#DC2626"
              stroke="#FFFFFF"
              strokeWidth="1.25"
            />
          </g>

          {/* User Location / Regional Variant Pin */}
          {userRegion && userPx && (
            <g>
              <rect
                x={userPx.x * scale - 8}
                y={userPx.y * scale - 8}
                width={16}
                height={16}
                fill="none"
                stroke="#06B6D4"
                strokeWidth="2.5"
              />
              <rect
                x={userPx.x * scale - 3}
                y={userPx.y * scale - 3}
                width={6}
                height={6}
                fill="#22D3EE"
                stroke="#18181B"
                strokeWidth="1.25"
              />
              <text
                x={userPx.x * scale}
                y={userPx.y * scale + 17}
                textAnchor="middle"
                dominantBaseline="middle"
                style={{
                  fontFamily: '"Silkscreen", monospace',
                  fontSize: '11.5px',
                  fontWeight: 700,
                }}
                fill="#18181B"
                stroke="#18181B"
                strokeWidth="4"
                paintOrder="stroke"
              >
                {userRegion.mapLabel ? 'YOU' : `YOU: ${userRegion.pokemonRegion.toUpperCase()}`}
              </text>
              <text
                x={userPx.x * scale}
                y={userPx.y * scale + 17}
                textAnchor="middle"
                dominantBaseline="middle"
                style={{
                  fontFamily: '"Silkscreen", monospace',
                  fontSize: '11.5px',
                  fontWeight: 700,
                }}
                fill="#67E8F9"
              >
                {userRegion.mapLabel ? 'YOU' : `YOU: ${userRegion.pokemonRegion.toUpperCase()}`}
              </text>
            </g>
          )}
        </svg>

        {/* Bottom Pixel Legend Bar */}
        <div className="bg-zinc-900 text-white px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              ORIGIN: <strong className="text-amber-300">{originRegion.pokemonRegion.toUpperCase()}</strong>
            </span>
            {userRegion && (
              <span>
                LOCAL:{' '}
                <strong className="text-cyan-300">
                  {userRegion.pokemonRegion.toUpperCase()}
                </strong>{' '}
                {hasVariantShift && (
                  <span className="text-emerald-300">
                    (+{userRegion.variantChar.toUpperCase()})
                  </span>
                )}
              </span>
            )}
          </div>
          <span className="text-zinc-400">
            TAXONOMIC ATLAS · 160×80 PIXEL GRID
          </span>
        </div>
      </div>
    </div>
  );
};
