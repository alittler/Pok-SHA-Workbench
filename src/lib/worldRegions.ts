import { PokemonType } from './typeColors';

export interface TaxonomicRegion {
  id: string;
  pokemonRegion: string;
  demonym: string;
  variantChar: string;
  continent: 'Americas' | 'Europe' | 'Asia & Oceania' | 'Africa';
  densityTier: string;
  etymology: string;
  lat: number;
  lng: number;
  biomeTypes: [PokemonType, PokemonType];
  mapLabel?: boolean;
  labelDx?: number;
  labelDy?: number;
  labelAlign?: 'start' | 'middle' | 'end';
}

export const TAXONOMIC_REGIONS: TaxonomicRegion[] = [
  // Official Canonical Gen I-IX Regions
  {
    id: 'kanto',
    pokemonRegion: 'Kanto',
    demonym: 'Kantoan',
    variantChar: 'k',
    continent: 'Asia & Oceania',
    densityTier: 'Hyper-Dense Urban Hub (~1,340/km²)',
    etymology: 'Kantō Plain',
    lat: 35.68,
    lng: 139.77,
    biomeTypes: ['electric', 'normal'],
    mapLabel: true,
    labelDx: 3,
    labelDy: 1,
    labelAlign: 'start',
  },
  {
    id: 'johto',
    pokemonRegion: 'Johto',
    demonym: 'Johtonian',
    variantChar: 'j',
    continent: 'Asia & Oceania',
    densityTier: 'Cultural Core (~670/km²)',
    etymology: 'Kansai Heartland',
    lat: 35.01,
    lng: 135.76,
    biomeTypes: ['psychic', 'ghost'],
  },
  {
    id: 'hoenn',
    pokemonRegion: 'Hoenn',
    demonym: 'Hoennian',
    variantChar: 'h',
    continent: 'Asia & Oceania',
    densityTier: 'Cultural Core (~330/km²)',
    etymology: 'Kyūshū Archipelago',
    lat: 32.8,
    lng: 130.7,
    biomeTypes: ['water', 'fire'],
  },
  {
    id: 'sinnoh',
    pokemonRegion: 'Sinnoh',
    demonym: 'Sinnohan',
    variantChar: 's',
    continent: 'Asia & Oceania',
    densityTier: 'Frontier (~62/km²)',
    etymology: 'Hokkaidō Highlands',
    lat: 43.06,
    lng: 141.35,
    biomeTypes: ['ice', 'rock'],
  },
  {
    id: 'unova',
    pokemonRegion: 'Unova',
    demonym: 'Unovan',
    variantChar: 'u',
    continent: 'Americas',
    densityTier: 'Hyper-Dense Urban Hub (~2,000+/km²)',
    etymology: 'United States of America (NYC Metro)',
    lat: 40.71,
    lng: -74.01,
    biomeTypes: ['steel', 'electric'],
    mapLabel: true,
    labelDx: 3,
    labelDy: 1,
    labelAlign: 'start',
  },
  {
    id: 'kalos',
    pokemonRegion: 'Kalos',
    demonym: 'Kalosian',
    variantChar: 'f',
    continent: 'Europe',
    densityTier: 'Cultural Core (~120/km²)',
    etymology: 'Kallos (Beauty)',
    lat: 48.86,
    lng: 2.35,
    biomeTypes: ['fairy', 'psychic'],
    mapLabel: true,
    labelDx: -4,
    labelDy: 0.5,
    labelAlign: 'end',
  },
  {
    id: 'alola',
    pokemonRegion: 'Alola',
    demonym: 'Alolan',
    variantChar: 'a',
    continent: 'Americas',
    densityTier: 'Island Frontier (~85/km²)',
    etymology: 'Aloha Volcanic Isles',
    lat: 21.31,
    lng: -157.86,
    biomeTypes: ['water', 'fairy'],
    mapLabel: true,
    labelDx: 0,
    labelDy: -4,
    labelAlign: 'middle',
  },
  {
    id: 'galar',
    pokemonRegion: 'Galar',
    demonym: 'Galarian',
    variantChar: 'g',
    continent: 'Europe',
    densityTier: 'Cultural Core (~280/km²)',
    etymology: 'Gaelic / Gallant',
    lat: 52.48,
    lng: -1.89,
    biomeTypes: ['steel', 'dark'],
    mapLabel: true,
    labelDx: -3,
    labelDy: -2,
    labelAlign: 'end',
  },
  {
    id: 'paldea',
    pokemonRegion: 'Paldea',
    demonym: 'Paldean',
    variantChar: 'p',
    continent: 'Europe',
    densityTier: 'Frontier Core (~97/km²)',
    etymology: 'Aldea + Pala',
    lat: 40.42,
    lng: -3.7,
    biomeTypes: ['fire', 'fighting'],
    mapLabel: true,
    labelDx: -4,
    labelDy: 3,
    labelAlign: 'end',
  },

  // Global Density-Scaled Regions
  {
    id: 'cascadia',
    pokemonRegion: 'Cascadia',
    demonym: 'Cascadian',
    variantChar: 'c',
    continent: 'Americas',
    densityTier: 'Sinnoh-tier (~25/km²)',
    etymology: 'Vancouver + Cordillera / Aurora',
    lat: 49.28,
    lng: -123.12,
    biomeTypes: ['grass', 'water'],
    mapLabel: true,
    labelDx: 0,
    labelDy: -4,
    labelAlign: 'middle',
  },
  {
    id: 'aurelia',
    pokemonRegion: 'Aurelia',
    demonym: 'Aurelian',
    variantChar: 'w',
    continent: 'Americas',
    densityTier: 'Johto/Paldea-tier (~95/km²)',
    etymology: 'Aureus (golden) + -ia',
    lat: 36.77,
    lng: -119.42,
    biomeTypes: ['fire', 'ground'],
    mapLabel: true,
    labelDx: -3,
    labelDy: 1,
    labelAlign: 'end',
  },
  {
    id: 'laurentia',
    pokemonRegion: 'Laurentia',
    demonym: 'Laurentian',
    variantChar: 'l',
    continent: 'Americas',
    densityTier: 'Paldea-tier (~65/km²)',
    etymology: 'St. Lawrence + Laurentian Shield',
    lat: 45.5,
    lng: -79.38,
    biomeTypes: ['water', 'ice'],
    mapLabel: true,
    labelDx: 0,
    labelDy: -4,
    labelAlign: 'middle',
  },
  {
    id: 'aztlan',
    pokemonRegion: 'Aztlan',
    demonym: 'Aztlanian',
    variantChar: 'z',
    continent: 'Americas',
    densityTier: 'Hoenn-tier (~110/km²)',
    etymology: 'Aztlán + Anáhuac',
    lat: 19.43,
    lng: -99.13,
    biomeTypes: ['fire', 'dragon'],
    mapLabel: true,
    labelDx: -3,
    labelDy: 2,
    labelAlign: 'end',
  },
  {
    id: 'andora',
    pokemonRegion: 'Andora',
    demonym: 'Andoran',
    variantChar: 'd',
    continent: 'Americas',
    densityTier: 'Sinnoh-tier (~35/km²)',
    etymology: 'Andes + El Dorado',
    lat: -12.04,
    lng: -77.04,
    biomeTypes: ['rock', 'flying'],
    mapLabel: true,
    labelDx: -3,
    labelDy: 1,
    labelAlign: 'end',
  },
  {
    id: 'veridia',
    pokemonRegion: 'Veridia',
    demonym: 'Veridian',
    variantChar: 'v',
    continent: 'Americas',
    densityTier: 'Unova + Sinnoh split',
    etymology: 'Viridis (green) + Meridian',
    lat: -10.33,
    lng: -53.2,
    biomeTypes: ['grass', 'bug'],
    mapLabel: true,
    labelDx: 3,
    labelDy: 0,
    labelAlign: 'start',
  },
  {
    id: 'pampora',
    pokemonRegion: 'Pampora',
    demonym: 'Pamporan',
    variantChar: 'm',
    continent: 'Americas',
    densityTier: 'Sinnoh-tier (~18/km²)',
    etymology: 'Pampas + Austral',
    lat: -34.6,
    lng: -58.38,
    biomeTypes: ['normal', 'flying'],
    mapLabel: true,
    labelDx: 3,
    labelDy: 2,
    labelAlign: 'start',
  },
  {
    id: 'ausonia',
    pokemonRegion: 'Ausonia',
    demonym: 'Ausonian',
    variantChar: 'o',
    continent: 'Europe',
    densityTier: 'Johto-tier (~200/km²)',
    etymology: 'Ausonia (poetic Italy)',
    lat: 41.9,
    lng: 12.5,
    biomeTypes: ['rock', 'fire'],
    mapLabel: true,
    labelDx: 3,
    labelDy: 2,
    labelAlign: 'start',
  },
  {
    id: 'rhenis',
    pokemonRegion: 'Rhenis',
    demonym: 'Rhenish',
    variantChar: 'r',
    continent: 'Europe',
    densityTier: 'Kanto/Johto-tier (~260/km²)',
    etymology: 'Rhenus (Rhine)',
    lat: 50.11,
    lng: 8.68,
    biomeTypes: ['steel', 'grass'],
    mapLabel: true,
    labelDx: 3,
    labelDy: -2,
    labelAlign: 'start',
  },
  {
    id: 'nordica',
    pokemonRegion: 'Nordica',
    demonym: 'Nordic',
    variantChar: 'n',
    continent: 'Europe',
    densityTier: 'Sinnoh-tier (~22/km²)',
    etymology: 'Scandia + Nord',
    lat: 61.5,
    lng: 15.0,
    biomeTypes: ['ice', 'steel'],
    mapLabel: true,
    labelDx: 0,
    labelDy: -4,
    labelAlign: 'middle',
  },
  {
    id: 'hellas',
    pokemonRegion: 'Hellas',
    demonym: 'Hellenic',
    variantChar: 'e',
    continent: 'Europe',
    densityTier: 'Hoenn-tier (~80/km²)',
    etymology: 'Hellas',
    lat: 37.98,
    lng: 23.72,
    biomeTypes: ['water', 'electric'],
  },
  {
    id: 'vistula',
    pokemonRegion: 'Vistula',
    demonym: 'Vistulan',
    variantChar: 't',
    continent: 'Europe',
    densityTier: 'Paldea-tier (~120/km²)',
    etymology: 'Vistula + Slavia',
    lat: 52.23,
    lng: 21.01,
    biomeTypes: ['grass', 'dark'],
  },
  {
    id: 'goryeo',
    pokemonRegion: 'Goryeo',
    demonym: 'Goryean',
    variantChar: 'y',
    continent: 'Asia & Oceania',
    densityTier: 'Kanto-tier (~230/km²)',
    etymology: 'Goryeo + Han',
    lat: 37.56,
    lng: 126.97,
    biomeTypes: ['electric', 'steel'],
  },
  {
    id: 'sinitia',
    pokemonRegion: 'Sinitia',
    demonym: 'Sinitian',
    variantChar: 'x',
    continent: 'Asia & Oceania',
    densityTier: 'Super-Kanto (~650/km²)',
    etymology: 'Sinae + Initia',
    lat: 34.26,
    lng: 114.3,
    biomeTypes: ['dragon', 'fighting'],
    mapLabel: true,
    labelDx: -2,
    labelDy: -4,
    labelAlign: 'end',
  },
  {
    id: 'bharata',
    pokemonRegion: 'Bharata',
    demonym: 'Bharatan',
    variantChar: 'b',
    continent: 'Asia & Oceania',
    densityTier: 'Super-Kanto (~480/km²)',
    etymology: 'Bhārata + Indus',
    lat: 23.25,
    lng: 77.41,
    biomeTypes: ['psychic', 'grass'],
    mapLabel: true,
    labelDx: 0,
    labelDy: 4,
    labelAlign: 'middle',
  },
  {
    id: 'nusantara',
    pokemonRegion: 'Nusantara',
    demonym: 'Nusantaran',
    variantChar: 'i',
    continent: 'Asia & Oceania',
    densityTier: 'Hoenn/Alola-tier (~140/km²)',
    etymology: 'Nusantara (archipelago)',
    lat: -2.5,
    lng: 112.9,
    biomeTypes: ['water', 'bug'],
    mapLabel: true,
    labelDx: -3,
    labelDy: 3,
    labelAlign: 'end',
  },
  {
    id: 'rubalia',
    pokemonRegion: 'Rubalia',
    demonym: 'Rubalian',
    variantChar: 'q',
    continent: 'Asia & Oceania',
    densityTier: 'Sinnoh-tier (~30/km²)',
    etymology: "Arabia + Rub' al Khali",
    lat: 23.88,
    lng: 45.07,
    biomeTypes: ['ground', 'fire'],
    mapLabel: true,
    labelDx: 3,
    labelDy: 2,
    labelAlign: 'start',
  },
  {
    id: 'outbacka',
    pokemonRegion: 'Outbacka',
    demonym: 'Outbackan',
    variantChar: '7',
    continent: 'Asia & Oceania',
    densityTier: 'Ultra-Sinnoh (~3.5/km²)',
    etymology: 'Uluru + -ia',
    lat: -25.34,
    lng: 133.77,
    biomeTypes: ['ground', 'poison'],
    mapLabel: true,
    labelDx: 0,
    labelDy: 4,
    labelAlign: 'middle',
  },
  {
    id: 'aotearoa',
    pokemonRegion: 'Aotearoa',
    demonym: 'Aotearoan',
    variantChar: '9',
    continent: 'Asia & Oceania',
    densityTier: 'Sinnoh-tier (~20/km²)',
    etymology: 'Aotearoa + Zealandia',
    lat: -41.28,
    lng: 174.77,
    biomeTypes: ['flying', 'water'],
    mapLabel: true,
    labelDx: -2,
    labelDy: -4,
    labelAlign: 'end',
  },
  {
    id: 'kemet',
    pokemonRegion: 'Kemet',
    demonym: 'Kemetic',
    variantChar: '3',
    continent: 'Africa',
    densityTier: 'Kanto-tier along river (~1,500/km²)',
    etymology: 'Kemet (Black Land)',
    lat: 26.82,
    lng: 30.8,
    biomeTypes: ['ground', 'ghost'],
    mapLabel: true,
    labelDx: 3,
    labelDy: -1,
    labelAlign: 'start',
  },
  {
    id: 'maghrebia',
    pokemonRegion: 'Maghrebia',
    demonym: 'Maghrebian',
    variantChar: '4',
    continent: 'Africa',
    densityTier: 'Paldea-tier (~65/km²)',
    etymology: 'Maghreb (Atlas Coast)',
    lat: 31.79,
    lng: -4.09,
    biomeTypes: ['rock', 'ground'],
    mapLabel: true,
    labelDx: -3,
    labelDy: 1,
    labelAlign: 'end',
  },
  {
    id: 'yorubia',
    pokemonRegion: 'Yorubia',
    demonym: 'Yorubian',
    variantChar: '5',
    continent: 'Africa',
    densityTier: 'Kanto/Johto-tier (~240/km²)',
    etymology: 'Yoruba + Niger',
    lat: 7.38,
    lng: 3.94,
    biomeTypes: ['electric', 'grass'],
    mapLabel: true,
    labelDx: -3,
    labelDy: 2,
    labelAlign: 'end',
  },
  {
    id: 'kilisia',
    pokemonRegion: 'Kilisia',
    demonym: 'Kilisian',
    variantChar: '6',
    continent: 'Africa',
    densityTier: 'Paldea-tier (~85/km²)',
    etymology: 'Kilimanjaro + Rift',
    lat: -1.29,
    lng: 36.82,
    biomeTypes: ['normal', 'electric'],
    mapLabel: true,
    labelDx: 3,
    labelDy: 1,
    labelAlign: 'start',
  },
  {
    id: 'capia',
    pokemonRegion: 'Capia',
    demonym: 'Capian',
    variantChar: '8',
    continent: 'Africa',
    densityTier: 'Sinnoh-tier (~28/km²)',
    etymology: 'Cape + Kalahari',
    lat: -29.5,
    lng: 24.0,
    biomeTypes: ['rock', 'dark'],
    mapLabel: true,
    labelDx: 0,
    labelDy: 4,
    labelAlign: 'middle',
  },
];

const GEN_TO_REGION_ID: Record<string, string> = {
  I: 'kanto',
  II: 'johto',
  III: 'hoenn',
  IV: 'sinnoh',
  V: 'unova',
  VI: 'kalos',
  VII: 'alola',
  VIII: 'galar',
  IX: 'paldea',
};

export function getOriginRegionForGen(gen: string): TaxonomicRegion {
  const id = GEN_TO_REGION_ID[gen] ?? 'kanto';
  return TAXONOMIC_REGIONS.find((r) => r.id === id) ?? TAXONOMIC_REGIONS[0];
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestTaxonomicRegion(lat: number, lng: number): TaxonomicRegion {
  let best = TAXONOMIC_REGIONS[0];
  let bestDist = Infinity;
  for (const reg of TAXONOMIC_REGIONS) {
    const d = haversineKm(lat, lng, reg.lat, reg.lng);
    if (d < bestDist) {
      bestDist = d;
      best = reg;
    }
  }
  return best;
}

export function latLngToMapPixel(lat: number, lng: number): { x: number; y: number } {
  const clampedLat = Math.max(-59, Math.min(83, lat));
  const x = ((lng + 180) / 360) * 160;
  const y = ((84 - clampedLat) / 144) * 80;
  return { x, y };
}

export interface UserLocationState {
  lat: number;
  lng: number;
  label: string;
  source: 'gps' | 'timezone' | 'preset';
  region: TaxonomicRegion;
}

export interface LocationPreset {
  id: string;
  cityLabel: string;
  regionId: string;
  lat: number;
  lng: number;
}

export const LOCATION_PRESETS: LocationPreset[] = [
  { id: 'vancouver', cityLabel: 'Vancouver', regionId: 'cascadia', lat: 49.28, lng: -123.12 },
  { id: 'san-francisco', cityLabel: 'California', regionId: 'aurelia', lat: 37.77, lng: -122.42 },
  { id: 'new-york', cityLabel: 'New York', regionId: 'unova', lat: 40.71, lng: -74.01 },
  { id: 'mexico-city', cityLabel: 'Mexico City', regionId: 'aztlan', lat: 19.43, lng: -99.13 },
  { id: 'sao-paulo', cityLabel: 'São Paulo', regionId: 'veridia', lat: -23.55, lng: -46.63 },
  { id: 'london', cityLabel: 'London', regionId: 'galar', lat: 51.51, lng: -0.13 },
  { id: 'paris', cityLabel: 'Paris', regionId: 'kalos', lat: 48.86, lng: 2.35 },
  { id: 'madrid', cityLabel: 'Madrid', regionId: 'paldea', lat: 40.42, lng: -3.7 },
  { id: 'berlin', cityLabel: 'Berlin', regionId: 'rhenis', lat: 52.52, lng: 13.4 },
  { id: 'cairo', cityLabel: 'Cairo', regionId: 'kemet', lat: 30.04, lng: 31.24 },
  { id: 'tokyo', cityLabel: 'Tokyo', regionId: 'kanto', lat: 35.68, lng: 139.77 },
  { id: 'seoul', cityLabel: 'Seoul', regionId: 'goryeo', lat: 37.56, lng: 126.97 },
  { id: 'sydney', cityLabel: 'Sydney', regionId: 'outbacka', lat: -33.87, lng: 151.21 },
];

export function buildPresetLocation(preset: LocationPreset): UserLocationState {
  const region =
    TAXONOMIC_REGIONS.find((r) => r.id === preset.regionId) ??
    findNearestTaxonomicRegion(preset.lat, preset.lng);
  return {
    lat: preset.lat,
    lng: preset.lng,
    label: preset.cityLabel,
    source: 'preset',
    region,
  };
}

const TIMEZONE_TO_REGION: Record<string, { regionId: string; city: string; lat?: number; lng?: number }> = {
  'America/Vancouver': { regionId: 'cascadia', city: 'Vancouver', lat: 49.28, lng: -123.12 },
  'Canada/Pacific': { regionId: 'cascadia', city: 'Vancouver', lat: 49.28, lng: -123.12 },
  'America/Victoria': { regionId: 'cascadia', city: 'Victoria', lat: 48.43, lng: -123.37 },
  'America/Whitehorse': { regionId: 'cascadia', city: 'Yukon', lat: 60.72, lng: -135.05 },
  'America/Dawson': { regionId: 'cascadia', city: 'Yukon', lat: 64.06, lng: -139.43 },
  'America/Edmonton': { regionId: 'cascadia', city: 'Alberta', lat: 53.54, lng: -113.49 },
  'Canada/Mountain': { regionId: 'cascadia', city: 'Alberta', lat: 53.54, lng: -113.49 },
  'America/Los_Angeles': { regionId: 'aurelia', city: 'US Pacific', lat: 37.77, lng: -122.42 },
  'US/Pacific': { regionId: 'aurelia', city: 'US Pacific', lat: 37.77, lng: -122.42 },
  'America/Tijuana': { regionId: 'aurelia', city: 'Baja', lat: 32.51, lng: -117.04 },
  'America/Phoenix': { regionId: 'aurelia', city: 'Southwest' },
  'America/Denver': { regionId: 'cascadia', city: 'Rockies' },
  'US/Mountain': { regionId: 'cascadia', city: 'Rockies' },
  'America/Toronto': { regionId: 'laurentia', city: 'Toronto', lat: 43.65, lng: -79.38 },
  'Canada/Eastern': { regionId: 'laurentia', city: 'Toronto', lat: 43.65, lng: -79.38 },
  'America/Montreal': { regionId: 'laurentia', city: 'Montreal', lat: 45.5, lng: -73.57 },
  'America/Chicago': { regionId: 'laurentia', city: 'Chicago', lat: 41.88, lng: -87.63 },
  'US/Central': { regionId: 'laurentia', city: 'Chicago', lat: 41.88, lng: -87.63 },
  'America/Detroit': { regionId: 'laurentia', city: 'Detroit' },
  'America/Winnipeg': { regionId: 'laurentia', city: 'Winnipeg' },
  'Canada/Central': { regionId: 'laurentia', city: 'Winnipeg' },
  'America/New_York': { regionId: 'unova', city: 'New York', lat: 40.71, lng: -74.01 },
  'US/Eastern': { regionId: 'unova', city: 'New York', lat: 40.71, lng: -74.01 },
  'America/Mexico_City': { regionId: 'aztlan', city: 'Mexico City' },
  'America/Monterrey': { regionId: 'aztlan', city: 'Monterrey' },
  'America/Cancun': { regionId: 'aztlan', city: 'Cancún' },
  'America/Lima': { regionId: 'andora', city: 'Lima' },
  'America/Bogota': { regionId: 'andora', city: 'Bogotá' },
  'America/Guayaquil': { regionId: 'andora', city: 'Ecuador' },
  'America/La_Paz': { regionId: 'andora', city: 'La Paz' },
  'America/Sao_Paulo': { regionId: 'veridia', city: 'São Paulo', lat: -23.55, lng: -46.63 },
  'America/Manaus': { regionId: 'veridia', city: 'Manaus' },
  'America/Argentina/Buenos_Aires': { regionId: 'pampora', city: 'Buenos Aires' },
  'America/Buenos_Aires': { regionId: 'pampora', city: 'Buenos Aires' },
  'America/Santiago': { regionId: 'pampora', city: 'Santiago' },
  'America/Montevideo': { regionId: 'pampora', city: 'Montevideo' },
  'Pacific/Honolulu': { regionId: 'alola', city: 'Honolulu' },
  'Europe/London': { regionId: 'galar', city: 'London', lat: 51.51, lng: -0.13 },
  'Europe/Dublin': { regionId: 'galar', city: 'Dublin' },
  'Europe/Paris': { regionId: 'kalos', city: 'Paris' },
  'Europe/Madrid': { regionId: 'paldea', city: 'Madrid' },
  'Europe/Lisbon': { regionId: 'paldea', city: 'Lisbon' },
  'Europe/Rome': { regionId: 'ausonia', city: 'Rome' },
  'Europe/Berlin': { regionId: 'rhenis', city: 'Berlin', lat: 52.52, lng: 13.4 },
  'Europe/Amsterdam': { regionId: 'rhenis', city: 'Amsterdam' },
  'Europe/Brussels': { regionId: 'rhenis', city: 'Brussels' },
  'Europe/Zurich': { regionId: 'rhenis', city: 'Zurich' },
  'Europe/Vienna': { regionId: 'rhenis', city: 'Vienna' },
  'Europe/Stockholm': { regionId: 'nordica', city: 'Stockholm' },
  'Europe/Oslo': { regionId: 'nordica', city: 'Oslo' },
  'Europe/Copenhagen': { regionId: 'nordica', city: 'Copenhagen' },
  'Europe/Helsinki': { regionId: 'nordica', city: 'Helsinki' },
  'Europe/Athens': { regionId: 'hellas', city: 'Athens' },
  'Europe/Warsaw': { regionId: 'vistula', city: 'Warsaw' },
  'Europe/Prague': { regionId: 'vistula', city: 'Prague' },
  'Asia/Tokyo': { regionId: 'kanto', city: 'Tokyo' },
  'Asia/Osaka': { regionId: 'johto', city: 'Osaka' },
  'Asia/Seoul': { regionId: 'goryeo', city: 'Seoul' },
  'Asia/Shanghai': { regionId: 'sinitia', city: 'Shanghai' },
  'Asia/Hong_Kong': { regionId: 'sinitia', city: 'Hong Kong' },
  'Asia/Taipei': { regionId: 'sinitia', city: 'Taipei' },
  'Asia/Kolkata': { regionId: 'bharata', city: 'India' },
  'Asia/Calcutta': { regionId: 'bharata', city: 'India' },
  'Asia/Jakarta': { regionId: 'nusantara', city: 'Jakarta' },
  'Asia/Singapore': { regionId: 'nusantara', city: 'Singapore' },
  'Asia/Manila': { regionId: 'nusantara', city: 'Manila' },
  'Asia/Riyadh': { regionId: 'rubalia', city: 'Riyadh' },
  'Asia/Dubai': { regionId: 'rubalia', city: 'Dubai' },
  'Australia/Sydney': { regionId: 'outbacka', city: 'Sydney', lat: -33.87, lng: 151.21 },
  'Australia/Melbourne': { regionId: 'outbacka', city: 'Melbourne', lat: -37.81, lng: 144.96 },
  'Australia/Perth': { regionId: 'outbacka', city: 'Perth' },
  'Pacific/Auckland': { regionId: 'aotearoa', city: 'Auckland' },
  'Africa/Cairo': { regionId: 'kemet', city: 'Cairo' },
  'Africa/Casablanca': { regionId: 'maghrebia', city: 'Casablanca' },
  'Africa/Algiers': { regionId: 'maghrebia', city: 'Algiers' },
  'Africa/Tunis': { regionId: 'maghrebia', city: 'Tunis' },
  'Africa/Lagos': { regionId: 'yorubia', city: 'Lagos' },
  'Africa/Accra': { regionId: 'yorubia', city: 'Accra' },
  'Africa/Nairobi': { regionId: 'kilisia', city: 'Nairobi' },
  'Africa/Addis_Ababa': { regionId: 'kilisia', city: 'Addis Ababa' },
  'Africa/Johannesburg': { regionId: 'capia', city: 'Johannesburg' },
};

export function detectLocationFromTimezone(): UserLocationState | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!tz) return null;
    const direct = TIMEZONE_TO_REGION[tz];
    if (direct) {
      const region = TAXONOMIC_REGIONS.find((r) => r.id === direct.regionId);
      if (region) {
        return {
          lat: direct.lat ?? region.lat,
          lng: direct.lng ?? region.lng,
          label: direct.city,
          source: 'timezone',
          region,
        };
      }
    }
    const [continent] = tz.split('/');
    const fallbackRegionId =
      continent === 'Europe'
        ? 'rhenis'
        : continent === 'Asia'
        ? 'sinitia'
        : continent === 'Australia'
        ? 'outbacka'
        : continent === 'Africa'
        ? 'kilisia'
        : continent === 'America'
        ? 'unova'
        : null;
    if (fallbackRegionId) {
      const region = TAXONOMIC_REGIONS.find((r) => r.id === fallbackRegionId);
      if (region) {
        const city = tz.split('/').pop()?.replace(/_/g, ' ') || region.pokemonRegion;
        return {
          lat: region.lat,
          lng: region.lng,
          label: city,
          source: 'timezone',
          region,
        };
      }
    }
  } catch {
    // ignore Intl errors
  }
  return null;
}

