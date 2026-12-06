/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Shuffle, Trash2 } from 'lucide-react';
import { compileStringToPokemon } from './lib/pokemonCompiler';
import {
  buildEntryShareUrl,
  buildSavedPageId,
  EntryScreen,
  parseEntryShareParams,
  SavedPokedexPage,
} from './lib/entrySharing';
import {
  detectLocationFromTimezone,
  TAXONOMIC_REGIONS,
  UserLocationState,
} from './lib/worldRegions';
import { ConverterWorkbench } from './components/ConverterWorkbench';
import { BatchProcessor } from './components/BatchProcessor';
import { PokedexExplorer } from './components/PokedexExplorer';
import { PokedexEntryView } from './components/PokedexEntryView';
import { AlgorithmSpec } from './components/AlgorithmSpec';
import { TypeSwatch } from './components/TypeSwatch';

type ActiveTab = 'converter' | 'entry' | 'batch' | 'pokedex' | 'algorithm';

const SAVED_STORAGE_KEY = 'pokesha_saved_inputs_v1';
const SAVED_PAGES_STORAGE_KEY = 'pokesha_saved_pages_v1';
const LOCATION_STORAGE_KEY = 'pokesha_user_location_v1';

const NAV_TABS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'converter', label: 'Converter' },
  { id: 'entry', label: 'Pokédex Entry' },
  { id: 'batch', label: 'Batch Processor' },
  { id: 'pokedex', label: 'Source Pokédex' },
  { id: 'algorithm', label: 'Algorithm' },
];

export default function App() {
  const initialShare = useMemo(
    () =>
      typeof window !== 'undefined'
        ? parseEntryShareParams(window.location.search)
        : {
            hasSeed: false,
            tab: null,
            seed: null,
            screen: null,
            regionId: null,
            shiny: false,
            showNative: false,
          },
    []
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>(
    () => initialShare.tab ?? (initialShare.hasSeed ? 'entry' : 'converter')
  );
  const [input, setInput] = useState<string>(() =>
    initialShare.hasSeed ? (initialShare.seed ?? '') : 'Satoshi'
  );
  const [entryScreen, setEntryScreen] = useState<EntryScreen>(
    () => initialShare.screen ?? 'INFO'
  );
  const [entryShiny, setEntryShiny] = useState<boolean>(() => initialShare.shiny);
  const [entryShowNative, setEntryShowNative] = useState<boolean>(() => initialShare.showNative);
  const [highlightedDexId, setHighlightedDexId] = useState<number | null>(null);
  const explicitlyClearedRef = useRef(false);

  const [userLocation, setUserLocation] = useState<UserLocationState | null>(() => {
    if (initialShare.regionId) {
      const sharedRegion = TAXONOMIC_REGIONS.find((r) => r.id === initialShare.regionId);
      if (sharedRegion) {
        return {
          lat: sharedRegion.lat,
          lng: sharedRegion.lng,
          label: sharedRegion.pokemonRegion,
          source: 'preset',
          region: sharedRegion,
        };
      }
    }
    try {
      const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
      if (raw === 'none') {
        explicitlyClearedRef.current = true;
        return null;
      }
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.lat === 'number' && typeof parsed.lng === 'number' && parsed.region?.id) {
          const region = TAXONOMIC_REGIONS.find((r) => r.id === parsed.region.id);
          if (region) {
            return {
              lat: parsed.lat,
              lng: parsed.lng,
              label: String(parsed.label || region.pokemonRegion),
              source: parsed.source === 'preset' ? 'preset' : 'timezone',
              region,
            };
          }
        }
      }
    } catch {
      // ignore storage errors
    }
    return detectLocationFromTimezone();
  });

  const [savedInputs, setSavedInputs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return ['Satoshi', 'alittler86@gmail.com', 'Cerulean'];
  });

  const [savedPages, setSavedPages] = useState<SavedPokedexPage[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_PAGES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedInputs));
    } catch {
      // ignore storage errors
    }
  }, [savedInputs]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_PAGES_STORAGE_KEY, JSON.stringify(savedPages));
    } catch {
      // ignore storage errors
    }
  }, [savedPages]);

  useEffect(() => {
    try {
      if (userLocation) {
        localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(userLocation));
      } else if (explicitlyClearedRef.current) {
        localStorage.setItem(LOCATION_STORAGE_KEY, 'none');
      } else {
        localStorage.removeItem(LOCATION_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [userLocation]);

  // Keep browser URL synced with the specific Pokédex entry when viewing Pokédex Entry tab
  useEffect(() => {
    if (typeof window === 'undefined' || activeTab !== 'entry') return;
    const shareUrl = buildEntryShareUrl({
      input,
      screen: entryScreen,
      regionId: userLocation?.region.id ?? null,
      shiny: entryShiny,
      showNative: entryShowNative,
    });
    if (shareUrl && shareUrl !== window.location.href) {
      window.history.replaceState(null, '', shareUrl);
    }
  }, [activeTab, input, entryScreen, userLocation?.region.id, entryShiny, entryShowNative]);

  const detectFromTimezone = useCallback(() => {
    explicitlyClearedRef.current = false;
    const tzLoc = detectLocationFromTimezone();
    if (tzLoc) {
      setUserLocation(tzLoc);
    }
  }, []);

  const handleToggleSavePage = useCallback(() => {
    const regionId = userLocation?.region.id ?? null;
    const id = buildSavedPageId({
      input,
      screen: entryScreen,
      regionId,
      shiny: entryShiny,
      showNative: entryShowNative,
    });
    setSavedPages((prev) => {
      if (prev.some((p) => p.id === id)) {
        return prev.filter((p) => p.id !== id);
      }
      const next: SavedPokedexPage = {
        id,
        input,
        screen: entryScreen,
        regionId,
        shiny: entryShiny,
        showNative: entryShowNative,
        savedAt: Date.now(),
      };
      return [next, ...prev].slice(0, 36);
    });
  }, [input, entryScreen, userLocation?.region.id, entryShiny, entryShowNative]);

  const handleLoadSavedPage = useCallback((page: SavedPokedexPage) => {
    setInput(page.input);
    setEntryScreen(page.screen);
    setEntryShiny(page.shiny);
    setEntryShowNative(page.showNative);
    if (page.regionId) {
      const reg = TAXONOMIC_REGIONS.find((r) => r.id === page.regionId);
      if (reg) {
        explicitlyClearedRef.current = false;
        setUserLocation({
          lat: reg.lat,
          lng: reg.lng,
          label: reg.pokemonRegion,
          source: 'preset',
          region: reg,
        });
      }
    } else {
      explicitlyClearedRef.current = true;
      setUserLocation(null);
    }
    setActiveTab('entry');
  }, []);

  const handleRemoveSavedPage = useCallback((id: string) => {
    setSavedPages((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const specimen = useMemo(
    () => compileStringToPokemon(input, userLocation?.region ?? null),
    [input, userLocation]
  );

  const handleRandomSeed = () => {
    const syllables = ['aether', 'kanto', 'cypher', 'prism', 'lumen', 'solaris', 'vortex', 'amber', 'cobalt', 'nova'];
    const pick = syllables[Math.floor(Math.random() * syllables.length)];
    const num = Math.floor(1000 + Math.random() * 9000);
    setInput(`${pick}-${num}`);
    if (activeTab !== 'entry') {
      setActiveTab('converter');
    }
  };

  const handleToggleSave = (targetInput: string) => {
    setSavedInputs((prev) =>
      prev.includes(targetInput)
        ? prev.filter((item) => item !== targetInput)
        : [targetInput, ...prev].slice(0, 24)
    );
  };

  const handleInspectInPokedex = (dexId: number) => {
    setHighlightedDexId(dexId);
    setActiveTab('pokedex');
  };

  const handleCompileFromSpecies = (seed: string) => {
    setInput(seed);
    setActiveTab('converter');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('converter')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            PokéSHA Workbench
          </button>

          {/* Zone 2: clean single-line text navigation links */}
          <nav className="flex items-center gap-6 overflow-x-auto" aria-label="Primary navigation">
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-blue-700 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleRandomSeed}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Random Seed</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {activeTab === 'converter' && (
          <>
            <ConverterWorkbench
              input={input}
              onInputChange={setInput}
              specimen={specimen}
              savedInputs={savedInputs}
              onToggleSave={handleToggleSave}
              onInspectInPokedex={handleInspectInPokedex}
              userLocation={userLocation}
              onChangeUserLocation={(loc) => {
                explicitlyClearedRef.current = loc === null;
                setUserLocation(loc);
              }}
              onDetectTimezone={detectFromTimezone}
            />

            {/* Saved Specimen Registry Strip */}
            {savedInputs.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Saved Specimen Registry
                    </h2>
                    <p className="text-xs text-slate-500">
                      Each unique string compiles deterministically to its exact specimen ID, species, and typing
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {savedInputs.length} saved
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {savedInputs.map((savedStr) => {
                    const item = compileStringToPokemon(savedStr, userLocation?.region ?? null);
                    const isCurrent = savedStr === input;
                    const displayName = item.locationVariant
                      ? item.locationVariant.variantName
                      : item.generatedName;
                    const primaryType = item.locationVariant
                      ? item.locationVariant.primaryType
                      : item.anchorSpecies.primaryType;
                    const secondaryType = item.locationVariant
                      ? item.locationVariant.secondaryType
                      : item.anchorSpecies.secondaryType;

                    return (
                      <div
                        key={savedStr}
                        className={`flex items-center justify-between gap-3 p-3.5 rounded-lg border transition-colors ${
                          isCurrent
                            ? 'border-blue-600 bg-blue-50/40'
                            : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setInput(savedStr)}
                          className="text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <div className="flex items-baseline gap-2">
                            <span className="font-display font-bold text-sm text-slate-900 truncate">
                              {displayName}
                            </span>
                            <span className="font-mono text-[11px] tabular-nums text-slate-500 shrink-0">
                              {item.specimenCode}
                            </span>
                          </div>
                          <div className="text-xs font-mono text-slate-500 truncate mt-0.5">
                            "{savedStr}" · {item.originRegion.pokemonRegion}
                            {item.locationVariant ? ` → ${item.locationVariant.region.pokemonRegion}` : ''}
                          </div>
                          <div className="flex items-center gap-1.5 mt-2">
                            <TypeSwatch type={primaryType} size="sm" />
                            {secondaryType && (
                              <TypeSwatch type={secondaryType} size="sm" />
                            )}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleSave(savedStr)}
                          aria-label={`Remove ${savedStr} from registry`}
                          className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-white transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}

        {activeTab === 'entry' && (
          <PokedexEntryView
            input={input}
            onInputChange={setInput}
            specimen={specimen}
            savedInputs={savedInputs}
            onOpenConverter={() => setActiveTab('converter')}
            userLocation={userLocation}
            onChangeUserLocation={(loc) => {
              explicitlyClearedRef.current = loc === null;
              setUserLocation(loc);
            }}
            onDetectTimezone={detectFromTimezone}
            screen={entryScreen}
            onScreenChange={setEntryScreen}
            shiny={entryShiny}
            onShinyChange={setEntryShiny}
            showNative={entryShowNative}
            onShowNativeChange={setEntryShowNative}
            savedPages={savedPages}
            onToggleSavePage={handleToggleSavePage}
            onLoadSavedPage={handleLoadSavedPage}
            onRemoveSavedPage={handleRemoveSavedPage}
          />
        )}

        {activeTab === 'batch' && (
          <BatchProcessor
            savedInputs={savedInputs}
            onSelectInput={handleCompileFromSpecies}
          />
        )}

        {activeTab === 'pokedex' && (
          <PokedexExplorer
            highlightedDexId={highlightedDexId}
            onCompileFromSpecies={handleCompileFromSpecies}
          />
        )}

        {activeTab === 'algorithm' && <AlgorithmSpec />}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            PokéSHA Workbench · Deterministic UTF-8 &amp; SHA-256 Species Compiler
          </span>
          <span>
            Species &amp; typing dataset sourced from{' '}
            <a
              href="https://github.com/cristobalmitchell/pokedex"
              target="_blank"
              rel="noreferrer"
              className="text-slate-700 hover:text-slate-900 underline"
            >
              cristobalmitchell/pokedex
            </a>{' '}
            (1,025 Pokémon)
          </span>
        </div>
      </footer>
    </div>
  );
}
