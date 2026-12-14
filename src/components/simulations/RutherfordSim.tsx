import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Zap } from 'lucide-react';
import {
  AlphaParticleState,
  classifyScatteringAngle,
  computeVelocityAngleDeg,
  NucleusPoint,
  stepAlphaParticle,
} from '../../utils/physics';

interface RutherfordSimProps {
  onCompleteInteraction?: () => void;
}

type FoilModel = 'nuclear' | 'plum-pudding';

interface Tallies {
  straight: number;
  deflected: number;
  backscattered: number;
}

const GOLD_NUCLEI: NucleusPoint[] = [
  { x: 356, y: 88 },
  { x: 356, y: 170 },
  { x: 356, y: 252 },
  { x: 432, y: 129 },
  { x: 432, y: 211 },
];

export function RutherfordSim({ onCompleteInteraction }: RutherfordSimProps) {
  const [foilModel, setFoilModel] = useState<FoilModel>('nuclear');
  const [beamRate, setBeamRate] = useState<number>(8);
  const [alphaEnergyMev, setAlphaEnergyMev] = useState<number>(5.0);
  const [running, setRunning] = useState<boolean>(true);
  const [tallies, setTallies] = useState<Tallies>({
    straight: 0,
    deflected: 0,
    backscattered: 0,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<AlphaParticleState[]>([]);
  const spawnAccumRef = useRef<number>(0);
  const spawnIndexRef = useRef<number>(0);
  const talliesRef = useRef<Tallies>({ straight: 0, deflected: 0, backscattered: 0 });

  const configRef = useRef({ foilModel, beamRate, alphaEnergyMev, running });
  configRef.current = { foilModel, beamRate, alphaEnergyMev, running };

  const spawnAlphaParticle = (forceCloseHit?: boolean) => {
    const idx = spawnIndexRef.current++;
    // Deterministic GCSE distribution: ~78% pass through wide empty gaps,
    // ~16% pass glancingly for medium deflection, ~6% strike nearly head-on.
    const slot = idx % 16;
    let y = 52;
    if (forceCloseHit || slot === 5) {
      y = 170 + (idx % 2 === 0 ? 1.2 : -1.2); // Head-on backscatter
    } else if (slot === 2 || slot === 9 || slot === 14) {
      const targetNuc = slot === 2 ? 170 : slot === 9 ? 129 : 211;
      y = targetNuc + (idx % 2 === 0 ? 12 : -12); // Glancing deflection
    } else {
      const clearLanes = [46, 110, 148, 192, 232, 294];
      y = clearLanes[idx % clearLanes.length];
    }

    const baseSpeed = 230 + (configRef.current.alphaEnergyMev - 4) * 26;
    particlesRef.current.push({
      x: 42,
      y,
      vx: baseSpeed,
      vy: 0,
      counted: false,
      trail: [{ x: 42, y }],
    });
  };

  const resetTalliesAndBeam = (nextModel?: FoilModel) => {
    if (nextModel) setFoilModel(nextModel);
    particlesRef.current = [];
    talliesRef.current = { straight: 0, deflected: 0, backscattered: 0 };
    setTallies({ straight: 0, deflected: 0, backscattered: 0 });
    spawnIndexRef.current = 0;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Seed initial particles so first paint immediately shows active beams
    if (particlesRef.current.length === 0) {
      for (let i = 0; i < 4; i++) {
        spawnAlphaParticle(i === 2);
        const p = particlesRef.current[particlesRef.current.length - 1];
        p.x = 60 + i * 55;
        p.trail = [{ x: 42, y: p.y }, { x: p.x, y: p.y }];
      }
    }

    let rafId = 0;
    let lastTime = performance.now();
    let uiSyncAccum = 0;

    const tick = (now: number) => {
      const rawDt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;
      const { foilModel: model, beamRate: rate, alphaEnergyMev: energy, running: isRunning } = configRef.current;

      if (isRunning) {
        spawnAccumRef.current += rawDt * rate;
        while (spawnAccumRef.current >= 1) {
          spawnAccumRef.current -= 1;
          if (particlesRef.current.length < 48) {
            spawnAlphaParticle();
          }
        }

        const nextParticles: AlphaParticleState[] = [];
        for (const p of particlesRef.current) {
          // Two substeps for smooth accurate Coulomb turning near nucleus
          let updated = stepAlphaParticle(p, GOLD_NUCLEI, model, energy, rawDt * 0.5);
          updated = stepAlphaParticle(updated, GOLD_NUCLEI, model, energy, rawDt * 0.5);

          const exited =
            updated.x > 615 || updated.x < 16 || updated.y < 14 || updated.y > 326;

          if (!updated.counted && (updated.x > 540 || updated.x < 26 || updated.y < 24 || updated.y > 316)) {
            const angle = computeVelocityAngleDeg(updated.vx, updated.vy);
            const category = classifyScatteringAngle(angle);
            updated.counted = true;
            updated.category = category;
            talliesRef.current[category] += 1;
          }

          if (!exited) {
            nextParticles.push(updated);
          }
        }
        particlesRef.current = nextParticles;

        uiSyncAccum += rawDt;
        if (uiSyncAccum >= 0.16) {
          uiSyncAccum = 0;
          setTallies({ ...talliesRef.current });
        }
      }

      // Render canvas
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0B1220';
      ctx.fillRect(0, 0, w, h);

      // Evacuated chamber background ring (Zinc sulfide fluorescent detector screen)
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.28)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(388, 170, 134, -Math.PI * 0.85, Math.PI * 0.85);
      ctx.stroke();

      // Label detector screen cleanly above ring
      ctx.fillStyle = '#6EE7B7';
      ctx.font = '500 10.5px "IBM Plex Mono", monospace';
      ctx.fillText('ZnS Fluorescent Detector Screen (Vacuum)', 244, 20);

      // Alpha source collimator block on left
      ctx.fillStyle = '#334155';
      ctx.fillRect(8, 128, 34, 84);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(16, 158, 12, 24);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillText('α Source', 8, 118);

      // Draw Gold Foil atoms according to selected model
      for (const nuc of GOLD_NUCLEI) {
        if (model === 'plum-pudding') {
          const grad = ctx.createRadialGradient(nuc.x, nuc.y, 4, nuc.x, nuc.y, 42);
          grad.addColorStop(0, 'rgba(239, 68, 68, 0.36)');
          grad.addColorStop(1, 'rgba(239, 68, 68, 0.05)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(nuc.x, nuc.y, 42, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(248, 113, 113, 0.4)';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Tiny embedded electrons inside pudding
          for (let e = 0; e < 4; e++) {
            const ang = (e / 4) * Math.PI * 2 + 0.5;
            ctx.beginPath();
            ctx.arc(nuc.x + Math.cos(ang) * 22, nuc.y + Math.sin(ang) * 22, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#38BDF8';
            ctx.fill();
          }
        } else {
          // Empty space atomic radius dashed ring
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
          ctx.setLineDash([3, 3]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(nuc.x, nuc.y, 42, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Tiny dense positive gold nucleus
          ctx.beginPath();
          ctx.arc(nuc.x, nuc.y, 7.5, 0, Math.PI * 2);
          ctx.fillStyle = '#EF4444';
          ctx.fill();
          ctx.strokeStyle = '#FECACA';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 9px "IBM Plex Mono", monospace';
          ctx.fillText('+', nuc.x - 2.8, nuc.y + 3);
        }
      }

      // Draw alpha particle trails and heads
      for (const p of particlesRef.current) {
        const angle = computeVelocityAngleDeg(p.vx, p.vy);
        const cat = classifyScatteringAngle(angle);
        const strokeColor =
          cat === 'backscattered'
            ? '#F87171'
            : cat === 'deflected'
              ? '#FBBF24'
              : '#38BDF8';

        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let i = 1; i < p.trail.length; i++) {
            ctx.lineTo(p.trail[i].x, p.trail[i].y);
          }
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = cat === 'backscattered' ? 2.4 : 1.7;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = '#FEF08A';
        ctx.fill();
      }

      // Legend overlay cleanly below detector ring
      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 10.5px "IBM Plex Mono", monospace';
      ctx.fillText('Gold Foil (2 atom layers)', 318, 328);

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const totalCount = tallies.straight + tallies.deflected + tallies.backscattered;
  const pct = (n: number) => (totalCount === 0 ? '0%' : `${Math.round((n / totalCount) * 100)}%`);

  return (
    <div className="flex flex-col gap-4">
      <div
        className="relative overflow-hidden rounded-xl bg-[#0B1220] border border-slate-800"
        data-testid="rutherford-stage"
        data-model={foilModel}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 border-b border-slate-800/80 text-xs text-slate-300">
          <span className="font-medium text-slate-100">
            Gold Foil Alpha Scattering ({foilModel === 'nuclear' ? 'Nuclear Model Reality' : 'Plum Pudding Prediction'})
          </span>
          <span className="font-mono tabular-nums text-slate-400">
            α Energy: {alphaEnergyMev.toFixed(1)} MeV · Rate: {beamRate} /s
          </span>
        </div>

        <canvas
          ref={canvasRef}
          width={640}
          height={340}
          className="w-full aspect-[640/340] block"
        />

        {/* Live AQA Tally Bar */}
        <div className="grid grid-cols-3 divide-x divide-slate-800 bg-slate-900/95 border-t border-slate-800 text-xs">
          <div className="px-3.5 py-2.5">
            <div className="text-sky-300 font-medium">Straight Through (0°–10°)</div>
            <div className="font-mono tabular-nums text-white text-sm font-semibold mt-0.5" data-testid="tally-straight">
              {tallies.straight} <span className="text-slate-400 font-normal">({pct(tallies.straight)})</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Mostly empty space</div>
          </div>
          <div className="px-3.5 py-2.5">
            <div className="text-amber-300 font-medium">Deflected (10°–90°)</div>
            <div className="font-mono tabular-nums text-white text-sm font-semibold mt-0.5" data-testid="tally-deflected">
              {tallies.deflected} <span className="text-slate-400 font-normal">({pct(tallies.deflected)})</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Positive nucleus repels α</div>
          </div>
          <div className="px-3.5 py-2.5">
            <div className="text-red-300 font-medium">Backscattered (&gt;90°)</div>
            <div className="font-mono tabular-nums text-white text-sm font-semibold mt-0.5" data-testid="tally-backscattered">
              {tallies.backscattered} <span className="text-slate-400 font-normal">({pct(tallies.backscattered)})</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Tiny dense mass centre</div>
          </div>
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 bg-slate-100 rounded-lg" role="tablist" aria-label="Gold foil atomic model">
            <button
              type="button"
              role="tab"
              aria-selected={foilModel === 'nuclear'}
              onClick={() => {
                resetTalliesAndBeam('nuclear');
                onCompleteInteraction?.();
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                foilModel === 'nuclear'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Nuclear Model (1911)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={foilModel === 'plum-pudding'}
              onClick={() => {
                resetTalliesAndBeam('plum-pudding');
                onCompleteInteraction?.();
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                foilModel === 'plum-pudding'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Plum Pudding Prediction
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                spawnAlphaParticle(true);
                onCompleteInteraction?.();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              Fire Head-On Alpha
            </button>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => resetTalliesAndBeam()}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="rutherford-rate" className="text-xs font-medium text-slate-700">
                Alpha Beam Rate
              </label>
              <span className="text-xs font-mono font-semibold tabular-nums text-[#1D4ED8]">
                {beamRate} particles/s
              </span>
            </div>
            <input
              id="rutherford-rate"
              type="range"
              min={2}
              max={16}
              step={1}
              value={beamRate}
              onChange={(e) => setBeamRate(Number(e.target.value))}
              className="w-full lab-slider"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="rutherford-energy" className="text-xs font-medium text-slate-700">
                Alpha Kinetic Energy
              </label>
              <span className="text-xs font-mono font-semibold tabular-nums text-[#1D4ED8]">
                {alphaEnergyMev.toFixed(1)} MeV
              </span>
            </div>
            <input
              id="rutherford-energy"
              type="range"
              min={3}
              max={8}
              step={0.5}
              value={alphaEnergyMev}
              onChange={(e) => setAlphaEnergyMev(Number(e.target.value))}
              className="w-full lab-slider"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
