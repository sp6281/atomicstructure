import { ArrowUpRight } from 'lucide-react';
import { ATOMIC_MODELS, AtomicModelId, SUBATOMIC_TABLE } from '../data/atomicModels';

interface CompareViewProps {
  onSelectModel: (id: AtomicModelId) => void;
}

export function CompareView({ onSelectModel }: CompareViewProps) {
  return (
    <div className="space-y-8" data-testid="compare-view">
      <div className="max-w-3xl space-y-2">
        <div className="text-xs font-mono text-slate-500">
          Side-by-Side Revision Reference · AQA GCSE Combined &amp; Triple Science
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Compare Atomic Models &amp; Subatomic Properties
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Use this table to revise common 4-mark and 6-mark AQA comparison questions, especially
          contrasting Thomson’s Plum Pudding model with Rutherford’s Nuclear model.
        </p>
      </div>

      {/* Model Evolution Matrix */}
      <section aria-label="Atomic model comparison matrix" className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4 whitespace-nowrap">Year &amp; Model</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Scientist</th>
                <th className="py-3.5 px-4">Particles Included</th>
                <th className="py-3.5 px-4">Key Structure</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Simulation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {ATOMIC_MODELS.map((model) => (
                <tr key={model.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <div className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                      {model.year}
                    </div>
                    <div className="font-semibold text-slate-900 mt-0.5">{model.shortName}</div>
                  </td>
                  <td className="py-3.5 px-4 align-top text-slate-700 whitespace-nowrap">
                    {model.scientist}
                  </td>
                  <td className="py-3.5 px-4 align-top text-slate-600 max-w-[240px]">
                    {model.particlesKnown.join('; ')}
                  </td>
                  <td className="py-3.5 px-4 align-top text-slate-700 max-w-[320px]">
                    {model.headline}
                  </td>
                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectModel(model.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Open Lab
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Two-Column High-Yield Exam Reference */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* AQA Subatomic Particle Table */}
        <section
          aria-label="AQA subatomic particle properties"
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
        >
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              AQA Subatomic Particle Properties
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-4">Particle</th>
                    <th className="py-2.5 px-3">Location</th>
                    <th className="py-2.5 px-3">Relative Mass</th>
                    <th className="py-2.5 px-3">Relative Charge</th>
                    <th className="py-2.5 pl-3">Discovered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SUBATOMIC_TABLE.map((row) => (
                    <tr key={row.particle}>
                      <td className="py-3 pr-4 font-semibold text-slate-900">{row.particle}</td>
                      <td className="py-3 px-3 text-slate-600">{row.location}</td>
                      <td className="py-3 px-3 font-mono tabular-nums text-slate-900">{row.relativeMass}</td>
                      <td className="py-3 px-3 font-mono tabular-nums font-semibold text-[#1D4ED8]">
                        {row.relativeCharge}
                      </td>
                      <td className="py-3 pl-3 text-xs text-slate-500 whitespace-nowrap">{row.discovered}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="text-xs text-slate-500 pt-4 border-t border-slate-100 mt-4">
            AQA Scale Reminder: Atomic radius ≈ 1 × 10⁻¹⁰ m (0.1 nm). Nucleus radius is less than 1/10,000 of the atom’s radius.
          </p>
        </section>

        {/* Plum Pudding vs Nuclear Model Classic 4-Mark Checklist */}
        <section
          aria-label="Plum pudding versus nuclear model exam comparison"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3"
        >
          <h2 className="font-display text-lg font-bold text-slate-900">
            Exam Focus: Plum Pudding vs Nuclear
          </h2>
          <p className="text-xs text-slate-500">
            Four direct contrasts that earn full marks on AQA Chemistry &amp; Physics papers:
          </p>
          <ul className="space-y-2.5 text-sm text-slate-700">
            <li className="pb-2.5 border-b border-slate-100">
              <strong className="text-slate-900">Positive charge:</strong> Spread throughout the whole sphere in plum pudding vs concentrated in a tiny central nucleus.
            </li>
            <li className="pb-2.5 border-b border-slate-100">
              <strong className="text-slate-900">Mass distribution:</strong> Spread evenly across the atom vs concentrated almost entirely in the central nucleus.
            </li>
            <li className="pb-2.5 border-b border-slate-100">
              <strong className="text-slate-900">Empty space:</strong> Plum pudding is solid throughout vs nuclear model is mostly empty space.
            </li>
            <li>
              <strong className="text-slate-900">Electrons:</strong> Embedded randomly inside the positive ball vs orbiting outside the nucleus (later fixed into Bohr shells).
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
