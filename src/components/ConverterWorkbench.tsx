import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Clock, Copy, MapPin, RotateCcw, ArrowRight, X } from 'lucide-react';
import { CompiledSpecimen } from '../lib/pokemonCompiler';
import { getTypeStyle } from '../lib/typeColors';
import {
  buildPresetLocation,
  LOCATION_PRESETS,
  TAXONOMIC_REGIONS,
  UserLocationState,
} from '../lib/worldRegions';
import { SpecimenCrest } from './SpecimenCrest';
import { StatsProfile } from './StatsProfile';
import { TypeSwatch } from './TypeSwatch';

interface ConverterWorkbenchProps {
  input: string;
  onInputChange: (val: string) => void;
  specimen: CompiledSpecimen;
  savedInputs: string[];
  onToggleSave: (input: string) => void;
  onInspectInPokedex: (dexId: number) => void;
  userLocation: UserLocationState | null;
  onChangeUserLocation: (loc: UserLocationState | null) => void;
  onDetectTimezone: () => void;
}

const PRESET_SEEDS = [
  'Satoshi',
  'Cerulean',
  'alittler86@gmail.com',
  'MissingNo',
  '2026-12-05',
];

const REGISTER_DESCRIPTIONS: Array<{ code: string; label: string; slice: string }> = [
  { code: 'H0', label: 'Species & Typing Anchor', slice: '0..7' },
  { code: 'H1', label: 'Type-Coherent Donor', slice: '8..15' },
  { code: 'H2', label: 'Onset Prefix Root', slice: '16..23' },
  { code: 'H3', label: 'Coda Suffix Root', slice: '24..31' },
  { code: 'H4', label: 'Phonotactic Bridge', slice: '32..39' },
  { code: 'H5', label: '6x 5-bit IV Vector', slice: '40..47' },
  { code: 'H6', label: 'Nature & Temperament', slice: '48..55' },
  { code: 'H7', label: 'Vector Crest Seed', slice: '56..63' },
];

export const ConverterWorkbench: React.FC<ConverterWorkbenchProps> = ({
  input,
  onInputChange,
  specimen,
  savedInputs,
  onToggleSave,
  onInspectInPokedex,
  userLocation,
  onChangeUserLocation,
  onDetectTimezone,
}) => {
  const [hoveredCharIdx, setHoveredCharIdx] = useState<number | null>(null);
  const [selectedRegister, setSelectedRegister] = useState<number>(0);
  const [copiedSha, setCopiedSha] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [showNativeOverVariant, setShowNativeOverVariant] = useState(false);

  const variant = !showNativeOverVariant ? specimen.locationVariant : null;
  const activePrimaryType = variant ? variant.primaryType : specimen.anchorSpecies.primaryType;
  const activeSecondaryType = variant ? variant.secondaryType : specimen.anchorSpecies.secondaryType;
  const activeName = variant ? variant.variantName : specimen.generatedName;
  const activeStats = variant ? variant.effectiveStats : specimen.effectiveStats;
  const activeMatchups = variant ? variant.defensiveMatchups : specimen.defensiveMatchups;
  const activeShaHex = variant ? variant.extendedShaHex : specimen.sha256.hex;
  const activeCrestShaHex = variant ? variant.variantSha.hex : specimen.sha256.hex;
  const activeCrestSeed = variant ? variant.variantSha.registers[7] : specimen.crestSeed;

  const primaryStyle = getTypeStyle(activePrimaryType);
  const isSaved = savedInputs.includes(input);

  const activeToken = useMemo(() => {
    if (specimen.tokens.length === 0) return null;
    if (hoveredCharIdx !== null && specimen.tokens[hoveredCharIdx]) {
      return specimen.tokens[hoveredCharIdx];
    }
    return specimen.tokens[0];
  }, [hoveredCharIdx, specimen.tokens]);

  const handleCopySha = () => {
    navigator.clipboard.writeText(activeShaHex);
    setCopiedSha(true);
    setTimeout(() => setCopiedSha(false), 1800);
  };

  const handleCopyJson = () => {
    const payload = {
      input: specimen.input,
      specimenCode: specimen.specimenCode,
      sha256: specimen.sha256.hex,
      extendedSha256: specimen.locationVariant?.extendedShaHex ?? null,
      originRegion: specimen.originRegion.pokemonRegion,
      localRegion: specimen.userRegion?.pokemonRegion ?? null,
      generatedName: activeName,
      species: {
        nationalNumber: specimen.anchorSpecies.id,
        referenceName: specimen.anchorSpecies.name,
        classification: specimen.anchorSpecies.classification,
        generation: specimen.anchorSpecies.gen,
        primaryType: activePrimaryType,
        secondaryType: activeSecondaryType,
      },
      nature: specimen.nature.name,
      ivs: specimen.ivs,
      effectiveStats: activeStats,
    };
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 1800);
  };

  const registerExplain = useMemo(() => {
    const regVal = specimen.sha256.registers[selectedRegister];
    switch (selectedRegister) {
      case 0:
        return `uint32(${specimen.sha256.registerHex[0]}) mod 1,025 = #${String(specimen.anchorSpecies.id).padStart(4, '0')} ${specimen.anchorSpecies.name} (${specimen.anchorSpecies.classification})`;
      case 1:
        return `Selects ${primaryStyle.label}-type donor #${String(specimen.synthesis.donorSpecies.id).padStart(4, '0')} ${specimen.synthesis.donorSpecies.name}`;
      case 2:
        return `Prefix mode (${specimen.sha256.registers[2] % 3}) yields "${specimen.synthesis.prefixText}" from ${specimen.synthesis.prefixSource}`;
      case 3:
        return `Suffix mode (${specimen.sha256.registers[3] % 3}) yields "${specimen.synthesis.suffixText}" from ${specimen.synthesis.suffixSource}`;
      case 4:
        return specimen.synthesis.bridgeText
          ? `Inserts phonotactic bridge "${specimen.synthesis.bridgeText}" -> ${specimen.generatedName}`
          : `Direct junction without bridge -> ${specimen.generatedName}`;
      case 5:
        return `30-bit unpack: HP ${specimen.ivs.hp} / ATK ${specimen.ivs.atk} / DEF ${specimen.ivs.def} / SPA ${specimen.ivs.spa} / SPD ${specimen.ivs.spd} / SPE ${specimen.ivs.spe}`;
      case 6:
        return `uint32(${specimen.sha256.registerHex[6]}) mod 25 = ${specimen.nature.name} nature`;
      case 7:
        return `0x${regVal.toString(16).padStart(8, '0')} drives ${specimen.anchorSpecies.shape} crest symmetry and orbital nodes`;
      default:
        return '';
    }
  }, [selectedRegister, specimen, primaryStyle.label]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-[460px_1fr] xl:grid-cols-[500px_1fr] gap-8 items-start">
        {/* Left Column: Input & Deterministic Pipeline Trace */}
        <section className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="seed-input" className="text-sm font-semibold text-slate-900">
                Source Input String
              </label>
              <button
                type="button"
                onClick={() => onInputChange('')}
                disabled={input.length === 0}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>

            <textarea
              id="seed-input"
              rows={2}
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
              placeholder="Enter any string, identifier, email, or phrase..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15 transition-colors resize-none"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-500 mr-1">Samples:</span>
              {PRESET_SEEDS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onInputChange(preset)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    input === preset
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* Browser Timezone & Taxonomic Regional Variant Control */}
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <MapPin className="w-3.5 h-3.5 text-blue-700" />
                  <span>Host Location (Browser Timezone)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onDetectTimezone}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5 text-blue-700" />
                    <span>Use Browser Timezone</span>
                  </button>
                  {userLocation && (
                    <button
                      type="button"
                      onClick={() => onChangeUserLocation(null)}
                      title="Clear location"
                      className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Select observer city or taxonomic region"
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
                      const id = val.slice('preset:'.length);
                      const preset = LOCATION_PRESETS.find((p) => p.id === id);
                      if (preset) onChangeUserLocation(buildPresetLocation(preset));
                      return;
                    }
                    if (val.startsWith('region:')) {
                      const id = val.slice('region:'.length);
                      const reg = TAXONOMIC_REGIONS.find((r) => r.id === id);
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
                  className="flex-1 min-w-[180px] rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                >
                  <option value="">No local override (Native {specimen.originRegion.pokemonRegion})</option>
                  <optgroup label="City Presets">
                    {LOCATION_PRESETS.map((p) => {
                      const reg = TAXONOMIC_REGIONS.find((r) => r.id === p.regionId);
                      return (
                        <option key={p.id} value={`preset:${p.id}`}>
                          {p.cityLabel} → {reg?.pokemonRegion ?? p.regionId} (+{reg?.variantChar})
                        </option>
                      );
                    })}
                  </optgroup>
                  <optgroup label="All Taxonomic Regions">
                    {TAXONOMIC_REGIONS.map((r) => (
                      <option key={r.id} value={`region:${r.id}`}>
                        {r.pokemonRegion} (append &apos;{r.variantChar}&apos;)
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {userLocation ? (
                <div className="text-[11px] text-slate-600 font-mono">
                  {userLocation.source === 'timezone' ? 'Browser Timezone' : 'Selected Region'}:{' '}
                  <strong className="text-slate-900">{userLocation.label}</strong> →{' '}
                  <strong className="text-blue-700">{userLocation.region.pokemonRegion}</strong> (SHA +{' '}
                  <strong className="text-slate-900">&apos;{userLocation.region.variantChar}&apos;</strong>)
                </div>
              ) : (
                <div className="text-[11px] text-slate-500">
                  Pick a region (e.g., Vancouver → Cascadia) or click Use Browser Timezone to generate a regional variant when it differs from native {specimen.originRegion.pokemonRegion}.
                </div>
              )}
            </div>
          </div>

          {/* Step 01: Character & UTF-8 Byte Stream */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-sm font-semibold text-slate-900">
                01. Character &amp; UTF-8 Encoding
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                {specimen.tokens.length} chars · {specimen.utf8ByteLength} bytes
              </span>
            </div>

            {specimen.tokens.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
                Empty input produces 0 UTF-8 bytes and compiles the canonical SHA-256 empty-string digest (<span className="font-mono">e3b0c442...</span>).
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                  {specimen.tokens.slice(0, 64).map((tok) => {
                    const isActive = activeToken?.index === tok.index;
                    return (
                      <button
                        key={tok.index}
                        type="button"
                        onMouseEnter={() => setHoveredCharIdx(tok.index)}
                        onFocus={() => setHoveredCharIdx(tok.index)}
                        onClick={() => setHoveredCharIdx(tok.index)}
                        className={`flex flex-col items-center min-w-[44px] px-2 py-1.5 rounded-md border text-center transition-colors cursor-pointer ${
                          isActive
                            ? 'border-blue-600 bg-blue-50/70 text-blue-950'
                            : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <span className="font-mono text-xs font-semibold leading-tight">
                          {tok.displayChar}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500 tabular-nums mt-0.5">
                          {tok.utf8Hex.join(' ')}
                        </span>
                      </button>
                    );
                  })}
                  {specimen.tokens.length > 64 && (
                    <span className="self-center px-2 text-xs text-slate-500 font-mono">
                      +{specimen.tokens.length - 64} more
                    </span>
                  )}
                </div>

                {activeToken && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs font-mono tabular-nums text-slate-600">
                    <span>
                      Index #{activeToken.index}: <strong className="text-slate-900">{activeToken.displayChar}</strong>
                    </span>
                    <span>{activeToken.codePoint}</span>
                    <span>Dec {activeToken.decimalCode}</span>
                    <span className="text-slate-500">{activeToken.utf8Binary.join(' ')}</span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Step 02: Standard-Length SHA-256 Digest */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  02. Standard-Length SHA-256 Digest
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  64 hexadecimal characters partitioned into 8 registers
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopySha}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedSha ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSha ? 'Copied' : 'Copy SHA'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {specimen.sha256.registerHex.map((hexPart, idx) => {
                const isSelected = selectedRegister === idx;
                return (
                  <button
                    key={REGISTER_DESCRIPTIONS[idx].code}
                    type="button"
                    onClick={() => setSelectedRegister(idx)}
                    className={`text-left px-2.5 py-2 rounded-md border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-medium text-slate-500">
                      <span>{REGISTER_DESCRIPTIONS[idx].code}</span>
                      <span className="font-mono tabular-nums">{REGISTER_DESCRIPTIONS[idx].slice}</span>
                    </div>
                    <div className="font-mono text-xs font-semibold text-slate-900 tabular-nums mt-0.5 truncate">
                      {hexPart}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5 text-xs text-slate-700">
              <span className="font-semibold text-slate-900">
                {REGISTER_DESCRIPTIONS[selectedRegister].code} · {REGISTER_DESCRIPTIONS[selectedRegister].label}:
              </span>{' '}
              <span className="font-mono text-[11px] text-slate-600">{registerExplain}</span>
            </div>
          </div>

          {/* Step 03: Morphological Synthesis Trace */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              03. Phonetic Name Synthesis
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <div className="px-3 py-2 rounded-md bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">{specimen.synthesis.prefixSource}</div>
                <div className="font-mono font-semibold text-slate-900">{specimen.synthesis.prefixText}</div>
              </div>
              <span className="text-slate-400 font-mono">+</span>
              {specimen.synthesis.bridgeText && (
                <>
                  <div className="px-2.5 py-2 rounded-md bg-slate-50 border border-slate-200">
                    <div className="text-[11px] text-slate-500">Bridge</div>
                    <div className="font-mono font-semibold text-slate-900">{specimen.synthesis.bridgeText}</div>
                  </div>
                  <span className="text-slate-400 font-mono">+</span>
                </>
              )}
              <div className="px-3 py-2 rounded-md bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">{specimen.synthesis.suffixSource}</div>
                <div className="font-mono font-semibold text-slate-900">{specimen.synthesis.suffixText}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              <div className="px-3.5 py-2 rounded-md bg-slate-900 text-white">
                <div className="text-[11px] text-slate-300">Compiled Name</div>
                <div className="font-display font-bold tracking-tight">{specimen.generatedName}</div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Dominant Focal Anchor — Specimen Dossier */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
          {/* Header Block */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="flex justify-center shrink-0">
                <SpecimenCrest
                  shaHex={activeCrestShaHex}
                  crestSeed={activeCrestSeed}
                  primaryType={activePrimaryType}
                  secondaryType={activeSecondaryType}
                  shape={specimen.anchorSpecies.shape}
                  size={176}
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-slate-500">
                  <span className="font-semibold text-slate-900">{specimen.specimenCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>Dex #{String(specimen.anchorSpecies.id).padStart(4, '0')}</span>
                  <span aria-hidden="true">·</span>
                  <span>Origin: {specimen.originRegion.pokemonRegion}</span>
                  <span aria-hidden="true">·</span>
                  <span>{specimen.anchorSpecies.rarity}</span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                  {activeName}
                </h1>

                <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
                  <span className="font-medium text-slate-900">
                    {specimen.anchorSpecies.classification}
                  </span>
                  <span className="text-slate-400" aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onInspectInPokedex(specimen.anchorSpecies.id)}
                    className="text-blue-700 hover:text-blue-900 hover:underline font-medium cursor-pointer"
                  >
                    Anchored to {specimen.anchorSpecies.name}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <TypeSwatch type={activePrimaryType} />
                  {activeSecondaryType && (
                    <TypeSwatch type={activeSecondaryType} />
                  )}
                  {specimen.locationVariant && (
                    <button
                      type="button"
                      onClick={() => setShowNativeOverVariant((v) => !v)}
                      className="ml-1 px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
                    >
                      {showNativeOverVariant
                        ? `Show ${specimen.locationVariant.region.pokemonRegion} Variant`
                        : `Compare Native (${specimen.originRegion.pokemonRegion})`}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-row md:flex-col gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onToggleSave(input)}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSaved
                    ? 'bg-blue-700 text-white hover:bg-blue-800'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{isSaved ? 'Saved in Registry' : 'Save Specimen'}</span>
              </button>
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedJson ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedJson ? 'Copied JSON' : 'Copy JSON'}</span>
              </button>
            </div>
          </div>

          {/* Full SHA Fingerprint Bar */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
              <span>
                {variant
                  ? `Location-Extended SHA-256 Signature (64 chars + '${variant.appendedChar}' for ${variant.region.pokemonRegion})`
                  : 'Canonical 256-bit Specimen Signature (SHA-256)'}
              </span>
              {variant && (
                <span className="font-mono text-blue-700 font-semibold">
                  {specimen.originRegion.pokemonRegion} → {variant.region.pokemonRegion}
                </span>
              )}
            </div>
            <div className="font-mono text-xs sm:text-[13px] text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 break-all tabular-nums">
              {specimen.sha256.hex}
              {variant && (
                <span className="ml-0.5 px-1 py-0.5 rounded bg-cyan-100 text-cyan-900 font-bold border border-cyan-300">
                  {variant.appendedChar}
                </span>
              )}
            </div>
            {variant && (
              <p className="text-xs text-slate-600">{variant.adaptationNote}</p>
            )}
          </div>

          {/* Database Taxonomy & Physical Profile */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Species Profile &amp; Biological Attributes
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-slate-200 py-4">
              <div>
                <div className="text-xs text-slate-500">Height / Weight</div>
                <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                  {specimen.anchorSpecies.heightM} m · {specimen.anchorSpecies.weightKg} kg
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Morphology</div>
                <div className="text-sm font-semibold text-slate-900 mt-0.5">
                  {specimen.anchorSpecies.shape} · {specimen.anchorSpecies.color}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Habitat</div>
                <div className="text-sm font-semibold text-slate-900 mt-0.5">
                  {specimen.anchorSpecies.habitat ?? 'Uncharted'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Nature</div>
                <div className="text-sm font-semibold text-slate-900 mt-0.5">
                  {specimen.nature.name}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-slate-500">Abilities</div>
                <div className="text-sm text-slate-900">
                  {specimen.anchorSpecies.abilities.join(' / ') || 'None'}
                  {specimen.anchorSpecies.hiddenAbility && (
                    <span className="text-slate-500">
                      {' '}· Hidden: <span className="text-slate-800 font-medium">{specimen.anchorSpecies.hiddenAbility}</span>
                    </span>
                  )}
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-slate-500">Source Pokédex Entry</div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {specimen.anchorSpecies.description}
                </p>
              </div>
            </div>
          </div>

          {/* Stat Calibration Radar & Table */}
          <div className="space-y-4 pt-2 border-t border-slate-200">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Base Species vs. SHA-Compiled Stat Profile
              </h2>
              <span className="text-xs text-slate-500">
                Dashed gray: {specimen.anchorSpecies.name} base · Solid fill: Compiled specimen (IVs + {specimen.nature.name})
              </span>
            </div>
            <StatsProfile
              baseStats={specimen.anchorSpecies.stats}
              effectiveStats={activeStats}
              ivs={specimen.ivs}
              nature={specimen.nature}
              accentHex={primaryStyle.hex}
            />
          </div>

          {/* Defensive Type Effectiveness */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">
              Defensive Type Matchups
            </h2>
            <div className="space-y-2.5">
              {activeMatchups.map((group) => (
                <div key={group.multiplier} className="flex flex-wrap items-center gap-2">
                  <span className="w-14 text-xs font-mono font-semibold tabular-nums text-slate-700 shrink-0">
                    {group.multiplier}×
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {group.types.map((t) => (
                      <TypeSwatch key={t} type={t} size="sm" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
