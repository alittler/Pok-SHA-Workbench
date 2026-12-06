import React, { useMemo, useState } from 'react';
import { compileStringToPokemon } from '../lib/pokemonCompiler';
import { TypeSwatch } from './TypeSwatch';

function countDifferingBits(bytesA: Uint8Array, bytesB: Uint8Array): number {
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    let xor = bytesA[i] ^ bytesB[i];
    while (xor > 0) {
      diff += xor & 1;
      xor >>>= 1;
    }
  }
  return diff;
}

const PIPELINE_STEPS = [
  {
    index: '01.',
    title: 'UTF-8 Character Decomposition',
    detail:
      'Every input string is decomposed into Unicode code points and encoded as an exact UTF-8 byte sequence via TextEncoder.',
  },
  {
    index: '02.',
    title: 'Standard-Length SHA-256 Compression',
    detail:
      'The byte stream is compressed through 64 FIPS 180-4 SHA-256 rounds into an invariant 256-bit (64-character hexadecimal) digest partitioned into eight 32-bit registers H0..H7.',
  },
  {
    index: '03.',
    title: 'Deterministic Species & Typing Binding',
    detail:
      'Register H0 maps modulo 1,025 directly to an official species in cristobalmitchell/pokedex, guaranteeing each unique ID binds deterministically to a specific creature classification, typing, and base stat profile.',
  },
  {
    index: '04.',
    title: 'Phonotactic Name & Trait Synthesis',
    detail:
      'Registers H1..H4 combine onset and coda stems from the anchor species, type-coherent donor species, and type etymology tables with consonant-cluster smoothing and official-name collision guards.',
  },
];

export const AlgorithmSpec: React.FC = () => {
  const [inputA, setInputA] = useState('Charizard');
  const [inputB, setInputB] = useState('Charizard!');

  const specimenA = useMemo(() => compileStringToPokemon(inputA), [inputA]);
  const specimenB = useMemo(() => compileStringToPokemon(inputB), [inputB]);

  const bitDelta = useMemo(
    () => countDifferingBits(specimenA.sha256.bytes, specimenB.sha256.bytes),
    [specimenA.sha256.bytes, specimenB.sha256.bytes]
  );

  return (
    <div className="space-y-8">
      {/* Architecture Overview */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Deterministic Compilation Specification
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            How arbitrary text strings are systematically converted into 64-character SHA-256 digests and mapped to unique Pokémon names, species classifications, and typings from the cristobalmitchell/pokedex repository.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-200">
          {PIPELINE_STEPS.map((step) => (
            <div key={step.index} className="space-y-1.5">
              <h2 className="text-sm font-semibold text-slate-900">
                {step.index} {step.title}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">{step.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Avalanche Effect Comparator */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Avalanche Effect &amp; Determinism Comparator
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Edit either string to inspect how a single character delta cascades across the 256-bit SHA digest and compiled creature
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-700 bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5">
            Bit Divergence: <strong>{bitDelta} / 256</strong> bits ({((bitDelta / 256) * 100).toFixed(1)}%)
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[
            { label: 'String A', value: inputA, onChange: setInputA, spec: specimenA },
            { label: 'String B', value: inputB, onChange: setInputB, spec: specimenB },
          ].map((item) => (
            <div key={item.label} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {item.label}
                </label>
                <input
                  type="text"
                  value={item.value}
                  onChange={(e) => item.onChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-mono text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-xl font-bold text-slate-900">
                    {item.spec.generatedName}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {item.spec.specimenCode}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
                  <span className="font-medium">{item.spec.anchorSpecies.classification}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">
                    #{String(item.spec.anchorSpecies.id).padStart(4, '0')} {item.spec.anchorSpecies.name}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <TypeSwatch type={item.spec.anchorSpecies.primaryType} size="sm" />
                  {item.spec.anchorSpecies.secondaryType && (
                    <TypeSwatch type={item.spec.anchorSpecies.secondaryType} size="sm" />
                  )}
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <div className="text-[11px] text-slate-500 mb-1">SHA-256 Digest</div>
                  <div className="font-mono text-[11px] break-all leading-relaxed text-slate-800">
                    {item.spec.sha256.hex.split('').map((ch, idx) => {
                      const otherHex =
                        item.label === 'String A'
                          ? specimenB.sha256.hex[idx]
                          : specimenA.sha256.hex[idx];
                      const differs = ch !== otherHex;
                      return (
                        <span
                          key={idx}
                          className={
                            differs
                              ? 'text-blue-700 font-semibold bg-blue-100/70 rounded-[1px]'
                              : 'text-slate-400'
                          }
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
