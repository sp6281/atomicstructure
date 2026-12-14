import { useEffect, useState } from 'react';
import { RotateCcw, Zap } from 'lucide-react';
import { analyzeIsotope } from '../../utils/physics';

interface ChadwickSimProps {
  onCompleteInteraction?: () => void;
}

type ChadwickMode = 'beryllium' | 'isotopes';

export function ChadwickSim({ onCompleteInteraction }: ChadwickSimProps) {
  const [mode, setMode] = useState<ChadwickMode>('beryllium');
  const [electricFieldOn, setElectricFieldOn] = useState<boolean>(true);
  const [phase, setPhase] = useState<number>(0);

  // Isotope mode state (default Carbon-12, switchable to Carbon-13 / Carbon-14 etc.)
  const [protons, setProtons] = useState<number>(6);
  const [neutrons, setNeutrons] = useState<number>(6);

  useEffect(() => {
    if (mode !== 'beryllium') return;
    let rafId = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => (p + dt * 0.65) % 1);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode]);

  const isotope = analyzeIsotope(protons, neutrons);

  // Build nucleus nucleon visual array (interleaved protons & neutrons)
  const nucleons: Array<{ type: 'p' | 'n'; x: number; y: number }> = [];
  const totalNucleons = protons + neutrons;
  for (let i = 0; i < totalNucleons; i++) {
    const isProton = i % 2 === 0 ? Math.floor(i / 2) < protons : totalNucleons - 1 - Math.floor(i / 2) < protons;
    const type: 'p' | 'n' = isProton && nucleons.filter((n) => n.type === 'p').length < protons ? 'p' : 'n';
    const r = i === 0 ? 0 : i < 7 ? 17 : i < 19 ? 33 : 47;
    const angle = i * 2.39996; // Golden angle tight nuclear packing
    nucleons.push({
      type,
      x: 225 + Math.cos(angle) * r,
      y: 170 + Math.sin(angle) * r,
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        className="relative overflow-hidden rounded-xl bg-[#0B1220] border border-slate-800"
        data-testid="chadwick-stage"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 border-b border-slate-800/80 text-xs text-slate-300">
          <span className="font-medium text-slate-100">
            {mode === 'beryllium'
              ? 'Chadwick Beryllium–Paraffin Wax Experiment (1932)'
              : `Isotope Mass Explorer — ${isotope.isotopeLabel}`}
          </span>
          <span className="font-mono tabular-nums text-slate-400">
            {mode === 'beryllium'
              ? `Electric Field: ${electricFieldOn ? 'ON (+10 kV)' : 'OFF (0 kV)'} · Deflection: 0°`
              : `Mass Number A = ${isotope.massNumber} · Atomic Number Z = ${isotope.atomicNumber}`}
          </span>
        </div>

        <svg
          viewBox="0 0 640 340"
          className="w-full aspect-[640/340] block select-none"
          role="img"
          aria-label="James Chadwick neutron discovery simulation"
        >
          <rect width="640" height="340" fill="#0B1220" />

          {mode === 'beryllium' ? (
            <>
              {/* Stage 1: Polonium Alpha Source */}
              <rect x="24" y="138" width="44" height="64" rx="5" fill="#334155" />
              <rect x="44" y="156" width="16" height="28" fill="#F59E0B" />
              <text x="20" y="220" className="fill-amber-300 font-mono text-[10px]">
                Polonium
              </text>
              <text x="20" y="234" className="fill-slate-400 font-mono text-[10px]">
                (α Source)
              </text>

              {/* Stage 2: Beryllium Target */}
              <rect x="148" y="114" width="18" height="112" rx="3" fill="#64748B" stroke="#CBD5E1" />
              <text x="126" y="102" className="fill-slate-200 font-mono text-[10px]">
                Beryllium-9
              </text>

              {/* Stage 3: Electric Field Test Plates */}
              <rect
                x="234"
                y="108"
                width="136"
                height="10"
                rx="2"
                fill={electricFieldOn ? '#DC2626' : '#475569'}
              />
              <rect
                x="234"
                y="222"
                width="136"
                height="10"
                rx="2"
                fill={electricFieldOn ? '#0284C7' : '#475569'}
              />
              <text x="252" y="98" className="fill-slate-300 font-mono text-[10px]">
                {electricFieldOn ? 'Electric Field (+ / −)' : 'Field Off (0 kV)'}
              </text>
              {electricFieldOn && (
                <text x="236" y="252" className="fill-emerald-300 font-mono text-[10px]">
                  Neutrons NOT deflected (Charge 0)
                </text>
              )}

              {/* Stage 4: Paraffin Wax Target */}
              <rect x="430" y="112" width="28" height="116" rx="4" fill="#E2E8F0" fillOpacity="0.88" />
              <text x="410" y="100" className="fill-slate-200 font-mono text-[10px]">
                Paraffin Wax
              </text>
              <text x="412" y="244" className="fill-slate-400 font-mono text-[10px]">
                (Rich in H)
              </text>

              {/* Stage 5: Proton Counter / Detector */}
              <rect x="556" y="124" width="54" height="92" rx="8" fill="#1E293B" stroke="#10B981" strokeWidth="2" />
              <text x="583" y="166" textAnchor="middle" className="fill-emerald-300 font-mono text-[10px] font-semibold">
                Proton
              </text>
              <text x="583" y="182" textAnchor="middle" className="fill-emerald-300 font-mono text-[10px] font-semibold">
                Detector
              </text>

              {/* Beam Paths */}
              <line x1="68" y1="170" x2="148" y2="170" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 4" opacity="0.55" />
              <line x1="166" y1="170" x2="430" y2="170" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="6 4" opacity="0.7" />
              <line x1="458" y1="170" x2="556" y2="170" stroke="#EF4444" strokeWidth="2.5" opacity="0.75" />

              {/* Animated Alpha Particles (Source -> Beryllium) */}
              {[0, 0.5].map((offset) => {
                const t = (phase + offset) % 1;
                const x = 68 + t * 80;
                return (
                  <g key={`a-${offset}`} transform={`translate(${x}, 170)`}>
                    <circle r="6" fill="#F59E0B" />
                    <text textAnchor="middle" dy="0.35em" className="fill-slate-950 font-mono text-[8px] font-bold">
                      α
                    </text>
                  </g>
                );
              })}

              {/* Animated Uncharged Neutrons (Beryllium -> Straight through E-field -> Wax) */}
              {[0, 0.33, 0.66].map((offset) => {
                const t = (phase + offset) % 1;
                const x = 166 + t * 264;
                return (
                  <g key={`n-${offset}`} transform={`translate(${x}, 170)`}>
                    <circle r="7.5" fill="#64748B" stroke="#E2E8F0" strokeWidth="1.5" />
                    <text textAnchor="middle" dy="0.35em" className="fill-white font-mono text-[9px] font-bold">
                      n0
                    </text>
                  </g>
                );
              })}

              {/* Animated Knocked-Out Protons (Wax -> Detector) */}
              {[0, 0.5].map((offset) => {
                const t = (phase + offset) % 1;
                const x = 458 + t * 98;
                return (
                  <g key={`p-${offset}`} transform={`translate(${x}, 170)`}>
                    <circle r="7" fill="#DC2626" stroke="#FECACA" strokeWidth="1.5" />
                    <text textAnchor="middle" dy="0.35em" className="fill-white font-mono text-[9px] font-bold">
                      p+
                    </text>
                  </g>
                );
              })}

              {/* Centered summary equation along bottom */}
              <text x="320" y="294" textAnchor="middle" className="fill-slate-300 font-mono text-[11px]">
                α + Be → Neutron (charge 0, mass 1) → knocks out Proton (+1, mass 1)
              </text>
            </>
          ) : (
            <>
              {/* Complete Nuclear Model with Protons + Neutrons */}
              <circle
                cx="225"
                cy="170"
                r="116"
                fill="none"
                stroke="#334155"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              {nucleons.map((nuc, idx) => (
                <g key={idx} transform={`translate(${nuc.x}, ${nuc.y})`}>
                  <circle
                    r="10"
                    fill={nuc.type === 'p' ? '#DC2626' : '#64748B'}
                    stroke={nuc.type === 'p' ? '#FECACA' : '#E2E8F0'}
                    strokeWidth="1.5"
                  />
                  <text textAnchor="middle" dy="0.35em" className="fill-white font-mono text-[10px] font-bold">
                    {nuc.type === 'p' ? '+' : '0'}
                  </text>
                </g>
              ))}

              {/* Nuclear Notation & Mass Balance Card */}
              <g transform="translate(388, 48)">
                <rect x="0" y="0" width="226" height="244" rx="10" fill="#111827" stroke="#334155" />
                <text x="16" y="26" className="fill-slate-400 font-mono text-[10px]">
                  AQA NUCLEAR SYMBOL & MASS
                </text>

                {/* Standard nuclear notation A / Z Symbol */}
                <text x="20" y="64" className="fill-amber-300 font-mono text-lg font-bold">
                  {isotope.massNumber}
                </text>
                <text x="20" y="88" className="fill-red-300 font-mono text-lg font-bold">
                  {isotope.atomicNumber}
                </text>
                <text x="56" y="84" className="fill-white font-display font-bold text-4xl">
                  {isotope.element.symbol}
                </text>
                <text x="116" y="76" className="fill-slate-200 font-semibold text-sm">
                  {isotope.isotopeLabel}
                </text>

                <line x1="16" y1="106" x2="210" y2="106" stroke="#1E293B" />

                <text x="16" y="130" className="fill-red-300 font-mono text-xs">
                  Protons (+1, mass 1): {isotope.protons}
                </text>
                <text x="16" y="152" className="fill-slate-300 font-mono text-xs">
                  Neutrons (0, mass 1): {isotope.neutrons}
                </text>
                <text x="16" y="174" className="fill-sky-300 font-mono text-xs">
                  Electrons (−1, ~0): {isotope.electrons}
                </text>

                <line x1="16" y1="190" x2="210" y2="190" stroke="#1E293B" />
                <text x="16" y="212" className="fill-emerald-300 font-mono text-xs font-semibold">
                  Total Mass Number: {isotope.massNumber} u
                </text>
                <text x="16" y="230" className="fill-slate-400 text-[11px]">
                  {isotope.isCommonIsotope ? 'Most abundant stable isotope' : 'Different isotope (same Z, new A)'}
                </text>
              </g>
            </>
          )}
        </svg>

        <div className="px-4 py-2.5 bg-slate-900/90 border-t border-slate-800 text-xs text-slate-300">
          {mode === 'beryllium'
            ? 'Passing straight through the electric field proves charge = 0; knocking out protons of equal speed proves relative mass ≈ 1.'
            : `Changing neutrons creates isotopes of ${isotope.element.name}: identical chemical element (${isotope.protons} protons), different mass number (${isotope.massNumber}).`}
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 bg-slate-100 rounded-lg" role="tablist" aria-label="Chadwick simulation view">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'beryllium'}
              onClick={() => setMode('beryllium')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'beryllium'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1932 Beryllium Apparatus
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'isotopes'}
              onClick={() => setMode('isotopes')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'isotopes'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Isotope Mass Explorer
            </button>
          </div>

          {mode === 'beryllium' ? (
            <button
              type="button"
              onClick={() => {
                setElectricFieldOn((v) => !v);
                onCompleteInteraction?.();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              {electricFieldOn ? 'Turn Electric Field Off' : 'Turn Electric Field On'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setProtons(6);
                setNeutrons(6);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Carbon-12
            </button>
          )}
        </div>

        {mode === 'isotopes' && (
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="chadwick-protons" className="text-xs font-medium text-slate-700">
                    Protons (Atomic Number Z)
                  </label>
                  <span className="text-xs font-mono font-semibold tabular-nums text-red-700">
                    {protons} p+
                  </span>
                </div>
                <input
                  id="chadwick-protons"
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={protons}
                  onChange={(e) => {
                    setProtons(Number(e.target.value));
                    onCompleteInteraction?.();
                  }}
                  className="w-full lab-slider"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="chadwick-neutrons" className="text-xs font-medium text-slate-700">
                    Neutrons (Uncharged Mass)
                  </label>
                  <span className="text-xs font-mono font-semibold tabular-nums text-slate-700">
                    {neutrons} n0
                  </span>
                </div>
                <input
                  id="chadwick-neutrons"
                  type="range"
                  min={0}
                  max={12}
                  step={1}
                  value={neutrons}
                  onChange={(e) => {
                    setNeutrons(Number(e.target.value));
                    onCompleteInteraction?.();
                  }}
                  className="w-full lab-slider"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { p: 6, n: 6, label: 'Carbon-12' },
                { p: 6, n: 8, label: 'Carbon-14 (Isotope)' },
                { p: 3, n: 4, label: 'Lithium-7' },
                { p: 2, n: 2, label: 'Helium-4 (α Particle)' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setProtons(preset.p);
                    setNeutrons(preset.n);
                    onCompleteInteraction?.();
                  }}
                  className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                    protons === preset.p && neutrons === preset.n
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
