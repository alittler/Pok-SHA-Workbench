import pokedexRaw from '../data/pokedex.json';
import typeChartRaw from '../data/typeChart.json';
import { CharToken, Sha256Result, sha256Bytes, tokenizeString } from './sha256';
import { POKEMON_TYPES, PokemonType, TYPE_STYLES } from './typeColors';
import { getOriginRegionForGen, TaxonomicRegion } from './worldRegions';

export interface PokemonRecord {
  id: number;
  gen: string;
  name: string;
  japaneseName: string;
  primaryType: PokemonType;
  secondaryType: PokemonType | null;
  classification: string;
  color: string;
  shape: string;
  habitat: string | null;
  heightM: number;
  weightKg: number;
  stats: {
    hp: number;
    atk: number;
    def: number;
    spa: number;
    spd: number;
    spe: number;
    total: number;
  };
  abilities: string[];
  hiddenAbility: string | null;
  rarity: string;
  description: string;
}

export interface NatureSpec {
  name: string;
  boosted: keyof PokemonRecord['stats'] | null;
  lowered: keyof PokemonRecord['stats'] | null;
}

export const NATURES: NatureSpec[] = [
  { name: 'Hardy', boosted: null, lowered: null },
  { name: 'Lonely', boosted: 'atk', lowered: 'def' },
  { name: 'Brave', boosted: 'atk', lowered: 'spe' },
  { name: 'Adamant', boosted: 'atk', lowered: 'spa' },
  { name: 'Naughty', boosted: 'atk', lowered: 'spd' },
  { name: 'Bold', boosted: 'def', lowered: 'atk' },
  { name: 'Docile', boosted: null, lowered: null },
  { name: 'Relaxed', boosted: 'def', lowered: 'spe' },
  { name: 'Impish', boosted: 'def', lowered: 'spa' },
  { name: 'Lax', boosted: 'def', lowered: 'spd' },
  { name: 'Timid', boosted: 'spe', lowered: 'atk' },
  { name: 'Hasty', boosted: 'spe', lowered: 'def' },
  { name: 'Serious', boosted: null, lowered: null },
  { name: 'Jolly', boosted: 'spe', lowered: 'spa' },
  { name: 'Naive', boosted: 'spe', lowered: 'spd' },
  { name: 'Modest', boosted: 'spa', lowered: 'atk' },
  { name: 'Mild', boosted: 'spa', lowered: 'def' },
  { name: 'Quiet', boosted: 'spa', lowered: 'spe' },
  { name: 'Bashful', boosted: null, lowered: null },
  { name: 'Rash', boosted: 'spa', lowered: 'spd' },
  { name: 'Calm', boosted: 'spd', lowered: 'atk' },
  { name: 'Gentle', boosted: 'spd', lowered: 'def' },
  { name: 'Sassy', boosted: 'spd', lowered: 'spe' },
  { name: 'Careful', boosted: 'spd', lowered: 'spa' },
  { name: 'Quirky', boosted: null, lowered: null },
];

export const POKEDEX: PokemonRecord[] = pokedexRaw as PokemonRecord[];
export const TYPE_CHART: Record<string, Record<string, number>> = typeChartRaw as Record<
  string,
  Record<string, number>
>;

const OFFICIAL_NAMES_LOWER = new Set(POKEDEX.map((p) => p.name.toLowerCase().replace(/[^a-z]/g, '')));

const BY_PRIMARY_TYPE: Record<string, PokemonRecord[]> = {};
for (const p of POKEDEX) {
  if (!BY_PRIMARY_TYPE[p.primaryType]) BY_PRIMARY_TYPE[p.primaryType] = [];
  BY_PRIMARY_TYPE[p.primaryType].push(p);
}

export interface IndividualValues {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
  sum: number;
}

export interface SynthesisTrace {
  prefixText: string;
  prefixSource: string;
  bridgeText: string;
  suffixText: string;
  suffixSource: string;
  donorSpecies: PokemonRecord;
  collisionAdjusted: boolean;
}

export interface TypeEffectivenessGroup {
  multiplier: number;
  types: PokemonType[];
}

export interface LocationVariant {
  region: TaxonomicRegion;
  appendedChar: string;
  extendedShaHex: string;
  variantSha: Sha256Result;
  variantName: string;
  primaryType: PokemonType;
  secondaryType: PokemonType | null;
  effectiveStats: PokemonRecord['stats'];
  defensiveMatchups: TypeEffectivenessGroup[];
  adaptationNote: string;
}

export interface CompiledSpecimen {
  input: string;
  tokens: CharToken[];
  utf8ByteLength: number;
  sha256: Sha256Result;
  specimenCode: string;
  generatedName: string;
  anchorSpecies: PokemonRecord;
  synthesis: SynthesisTrace;
  ivs: IndividualValues;
  nature: NatureSpec;
  effectiveStats: PokemonRecord['stats'];
  defensiveMatchups: TypeEffectivenessGroup[];
  crestSeed: number;
  originRegion: TaxonomicRegion;
  userRegion: TaxonomicRegion | null;
  locationVariant: LocationVariant | null;
}

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'y']);

function extractCleanLetters(name: string): string {
  return name.toLowerCase().replace(/[^a-z]/g, '');
}

function extractOnsetStem(name: string, variantBit: number): string {
  const clean = extractCleanLetters(name);
  if (clean.length <= 4) return clean;
  // Find first vowel cluster after index 0, then optionally include next consonant
  let cut = 3;
  for (let i = 1; i < Math.min(clean.length - 1, 6); i++) {
    const isV = VOWELS.has(clean[i]);
    const nextIsV = VOWELS.has(clean[i + 1]);
    if (isV && !nextIsV) {
      cut = variantBit % 2 === 0 ? i + 1 : Math.min(i + 2, clean.length - 1);
      break;
    }
  }
  return clean.slice(0, Math.max(3, Math.min(cut, 5)));
}

function extractCodaStem(name: string, variantBit: number): string {
  const clean = extractCleanLetters(name);
  if (clean.length <= 4) return clean;
  let start = clean.length - 3;
  for (let i = clean.length - 2; i >= Math.max(2, clean.length - 5); i--) {
    if (!VOWELS.has(clean[i]) && VOWELS.has(clean[i + 1])) {
      start = variantBit % 2 === 0 ? i : Math.max(1, i - 1);
      if (clean.length - start >= 3 && clean.length - start <= 5) {
        break;
      }
    }
  }
  let stem = clean.slice(Math.max(1, start));
  if (stem.length >= 3 && !VOWELS.has(stem[0]) && !VOWELS.has(stem[1])) {
    stem = stem.slice(1);
  }
  return stem;
}

function smoothJunction(
  prefix: string,
  suffix: string,
  bridgeSeed: number
): { name: string; bridge: string } {
  const p = prefix.toLowerCase();
  const s = suffix.toLowerCase();
  const pLast = p[p.length - 1];
  const pSecondLast = p.length >= 2 ? p[p.length - 2] : 'a';
  const sFirst = s[0];
  const sSecond = s.length >= 2 ? s[1] : 'a';
  const pEndVowel = VOWELS.has(pLast);
  const pDoubleCons = !pEndVowel && !VOWELS.has(pSecondLast);
  const sStartVowel = VOWELS.has(sFirst);
  const sDoubleCons = !sStartVowel && !VOWELS.has(sSecond);

  const linkVowels = ['a', 'o', 'i', 'e'];
  const linkConsonants = ['r', 'n', 'l', 'v'];
  let bridge = '';

  let joinedPrefix = p;
  let joinedSuffix = s;

  if (!pEndVowel && !sStartVowel) {
    const allowedClusters = new Set([
      'sh', 'ch', 'th', 'tr', 'dr', 'cr', 'gr', 'fr', 'fl', 'gl', 'bl', 'pl', 'nd', 'nt', 'rk', 'rn',
    ]);
    const pair = pLast + sFirst;
    if (pDoubleCons || sDoubleCons) {
      bridge = linkVowels[bridgeSeed % linkVowels.length];
    } else if (pLast === sFirst) {
      joinedSuffix = s.slice(1);
    } else if (!allowedClusters.has(pair)) {
      bridge = linkVowels[bridgeSeed % linkVowels.length];
    }
  } else if (pEndVowel && sStartVowel) {
    if (pLast === sFirst) {
      joinedSuffix = s.slice(1);
    } else if ((pLast === 'a' || pLast === 'o') && (sFirst === 'a' || sFirst === 'o')) {
      bridge = linkConsonants[bridgeSeed % linkConsonants.length];
    }
  }

  let raw = joinedPrefix + bridge + joinedSuffix;
  raw = raw.replace(/(.)\1\1+/g, '$1$1');
  raw = raw.replace(/q(?!u)/g, 'qu');

  if (raw.length > 11) {
    raw = raw.slice(0, 11);
  }
  if (raw.length < 5) {
    const pad = ['on', 'ix', 'ar', 'us'][bridgeSeed % 4];
    raw = raw + pad;
  }

  const formatted = raw.charAt(0).toUpperCase() + raw.slice(1);
  return { name: formatted, bridge };
}

export function computeDefensiveMatchups(
  primaryType: PokemonType,
  secondaryType: PokemonType | null
): TypeEffectivenessGroup[] {
  const buckets = new Map<number, PokemonType[]>();
  for (const atkType of POKEMON_TYPES) {
    const m1 = TYPE_CHART[atkType]?.[primaryType] ?? 1;
    const m2 = secondaryType ? TYPE_CHART[atkType]?.[secondaryType] ?? 1 : 1;
    const mult = m1 * m2;
    if (mult !== 1) {
      const list = buckets.get(mult) ?? [];
      list.push(atkType);
      buckets.set(mult, list);
    }
  }
  return Array.from(buckets.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([multiplier, types]) => ({ multiplier, types }));
}

const STAT_KEYS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const;

function buildLocationVariant(
  generatedName: string,
  basePrimary: PokemonType,
  baseSecondary: PokemonType | null,
  baseStats: PokemonRecord['stats'],
  shaHex: string,
  originRegion: TaxonomicRegion,
  userRegion: TaxonomicRegion
): LocationVariant {
  const appendedChar = userRegion.variantChar;
  const extendedShaHex = shaHex + appendedChar;
  const variantSha = sha256Bytes(new TextEncoder().encode(extendedShaHex));
  const [vh0, vh1] = variantSha.registers;

  const [biomeA, biomeB] = userRegion.biomeTypes;
  const primaryType: PokemonType = basePrimary !== biomeA ? biomeA : biomeB;
  let secondaryType: PokemonType | null;
  if (baseSecondary && baseSecondary !== primaryType && (vh1 & 1) === 1) {
    secondaryType = baseSecondary;
  } else if (basePrimary !== primaryType) {
    secondaryType = basePrimary;
  } else {
    secondaryType = biomeB !== primaryType ? biomeB : null;
  }

  const boostIdx = vh0 % STAT_KEYS.length;
  let dropIdx = (vh0 >>> 4) % STAT_KEYS.length;
  if (dropIdx === boostIdx) {
    dropIdx = (boostIdx + 2) % STAT_KEYS.length;
  }

  const nextStats = { ...baseStats };
  const boostKey = STAT_KEYS[boostIdx];
  const dropKey = STAT_KEYS[dropIdx];
  const dropDelta = Math.min(12, Math.max(0, nextStats[dropKey] - 15));
  nextStats[boostKey] += dropDelta;
  nextStats[dropKey] -= dropDelta;
  nextStats.total =
    nextStats.hp +
    nextStats.atk +
    nextStats.def +
    nextStats.spa +
    nextStats.spd +
    nextStats.spe;

  const adaptedTypeDesc = secondaryType
    ? `${TYPE_STYLES[primaryType].label}/${TYPE_STYLES[secondaryType].label}`
    : TYPE_STYLES[primaryType].label;

  return {
    region: userRegion,
    appendedChar,
    extendedShaHex,
    variantSha,
    variantName: generatedName,
    primaryType,
    secondaryType,
    effectiveStats: nextStats,
    defensiveMatchups: computeDefensiveMatchups(primaryType, secondaryType),
    adaptationNote: `Native ${originRegion.pokemonRegion} lineage adapted to ${userRegion.pokemonRegion} (${adaptedTypeDesc}) by appending '${appendedChar}' to the 64-char SHA digest.`,
  };
}

export function compileStringToPokemon(
  input: string,
  userRegion: TaxonomicRegion | null = null
): CompiledSpecimen {
  const { tokens, utf8Stream } = tokenizeString(input);
  const sha = sha256Bytes(utf8Stream);
  const [h0, h1, h2, h3, h4, h5, h6, h7] = sha.registers;

  // H0: Species & Typing Anchor from cristobalmitchell/pokedex (1..1025)
  const speciesIndex = h0 % POKEDEX.length;
  const anchorSpecies = POKEDEX[speciesIndex];

  // H1: Secondary Morpheme Donor from same primaryType pool (or secondaryType)
  const typePool = BY_PRIMARY_TYPE[anchorSpecies.primaryType] ?? POKEDEX;
  const donorSpecies = typePool[h1 % typePool.length];

  // H2: Select Onset Prefix source (0: Anchor EN, 1: Anchor JP, 2: Primary Type Etymology)
  const prefixMode = h2 % 3;
  let prefixText = '';
  let prefixSource = '';
  if (prefixMode === 0) {
    prefixText = extractOnsetStem(anchorSpecies.name, h2 >>> 4);
    prefixSource = `${anchorSpecies.name} (EN stem)`;
  } else if (prefixMode === 1) {
    prefixText = extractOnsetStem(anchorSpecies.japaneseName, h2 >>> 4);
    prefixSource = `${anchorSpecies.japaneseName} (JP stem)`;
  } else {
    const typePrefixes = TYPE_STYLES[anchorSpecies.primaryType].prefixes;
    prefixText = typePrefixes[(h2 >>> 4) % typePrefixes.length];
    prefixSource = `${TYPE_STYLES[anchorSpecies.primaryType].label} root`;
  }

  // H3: Select Coda Suffix source (0: Donor EN, 1: Donor JP, 2: Secondary/Primary Type Etymology)
  const suffixMode = h3 % 3;
  let suffixText = '';
  let suffixSource = '';
  if (suffixMode === 0) {
    suffixText = extractCodaStem(donorSpecies.name, h3 >>> 4);
    suffixSource = `${donorSpecies.name} (EN coda)`;
  } else if (suffixMode === 1) {
    suffixText = extractCodaStem(donorSpecies.japaneseName, h3 >>> 4);
    suffixSource = `${donorSpecies.japaneseName} (JP coda)`;
  } else {
    const targetType = anchorSpecies.secondaryType ?? anchorSpecies.primaryType;
    const typeSuffixes = TYPE_STYLES[targetType].suffixes;
    suffixText = typeSuffixes[(h3 >>> 4) % typeSuffixes.length];
    suffixSource = `${TYPE_STYLES[targetType].label} coda`;
  }

  // H4: Phonotactic Junction & Official Name Collision Guard
  let { name: generatedName, bridge: bridgeText } = smoothJunction(prefixText, suffixText, h4);
  let collisionAdjusted = false;
  if (OFFICIAL_NAMES_LOWER.has(generatedName.toLowerCase())) {
    const tags = ['a', 'is', 'or', 'en', 'ux', 'ar'];
    const ext = tags[(h4 >>> 8) % tags.length];
    generatedName = generatedName + ext;
    collisionAdjusted = true;
  }

  // H5: 6 Individual Values (5 bits each = 0..31)
  const ivs: IndividualValues = {
    hp: h5 & 31,
    atk: (h5 >>> 5) & 31,
    def: (h5 >>> 10) & 31,
    spa: (h5 >>> 15) & 31,
    spd: (h5 >>> 20) & 31,
    spe: (h5 >>> 25) & 31,
    sum: 0,
  };
  ivs.sum = ivs.hp + ivs.atk + ivs.def + ivs.spa + ivs.spd + ivs.spe;

  // H6: Nature
  const nature = NATURES[h6 % NATURES.length];

  // Effective Level-100-normalized specimen rating (Base + IVs + 10% nature shift)
  const calcStat = (key: keyof PokemonRecord['stats'], base: number, iv: number): number => {
    const raw = base + Math.round(iv * 0.5);
    if (nature.boosted === key) return Math.round(raw * 1.1);
    if (nature.lowered === key) return Math.round(raw * 0.9);
    return raw;
  };

  const hp = anchorSpecies.stats.hp + Math.round(ivs.hp * 0.5);
  const atk = calcStat('atk', anchorSpecies.stats.atk, ivs.atk);
  const def = calcStat('def', anchorSpecies.stats.def, ivs.def);
  const spa = calcStat('spa', anchorSpecies.stats.spa, ivs.spa);
  const spd = calcStat('spd', anchorSpecies.stats.spd, ivs.spd);
  const spe = calcStat('spe', anchorSpecies.stats.spe, ivs.spe);

  const effectiveStats = {
    hp,
    atk,
    def,
    spa,
    spd,
    spe,
    total: hp + atk + def + spa + spd + spe,
  };

  const specimenCode = `PKX-${sha.hex.slice(0, 4).toUpperCase()}-${sha.hex.slice(4, 8).toUpperCase()}`;
  const originRegion = getOriginRegionForGen(anchorSpecies.gen);
  const locationVariant =
    userRegion && userRegion.id !== originRegion.id
      ? buildLocationVariant(
          generatedName,
          anchorSpecies.primaryType,
          anchorSpecies.secondaryType,
          effectiveStats,
          sha.hex,
          originRegion,
          userRegion
        )
      : null;

  return {
    input,
    tokens,
    utf8ByteLength: utf8Stream.length,
    sha256: sha,
    specimenCode,
    generatedName,
    anchorSpecies,
    synthesis: {
      prefixText: prefixText.charAt(0).toUpperCase() + prefixText.slice(1).toLowerCase(),
      prefixSource,
      bridgeText,
      suffixText: suffixText.toLowerCase(),
      suffixSource,
      donorSpecies,
      collisionAdjusted,
    },
    ivs,
    nature,
    effectiveStats,
    defensiveMatchups: computeDefensiveMatchups(
      anchorSpecies.primaryType,
      anchorSpecies.secondaryType
    ),
    crestSeed: h7,
    originRegion,
    userRegion,
    locationVariant,
  };
}
