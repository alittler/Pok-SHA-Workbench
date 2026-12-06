import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import { POKEDEX, PokemonRecord } from '../lib/pokemonCompiler';
import { POKEMON_TYPES } from '../lib/typeColors';
import { TypeSwatch } from './TypeSwatch';

interface PokedexExplorerProps {
  highlightedDexId: number | null;
  onCompileFromSpecies: (seedString: string) => void;
}

const GENERATIONS = ['All', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const PAGE_SIZE = 40;

export const PokedexExplorer: React.FC<PokedexExplorerProps> = ({
  highlightedDexId,
  onCompileFromSpecies,
}) => {
  const [search, setSearch] = useState('');
  const [genFilter, setGenFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonRecord>(
    () => POKEDEX.find((p) => p.id === highlightedDexId) ?? POKEDEX[0]
  );

  useEffect(() => {
    if (highlightedDexId !== null) {
      const match = POKEDEX.find((p) => p.id === highlightedDexId);
      if (match) setSelectedPokemon(match);
    }
  }, [highlightedDexId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return POKEDEX.filter((p) => {
      if (genFilter !== 'All' && p.gen !== genFilter) return false;
      if (
        typeFilter !== 'all' &&
        p.primaryType !== typeFilter &&
        p.secondaryType !== typeFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.japaneseName.toLowerCase().includes(q) ||
        p.classification.toLowerCase().includes(q) ||
        String(p.id) === q ||
        `#${String(p.id).padStart(4, '0')}`.includes(q)
      );
    });
  }, [search, genFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search #dex, species, or classification..."
            className="w-64 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />

          <select
            aria-label="Filter by generation"
            value={genFilter}
            onChange={(e) => {
              setGenFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            {GENERATIONS.map((g) => (
              <option key={g} value={g}>
                {g === 'All' ? 'All Generations' : `Gen ${g}`}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none capitalize"
          >
            <option value="all">All 18 Types</option>
            {POKEMON_TYPES.map((t) => (
              <option key={t} value={t} className="capitalize">
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="text-xs font-mono tabular-nums text-slate-500">
          {filtered.length} of {POKEDEX.length} species · Source: cristobalmitchell/pokedex
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {pageRows.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700">No matching Pokémon records</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setGenFilter('All');
                  setTypeFilter('all');
                }}
                className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                    <th className="py-2.5 px-4">Dex #</th>
                    <th className="py-2.5 px-4">Name</th>
                    <th className="py-2.5 px-4">Classification</th>
                    <th className="py-2.5 px-4">Typing</th>
                    <th className="py-2.5 px-4">Gen</th>
                    <th className="py-2.5 px-4 text-right">BST</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {pageRows.map((p) => {
                    const isSelected = selectedPokemon.id === p.id;
                    return (
                      <tr
                        key={p.id}
                        onClick={() => setSelectedPokemon(p)}
                        className={`transition-colors cursor-pointer ${
                          isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500">
                          #{String(p.id).padStart(4, '0')}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="font-semibold text-slate-900">{p.name}</div>
                          <div className="text-[11px] text-slate-500">{p.japaneseName}</div>
                        </td>
                        <td className="py-2.5 px-4 text-slate-700">{p.classification}</td>
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <TypeSwatch type={p.primaryType} size="sm" />
                            {p.secondaryType && <TypeSwatch type={p.secondaryType} size="sm" />}
                          </div>
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-600">{p.gen}</td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-800">
                          {p.stats.total}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span className="font-mono tabular-nums">
              Page {safePage} / {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Selected Record Inspector */}
        <aside className="bg-white border border-slate-200 rounded-xl p-5 space-y-5 lg:sticky lg:top-6">
          <div className="space-y-1.5 pb-4 border-b border-slate-200">
            <div className="text-xs font-mono tabular-nums text-slate-500">
              National Dex #{String(selectedPokemon.id).padStart(4, '0')} · Gen {selectedPokemon.gen} · {selectedPokemon.rarity}
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {selectedPokemon.name}
            </h2>
            <div className="text-xs text-slate-500">
              {selectedPokemon.japaneseName} · {selectedPokemon.classification}
            </div>
            <div className="flex items-center gap-2 pt-2">
              <TypeSwatch type={selectedPokemon.primaryType} />
              {selectedPokemon.secondaryType && <TypeSwatch type={selectedPokemon.secondaryType} />}
            </div>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed">
            {selectedPokemon.description}
          </p>

          <div className="grid grid-cols-2 gap-3 text-xs border-y border-slate-200 py-3">
            <div>
              <span className="text-slate-500 block">Height / Weight</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {selectedPokemon.heightM} m · {selectedPokemon.weightKg} kg
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Body Shape / Color</span>
              <span className="font-semibold text-slate-900">
                {selectedPokemon.shape} · {selectedPokemon.color}
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500 block">Abilities</span>
              <span className="text-slate-900">
                {selectedPokemon.abilities.join(', ')}
                {selectedPokemon.hiddenAbility ? ` (Hidden: ${selectedPokemon.hiddenAbility})` : ''}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-500">HP / ATK / DEF</span>
              <span className="text-slate-900 font-semibold">
                {selectedPokemon.stats.hp} / {selectedPokemon.stats.atk} / {selectedPokemon.stats.def}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">SPA / SPD / SPE</span>
              <span className="text-slate-900 font-semibold">
                {selectedPokemon.stats.spa} / {selectedPokemon.stats.spd} / {selectedPokemon.stats.spe}
              </span>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-100">
              <span className="text-slate-500">Base Stat Total</span>
              <span className="text-slate-900 font-bold">{selectedPokemon.stats.total}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onCompileFromSpecies(selectedPokemon.name)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Compile "{selectedPokemon.name}" in Workbench</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </aside>
      </div>
    </div>
  );
};
