import { useState } from 'react';
import { Hammer, RotateCcw, Scale, Sparkles } from 'lucide-react';
import {
  calculateDaltonMass,
  DALTON_COMPOUNDS,
  DALTON_ELEMENTS,
  DaltonElementKey,
  formatWholeNumberRatio,
} from '../../utils/physics';

interface DaltonSimProps {
  onCompleteInteraction?: () => void;
}

const ELEMENT_KEYS: DaltonElementKey[] = ['H', 'C', 'N', 'O'];

export function DaltonSim({ onCompleteInteraction }: DaltonSimProps) {
  const [counts, setCounts] = useState<Record<DaltonElementKey, number>>({
    H: 2,
    C: 0,
    N: 0,
    O: 1,
  });
  const [combined, setCombined] = useState(true);
  const [probeImpact, setProbeImpact] = useState(false);
  const [probeMessage, setProbeMessage] = useState(
    'Click "Test Indivisibility" to strike an atom sphere and test Dalton’s 1803 rule.'
  );

  const totalMass = calculateDaltonMass(counts);
  const ratioText = formatWholeNumberRatio(counts);
  const activeAtoms: Array<{ key: DaltonElementKey; idx: number }> = [];
  for (const key of ELEMENT_KEYS) {
    for (let i = 0; i < counts[key]; i++) {
      activeAtoms.push({ key, idx: i });
    }
  }

  const matchedCompound = DALTON_COMPOUNDS.find((preset) =>
    ELEMENT_KEYS.every((k) => (preset.counts[k] ?? 0) === counts[k])
  );

  const adjustCount = (key: DaltonElementKey, delta: number) => {
    setCounts((prev) => {
      const next = Math.max(0, Math.min(4, prev[key] + delta));
      return { ...prev, [key]: next };
    });
    onCompleteInteraction?.();
  };

  const applyPreset = (presetCounts: Partial<Record<DaltonElementKey, number>>) => {
    setCounts({
      H: presetCounts.H ?? 0,
      C: presetCounts.C ?? 0,
      N: presetCounts.N ?? 0,
      O: presetCounts.O ?? 0,
    });
    setCombined(true);
    onCompleteInteraction?.();
  };

  const triggerProbeTest = () => {
    setProbeImpact(true);
    setProbeMessage(
      'Impact bounced off! In Dalton’s 1803 model, atoms are completely solid, indivisible spheres with no internal parts.'
    );
    onCompleteInteraction?.();
    window.setTimeout(() => setProbeImpact(false), 650);
  };

  const resetLab = () => {
    setCounts({ H: 2, C: 0, N: 0, O: 1 });
    setCombined(true);
    setProbeMessage('Reset to Water (H₂O): 2 Hydrogen spheres + 1 Oxygen sphere.');
  };

  // Compute sphere positions inside the optical chamber (640 x 360 viewBox)
  const positionedAtoms = activeAtoms.map((item, index) => {
    const total = activeAtoms.length;
    if (combined) {
      if (total === 1) return { ...item, cx: 320, cy: 170 };
      // Arrange heavier atom at center if one exists, lighter atoms bonded around it
      const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
      const clusterRadius = total <= 3 ? 34 : 46;
      return {
        ...item,
        cx: 320 + Math.cos(angle) * clusterRadius,
        cy: 168 + Math.sin(angle) * clusterRadius,
      };
    } else {
      const spacing = Math.min(82, 460 / Math.max(1, total));
      const startX = 320 - ((total - 1) * spacing) / 2;
      return {
        ...item,
        cx: startX + index * spacing,
        cy: 168 + (index % 2 === 0 ? -14 : 14),
      };
    }
  });

  return (
    <div className="flex flex-col gap-4">
      {/* Interactive Stage */}
      <div
        className="relative overflow-hidden rounded-xl bg-[#0B1220] border border-slate-800"
        data-testid="dalton-stage"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 border-b border-slate-800/80 text-xs text-slate-300">
          <span className="font-medium text-slate-100">
            Dalton Atomic Chamber (1803)
          </span>
          <span className="font-mono tabular-nums text-slate-400">
            {combined ? 'State: Combined Compound' : 'State: Separated Reactant Atoms'} · Relative Mass: {totalMass} u
          </span>
        </div>

        <svg
          viewBox="0 0 640 340"
          className="w-full aspect-[640/340] block select-none"
          role="img"
          aria-label="Dalton solid sphere atomic model simulation"
        >
          <defs>
            <radialGradient id="sphere-H" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </radialGradient>
            <radialGradient id="sphere-C" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="60%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1E293B" />
            </radialGradient>
            <radialGradient id="sphere-N" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="60%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </radialGradient>
            <radialGradient id="sphere-O" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FCA5A5" />
              <stop offset="60%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </radialGradient>
            <pattern id="dalton-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1E293B" strokeWidth="0.75" />
            </pattern>
          </defs>

          <rect width="640" height="340" fill="url(#dalton-grid)" />

          {/* Balance Platform */}
          <g transform="translate(150, 266)">
            <rect x="0" y="14" width="340" height="10" rx="5" fill="#334155" />
            <rect x="148" y="24" width="44" height="24" rx="4" fill="#1E293B" stroke="#475569" />
            <rect x="100" y="46" width="140" height="10" rx="4" fill="#334155" />
            <text
              x="170"
              y="8"
              textAnchor="middle"
              className="fill-slate-300 text-[11px] font-mono"
            >
              Conservation of Mass Scale: {totalMass} relative mass units
            </text>
          </g>

          {/* Bond lines when combined */}
          {combined &&
            positionedAtoms.length > 1 &&
            positionedAtoms.map((a, i) =>
              positionedAtoms.slice(i + 1).map((b, j) => (
                <line
                  key={`bond-${i}-${j}`}
                  x1={a.cx}
                  y1={a.cy}
                  x2={b.cx}
                  y2={b.cy}
                  stroke="#475569"
                  strokeWidth="3"
                  strokeDasharray="4 4"
                  opacity="0.55"
                />
              ))
            )}

          {/* Solid Atom Spheres */}
          {positionedAtoms.map((atom, i) => {
            const info = DALTON_ELEMENTS[atom.key];
            const r = info.radius * 1.15;
            return (
              <g
                key={`${atom.key}-${atom.idx}-${i}`}
                style={{
                  transform: probeImpact
                    ? `translate(${atom.cx + (i % 2 === 0 ? -5 : 5)}px, ${atom.cy - 4}px)`
                    : `translate(${atom.cx}px, ${atom.cy}px)`,
                  transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <circle r={r} fill={`url(#sphere-${atom.key})`} stroke="#0F172A" strokeWidth="1.5" />
                <text
                  textAnchor="middle"
                  dy="0.35em"
                  className={`font-display font-bold text-sm ${
                    atom.key === 'H' ? 'fill-slate-900' : 'fill-white'
                  }`}
                >
                  {atom.key}
                </text>
              </g>
            );
          })}

          {/* Impact Probe Visual */}
          {probeImpact && (
            <g>
              <circle
                cx="320"
                cy="168"
                r="76"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2.5"
                strokeDasharray="6 6"
              />
              <text
                x="320"
                y="62"
                textAnchor="middle"
                className="fill-amber-300 text-xs font-mono font-semibold"
              >
                INDIVISIBLE — NO SUBATOMIC PARTICLES DETECTED (1803 MODEL)
              </text>
            </g>
          )}

          {/* Empty state */}
          {positionedAtoms.length === 0 && (
            <text
              x="320"
              y="165"
              textAnchor="middle"
              className="fill-slate-400 text-sm"
            >
              Add element spheres below to weigh and combine atoms
            </text>
          )}

          {/* Matched compound banner */}
          <g transform="translate(20, 22)">
            <text className="fill-slate-400 text-[11px] font-mono">
              Ratio: {ratioText}
            </text>
            <text y="18" className="fill-slate-100 text-sm font-semibold">
              {matchedCompound
                ? `Known Compound: ${matchedCompound.name} (${matchedCompound.formula})`
                : activeAtoms.length > 0
                  ? 'Custom Atomic Mixture'
                  : 'Empty Chamber'}
            </text>
          </g>
        </svg>

        <div className="px-4 py-2.5 bg-slate-900/90 border-t border-slate-800 text-xs text-slate-300 flex items-center justify-between gap-4">
          <span>{probeMessage}</span>
          <span className="font-mono text-slate-400 whitespace-nowrap shrink-0">
            Atoms: {activeAtoms.length}
          </span>
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {DALTON_COMPOUNDS.map((c) => {
              const isActive = matchedCompound?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => applyPreset(c.counts)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {c.name} ({c.formula})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCombined((c) => !c)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5" />
              {combined ? 'Separate Atoms' : 'Combine Compound'}
            </button>
            <button
              type="button"
              onClick={triggerProbeTest}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-600 text-white hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Hammer className="w-3.5 h-3.5" />
              Test Indivisibility
            </button>
            <button
              type="button"
              onClick={resetLab}
              aria-label="Reset Dalton simulation"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Element Steppers */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          {ELEMENT_KEYS.map((key) => {
            const info = DALTON_ELEMENTS[key];
            return (
              <div
                key={key}
                className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-900">
                    {info.name} ({info.symbol})
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-500">
                    Mass: {info.relativeMass} u
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => adjustCount(key, -1)}
                    aria-label={`Remove ${info.name} atom`}
                    className="w-7 h-7 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 text-sm font-semibold cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-4 text-center text-xs font-mono font-semibold tabular-nums">
                    {counts[key]}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustCount(key, 1)}
                    aria-label={`Add ${info.name} atom`}
                    className="w-7 h-7 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 text-sm font-semibold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600 pt-1">
          <Sparkles className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
          <span>
            Notice that separating and recombining keeps total mass fixed at{' '}
            <strong className="font-mono tabular-nums text-slate-900">{totalMass} u</strong> — Dalton’s key evidence for indivisible element spheres.
          </span>
        </div>
      </div>
    </div>
  );
}
