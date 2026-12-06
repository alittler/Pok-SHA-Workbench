import { buildPixelSpriteMatrix } from '../components/PixelSprite';
import { CompiledSpecimen } from './pokemonCompiler';
import { getTypeStyle, PokemonType } from './typeColors';

export type EntryScreen = 'INFO' | 'AREA' | 'FORMS' | 'DATA';

export interface SavedPokedexPage {
  id: string;
  input: string;
  screen: EntryScreen;
  regionId: string | null;
  shiny: boolean;
  showNative: boolean;
  savedAt: number;
}

export function buildSavedPageId(params: {
  input: string;
  screen: EntryScreen;
  regionId: string | null;
  shiny: boolean;
  showNative: boolean;
}): string {
  return `${params.input}::${params.screen}::${params.regionId ?? 'native'}::${
    params.shiny ? '1' : '0'
  }::${params.showNative ? '1' : '0'}`;
}

export function buildEntryShareUrl(params: {
  input: string;
  screen: EntryScreen;
  regionId: string | null;
  shiny: boolean;
  showNative: boolean;
}): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  url.searchParams.set('tab', 'entry');
  url.searchParams.set('seed', params.input);
  url.searchParams.set('screen', params.screen);
  if (params.regionId) {
    url.searchParams.set('region', params.regionId);
  } else {
    url.searchParams.delete('region');
  }
  if (params.shiny) {
    url.searchParams.set('shiny', '1');
  } else {
    url.searchParams.delete('shiny');
  }
  if (params.showNative) {
    url.searchParams.set('native', '1');
  } else {
    url.searchParams.delete('native');
  }
  return url.toString();
}

export function parseEntryShareParams(search: string): {
  hasSeed: boolean;
  tab: 'converter' | 'entry' | 'batch' | 'pokedex' | 'algorithm' | null;
  seed: string | null;
  screen: EntryScreen | null;
  regionId: string | null;
  shiny: boolean;
  showNative: boolean;
} {
  const sp = new URLSearchParams(search);
  const rawTab = sp.get('tab');
  const validTabs = new Set(['converter', 'entry', 'batch', 'pokedex', 'algorithm']);
  const tab = rawTab && validTabs.has(rawTab)
    ? (rawTab as 'converter' | 'entry' | 'batch' | 'pokedex' | 'algorithm')
    : null;

  const hasSeed = sp.has('seed');
  const seed = sp.get('seed');
  const rawScreen = sp.get('screen')?.toUpperCase() ?? null;
  const validScreens = new Set<EntryScreen>(['INFO', 'AREA', 'FORMS', 'DATA']);
  const screen = rawScreen && validScreens.has(rawScreen as EntryScreen)
    ? (rawScreen as EntryScreen)
    : null;

  return {
    hasSeed,
    tab,
    seed,
    screen,
    regionId: sp.get('region'),
    shiny: sp.get('shiny') === '1',
    showNative: sp.get('native') === '1',
  };
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

export function downloadPokedexCardPng(params: {
  specimen: CompiledSpecimen;
  screen: EntryScreen;
  shiny: boolean;
  showNative: boolean;
  loreText: string;
}): void {
  const { specimen, screen, shiny, showNative, loreText } = params;
  const activeVariant = !showNative ? specimen.locationVariant : null;
  const activeName = (activeVariant ? activeVariant.variantName : specimen.generatedName).toUpperCase();
  const primaryType: PokemonType = activeVariant
    ? activeVariant.primaryType
    : specimen.anchorSpecies.primaryType;
  const secondaryType: PokemonType | null = activeVariant
    ? activeVariant.secondaryType
    : specimen.anchorSpecies.secondaryType;
  const activeShaBytes = activeVariant ? activeVariant.variantSha.bytes : specimen.sha256.bytes;
  const activeStats = activeVariant ? activeVariant.effectiveStats : specimen.effectiveStats;
  const activeRegion = activeVariant ? activeVariant.region : specimen.originRegion;
  const activeShaHex = activeVariant ? activeVariant.extendedShaHex : specimen.sha256.hex;

  const W = 840;
  const H = 540;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.imageSmoothingEnabled = false;

  // Outer DS bezel & backdrop
  ctx.fillStyle = '#18181B';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#4B508E';
  ctx.fillRect(10, 10, W - 20, H - 20);

  // Subtle pixel grid
  ctx.fillStyle = '#434882';
  for (let y = 10; y < H - 10; y += 20) {
    for (let x = 10; x < W - 10; x += 20) {
      if (((x + y) / 20) % 2 === 0) {
        ctx.fillRect(x, y, 20, 20);
      }
    }
  }

  // Cyan header bar
  ctx.fillStyle = '#1898C8';
  ctx.fillRect(10, 10, W - 20, 52);
  ctx.fillStyle = '#68D8F8';
  ctx.fillRect(10, 10, W - 20, 4);
  ctx.fillStyle = '#0E6888';
  ctx.fillRect(10, 58, W - 20, 4);

  ctx.font = 'bold 20px "Silkscreen", monospace';
  ctx.fillStyle = '#18181B';
  ctx.fillText(`POKEDEX · ${screen}`, 28, 43);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`POKEDEX · ${screen}`, 26, 41);

  const regionTag = activeVariant
    ? `${activeRegion.pokemonRegion.toUpperCase()} (+${activeVariant.appendedChar.toUpperCase()})`
    : activeRegion.pokemonRegion.toUpperCase();
  ctx.textAlign = 'right';
  ctx.font = 'bold 16px "Silkscreen", monospace';
  ctx.fillStyle = '#18181B';
  ctx.fillText(regionTag, W - 26, 42);
  ctx.fillStyle = '#FEF08A';
  ctx.fillText(regionTag, W - 28, 40);
  ctx.textAlign = 'left';

  // Left sprite frame
  ctx.fillStyle = '#18181B';
  ctx.fillRect(28, 82, 212, 212);
  ctx.fillStyle = '#A1A1AA';
  ctx.fillRect(32, 86, 204, 204);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(38, 92, 192, 192);

  const matrix = buildPixelSpriteMatrix({
    shaBytes: activeShaBytes,
    primaryType,
    secondaryType,
    shape: specimen.anchorSpecies.shape,
    shiny,
    variantChar: activeVariant?.appendedChar ?? null,
  });
  const pxScale = 10;
  const sx = 54;
  const sy = 108;
  for (let py = 0; py < 16; py++) {
    for (let px = 0; px < 16; px++) {
      const col = matrix[py]?.[px];
      if (col) {
        ctx.fillStyle = col;
        ctx.fillRect(sx + px * pxScale, sy + py * pxScale, pxScale, pxScale);
      }
    }
  }

  // Right identity card
  ctx.fillStyle = '#18181B';
  ctx.fillRect(258, 82, 554, 102);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(262, 86, 546, 94);

  ctx.font = 'bold 26px "Silkscreen", monospace';
  ctx.fillStyle = '#18181B';
  ctx.fillText(activeName, 280, 124);

  ctx.textAlign = 'right';
  ctx.font = 'bold 14px "Silkscreen", monospace';
  ctx.fillStyle = '#71717A';
  ctx.fillText(specimen.specimenCode, 792, 120);
  ctx.textAlign = 'left';

  ctx.font = '15px "Silkscreen", monospace';
  ctx.fillStyle = '#3F3F46';
  ctx.fillText(
    `${specimen.anchorSpecies.classification} · #${String(specimen.anchorSpecies.id).padStart(4, '0')} ${specimen.anchorSpecies.name}`,
    280,
    158
  );

  // Type badges
  const drawTypePill = (t: PokemonType, bx: number, by: number) => {
    const st = getTypeStyle(t);
    ctx.fillStyle = '#18181B';
    ctx.fillRect(bx, by, 132, 34);
    ctx.fillStyle = st.retroBg;
    ctx.fillRect(bx + 3, by + 3, 126, 28);
    ctx.font = 'bold 14px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#18181B';
    ctx.fillText(st.retroLabel, bx + 67, by + 23);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(st.retroLabel, bx + 66, by + 22);
    ctx.textAlign = 'left';
  };
  drawTypePill(primaryType, 258, 198);
  if (secondaryType) {
    drawTypePill(secondaryType, 404, 198);
  }

  // Compact stats bar row
  const statRows: Array<[string, number, string]> = [
    ['HP', activeStats.hp, '#48D028'],
    ['ATK', activeStats.atk, '#E82838'],
    ['DEF', activeStats.def, '#F07818'],
    ['SPA', activeStats.spa, '#F04890'],
    ['SPD', activeStats.spd, '#F0C018'],
    ['SPE', activeStats.spe, '#5888F8'],
  ];
  ctx.fillStyle = '#18181B';
  ctx.fillRect(258, 244, 554, 50);
  ctx.fillStyle = '#20A0D0';
  ctx.fillRect(262, 248, 546, 42);
  statRows.forEach(([lbl, val, hex], idx) => {
    const colX = 274 + idx * 89;
    ctx.font = 'bold 11px "Silkscreen", monospace';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`${lbl} ${val}`, colX, 267);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(colX, 273, 72, 9);
    ctx.fillStyle = hex;
    ctx.fillRect(colX + 1, 274, Math.min(70, Math.max(6, Math.round((val / 180) * 70))), 7);
  });

  // Bottom Pokédex lore & SHA box
  ctx.fillStyle = '#18181B';
  ctx.fillRect(28, 314, 784, 196);
  ctx.fillStyle = '#A1A1AA';
  ctx.fillRect(32, 318, 776, 188);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(38, 324, 764, 176);

  ctx.font = '15px "Silkscreen", monospace';
  ctx.fillStyle = '#18181B';
  const lines = wrapTextLines(ctx, loreText, 728, 4);
  lines.forEach((line, i) => {
    ctx.fillText(line, 56, 360 + i * 26);
  });

  ctx.fillStyle = '#E4E4E7';
  ctx.fillRect(56, 456, 728, 2);
  ctx.font = '11px "JetBrains Mono", monospace';
  ctx.fillStyle = '#52525B';
  ctx.fillText(`SEED: "${specimen.input}" · SHA: ${activeShaHex}`, 56, 482);

  const link = document.createElement('a');
  const slug = activeName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.download = `pokesha-${slug}-${screen.toLowerCase()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
