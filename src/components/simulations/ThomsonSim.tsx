import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Zap } from 'lucide-react';
import { calculateCathodeDeflectionY } from '../../utils/physics';

interface ThomsonSimProps {
  onCompleteInteraction?: () => void;
}

type ThomsonMode = 'cathode-ray' | 'plum-pudding';

export function ThomsonSim({ onCompleteInteraction }: ThomsonSimProps) {
  const [mode, setMode] = useState<ThomsonMode>('cathode-ray');
  const [voltageKv, setVoltageKv] = useState<number>(6);
  const [electronCount, setElectronCount] = useState<number>(6);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const voltageRef = useRef(voltageKv);
  voltageRef.current = voltageKv;

  useEffect(() => {
    if (mode !== 'cathode-ray') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;

    const draw = () => {
      phase = (phase + 0.04) % 1;
      const w = canvas.width;
      const h = canvas.height;
      const midY = h / 2;
      const v = voltageRef.current;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0B1220';
      ctx.fillRect(0, 0, w, h);

      // Subtle laboratory measurement grid
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < w; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 40; gy < h; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Glass evacuated tube outline
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(44, 58, 552, 224, 36);
      ctx.stroke();

      // Cathode (−) and Anode slit (+)
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(68, midY - 26, 12, 52);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText('Cathode (−)', 56, midY + 46);

      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(156, midY - 40, 8, 30);
      ctx.fillRect(156, midY + 10, 8, 30);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText('Anode Slit', 136, midY + 56);

      // Electric field deflection plates (x: 220 to 430)
      const plateStartX = 220;
      const plateEndX = 430;
      const topIsPositive = v > 0;
      const bottomIsPositive = v < 0;

      // Top plate
      ctx.fillStyle = v === 0 ? '#64748B' : topIsPositive ? '#DC2626' : '#0284C7';
      ctx.fillRect(plateStartX, 92, plateEndX - plateStartX, 10);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillText(
        v === 0 ? 'Top Plate (0 V)' : topIsPositive ? `Top Plate (+${v.toFixed(1)} kV)` : `Top Plate (${v.toFixed(1)} kV)`,
        plateStartX + 38,
        82
      );

      // Bottom plate
      ctx.fillStyle = v === 0 ? '#64748B' : bottomIsPositive ? '#DC2626' : '#0284C7';
      ctx.fillRect(plateStartX, 238, plateEndX - plateStartX, 10);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(
        v === 0
          ? 'Bottom Plate (0 V)'
          : bottomIsPositive
            ? `Bottom Plate (+${Math.abs(v).toFixed(1)} kV)`
            : `Bottom Plate (−${Math.abs(v).toFixed(1)} kV)`,
        plateStartX + 26,
        268
      );

      // Electric field lines
      if (v !== 0) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.setLineDash([4, 4]);
        for (let fx = plateStartX + 25; fx < plateEndX; fx += 40) {
          ctx.beginPath();
          ctx.moveTo(fx, 106);
          ctx.lineTo(fx, 234);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      // Phosphor fluorescent screen on the right
      ctx.fillStyle = '#065F46';
      ctx.fillRect(574, 78, 10, 184);

      // Compute beam path
      const endDefl = calculateCathodeDeflectionY(v, 1, 52);
      // Slope at exit of field dy/dx = 2 * endDefl / (plateEndX - plateStartX)
      const slope = (2 * endDefl) / (plateEndX - plateStartX);
      const screenX = 574;
      const screenY = Math.max(88, Math.min(252, midY + endDefl + slope * (screenX - plateEndX)));

      // Beam glow
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(80, midY);
      ctx.lineTo(plateStartX, midY);
      for (let px = plateStartX; px <= plateEndX; px += 6) {
        const prog = (px - plateStartX) / (plateEndX - plateStartX);
        const dy = calculateCathodeDeflectionY(v, prog, 52);
        ctx.lineTo(px, midY + dy);
      }
      ctx.lineTo(screenX, screenY);
      ctx.stroke();

      // Core beam line
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Animated individual negative electrons moving along the trajectory
      const numDots = 12;
      for (let i = 0; i < numDots; i++) {
        const t = (i / numDots + phase) % 1;
        const px = 80 + t * (screenX - 80);
        let py = midY;
        if (px >= plateStartX && px <= plateEndX) {
          const prog = (px - plateStartX) / (plateEndX - plateStartX);
          py = midY + calculateCathodeDeflectionY(v, prog, 52);
        } else if (px > plateEndX) {
          py = midY + endDefl + slope * (px - plateEndX);
        }
        py = Math.max(88, Math.min(252, py));

        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#0EA5E9';
        ctx.fill();
        ctx.strokeStyle = '#E0F2FE';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 9px "IBM Plex Mono", monospace';
        ctx.fillText('−', px - 2.6, py + 3);
      }

      // Impact spot on fluorescent screen
      ctx.beginPath();
      ctx.arc(screenX + 2, screenY, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#34D399';
      ctx.fill();

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode]);

  // Deterministic well-spaced positions for electrons inside the Plum Pudding sphere
  const electronPositions = Array.from({ length: electronCount }, (_, i) => {
    const ring = i < 4 ? 48 : 88;
    const countInRing = i < 4 ? Math.min(4, electronCount) : Math.max(1, electronCount - 4);
    const indexInRing = i < 4 ? i : i - 4;
    const angle = (indexInRing / countInRing) * Math.PI * 2 + (i < 4 ? 0.4 : 0.15);
    return {
      x: 320 + Math.cos(angle) * ring,
      y: 170 + Math.sin(angle) * ring,
    };
  });

  const deflectionSummary =
    voltageKv > 0
      ? 'Beam deflects UPWARD toward the positive top plate — proving cathode rays are negatively charged electrons.'
      : voltageKv < 0
        ? 'Beam deflects DOWNWARD toward the positive bottom plate — reversing polarity reverses electron deflection.'
        : 'Electric field is OFF (0.0 kV) — electrons travel straight through to the centre of the screen.';

  return (
    <div className="flex flex-col gap-4">
      <div
        className="relative overflow-hidden rounded-xl bg-[#0B1220] border border-slate-800"
        data-testid="thomson-stage"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 border-b border-slate-800/80 text-xs text-slate-300">
          <span className="font-medium text-slate-100">
            {mode === 'cathode-ray'
              ? 'Cathode Ray Tube Experiment (1897)'
              : 'Thomson Plum Pudding Atom Model'}
          </span>
          <span className="font-mono tabular-nums text-slate-400">
            {mode === 'cathode-ray'
              ? `Field Voltage: ${voltageKv > 0 ? '+' : ''}${voltageKv.toFixed(1)} kV`
              : `Sphere: +${electronCount} · Electrons: −${electronCount} · Net Charge: 0`}
          </span>
        </div>

        {mode === 'cathode-ray' ? (
          <canvas
            ref={canvasRef}
            width={640}
            height={340}
            className="w-full aspect-[640/340] block"
          />
        ) : (
          <svg
            viewBox="0 0 640 340"
            className="w-full aspect-[640/340] block select-none"
            role="img"
            aria-label="Thomson plum pudding model diagram"
          >
            <defs>
              <radialGradient id="pudding-pos" cx="45%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#FCA5A5" stopOpacity="0.88" />
                <stop offset="65%" stopColor="#DC2626" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#991B1B" stopOpacity="0.45" />
              </radialGradient>
            </defs>
            <rect width="640" height="340" fill="#0B1220" />

            {/* Diffuse positive sphere */}
            <circle
              cx="320"
              cy="170"
              r="120"
              fill="url(#pudding-pos)"
              stroke="#EF4444"
              strokeWidth="2"
            />

            {/* Distributed + signs showing spread-out positive charge */}
            {[
              [265, 118],
              [375, 118],
              [320, 92],
              [245, 175],
              [395, 175],
              [275, 232],
              [365, 232],
              [320, 170],
            ].map(([px, py], idx) => (
              <text
                key={idx}
                x={px}
                y={py}
                textAnchor="middle"
                dy="0.35em"
                className="fill-red-100/70 font-mono text-lg font-bold"
              >
                +
              </text>
            ))}

            {/* Embedded negative electrons ("plums") */}
            {electronPositions.map((pos, idx) => (
              <g key={idx} transform={`translate(${pos.x}, ${pos.y})`}>
                <circle r="13" fill="#0284C7" stroke="#BAE6FD" strokeWidth="2" />
                <text
                  textAnchor="middle"
                  dy="0.35em"
                  className="fill-white font-mono text-sm font-bold"
                >
                  −
                </text>
              </g>
            ))}

            {/* Callout Labels */}
            <g className="text-xs font-mono">
              <line x1="430" y1="120" x2="480" y2="96" stroke="#94A3B8" strokeWidth="1" />
              <text x="486" y="94" className="fill-red-300">
                Diffuse Positive Sphere
              </text>
              <text x="486" y="110" className="fill-slate-400 text-[11px]">
                Charge: +{electronCount}
              </text>

              <line x1="395" y1="220" x2="480" y2="246" stroke="#94A3B8" strokeWidth="1" />
              <text x="486" y="246" className="fill-sky-300">
                Embedded Electrons (−)
              </text>
              <text x="486" y="262" className="fill-slate-400 text-[11px]">
                Total: −{electronCount} (Net 0)
              </text>
            </g>
          </svg>
        )}

        <div className="px-4 py-2.5 bg-slate-900/90 border-t border-slate-800 text-xs text-slate-300">
          {mode === 'cathode-ray'
            ? deflectionSummary
            : `Overall atom is electrically neutral (+${electronCount} sphere balances −${electronCount} embedded electrons). No nucleus exists in this model.`}
        </div>
      </div>

      {/* Control Panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 bg-slate-100 rounded-lg" role="tablist" aria-label="Thomson simulation view">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'cathode-ray'}
              onClick={() => {
                setMode('cathode-ray');
                onCompleteInteraction?.();
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'cathode-ray'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cathode Ray Apparatus
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'plum-pudding'}
              onClick={() => {
                setMode('plum-pudding');
                onCompleteInteraction?.();
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'plum-pudding'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Plum Pudding Atom
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setVoltageKv(6);
              setElectronCount(6);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        {mode === 'cathode-ray' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="thomson-voltage" className="text-xs font-medium text-slate-700">
                Electric Field Plate Voltage
              </label>
              <span className="text-xs font-mono font-semibold tabular-nums text-[#1D4ED8]">
                {voltageKv > 0 ? '+' : ''}
                {voltageKv.toFixed(1)} kV
              </span>
            </div>
            <input
              id="thomson-voltage"
              type="range"
              min={-10}
              max={10}
              step={1}
              value={voltageKv}
              onChange={(e) => {
                setVoltageKv(Number(e.target.value));
                onCompleteInteraction?.();
              }}
              className="w-full lab-slider"
            />
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>−10 kV (Bottom +)</span>
              <span>0 kV (Field Off)</span>
              <span>+10 kV (Top +)</span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setVoltageKv((v) => -v || 6)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-blue-800 transition-colors cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                Flip Plate Polarity
              </button>
              <button
                type="button"
                onClick={() => setVoltageKv(0)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Turn Field Off (0 kV)
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="thomson-electrons" className="text-xs font-medium text-slate-700">
                Embedded Electrons (−) & Balancing Positive Charge (+)
              </label>
              <span className="text-xs font-mono font-semibold tabular-nums text-[#1D4ED8]">
                {electronCount} electrons (Net charge: 0)
              </span>
            </div>
            <input
              id="thomson-electrons"
              type="range"
              min={2}
              max={10}
              step={1}
              value={electronCount}
              onChange={(e) => {
                setElectronCount(Number(e.target.value));
                onCompleteInteraction?.();
              }}
              className="w-full lab-slider"
            />
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>2 electrons</span>
              <span>6 electrons</span>
              <span>10 electrons</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
