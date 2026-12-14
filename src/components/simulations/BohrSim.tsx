import { useEffect, useState } from 'react';
import { ArrowDownCircle, ArrowUpCircle, RotateCcw } from 'lucide-react';
import {
  BohrTransitionResult,
  calculateBohrTransition,
  FIRST_20_ELEMENTS,
  getElectronConfiguration,
} from '../../utils/physics';

interface BohrSimProps {
  onCompleteInteraction?: () => void;
}

type BohrMode = 'photons' | 'shells';

const SHELL_RADII = [36, 65, 94, 122];

export function BohrSim({ onCompleteInteraction }: BohrSimProps) {
  const [mode, setMode] = useState<BohrMode>('photons');
  const [currentShell, setCurrentShell] = useState<number>(2);
  const [lastTransition, setLastTransition] = useState<BohrTransitionResult | null>(
    calculateBohrTransition(3, 2)
  );
  const [photonPulse, setPhotonPulse] = useState<number>(0);
  const [orbitAngle, setOrbitAngle] = useState<number>(0);
  const [atomicNumber, setAtomicNumber] = useState<number>(11); // Sodium 2,8,1

  // Smooth orbital motion
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setOrbitAngle((a) => (a + dt * 1.1) % (Math.PI * 2));
      rafId = window.requestAnimationFrame(animate);
    };
    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const jumpToShell = (targetN: number) => {
    if (targetN === currentShell) return;
    const result = calculateBohrTransition(currentShell, targetN);
    setCurrentShell(targetN);
    setLastTransition(result);
    setPhotonPulse((p) => p + 1);
    onCompleteInteraction?.();
  };

  const selectedElement = FIRST_20_ELEMENTS[atomicNumber - 1];
  const shellCounts = getElectronConfiguration(atomicNumber);

  const activeRadius = SHELL_RADII[currentShell - 1];
  const electronX = 240 + Math.cos(orbitAngle) * activeRadius;
  const electronY = 152 + Math.sin(orbitAngle) * activeRadius;

  return (
    <div className="flex flex-col gap-4">
      <div
        className="relative overflow-hidden rounded-xl bg-[#0B1220] border border-slate-800"
        data-testid="bohr-stage"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 border-b border-slate-800/80 text-xs text-slate-300">
          <span className="font-medium text-slate-100">
            {mode === 'photons'
              ? 'Bohr Quantised Energy Levels & Photon Spectra (1913)'
              : `AQA Electron Shell Configuration — ${selectedElement.name} (${selectedElement.symbol})`}
          </span>
          <span className="font-mono tabular-nums text-slate-400">
            {mode === 'photons'
              ? `Active Level: n = ${currentShell}`
              : `Z = ${atomicNumber} · Shells: ${shellCounts.join(', ')}`}
          </span>
        </div>

        <svg
          viewBox="0 0 640 340"
          className="w-full aspect-[640/340] block select-none"
          role="img"
          aria-label="Bohr electron energy shell simulation"
        >
          <rect width="640" height="340" fill="#0B1220" />

          {mode === 'photons' ? (
            <>
              {/* Concentric quantised shells */}
              {SHELL_RADII.map((r, idx) => {
                const n = idx + 1;
                const isActive = n === currentShell;
                return (
                  <g key={n}>
                    <circle
                      cx="240"
                      cy="152"
                      r={r}
                      fill="none"
                      stroke={isActive ? '#38BDF8' : '#334155'}
                      strokeWidth={isActive ? 2.2 : 1.2}
                      strokeDasharray={isActive ? undefined : '4 4'}
                    />
                    <text
                      x={240 + r + 4}
                      y={155}
                      className={`font-mono text-[10px] ${
                        isActive ? 'fill-sky-300 font-semibold' : 'fill-slate-500'
                      }`}
                    >
                      n={n}
                    </text>
                  </g>
                );
              })}

              {/* Central positive nucleus */}
              <circle cx="240" cy="152" r="14" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.5" />
              <text
                x="240"
                y="156"
                textAnchor="middle"
                className="fill-white font-mono text-xs font-bold"
              >
                +
              </text>

              {/* Orbiting electron */}
              <g>
                <circle
                  cx={electronX}
                  cy={electronY}
                  r="8"
                  fill="#0284C7"
                  stroke="#E0F2FE"
                  strokeWidth="2"
                />
                <text
                  x={electronX}
                  y={electronY + 3.5}
                  textAnchor="middle"
                  className="fill-white font-mono text-xs font-bold"
                >
                  −
                </text>
              </g>

              {/* Photon wave graphic on right side of atom */}
              {lastTransition && lastTransition.type !== 'none' && (
                <g key={photonPulse} transform="translate(432, 74)">
                  <rect
                    x="0"
                    y="0"
                    width="188"
                    height="196"
                    rx="10"
                    fill="#111827"
                    stroke="#334155"
                    strokeWidth="1"
                  />
                  <text x="14" y="24" className="fill-slate-400 font-mono text-[10px]">
                    ELECTROMAGNETIC RADIATION
                  </text>
                  <text
                    x="14"
                    y="46"
                    className="font-semibold text-sm"
                    fill={lastTransition.photonColor}
                  >
                    {lastTransition.type === 'absorption' ? 'Photon Absorbed (↑)' : 'Photon Emitted (↓)'}
                  </text>

                  {/* Sinusoidal photon wave */}
                  <path
                    d="M 16 84 Q 30 64, 44 84 T 72 84 T 100 84 T 128 84 T 156 84"
                    fill="none"
                    stroke={lastTransition.photonColor}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  {/* Direction arrow */}
                  <text x="16" y="114" className="fill-slate-300 font-mono text-xs">
                    Jump: n={lastTransition.fromN} → n={lastTransition.toN}
                  </text>
                  <text x="16" y="136" className="fill-slate-300 font-mono text-xs">
                    Energy: {lastTransition.deltaEnergyEv.toFixed(2)} eV
                  </text>
                  <text x="16" y="158" className="fill-slate-300 font-mono text-xs">
                    Wavelength: {lastTransition.wavelengthNm} nm
                  </text>
                  <text x="16" y="180" className="fill-slate-400 font-mono text-[11px]">
                    Region: {lastTransition.spectrumRegion}
                  </text>
                </g>
              )}

              {/* Emission line spectrum reference strip along bottom */}
              <g transform="translate(36, 304)">
                <rect x="0" y="0" width="380" height="18" rx="4" fill="#020617" stroke="#334155" />
                <line x1="65" y1="1" x2="65" y2="17" stroke="#7C3AED" strokeWidth="3" />
                <line x1="115" y1="1" x2="115" y2="17" stroke="#6366F1" strokeWidth="3" />
                <line x1="185" y1="1" x2="185" y2="17" stroke="#06B6D4" strokeWidth="3" />
                <line x1="312" y1="1" x2="312" y2="17" stroke="#EF4444" strokeWidth="3.5" />
                <text x="392" y="13" className="fill-slate-400 font-mono text-[10px]">
                  Discrete Hydrogen Line Spectrum
                </text>
              </g>
            </>
          ) : (
            <>
              {/* AQA Electron Shell Configuration Diagram (2, 8, 8, 2) */}
              {shellCounts.map((countInShell, shellIdx) => {
                const r = SHELL_RADII[shellIdx];
                return (
                  <g key={shellIdx}>
                    <circle
                      cx="260"
                      cy="170"
                      r={r}
                      fill="none"
                      stroke="#334155"
                      strokeWidth="1.5"
                    />
                    {Array.from({ length: countInShell }, (_, eIdx) => {
                      const angle =
                        (eIdx / countInShell) * Math.PI * 2 -
                        Math.PI / 2 +
                        orbitAngle * (0.55 / (shellIdx + 1));
                      const ex = 260 + Math.cos(angle) * r;
                      const ey = 170 + Math.sin(angle) * r;
                      return (
                        <g key={eIdx} transform={`translate(${ex}, ${ey})`}>
                          <circle r="6.5" fill="#0284C7" stroke="#BAE6FD" strokeWidth="1.5" />
                          <text
                            textAnchor="middle"
                            dy="0.34em"
                            className="fill-white font-mono text-[9px] font-bold"
                          >
                            ×
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {/* Element nucleus */}
              <circle cx="260" cy="170" r="20" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.5" />
              <text
                x="260"
                y="175"
                textAnchor="middle"
                className="fill-white font-display font-bold text-sm"
              >
                {selectedElement.symbol}
              </text>

              {/* Right summary panel */}
              <g transform="translate(440, 74)">
                <rect x="0" y="0" width="180" height="190" rx="10" fill="#111827" stroke="#334155" />
                <text x="14" y="26" className="fill-slate-400 font-mono text-[10px]">
                  AQA ELECTRONIC STRUCTURE
                </text>
                <text x="14" y="54" className="fill-white font-display font-bold text-lg">
                  {selectedElement.name}
                </text>
                <text x="14" y="82" className="fill-sky-300 font-mono text-base font-semibold">
                  {shellCounts.join(', ')}
                </text>
                <text x="14" y="114" className="fill-slate-300 font-mono text-xs">
                  Atomic Number: {atomicNumber}
                </text>
                <text x="14" y="136" className="fill-slate-300 font-mono text-xs">
                  Occupied Shells: {shellCounts.length}
                </text>
                <text x="14" y="158" className="fill-slate-300 font-mono text-xs">
                  Outer Electrons: {shellCounts[shellCounts.length - 1]}
                </text>
                <text x="14" y="178" className="fill-slate-400 font-mono text-[10px]">
                  Max Rule: 2, 8, 8, 2
                </text>
              </g>
            </>
          )}
        </svg>

        <div className="px-4 py-2.5 bg-slate-900/90 border-t border-slate-800 text-xs text-slate-300">
          {mode === 'photons'
            ? lastTransition && lastTransition.type !== 'none'
              ? `${lastTransition.label} — Wavelength ${lastTransition.wavelengthNm} nm (${lastTransition.spectrumRegion}).`
              : 'Select a target shell below to observe photon absorption or emission.'
            : `${selectedElement.name} has ${atomicNumber} electrons arranged in fixed shells (${shellCounts.join(', ')}).`}
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 bg-slate-100 rounded-lg" role="tablist" aria-label="Bohr simulation mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'photons'}
              onClick={() => setMode('photons')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'photons'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Energy Level Jumps (Physics)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'shells'}
              onClick={() => setMode('shells')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'shells'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Shell Filling 2,8,8,2 (Chemistry)
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setCurrentShell(2);
              setLastTransition(calculateBohrTransition(3, 2));
              setAtomicNumber(11);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        {mode === 'photons' ? (
          <div className="space-y-3">
            <div className="text-xs font-medium text-slate-700">
              Jump electron from current shell <span className="font-mono text-[#1D4ED8]">n = {currentShell}</span> to another fixed energy level:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((n) => {
                const isCurrent = n === currentShell;
                const isUp = n > currentShell;
                return (
                  <button
                    key={n}
                    type="button"
                    disabled={isCurrent}
                    onClick={() => jumpToShell(n)}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      isCurrent
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] cursor-default'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {!isCurrent &&
                      (isUp ? (
                        <ArrowUpCircle className="w-3.5 h-3.5 text-amber-600" />
                      ) : (
                        <ArrowDownCircle className="w-3.5 h-3.5 text-emerald-600" />
                      ))}
                    <span>
                      Shell n = {n} {isCurrent ? '(Current)' : isUp ? '(Absorb)' : '(Emit)'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="bohr-atomic-number" className="text-xs font-medium text-slate-700">
                Select Element (Atomic Number Z = 1 to 20)
              </label>
              <span className="text-xs font-mono font-semibold tabular-nums text-[#1D4ED8]">
                {selectedElement.name} ({selectedElement.symbol}) — {shellCounts.join(', ')}
              </span>
            </div>
            <input
              id="bohr-atomic-number"
              type="range"
              min={1}
              max={20}
              step={1}
              value={atomicNumber}
              onChange={(e) => {
                setAtomicNumber(Number(e.target.value));
                onCompleteInteraction?.();
              }}
              className="w-full lab-slider"
            />
            <div className="flex flex-wrap gap-1.5">
              {[
                { z: 3, label: 'Lithium (2,1)' },
                { z: 6, label: 'Carbon (2,4)' },
                { z: 11, label: 'Sodium (2,8,1)' },
                { z: 17, label: 'Chlorine (2,8,7)' },
                { z: 20, label: 'Calcium (2,8,8,2)' },
              ].map((preset) => (
                <button
                  key={preset.z}
                  type="button"
                  onClick={() => setAtomicNumber(preset.z)}
                  className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                    atomicNumber === preset.z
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
