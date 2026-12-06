import React, { useMemo, useState } from 'react';
import { Download, Play, Trash2 } from 'lucide-react';
import { compileStringToPokemon } from '../lib/pokemonCompiler';
import { TypeSwatch } from './TypeSwatch';

interface BatchProcessorProps {
  savedInputs: string[];
  onSelectInput: (val: string) => void;
}

const DEFAULT_BATCH = [
  'Satoshi',
  'Kasumi',
  'Takeshi',
  'alittler86@gmail.com',
  'Cerulean-City-01',
  'Cerulean-City-02',
  'MissingNo',
  'user_alpha_991',
  'user_beta_992',
  'Paldea-Lab-Node',
].join('\n');

export const BatchProcessor: React.FC<BatchProcessorProps> = ({
  savedInputs,
  onSelectInput,
}) => {
  const [batchText, setBatchText] = useState(DEFAULT_BATCH);
  const [filterQuery, setFilterQuery] = useState('');

  const lines = useMemo(() => {
    return batchText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
  }, [batchText]);

  const compiledRows = useMemo(() => {
    return lines.map((line, idx) => ({
      rowIndex: idx + 1,
      compiled: compileStringToPokemon(line),
    }));
  }, [lines]);

  const filteredRows = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return compiledRows;
    return compiledRows.filter(({ compiled }) => {
      return (
        compiled.input.toLowerCase().includes(q) ||
        compiled.generatedName.toLowerCase().includes(q) ||
        compiled.specimenCode.toLowerCase().includes(q) ||
        compiled.anchorSpecies.name.toLowerCase().includes(q) ||
        compiled.anchorSpecies.classification.toLowerCase().includes(q) ||
        compiled.anchorSpecies.primaryType.toLowerCase().includes(q) ||
        (compiled.anchorSpecies.secondaryType?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [compiledRows, filterQuery]);

  const uniquenessStats = useMemo(() => {
    const uniqueInputs = new Set(lines).size;
    const uniqueShas = new Set(compiledRows.map((r) => r.compiled.sha256.hex)).size;
    const uniqueNames = new Set(compiledRows.map((r) => r.compiled.generatedName)).size;
    const uniqueSpecies = new Set(compiledRows.map((r) => r.compiled.anchorSpecies.id)).size;
    return { total: lines.length, uniqueInputs, uniqueShas, uniqueNames, uniqueSpecies };
  }, [lines, compiledRows]);

  const handleLoadSaved = () => {
    if (savedInputs.length === 0) return;
    setBatchText(savedInputs.join('\n'));
  };

  const handleExportCsv = () => {
    const header = [
      'input',
      'specimen_id',
      'sha256',
      'generated_name',
      'anchor_dex_id',
      'anchor_name',
      'species_classification',
      'primary_type',
      'secondary_type',
      'nature',
      'effective_bst',
    ];
    const escape = (val: string | number | null) => {
      const s = val === null ? '' : String(val);
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = compiledRows.map(({ compiled }) =>
      [
        compiled.input,
        compiled.specimenCode,
        compiled.sha256.hex,
        compiled.generatedName,
        compiled.anchorSpecies.id,
        compiled.anchorSpecies.name,
        compiled.anchorSpecies.classification,
        compiled.anchorSpecies.primaryType,
        compiled.anchorSpecies.secondaryType,
        compiled.nature.name,
        compiled.effectiveStats.total,
      ]
        .map(escape)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pokesha-batch-specimens.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
        {/* Batch Input Panel */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Batch String Queue
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {lines.length} entries
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Enter one identifier, username, or phrase per line to verify deterministic SHA-256 to Pokémon mapping across sets.
          </p>

          <textarea
            rows={12}
            value={batchText}
            onChange={(e) => setBatchText(e.target.value)}
            placeholder="Enter strings, one per line..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-mono text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setBatchText(DEFAULT_BATCH)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Reset Samples</span>
            </button>
            <button
              type="button"
              onClick={handleLoadSaved}
              disabled={savedInputs.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-medium text-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Load Saved ({savedInputs.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setBatchText('')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Batch Results & Collision Audit */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
              <div>
                <span className="text-slate-500">Unique Inputs: </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {uniquenessStats.uniqueInputs}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Unique SHA-256 IDs: </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {uniquenessStats.uniqueShas}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Unique Names: </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {uniquenessStats.uniqueNames}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Distinct Anchors: </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {uniquenessStats.uniqueSpecies}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <input
                type="search"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Filter results..."
                className="w-44 rounded-md border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={compiledRows.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CSV</span>
              </button>
            </div>
          </div>

          {filteredRows.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700">No compiled rows to display</p>
              <p className="text-xs text-slate-500">
                Add one or more strings in the batch queue or adjust your filter query.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                    <th className="py-2.5 px-4 w-10">#</th>
                    <th className="py-2.5 px-4">Input String</th>
                    <th className="py-2.5 px-4">Specimen ID</th>
                    <th className="py-2.5 px-4">Compiled Name</th>
                    <th className="py-2.5 px-4">Species &amp; Anchor</th>
                    <th className="py-2.5 px-4">Typing</th>
                    <th className="py-2.5 px-4 text-right">BST</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredRows.map(({ rowIndex, compiled }) => (
                    <tr
                      key={`${rowIndex}-${compiled.sha256.hex}`}
                      onClick={() => onSelectInput(compiled.input)}
                      className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-4 font-mono tabular-nums text-slate-400">
                        {rowIndex}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-900 max-w-[180px] truncate" title={compiled.input}>
                        {compiled.input}
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600" title={compiled.sha256.hex}>
                        {compiled.specimenCode}
                      </td>
                      <td className="py-2.5 px-4 font-display font-semibold text-sm text-slate-900">
                        {compiled.generatedName}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-medium text-slate-800">{compiled.anchorSpecies.classification}</div>
                        <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                          #{String(compiled.anchorSpecies.id).padStart(4, '0')} {compiled.anchorSpecies.name}
                        </div>
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <TypeSwatch type={compiled.anchorSpecies.primaryType} size="sm" />
                          {compiled.anchorSpecies.secondaryType && (
                            <TypeSwatch type={compiled.anchorSpecies.secondaryType} size="sm" />
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-800">
                        {compiled.effectiveStats.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
