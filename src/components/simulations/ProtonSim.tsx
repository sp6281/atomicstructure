import { useState } from 'react';
import { Atom, RotateCcw, Zap } from 'lucide-react';
import { FIRST_20_ELEMENTS } from '../../utils/physics';

interface ProtonSimProps {
  onCompleteInteraction?: () => void;
}

type ProtonMode = 'knockout' | 'builder';

export function ProtonSim({ onCompleteInteraction }: ProtonSimProps) {
  const [mode, setMode] = useState<ProtonMode>('knockout');
  const [collisionStep, setCollisionStep] = useState<'ready' | 'colliding' | 'ejected'>('ejected');
  const [protons, setProtons] = useState<number>(7); // Nitrogen

  const fireAlphaAtNitrogen = () => {
    setCollisionStep('colliding');
    onCompleteInteraction?.();
    window.setTimeout(() => {
      setCollisionStep('ejected');
    }, 520);
  };

  const element = FIRST_20_ELEMENTS[protons - 1];

  // Deterministic packing of positive protons in the central nucleus
  const protonDots = Array.from({ length: protons }, (_, i) => {
    if (protons === 1) return { x: 250, y: 170 };
    const ring = i < 6 ? 18 : 34;
    const count = i < 6 ? Math.min(6, protons) : Math.max(1, protons - 6);
    const idx = i < 6 ? i : i - 6;
    const ang = (idx / count) * Math.PI * 2;
    return {
      x: 250 + Math.cos(ang) * ring,
      y: 170 + Math.sin(ang) * ring,
    };
  });

  return (
    <div className="flex flex-col gap-4">
      <div
        className="relative overflow-hidden rounded-xl bg-[#0B1220] border border-slate-800"
        data-testid="proton-stage"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 border-b border-slate-800/80 text-xs text-slate-300">
          <span className="font-medium text-slate-100">
            {mode === 'knockout'
              ? 'Rutherford Nitrogen Bombardment (1919–1920)'
              : 'Discrete Positive Nuclear Charge (Atomic Number Z)'}
          </span>
          <span className="font-mono tabular-nums text-slate-400">
            {mode === 'knockout'
              ? '¹⁴N + α → ¹⁷O + p⁺ (Hydrogen Nucleus)'
              : `Protons: ${protons} · Nuclear Charge: +${protons} · ${element.name}`}
          </span>
        </div>

        <svg
          viewBox="0 0 640 340"
          className="w-full aspect-[640/340] block select-none"
          role="img"
          aria-label="Rutherford proton discovery simulation"
        >
          <rect width="640" height="340" fill="#0B1220" />

          {mode === 'knockout' ? (
            <>
              {/* Gas Chamber Outline */}
              <rect
                x="56"
                y="60"
                width="528"
                height="220"
                rx="16"
                fill="rgba(30, 41, 59, 0.35)"
                stroke="#334155"
                strokeWidth="1.5"
              />
              <text x="72" y="84" className="fill-slate-400 font-mono text-[11px]">
                Nitrogen Gas Chamber (N₂)
              </text>

              {/* Alpha source on left */}
              <rect x="74" y="142" width="38" height="56" rx="4" fill="#334155" />
              <rect x="86" y="158" width="14" height="24" fill="#F59E0B" />
              <text x="72" y="216" className="fill-amber-300 font-mono text-[10px]">
                α Source
              </text>

              {/* Incoming Alpha Particle */}
              <g
                style={{
                  transform:
                    collisionStep === 'ready'
                      ? 'translate(146px, 170px)'
                      : 'translate(292px, 170px)',
                  opacity: collisionStep === 'ejected' ? 0.15 : 1,
                  transition: 'transform 450ms ease-out, opacity 250ms ease',
                }}
              >
                <circle r="10" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.5" />
                <text textAnchor="middle" dy="0.35em" className="fill-slate-950 font-mono text-[10px] font-bold">
                  α
                </text>
              </g>

              {/* Target Nitrogen Nucleus -> Oxygen Nucleus */}
              <g transform="translate(310, 170)">
                <circle
                  r="34"
                  fill={collisionStep === 'ejected' ? '#991B1B' : '#B91C1C'}
                  stroke="#FCA5A5"
                  strokeWidth="2"
                />
                <text textAnchor="middle" y="-4" className="fill-white font-display font-bold text-sm">
                  {collisionStep === 'ejected' ? 'Oxygen-17' : 'Nitrogen-14'}
                </text>
                <text textAnchor="middle" y="14" className="fill-red-200 font-mono text-[11px]">
                  Charge: {collisionStep === 'ejected' ? '+8' : '+7'}
                </text>
              </g>

              {/* Ejected Proton (Hydrogen Nucleus) flying to scintillation screen */}
              <g
                style={{
                  transform:
                    collisionStep === 'ejected'
                      ? 'translate(534px, 170px)'
                      : 'translate(310px, 170px)',
                  opacity: collisionStep === 'ejected' ? 1 : 0,
                  transition: 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease',
                }}
              >
                <line x1="-186" y1="0" x2="-14" y2="0" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="5 4" />
                <circle r="12" fill="#EF4444" stroke="#FECACA" strokeWidth="2" />
                <text textAnchor="middle" dy="0.35em" className="fill-white font-mono text-xs font-bold">
                  p+
                </text>
              </g>

              {/* Scintillation Detector Screen on Right */}
              <rect x="556" y="102" width="12" height="136" rx="3" fill="#059669" />
              <text x="506" y="92" className="fill-emerald-300 font-mono text-[10px]">
                ZnS Detector
              </text>
              {collisionStep === 'ejected' && (
                <text x="412" y="142" className="fill-red-300 font-mono text-xs font-semibold">
                  Proton (+1) Detected!
                </text>
              )}
            </>
          ) : (
            <>
              {/* Discrete Proton Subdivisions inside Nucleus */}
              <circle
                cx="250"
                cy="170"
                r="114"
                fill="none"
                stroke="#334155"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <circle
                cx="250"
                cy="170"
                r="52"
                fill="rgba(220, 38, 38, 0.14)"
                stroke="#DC2626"
                strokeWidth="1.5"
              />
              {protonDots.map((dot, idx) => (
                <g key={idx} transform={`translate(${dot.x}, ${dot.y})`}>
                  <circle r="10.5" fill="#DC2626" stroke="#FECACA" strokeWidth="1.5" />
                  <text textAnchor="middle" dy="0.35em" className="fill-white font-mono text-[11px] font-bold">
                    +
                  </text>
                </g>
              ))}

              {/* Balancing electrons on outer ring */}
              {Array.from({ length: protons }, (_, idx) => {
                const ang = (idx / protons) * Math.PI * 2 - Math.PI / 2;
                const ex = 250 + Math.cos(ang) * 114;
                const ey = 170 + Math.sin(ang) * 114;
                return (
                  <g key={idx} transform={`translate(${ex}, ${ey})`}>
                    <circle r="6" fill="#0284C7" stroke="#BAE6FD" strokeWidth="1.5" />
                    <text textAnchor="middle" dy="0.35em" className="fill-white font-mono text-[9px] font-bold">
                      −
                    </text>
                  </g>
                );
              })}

              {/* Element Readout Card */}
              <g transform="translate(420, 68)">
                <rect x="0" y="0" width="196" height="204" rx="10" fill="#111827" stroke="#334155" />
                <text x="16" y="26" className="fill-slate-400 font-mono text-[10px]">
                  ELEMENT IDENTITY (Z = {protons})
                </text>
                <text x="16" y="64" className="fill-white font-display font-bold text-2xl">
                  {element.symbol} · {element.name}
                </text>
                <text x="16" y="96" className="fill-red-300 font-mono text-xs">
                  Protons (+1 each): {protons}
                </text>
                <text x="16" y="118" className="fill-sky-300 font-mono text-xs">
                  Electrons (−1 each): {protons}
                </text>
                <text x="16" y="142" className="fill-slate-300 font-mono text-xs">
                  Proton-only Mass: {protons} u
                </text>
                <text x="16" y="164" className="fill-amber-300 font-mono text-xs">
                  Actual Mass: ~{protons + element.standardNeutrons} u
                </text>
                <text x="16" y="188" className="fill-amber-200/90 text-[11px]">
                  Missing mass: {element.standardNeutrons} u (unexplained in 1920!)
                </text>
              </g>
            </>
          )}
        </svg>

        <div className="px-4 py-2.5 bg-slate-900/90 border-t border-slate-800 text-xs text-slate-300">
          {mode === 'knockout'
            ? 'Alpha impact knocked a positively charged hydrogen nucleus (proton) out of Nitrogen — proving nuclear positive charge is subdivided into whole numbers of protons.'
            : `Adding a proton always changes the element identity. Notice the unsolved 1920 puzzle: ${element.name} has ${protons} u of protons, yet weighs ~${protons + element.standardNeutrons} u!`}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 bg-slate-100 rounded-lg" role="tablist" aria-label="Proton simulation view">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'knockout'}
              onClick={() => setMode('knockout')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'knockout'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1919 Nitrogen Experiment
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'builder'}
              onClick={() => setMode('builder')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'builder'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Nuclear Charge Builder
            </button>
          </div>

          {mode === 'knockout' ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fireAlphaAtNitrogen}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-blue-800 transition-colors cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                Fire Alpha at Nitrogen
              </button>
              <button
                type="button"
                onClick={() => setCollisionStep('ready')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setProtons(7)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Nitrogen
            </button>
          )}
        </div>

        {mode === 'builder' && (
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label htmlFor="proton-count" className="text-xs font-medium text-slate-700 inline-flex items-center gap-1.5">
                <Atom className="w-3.5 h-3.5 text-[#1D4ED8]" />
                Number of Protons (Atomic Number Z)
              </label>
              <span className="text-xs font-mono font-semibold tabular-nums text-[#1D4ED8]">
                {protons} protons → {element.name} ({element.symbol})
              </span>
            </div>
            <input
              id="proton-count"
              type="range"
              min={1}
              max={12}
              step={1}
              value={protons}
              onChange={(e) => {
                setProtons(Number(e.target.value));
                onCompleteInteraction?.();
              }}
              className="w-full lab-slider"
            />
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>1 (Hydrogen)</span>
              <span>6 (Carbon)</span>
              <span>12 (Magnesium)</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
