'use client';

import { useMemo } from 'react';
import type { NFA } from '@/lib/nfa';

function layoutStates(nfa: NFA): Map<number, { x: number; y: number }> {
  const positions = new Map<number, { x: number; y: number }>();
  const W = 120;
  const H = 80;
  const cols = Math.ceil(Math.sqrt(nfa.states.length)) || 1;
  nfa.states.forEach((s, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    positions.set(s.id, { x: 80 + col * W, y: 60 + row * H });
  });
  return positions;
}

export default function NFAGraph({ nfa }: { nfa: NFA }) {
  const { positions, width, height } = useMemo(() => {
    const pos = layoutStates(nfa);
    let maxX = 0, maxY = 0;
    pos.forEach(({ x, y }) => {
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    });
    return { positions: pos, width: maxX + 80, height: maxY + 80 };
  }, [nfa]);

  const getEdgePath = (from: number, to: number) => {
    const a = positions.get(from);
    const b = positions.get(to);
    if (!a || !b) return '';
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    const bend = from === to ? 28 : Math.min(25, dist * 0.3);
    if (from === to) {
      return `M ${a.x} ${a.y} C ${a.x + bend} ${a.y - bend} ${a.x + bend} ${a.y + bend} ${a.x} ${a.y}`;
    }
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    const perpX = -dy / (dist || 1) * bend;
    const perpY = dx / (dist || 1) * bend;
    const cpx = midX + perpX;
    const cpy = midY + perpY;
    return `M ${a.x} ${a.y} Q ${cpx} ${cpy} ${b.x} ${b.y}`;
  };

  return (
    <div className="overflow-auto rounded-xl border border-border bg-surface/80 p-4">
      <svg width={width} height={height} className="min-w-full">
        <defs>
          <marker
            id="arrow"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L0,6 L9,3 z" fill="var(--lavender)" />
          </marker>
          <marker
            id="arrow-epsilon"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L0,6 L9,3 z" fill="var(--sky)" />
          </marker>
        </defs>
        {/* Edges */}
        {nfa.edges.map((e, i) => {
          const isEpsilon = e.symbol === 'ε';
          const path = getEdgePath(e.from, e.to);
          const mid = path.match(/Q\s+([\d.]+)\s+([\d.]+)/);
          let labelX = (positions.get(e.from)!.x + positions.get(e.to)!.x) / 2;
          let labelY = (positions.get(e.from)!.y + positions.get(e.to)!.y) / 2;
          if (mid) {
            labelX = parseFloat(mid[1]);
            labelY = parseFloat(mid[2]);
          }
          return (
            <g key={i}>
              <path
                d={path}
                fill="none"
                stroke={isEpsilon ? 'var(--sky)' : 'var(--lavender)'}
                strokeWidth="1.8"
                markerEnd={isEpsilon ? 'url(#arrow-epsilon)' : 'url(#arrow)'}
                opacity={isEpsilon ? 0.85 : 1}
              />
              <text
                x={labelX}
                y={labelY}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-sky-400 text-xs font-medium"
                style={{ fontSize: isEpsilon ? 11 : 12 }}
              >
                {e.symbol === '·' ? 'any' : e.symbol}
              </text>
            </g>
          );
        })}
        {/* Nodes */}
        {nfa.states.map((s) => {
          const pos = positions.get(s.id);
          if (!pos) return null;
          const isStart = s.id === nfa.start;
          const isAccept = s.id === nfa.accept;
          return (
            <g key={s.id}>
              {isStart && (
                <text
                  x={pos.x - 24}
                  y={pos.y}
                  textAnchor="middle"
                  className="fill-mint text-xs font-semibold"
                >
                  start
                </text>
              )}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={isAccept ? 20 : 16}
                fill="var(--void)"
                stroke={isAccept ? 'var(--mint)' : 'var(--border)'}
                strokeWidth={isAccept ? 2.5 : 1.5}
              />
              {isAccept && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={14}
                  fill="none"
                  stroke="var(--mint)"
                  strokeWidth="1.5"
                />
              )}
              <text
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-slate-300 text-xs font-mono"
              >
                {s.id}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
