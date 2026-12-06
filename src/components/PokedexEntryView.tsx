import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  MapPin,
  Share2,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  buildEntryShareUrl,
  buildSavedPageId,
  downloadPokedexCardPng,
  EntryScreen,
  SavedPokedexPage,
} from '../lib/entrySharing';
import { CompiledSpecimen, compileStringToPokemon } from '../lib/pokemonCompiler';
import { getTypeStyle, PokemonType } from '../lib/typeColors';
import {
  buildPresetLocation,
  LOCATION_PRESETS,
  TAXONOMIC_REGIONS,
  UserLocationState,
} from '../lib/worldRegions';
import {
  PixelArrow,
  PixelEvoArrow,
  PixelHabitatIcon,
  PixelPokeball,
  PixelShapeIcon,
  PixelSprite,
  playRetroCry,
} from './PixelSprite';
import { PixelWorldMap } from './PixelWorldMap';

type LowerDataMode = 'abilities' | 'matchups' | 'habitat' | 'shape';

interface PokedexEntryViewProps {
  input: string;
  onInputChange: (val: string) => void;
  specimen: CompiledSpecimen;
  savedInputs: string[];
  onOpenConverter: () => void;
  userLocation: UserLocationState | null;
  onChangeUserLocation: (loc: UserLocationState | null) => void;
  onDetectTimezone: () => void;
  screen: EntryScreen;
  onScreenChange: (screen: EntryScreen) => void;
  shiny: boolean;
  onShinyChange: (shiny: boolean) => void;
  showNative: boolean;
  onShowNativeChange: (showNative: boolean) => void;
  savedPages: SavedPokedexPage[];
  onToggleSavePage: () => void;
  onLoadSavedPage: (page: SavedPokedexPage) => void;
  onRemoveSavedPage: (id: string) => void;
}

const ENTRY_TABS: EntryScreen[] = ['INFO', 'AREA', 'FORMS', 'DATA'];

const STAT_BAR_CONFIG: Array<{
  key: 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe';
  label: string;
  fillHex: string;
  trackHex: string;
  borderHex: string;
}> = [
  { key: 'hp', label: 'HP', fillHex: '#48D028', trackHex: '#E4F4DC', borderHex: '#207818' },
  { key: 'atk', label: 'Attack', fillHex: '#E82838', trackHex: '#F8DCDC', borderHex: '#901820' },
  { key: 'def', label: 'Defense', fillHex: '#F07818', trackHex: '#F8E4D4', borderHex: '#984008' },
  { key: 'spa', label: 'Sp. Atk', fillHex: '#F04890', trackHex: '#F8DCE8', borderHex: '#981858' },
  { key: 'spd', label: 'Sp. Def', fillHex: '#F0C018', trackHex: '#F6F0D0', borderHex: '#987008' },
  { key: 'spe', label: 'Speed', fillHex: '#5888F8', trackHex: '#E0E8F8', borderHex: '#2848A0' },
];

const RetroTypeBadge: React.FC<{ type: PokemonType; compact?: boolean }> = ({
  type,
  compact = false,
}) => {
  const style = getTypeStyle(type);
  return (
    <span
      className={`pixel-type-chip inline-flex items-center justify-center font-pixel font-bold tracking-wider select-none ${
        compact ? 'min-w-[82px] px-2 py-0.5 text-[10px]' : 'min-w-[100px] px-3 py-1 text-xs'
      }`}
      style={{
        backgroundColor: style.retroBg,
        color: '#FFFFFF',
        textShadow: '1px 1px 0 #18181B, -1px 0 0 rgba(24,24,27,0.35), 0 -1px 0 rgba(24,24,27,0.35)',
      }}
    >
      {style.retroLabel}
    </span>
  );
};

function formatImperialHeight(meters: number): string {
  const totalInches = Math.max(1, Math.round(meters * 39.3701));
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${String(inches).padStart(2, '0')}"`;
}

function formatImperialWeight(kg: number): string {
  const lbs = Math.max(0.1, kg * 2.20462);
  return `${lbs.toFixed(1)} lbs`;
}

function synthesizePokedexLore(
  specimen: CompiledSpecimen,
  activeName: string,
  hasVariant: boolean
): string {
  const { anchorSpecies, nature, originRegion, locationVariant } = specimen;
  const rawDesc = anchorSpecies.description?.trim() || '';
  const baseLore = rawDesc
    ? (() => {
        const escapedAnchor = anchorSpecies.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const replaced = rawDesc.replace(new RegExp(`\\b${escapedAnchor}\\b`, 'gi'), activeName);
        return replaced.toLowerCase().includes(activeName.toLowerCase())
          ? replaced
          : `${activeName}: ${replaced}`;
      })()
    : `${activeName} is a ${nature.name.toLowerCase()}-natured ${anchorSpecies.classification.toLowerCase()} cataloged under ${specimen.specimenCode}.`;

  if (hasVariant && locationVariant) {
    return `${baseLore} Migrated from ${originRegion.pokemonRegion} to ${locationVariant.region.pokemonRegion} (SHA+${locationVariant.appendedChar.toUpperCase()}).`;
  }
  return baseLore;
}

export const PokedexEntryView: React.FC<PokedexEntryViewProps> = ({
  input,
  onInputChange,
  specimen,
  savedInputs,
  onOpenConverter,
  userLocation,
  onChangeUserLocation,
  onDetectTimezone,
  screen,
  onScreenChange,
  shiny,
  onShinyChange,
  showNative,
  onShowNativeChange,
  savedPages,
  onToggleSavePage,
  onLoadSavedPage,
  onRemoveSavedPage,
}) => {
  const [lowerMode, setLowerMode] = useState<LowerDataMode>('habitat');
  const [copiedTarget, setCopiedTarget] = useState<string | null>(null);

  const activeVariant = !showNative ? specimen.locationVariant : null;
  const activeName = activeVariant ? activeVariant.variantName : specimen.generatedName;
  const activePrimaryType = activeVariant ? activeVariant.primaryType : specimen.anchorSpecies.primaryType;
  const activeSecondaryType = activeVariant
    ? activeVariant.secondaryType
    : specimen.anchorSpecies.secondaryType;
  const activeShaBytes = activeVariant ? activeVariant.variantSha.bytes : specimen.sha256.bytes;
  const activeStats = activeVariant ? activeVariant.effectiveStats : specimen.effectiveStats;
  const activeMatchups = activeVariant
    ? activeVariant.defensiveMatchups
    : specimen.defensiveMatchups;
  const activeDisplayRegion = activeVariant ? activeVariant.region : specimen.originRegion;

  const currentPageId = buildSavedPageId({
    input,
    screen,
    regionId: userLocation?.region.id ?? null,
    shiny,
    showNative,
  });
  const isCurrentPageSaved = savedPages.some((p) => p.id === currentPageId);

  const loreText = useMemo(
    () => synthesizePokedexLore(specimen, activeName, Boolean(activeVariant)),
    [specimen, activeName, activeVariant]
  );
  const heightFt = useMemo(
    () => formatImperialHeight(specimen.anchorSpecies.heightM),
    [specimen.anchorSpecies.heightM]
  );
  const weightLbs = useMemo(
    () => formatImperialWeight(specimen.anchorSpecies.weightKg),
    [specimen.anchorSpecies.weightKg]
  );

  const copyShareUrl = async (
    targetKey: string,
    params: {
      input: string;
      screen: EntryScreen;
      regionId: string | null;
      shiny: boolean;
      showNative: boolean;
    }
  ) => {
    const url = buildEntryShareUrl(params);
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedTarget(targetKey);
      window.setTimeout(() => {
        setCopiedTarget((prev) => (prev === targetKey ? null : prev));
      }, 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const cycleTab = (dir: -1 | 1) => {
    const idx = ENTRY_TABS.indexOf(screen);
    const next = (idx + dir + ENTRY_TABS.length) % ENTRY_TABS.length;
    onScreenChange(ENTRY_TABS[next]);
  };

  const cycleRegistry = (dir: -1 | 1) => {
    if (savedInputs.length === 0) return;
    const idx = savedInputs.indexOf(input);
    const nextIdx =
      idx === -1
        ? 0
        : (idx + dir + savedInputs.length) % savedInputs.length;
    onInputChange(savedInputs[nextIdx]);
  };

  return (
    <div className="space-y-6">
      {/* Top Specimen & Observer Location Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
            <label htmlFor="pokedex-entry-seed" className="text-xs font-semibold text-slate-700 whitespace-nowrap">
              Active String
            </label>
            <input
              id="pokedex-entry-seed"
              type="text"
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
              placeholder="Type any string..."
              className="flex-1 min-w-[180px] max-w-sm rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-mono text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            {savedInputs.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => cycleRegistry(-1)}
                  title="Previous saved specimen"
                  className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => cycleRegistry(1)}
                  title="Next saved specimen"
                  className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {specimen.locationVariant && (
              <button
                type="button"
                onClick={() => onShowNativeChange(!showNative)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !showNative
                    ? 'border-cyan-500 bg-cyan-50 text-cyan-950'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>
                  {showNative
                    ? `Native (${specimen.originRegion.pokemonRegion})`
                    : `${specimen.locationVariant.region.pokemonRegion} Variant`}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onShinyChange(!shiny)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                shiny
                  ? 'border-amber-400 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{shiny ? 'Shiny Palette' : 'Standard Palette'}</span>
            </button>

            <button
              type="button"
              onClick={() => playRetroCry(activeShaBytes)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Play Cry</span>
            </button>

            <button
              type="button"
              onClick={() =>
                copyShareUrl('current', {
                  input,
                  screen,
                  regionId: userLocation?.region.id ?? null,
                  shiny,
                  showNative,
                })
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                copiedTarget === 'current'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              {copiedTarget === 'current' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
              <span>{copiedTarget === 'current' ? 'Link Copied' : 'Share Link'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSavePage}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isCurrentPageSaved
                  ? 'border-blue-600 bg-blue-50 text-blue-900'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isCurrentPageSaved ? 'fill-blue-600 text-blue-600' : ''}`} />
              <span>{isCurrentPageSaved ? 'Saved Page' : 'Save Page'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadPokedexCardPng({
                  specimen,
                  screen,
                  shiny,
                  showNative,
                  loreText,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save PNG</span>
            </button>

            <button
              type="button"
              onClick={onOpenConverter}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Inspect SHA Trace
            </button>
          </div>
        </div>

        {/* Browser Timezone & Taxonomic Region Selector */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={onDetectTimezone}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 font-medium text-slate-700 cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5 text-blue-700" />
            <span>Use Browser Timezone</span>
          </button>

          <select
            aria-label="Select observer taxonomic region"
            value={
              userLocation
                ? LOCATION_PRESETS.find((p) => p.cityLabel === userLocation.label)
                  ? `preset:${LOCATION_PRESETS.find((p) => p.cityLabel === userLocation.label)!.id}`
                  : `region:${userLocation.region.id}`
                : ''
            }
            onChange={(e) => {
              const val = e.target.value;
              if (!val) {
                onChangeUserLocation(null);
                return;
              }
              if (val.startsWith('preset:')) {
                const preset = LOCATION_PRESETS.find((p) => p.id === val.slice(7));
                if (preset) onChangeUserLocation(buildPresetLocation(preset));
                return;
              }
              if (val.startsWith('region:')) {
                const reg = TAXONOMIC_REGIONS.find((r) => r.id === val.slice(7));
                if (reg) {
                  onChangeUserLocation({
                    lat: reg.lat,
                    lng: reg.lng,
                    label: reg.pokemonRegion,
                    source: 'preset',
                    region: reg,
                  });
                }
              }
            }}
            className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          >
            <option value="">Native Form Only ({specimen.originRegion.pokemonRegion})</option>
            <optgroup label="City Presets">
              {LOCATION_PRESETS.map((p) => {
                const reg = TAXONOMIC_REGIONS.find((r) => r.id === p.regionId);
                return (
                  <option key={p.id} value={`preset:${p.id}`}>
                    {p.cityLabel} → {reg?.pokemonRegion ?? p.regionId} (SHA+{reg?.variantChar})
                  </option>
                );
              })}
            </optgroup>
            <optgroup label="All Taxonomic Regions">
              {TAXONOMIC_REGIONS.map((r) => (
                <option key={r.id} value={`region:${r.id}`}>
                  {r.pokemonRegion} (SHA+{r.variantChar})
                </option>
              ))}
            </optgroup>
          </select>

          {userLocation && (
            <>
              <span className="font-mono text-[11px] text-slate-600">
                Origin: <strong className="text-slate-900">{specimen.originRegion.pokemonRegion}</strong> · Local:{' '}
                <strong className="text-blue-700">{userLocation.region.pokemonRegion}</strong>{' '}
                {specimen.locationVariant
                  ? `(Appended '${specimen.locationVariant.appendedChar}')`
                  : '(Same region — Native Form)'}
              </span>
              <button
                type="button"
                onClick={() => onChangeUserLocation(null)}
                title="Clear location"
                className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Authentic In-Game 3D-Bevelled Pixel Pokédex Viewport */}
      <div className="max-w-[820px] mx-auto bg-zinc-900 p-2 sm:p-3 border-4 border-zinc-950 font-pixel">
        {/* Top Handheld Sub-Navigation Header (3D extruded DS tabs) */}
        <div
          className="bg-[#2898D0] border-2 border-zinc-900 px-3 py-2 flex items-center justify-between gap-2"
          style={{
            boxShadow: 'inset 0 2px 0 #70D8F8, inset 0 -2px 0 #106898',
          }}
        >
          <button
            type="button"
            onClick={() => cycleTab(-1)}
            aria-label="Previous Pokédex screen"
            className="pixel-ds-tile w-8 h-8 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
          >
            <PixelArrow dir="left" size={16} />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2.5 overflow-x-auto pb-0.5">
            {ENTRY_TABS.map((tab) => {
              const active = screen === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onScreenChange(tab)}
                  className={`px-3.5 py-1 text-xs sm:text-sm font-bold tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'pixel-ds-tab-active' : 'pixel-ds-tab hover:brightness-105'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => cycleTab(1)}
            aria-label="Next Pokédex screen"
            className="pixel-ds-tile w-8 h-8 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
          >
            <PixelArrow dir="right" size={16} />
          </button>
        </div>

        {/* SCREEN 1: INFO */}
        {screen === 'INFO' && (
          <div className="pixel-checker-indigo border-x-2 border-b-2 border-zinc-900 p-4 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-[196px_1fr] gap-4 items-start">
              {/* Double-bordered Sprite Frame */}
              <div className="pixel-gba-outer mx-auto sm:mx-0 w-[196px]">
                <div className="pixel-gba-inner h-[180px] flex flex-col items-center justify-center relative">
                  <PixelSprite
                    shaBytes={activeShaBytes}
                    primaryType={activePrimaryType}
                    secondaryType={activeSecondaryType}
                    shape={specimen.anchorSpecies.shape}
                    shiny={shiny}
                    variantChar={activeVariant?.appendedChar ?? null}
                    size={128}
                  />
                  <span className="absolute bottom-1.5 right-2 text-[10px] font-bold text-zinc-400">
                    {shiny ? 'SHINY' : activeVariant ? `+${activeVariant.appendedChar.toUpperCase()}` : 'STD'}
                  </span>
                </div>
              </div>

              {/* Right Column: Name/Species Card + 3D Type Badges */}
              <div className="space-y-3.5">
                <div className="pixel-gba-outer">
                  <div className="pixel-gba-inner px-4 py-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PixelPokeball size={18} />
                        <span className="text-base sm:text-lg font-bold tracking-wide text-zinc-900 truncate">
                          {activeName.toUpperCase()}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-zinc-500 shrink-0">
                        {specimen.specimenCode}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm text-zinc-800 pl-7">
                      {specimen.anchorSpecies.classification}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pl-0.5">
                  <RetroTypeBadge type={activePrimaryType} />
                  {activeSecondaryType && (
                    <RetroTypeBadge type={activeSecondaryType} />
                  )}
                </div>

                <div className="pixel-ds-tile px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-zinc-800">
                  <span>
                    BASE: #{String(specimen.anchorSpecies.id).padStart(4, '0')} {specimen.anchorSpecies.name}
                  </span>
                  <span>
                    REGION: {activeDisplayRegion.pokemonRegion.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Middle Horizontal White Bar */}
            <div className="bg-white border-y-2 border-zinc-900 -mx-4 sm:-mx-6 px-5 py-2 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm font-bold text-zinc-900 tabular-nums">
              <span>No. {String(specimen.anchorSpecies.id).padStart(4, '0')}</span>
              <span>HT {heightFt}</span>
              <span>WT {weightLbs}</span>
            </div>

            {/* Bottom Double-Bordered Pokédex Entry Box */}
            <div className="pixel-gba-outer">
              <div className="pixel-gba-inner px-4 py-3.5 min-h-[108px] flex flex-col justify-between gap-3">
                <p className="text-xs sm:text-[13px] leading-relaxed text-zinc-900">
                  {loreText}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t-2 border-zinc-200 text-[10px] text-zinc-500">
                  <span>
                    {activeVariant
                      ? `SHA+1: ...${specimen.sha256.hex.slice(-16)}`
                      : `SHA-256: ${specimen.sha256.hex.slice(0, 20)}...`}
                    {activeVariant && (
                      <strong className="ml-0.5 px-1 bg-cyan-200 text-zinc-900">
                        {activeVariant.appendedChar}
                      </strong>
                    )}
                  </span>
                  <span>SEED: &quot;{specimen.input || '(EMPTY)'}&quot;</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 2: DATA (Matched closely to attached 6jwEmaF_bee7d584.png 3D bevelled layout) */}
        {screen === 'DATA' && (
          <div className="border-x-2 border-b-2 border-zinc-900 bg-white">
            {/* 3D Bevelled Cyan Name Bar */}
            <div
              className="bg-[#1898C8] border-b-2 border-zinc-900 px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2"
              style={{
                boxShadow: 'inset 0 2px 0 #68D8F8, inset 0 -2px 0 #0E6888',
              }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <PixelPokeball size={16} />
                <span className="text-sm sm:text-base font-bold text-white tracking-wide pixel-text-shadow truncate">
                  {activeName}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <RetroTypeBadge type={activePrimaryType} compact />
                {activeSecondaryType && (
                  <RetroTypeBadge type={activeSecondaryType} compact />
                )}
              </div>
            </div>

            {/* Upper Grid Background Area */}
            <div className="pixel-ds-grid p-3.5 sm:p-4 grid grid-cols-1 md:grid-cols-[1.08fr_1fr] gap-4 items-start">
              {/* Left 3D Cyan Stats Panel with Recessed Tracks & Extruded Bars */}
              <div className="pixel-cyan-panel p-3 space-y-2.5">
                {STAT_BAR_CONFIG.map((row) => {
                  const val = activeStats[row.key];
                  const pct = Math.min(100, Math.max(8, (val / 180) * 100));
                  return (
                    <div key={row.key} className="grid grid-cols-[94px_1fr_32px] items-center gap-2">
                      <span className="text-[11px] font-bold text-white pixel-text-shadow">
                        {row.label}
                      </span>
                      <div
                        className="pixel-stat-track h-5 border-2 overflow-hidden"
                        style={{
                          backgroundColor: row.trackHex,
                          borderColor: row.borderHex,
                        }}
                      >
                        <div
                          className="pixel-stat-fill h-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: row.fillHex,
                            borderRight: `2px solid ${row.borderHex}`,
                          }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-white text-right tabular-nums pixel-text-shadow">
                        {val}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Right Side: Lineage Tiles, Type/Shape/Habitat Tiles & 3D Push-Buttons */}
              <div className="space-y-3">
                <div className="flex items-center justify-center gap-2.5">
                  <div className="pixel-ds-tile p-2 w-24 h-24 flex flex-col items-center justify-center">
                    <span className="text-[10px] text-zinc-500">
                      #{String(specimen.anchorSpecies.id).padStart(4, '0')}
                    </span>
                    <span className="text-[11px] font-bold text-zinc-900 text-center truncate w-full mt-1">
                      {specimen.anchorSpecies.name}
                    </span>
                    <span className="text-[9px] text-zinc-500 mt-1">
                      {specimen.originRegion.pokemonRegion.toUpperCase()}
                    </span>
                  </div>

                  <PixelEvoArrow size={26} />

                  <div className="pixel-cyan-panel p-1.5 w-24 h-24 flex items-center justify-center">
                    <PixelSprite
                      shaBytes={activeShaBytes}
                      primaryType={activePrimaryType}
                      secondaryType={activeSecondaryType}
                      shape={specimen.anchorSpecies.shape}
                      shiny={shiny}
                      variantChar={activeVariant?.appendedChar ?? null}
                      size={74}
                    />
                  </div>
                </div>

                {/* Tile Row: Type Stack, Shape Tile, Habitat Tile */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="pixel-ds-tile p-1.5 flex flex-col items-center justify-center gap-1">
                    <RetroTypeBadge type={activePrimaryType} compact />
                    {activeSecondaryType && (
                      <RetroTypeBadge type={activeSecondaryType} compact />
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setLowerMode('shape')}
                    title={`Inspect shape: ${specimen.anchorSpecies.shape}`}
                    className={`p-1.5 flex flex-col items-center justify-center cursor-pointer ${
                      lowerMode === 'shape' ? 'pixel-ds-tile-selected' : 'pixel-ds-tile hover:bg-slate-50'
                    }`}
                  >
                    <PixelShapeIcon shape={specimen.anchorSpecies.shape} size={42} />
                    <span className="text-[9px] text-zinc-700 mt-0.5 truncate max-w-full">
                      {specimen.anchorSpecies.shape}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLowerMode('habitat')}
                    title={`Inspect habitat: ${specimen.anchorSpecies.habitat ?? 'Wild'}`}
                    className={`p-1.5 flex flex-col items-center justify-center cursor-pointer ${
                      lowerMode === 'habitat' ? 'pixel-ds-tile-selected' : 'pixel-ds-tile hover:bg-slate-50'
                    }`}
                  >
                    <PixelHabitatIcon habitat={specimen.anchorSpecies.habitat} size={42} />
                    <span className="text-[9px] text-zinc-700 mt-0.5 truncate max-w-full">
                      {specimen.anchorSpecies.habitat ?? 'Wild'}
                    </span>
                  </button>
                </div>

                {/* Tactile 3D Cyan Push-Buttons */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setLowerMode('abilities')}
                    className={`py-1.5 px-3 text-xs font-bold cursor-pointer ${
                      lowerMode === 'abilities' ? 'pixel-ds-button-active' : 'pixel-ds-button'
                    }`}
                  >
                    Abilities
                  </button>
                  <button
                    type="button"
                    onClick={() => setLowerMode('matchups')}
                    className={`py-1.5 px-3 text-xs font-bold cursor-pointer ${
                      lowerMode === 'matchups' ? 'pixel-ds-button-active' : 'pixel-ds-button'
                    }`}
                  >
                    Matchups
                  </button>
                </div>
              </div>
            </div>

            {/* Lower Bevelled DS Screen Panel */}
            <div
              className="bg-[#38A8D8] border-t-2 border-zinc-900 p-3"
              style={{
                boxShadow: 'inset 0 2px 0 #7CE0FF, inset 0 -2px 0 #187098',
              }}
            >
              <div className="pixel-gba-outer">
                <div className="pixel-gba-inner p-3.5 text-xs text-zinc-900 space-y-2.5 min-h-[86px]">
                  {lowerMode === 'habitat' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-zinc-700">Habitat</span>
                        <span className="text-[11px] font-bold text-[#1878C0]">
                          {activeDisplayRegion.pokemonRegion.toUpperCase()} · {specimen.anchorSpecies.rarity.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-zinc-800">
                        Native to{' '}
                        <span className="text-zinc-900 font-bold">{specimen.originRegion.pokemonRegion}</span>
                        {activeVariant && (
                          <>
                            {' '}and adapted to{' '}
                            <span className="text-[#1878C0] font-bold">{activeVariant.region.pokemonRegion}</span>
                          </>
                        )}
                        , typically encountered in{' '}
                        <span className="text-red-600 font-bold">
                          {(specimen.anchorSpecies.habitat ?? 'wild sectors').toLowerCase()}
                        </span>
                        .
                      </p>
                    </>
                  )}

                  {lowerMode === 'shape' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-zinc-700">Morphology</span>
                        <span className="text-[11px] font-bold text-zinc-600">
                          {specimen.anchorSpecies.color.toUpperCase()} · {specimen.anchorSpecies.shape.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-zinc-800">
                        Height <span className="font-bold">{heightFt}</span> ({specimen.anchorSpecies.heightM}m) · Weight{' '}
                        <span className="font-bold">{weightLbs}</span> ({specimen.anchorSpecies.weightKg}kg) · Nature{' '}
                        <span className="text-red-600 font-bold">{specimen.nature.name}</span>.
                      </p>
                    </>
                  )}

                  {lowerMode === 'abilities' && (
                    <>
                      <div className="font-bold text-zinc-900">
                        ABILITIES &amp; SYNTHESIS
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-zinc-500">STD: </span>
                          <span className="font-bold">
                            {specimen.anchorSpecies.abilities.join(' / ') || 'NONE'}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-500">HIDDEN: </span>
                          <span className="font-bold">
                            {specimen.anchorSpecies.hiddenAbility ?? 'NONE'}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-500">STEMS: </span>
                          <span>
                            {specimen.synthesis.prefixText}+{specimen.synthesis.bridgeText ? `${specimen.synthesis.bridgeText}+` : ''}
                            {specimen.synthesis.suffixText}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-500">TOTAL: </span>
                          <span className="tabular-nums font-bold">
                            {activeStats.total} ({specimen.ivs.sum}/186 IV)
                          </span>
                        </div>
                      </div>
                    </>
                  )}

                  {lowerMode === 'matchups' && (
                    <>
                      <div className="font-bold text-zinc-900">TYPE EFFECTIVENESS</div>
                      <div className="flex flex-wrap gap-3 text-[11px]">
                        {activeMatchups.map((grp) => (
                          <div key={grp.multiplier} className="flex items-center gap-1.5">
                            <span className="font-bold tabular-nums">{grp.multiplier}X:</span>
                            <span className="text-zinc-700 uppercase">
                              {grp.types.join(', ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 3: AREA (Static Pixelated World Map with Taxonomic Region Names) */}
        {screen === 'AREA' && (
          <div className="pixel-ds-grid border-x-2 border-b-2 border-zinc-900 p-4 sm:p-5 space-y-4">
            <div className="pixel-gba-outer">
              <div className="pixel-gba-inner p-3.5 sm:p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="pixel-ds-tile p-1">
                      <PixelHabitatIcon habitat={specimen.anchorSpecies.habitat} size={42} />
                    </div>
                    <div>
                      <div className="text-[10px] text-zinc-500">TAXONOMIC REGION &amp; HABITAT</div>
                      <div className="text-xs sm:text-sm font-bold text-zinc-900">
                        {specimen.originRegion.pokemonRegion.toUpperCase()}
                        {specimen.locationVariant && (
                          <span className="text-[#1878C0]">
                            {' '}→ {specimen.locationVariant.region.pokemonRegion.toUpperCase()} (+
                            {specimen.locationVariant.appendedChar.toUpperCase()})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pixel-ds-tile px-2.5 py-1.5 text-[10px] font-bold text-zinc-800">
                    {userLocation
                      ? `LOCAL: ${userLocation.region.pokemonRegion.toUpperCase()}`
                      : `ORIGIN: ${specimen.originRegion.pokemonRegion.toUpperCase()}`}
                  </div>
                </div>

                <PixelWorldMap
                  originRegion={specimen.originRegion}
                  userRegion={userLocation?.region ?? null}
                  userCoords={userLocation ? { lat: userLocation.lat, lng: userLocation.lng } : null}
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
                  <div className="pixel-ds-tile p-2.5">
                    <div className="text-[9px] text-zinc-500">DENSITY &amp; SCALE</div>
                    <div className="font-bold text-zinc-900 mt-1">
                      {activeDisplayRegion.densityTier}
                    </div>
                  </div>
                  <div className="pixel-ds-tile p-2.5">
                    <div className="text-[9px] text-zinc-500">HABITAT</div>
                    <div className="font-bold text-zinc-900 mt-1">
                      {specimen.anchorSpecies.habitat ?? 'Wild Sector'} · {specimen.anchorSpecies.rarity}
                    </div>
                  </div>
                  <div className="pixel-ds-tile p-2.5">
                    <div className="text-[9px] text-zinc-500">REGION ETYMOLOGY</div>
                    <div className="font-bold text-zinc-900 mt-1">
                      {activeDisplayRegion.etymology}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 4: FORMS */}
        {screen === 'FORMS' && (
          <div className="pixel-checker-indigo border-x-2 border-b-2 border-zinc-900 p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="pixel-gba-outer">
                <div className="pixel-gba-inner p-4 flex flex-col items-center text-center space-y-2">
                  <div className="text-[10px] font-bold text-zinc-500">
                    NATIVE ({specimen.originRegion.pokemonRegion.toUpperCase()})
                  </div>
                  <PixelSprite
                    shaBytes={specimen.sha256.bytes}
                    primaryType={specimen.anchorSpecies.primaryType}
                    secondaryType={specimen.anchorSpecies.secondaryType}
                    shape={specimen.anchorSpecies.shape}
                    shiny={false}
                    size={104}
                  />
                  <div className="text-xs font-bold text-zinc-900">
                    {specimen.generatedName}
                  </div>
                  <div className="flex flex-wrap justify-center gap-1">
                    <RetroTypeBadge type={specimen.anchorSpecies.primaryType} compact />
                    {specimen.anchorSpecies.secondaryType && (
                      <RetroTypeBadge type={specimen.anchorSpecies.secondaryType} compact />
                    )}
                  </div>
                </div>
              </div>

              <div className="pixel-gba-outer">
                <div className="pixel-gba-inner p-4 flex flex-col items-center text-center space-y-2">
                  {specimen.locationVariant ? (
                    <>
                      <div className="text-[10px] font-bold text-[#1878C0]">
                        {specimen.locationVariant.region.pokemonRegion.toUpperCase()} (SHA+
                        {specimen.locationVariant.appendedChar.toUpperCase()})
                      </div>
                      <PixelSprite
                        shaBytes={specimen.locationVariant.variantSha.bytes}
                        primaryType={specimen.locationVariant.primaryType}
                        secondaryType={specimen.locationVariant.secondaryType}
                        shape={specimen.anchorSpecies.shape}
                        shiny={false}
                        variantChar={specimen.locationVariant.appendedChar}
                        size={104}
                      />
                      <div className="text-xs font-bold text-zinc-900">
                        {specimen.locationVariant.variantName}
                      </div>
                      <div className="flex flex-wrap justify-center gap-1">
                        <RetroTypeBadge type={specimen.locationVariant.primaryType} compact />
                        {specimen.locationVariant.secondaryType && (
                          <RetroTypeBadge type={specimen.locationVariant.secondaryType} compact />
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-[10px] font-bold text-zinc-400">LOCAL VARIANT</div>
                      <div className="h-[104px] flex items-center justify-center px-2 text-[10px] leading-relaxed text-zinc-500">
                        {userLocation
                          ? `Your region (${userLocation.region.pokemonRegion}) matches its native region.`
                          : `Set location above (outside ${specimen.originRegion.pokemonRegion}) to unlock 65-char SHA variant.`}
                      </div>
                      <div className="text-xs font-bold text-zinc-400">—</div>
                    </>
                  )}
                </div>
              </div>

              <div className="pixel-gba-outer">
                <div className="pixel-gba-inner p-4 flex flex-col items-center text-center space-y-2">
                  <div className="text-[10px] font-bold text-amber-700">SHINY VARIANT</div>
                  <PixelSprite
                    shaBytes={activeShaBytes}
                    primaryType={activePrimaryType}
                    secondaryType={activeSecondaryType}
                    shape={specimen.anchorSpecies.shape}
                    shiny={true}
                    variantChar={activeVariant?.appendedChar ?? null}
                    size={104}
                  />
                  <div className="text-xs font-bold text-zinc-900">
                    {activeName} *
                  </div>
                  <div className="flex flex-wrap justify-center gap-1">
                    <RetroTypeBadge type={activePrimaryType} compact />
                    {activeSecondaryType && (
                      <RetroTypeBadge type={activeSecondaryType} compact />
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="pixel-gba-outer">
              <div className="pixel-gba-inner px-4 py-3 text-[11px] tabular-nums flex flex-wrap items-center justify-between gap-3">
                <span>
                  IV: HP {specimen.ivs.hp} / ATK {specimen.ivs.atk} / DEF {specimen.ivs.def} / SPA {specimen.ivs.spa} / SPD {specimen.ivs.spd} / SPE {specimen.ivs.spe}
                </span>
                <span className="font-bold">NATURE: {specimen.nature.name.toUpperCase()}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Saved Pokédex Pages Shelf */}
      <section className="max-w-[820px] mx-auto bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Saved Pokédex Pages
            </h2>
            <p className="text-xs text-slate-500">
              Bookmark specific entry tabs, regional variants, and shiny views or export any page as a PNG card
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {savedPages.length} saved
          </span>
        </div>

        {savedPages.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center text-xs text-slate-500">
            No Pokédex pages saved yet. Click <strong>Save Page</strong> above to bookmark this entry, or <strong>Share Link</strong> / <strong>Save PNG</strong> to share or download it.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedPages.map((page) => {
              const pageRegion = page.regionId
                ? TAXONOMIC_REGIONS.find((r) => r.id === page.regionId) ?? null
                : null;
              const compiled = compileStringToPokemon(page.input, pageRegion);
              const pageVariant = !page.showNative ? compiled.locationVariant : null;
              const pageName = pageVariant ? pageVariant.variantName : compiled.generatedName;
              const pagePrimary = pageVariant
                ? pageVariant.primaryType
                : compiled.anchorSpecies.primaryType;
              const pageSecondary = pageVariant
                ? pageVariant.secondaryType
                : compiled.anchorSpecies.secondaryType;
              const pageBytes = pageVariant ? pageVariant.variantSha.bytes : compiled.sha256.bytes;
              const pageDisplayRegion = pageVariant ? pageVariant.region : compiled.originRegion;
              const isCurrent = page.id === currentPageId;

              return (
                <div
                  key={page.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-lg border transition-colors ${
                    isCurrent
                      ? 'border-blue-600 bg-blue-50/40'
                      : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onLoadSavedPage(page)}
                    className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-md border border-slate-200 bg-white flex items-center justify-center shrink-0">
                      <PixelSprite
                        shaBytes={pageBytes}
                        primaryType={pagePrimary}
                        secondaryType={pageSecondary}
                        shape={compiled.anchorSpecies.shape}
                        shiny={page.shiny}
                        variantChar={pageVariant?.appendedChar ?? null}
                        size={42}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display font-bold text-sm text-slate-900 truncate">
                          {pageName}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-200 font-mono text-[10px] font-semibold text-slate-700 shrink-0">
                          {page.screen}
                        </span>
                        {page.shiny && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-[10px] font-semibold text-amber-800 shrink-0">
                            SHINY
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                        &quot;{page.input}&quot; · {pageDisplayRegion.pokemonRegion}
                        {pageVariant ? ` (+${pageVariant.appendedChar})` : ''}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        copyShareUrl(page.id, {
                          input: page.input,
                          screen: page.screen,
                          regionId: page.regionId,
                          shiny: page.shiny,
                          showNative: page.showNative,
                        })
                      }
                      title="Copy share link for this saved page"
                      aria-label={`Copy share link for ${pageName}`}
                      className={`p-1.5 rounded transition-colors cursor-pointer ${
                        copiedTarget === page.id
                          ? 'text-emerald-700 bg-emerald-50'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-white'
                      }`}
                    >
                      {copiedTarget === page.id ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Share2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSavedPage(page.id)}
                      title="Delete saved page"
                      aria-label={`Delete saved page for ${pageName}`}
                      className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-white transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
