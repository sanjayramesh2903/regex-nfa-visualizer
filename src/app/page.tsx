'use client';

import { useState, useMemo } from 'react';
import { regexToNFA, matchNFA } from '@/lib/nfa';
import NFAGraph from '@/components/NFAGraph';

const EXAMPLES = [
  { label: 'a|b', regex: 'a|b' },
  { label: '(a|b)*', regex: '(a|b)*' },
  { label: 'a+b+', regex: 'a+b+' },
  { label: 'colou?r', regex: 'colou?r' },
  { label: '.*', regex: '.*' },
  { label: 'a.c', regex: 'a.c' },
];

export default function Home() {
  const [regex, setRegex] = useState('(a|b)*abb');
  const [testString, setTestString] = useState('aababb');

  const result = useMemo(() => regexToNFA(regex), [regex]);
  const nfa = typeof result === 'object' && 'error' in result ? null : result;
  const error = typeof result === 'object' && 'error' in result ? result.error : null;
  const matchResult = nfa ? matchNFA(nfa, testString) : null;

  return (
    <div className="min-h-screen bg-void text-slate-200">
      <header className="border-b border-border bg-surface/50 backdrop-blur">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
          <h1 className="bg-gradient-to-r from-mint via-sky-400 to-lavender bg-clip-text text-2xl font-bold tracking-tight text-transparent sm:text-3xl">
            Regex → NFA Visualizer
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Thompson&apos;s construction: see the nondeterministic finite automaton for your regular expression.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <section className="animate-fade-in space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-500">
              Regular expression
            </label>
            <input
              type="text"
              value={regex}
              onChange={(e) => setRegex(e.target.value)}
              placeholder="e.g. (a|b)*abb"
              className="w-full rounded-lg border border-border bg-surface px-4 py-3 font-mono text-sm text-white placeholder-slate-500 focus:border-mint focus:outline-none focus:ring-1 focus:ring-mint"
            />
            {error && (
              <p className="mt-2 text-sm text-coral" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[200px] flex-1">
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-500">
                Test string
              </label>
              <input
                type="text"
                value={testString}
                onChange={(e) => setTestString(e.target.value)}
                placeholder="e.g. aababb"
                className="w-full rounded-lg border border-border bg-surface px-4 py-3 font-mono text-sm text-white placeholder-slate-500 focus:border-sky focus:outline-none focus:ring-1 focus:ring-sky"
              />
            </div>
            {nfa && (
              <div
                className={`flex items-center gap-2 rounded-lg border px-4 py-3 font-medium ${
                  matchResult ? 'border-mint/50 bg-mint/10 text-mint' : 'border-coral/50 bg-coral/10 text-coral'
                }`}
              >
                {matchResult ? '✓ Match' : '✗ No match'}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex.regex}
                type="button"
                onClick={() => setRegex(ex.regex)}
                className="rounded-md border border-border bg-surface/80 px-3 py-1.5 text-xs font-mono text-slate-400 transition hover:border-lavender hover:text-lavender"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </section>

        {nfa && (
          <section className="animate-slide-up mt-10">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
              NFA graph
            </h2>
            <NFAGraph nfa={nfa} />
          </section>
        )}

        <section className="animate-fade-in mt-12 rounded-xl border border-border bg-surface/50 p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            How it works
          </h2>
          <ul className="mt-3 list-inside list-disc space-y-2 text-sm text-slate-400">
            <li>
              <strong className="text-slate-300">Thompson&apos;s construction</strong> converts a regular expression into an NFA with ε-transitions in linear time.
            </li>
            <li>
              <span className="text-sky-400">Blue edges (ε)</span> are epsilon moves—the machine can follow them without consuming input.
            </li>
            <li>
              <span className="text-lavender">Purple edges</span> consume one character. <span className="text-sky-400">&quot;any&quot;</span> means the dot (.) and matches any single character.
            </li>
            <li>
              The <span className="text-mint">double circle</span> is the accept state. The test string matches if the NFA can reach it after reading the entire string.
            </li>
          </ul>
        </section>
      </main>

      <footer className="mt-16 border-t border-border py-6 text-center text-xs text-slate-500">
        Built for CS educators and regex enthusiasts. Host on Vercel with one click.
      </footer>
    </div>
  );
}
