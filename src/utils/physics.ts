/**
 * Pure physics and chemistry calculation utilities for AQA GCSE Atomic Structure simulations.
 * Decoupled from UI components so every model rule is deterministic and unit-tested.
 */

export type DaltonElementKey = 'H' | 'C' | 'N' | 'O';

export interface DaltonElementInfo {
  symbol: DaltonElementKey;
  name: string;
  relativeMass: number;
  radius: number;
  color: string;
}

export const DALTON_ELEMENTS: Record<DaltonElementKey, DaltonElementInfo> = {
  H: { symbol: 'H', name: 'Hydrogen', relativeMass: 1, radius: 16, color: '#E2E8F0' },
  C: { symbol: 'C', name: 'Carbon', relativeMass: 12, radius: 24, color: '#475569' },
  N: { symbol: 'N', name: 'Nitrogen', relativeMass: 14, radius: 23, color: '#2563EB' },
  O: { symbol: 'O', name: 'Oxygen', relativeMass: 16, radius: 22, color: '#DC2626' },
};

export interface DaltonCompoundPreset {
  id: string;
  name: string;
  formula: string;
  counts: Partial<Record<DaltonElementKey, number>>;
  ratioText: string;
}

export const DALTON_COMPOUNDS: DaltonCompoundPreset[] = [
  { id: 'water', name: 'Water', formula: 'H₂O', counts: { H: 2, O: 1 }, ratioText: '2 : 1 (H : O)' },
  { id: 'co2', name: 'Carbon Dioxide', formula: 'CO₂', counts: { C: 1, O: 2 }, ratioText: '1 : 2 (C : O)' },
  { id: 'methane', name: 'Methane', formula: 'CH₄', counts: { C: 1, H: 4 }, ratioText: '1 : 4 (C : H)' },
  { id: 'ammonia', name: 'Ammonia', formula: 'NH₃', counts: { N: 1, H: 3 }, ratioText: '1 : 3 (N : H)' },
];

export function calculateDaltonMass(counts: Partial<Record<DaltonElementKey, number>>): number {
  let total = 0;
  for (const key of Object.keys(counts) as DaltonElementKey[]) {
    const qty = counts[key] ?? 0;
    if (qty > 0 && DALTON_ELEMENTS[key]) {
      total += qty * DALTON_ELEMENTS[key].relativeMass;
    }
  }
  return total;
}

export function formatWholeNumberRatio(counts: Partial<Record<DaltonElementKey, number>>): string {
  const entries = (Object.entries(counts) as [DaltonElementKey, number][]).filter(([, n]) => n > 0);
  if (entries.length === 0) return 'No atoms selected';
  const values = entries.map(([, n]) => n);
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = values.reduce((acc, v) => gcd(acc, v));
  return entries.map(([sym, n]) => `${sym}:${n / divisor}`).join(' · ');
}

/**
 * Thomson Cathode Ray Deflection (uniform electric field)
 * Electrons carry negative charge (-e), so they deflect TOWARD the positive plate.
 * Convention: positive voltageKv means top plate is positive (+), bottom plate is negative (-),
 * so negative deflectionY moves UPWARD (negative canvas Y) toward the top positive plate.
 */
export function calculateCathodeDeflectionY(
  voltageKv: number,
  xProgressInField: number,
  maxDeflectionPx: number = 68
): number {
  const clampedX = Math.max(0, Math.min(1, xProgressInField));
  const clampedV = Math.max(-10, Math.min(10, voltageKv));
  if (clampedV === 0 || clampedX === 0) return 0;
  // Parabolic trajectory y = -k * V * x^2 (negative Y = upward toward top positive plate)
  return -(clampedV / 10) * maxDeflectionPx * clampedX * clampedX;
}

/**
 * Rutherford Alpha Scattering Angle Classification (AQA GCSE categories)
 */
export type ScatteringCategory = 'straight' | 'deflected' | 'backscattered';

export function classifyScatteringAngle(absAngleDeg: number): ScatteringCategory {
  const angle = Math.abs(absAngleDeg);
  if (angle <= 10) return 'straight';
  if (angle <= 90) return 'deflected';
  return 'backscattered';
}

export interface AlphaParticleState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  counted: boolean;
  trail: Array<{ x: number; y: number }>;
  category?: ScatteringCategory;
}

export interface NucleusPoint {
  x: number;
  y: number;
}

/**
 * Advances an alpha particle by dt under Coulomb repulsion from gold nuclei (nuclear model)
 * or negligible diffuse repulsion (plum pudding model).
 */
export function stepAlphaParticle(
  particle: AlphaParticleState,
  nuclei: NucleusPoint[],
  model: 'plum-pudding' | 'nuclear',
  energyMev: number,
  dt: number
): AlphaParticleState {
  let ax = 0;
  let ay = 0;

  if (model === 'nuclear') {
    // Tight Coulomb range tuned so ~80% pass straight through empty space,
    // ~15% deflect at medium angles, and head-on collisions backscatter >90 deg.
    const k = 42000;
    const minDistSq = 12;
    for (const nuc of nuclei) {
      const dx = particle.x - nuc.x;
      const dy = particle.y - nuc.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < 2600) {
        const safeDistSq = Math.max(distSq, minDistSq);
        const dist = Math.sqrt(safeDistSq);
        const energyScale = 5.0 / Math.max(2.0, energyMev);
        const force = (k * energyScale) / safeDistSq;
        ax += (force * dx) / dist;
        ay += (force * dy) / dist;
      }
    }
  } else {
    // Plum pudding model: diffuse positive charge causes tiny, almost imperceptible deflection (< 2 deg)
    for (const nuc of nuclei) {
      const dx = particle.x - nuc.x;
      const dy = particle.y - nuc.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < 1200 && distSq > 4) {
        const dist = Math.sqrt(distSq);
        const force = 65 / (distSq + 400);
        ax += (force * dx) / dist;
        ay += (force * dy) / dist;
      }
    }
  }

  const vx = particle.vx + ax * dt;
  const vy = particle.vy + ay * dt;
  const x = particle.x + vx * dt;
  const y = particle.y + vy * dt;

  const trail =
    particle.trail.length > 26
      ? [...particle.trail.slice(particle.trail.length - 25), { x, y }]
      : [...particle.trail, { x, y }];

  return {
    ...particle,
    x,
    y,
    vx,
    vy,
    trail,
  };
}

export function computeVelocityAngleDeg(vx: number, vy: number): number {
  return (Math.atan2(vy, vx) * 180) / Math.PI;
}

/**
 * Bohr Energy Levels (Hydrogen-like model for GCSE photon absorption/emission)
 * E_n = -13.6 / n^2 eV
 */
export interface BohrTransitionResult {
  fromN: number;
  toN: number;
  type: 'absorption' | 'emission' | 'none';
  deltaEnergyEv: number;
  wavelengthNm: number;
  spectrumRegion: 'Ultraviolet' | 'Visible' | 'Infrared' | 'None';
  photonColor: string;
  label: string;
}

export function calculateBohrTransition(fromN: number, toN: number): BohrTransitionResult {
  if (fromN === toN) {
    return {
      fromN,
      toN,
      type: 'none',
      deltaEnergyEv: 0,
      wavelengthNm: 0,
      spectrumRegion: 'None',
      photonColor: '#94A3B8',
      label: 'No transition',
    };
  }

  const eFrom = -13.6 / (fromN * fromN);
  const eTo = -13.6 / (toN * toN);
  const deltaE = Math.abs(eTo - eFrom);
  // hc = 1239.84 eV*nm
  const wavelengthNm = Math.round(1239.84 / deltaE);
  const type = toN > fromN ? 'absorption' : 'emission';

  let spectrumRegion: BohrTransitionResult['spectrumRegion'] = 'Visible';
  let photonColor = '#38BDF8';

  if (wavelengthNm < 380) {
    spectrumRegion = 'Ultraviolet';
    photonColor = '#A855F7';
  } else if (wavelengthNm <= 440) {
    spectrumRegion = 'Visible';
    photonColor = '#7C3AED'; // Violet (410-434 nm)
  } else if (wavelengthNm <= 500) {
    spectrumRegion = 'Visible';
    photonColor = '#06B6D4'; // Blue-Cyan (486 nm H-beta)
  } else if (wavelengthNm <= 580) {
    spectrumRegion = 'Visible';
    photonColor = '#22C55E';
  } else if (wavelengthNm <= 700) {
    spectrumRegion = 'Visible';
    photonColor = '#EF4444'; // Red (656 nm H-alpha)
  } else {
    spectrumRegion = 'Infrared';
    photonColor = '#F97316';
  }

  return {
    fromN,
    toN,
    type,
    deltaEnergyEv: Number(deltaE.toFixed(2)),
    wavelengthNm,
    spectrumRegion,
    photonColor,
    label:
      type === 'absorption'
        ? `Absorbed ${deltaE.toFixed(2)} eV photon (n=${fromN} → n=${toN})`
        : `Emitted ${deltaE.toFixed(2)} eV photon (n=${fromN} → n=${toN})`,
  };
}

/**
 * AQA GCSE Electron Configuration (first 20 elements: 2, 8, 8, 2)
 */
export function getElectronConfiguration(atomicNumber: number): number[] {
  const z = Math.max(1, Math.min(20, Math.floor(atomicNumber)));
  const capacities = [2, 8, 8, 2];
  const shells: number[] = [];
  let remaining = z;
  for (const cap of capacities) {
    if (remaining <= 0) break;
    const placed = Math.min(remaining, cap);
    shells.push(placed);
    remaining -= placed;
  }
  return shells;
}

export interface ElementSummary {
  atomicNumber: number;
  symbol: string;
  name: string;
  standardNeutrons: number;
}

export const FIRST_20_ELEMENTS: ElementSummary[] = [
  { atomicNumber: 1, symbol: 'H', name: 'Hydrogen', standardNeutrons: 0 },
  { atomicNumber: 2, symbol: 'He', name: 'Helium', standardNeutrons: 2 },
  { atomicNumber: 3, symbol: 'Li', name: 'Lithium', standardNeutrons: 4 },
  { atomicNumber: 4, symbol: 'Be', name: 'Beryllium', standardNeutrons: 5 },
  { atomicNumber: 5, symbol: 'B', name: 'Boron', standardNeutrons: 6 },
  { atomicNumber: 6, symbol: 'C', name: 'Carbon', standardNeutrons: 6 },
  { atomicNumber: 7, symbol: 'N', name: 'Nitrogen', standardNeutrons: 7 },
  { atomicNumber: 8, symbol: 'O', name: 'Oxygen', standardNeutrons: 8 },
  { atomicNumber: 9, symbol: 'F', name: 'Fluorine', standardNeutrons: 10 },
  { atomicNumber: 10, symbol: 'Ne', name: 'Neon', standardNeutrons: 10 },
  { atomicNumber: 11, symbol: 'Na', name: 'Sodium', standardNeutrons: 12 },
  { atomicNumber: 12, symbol: 'Mg', name: 'Magnesium', standardNeutrons: 12 },
  { atomicNumber: 13, symbol: 'Al', name: 'Aluminium', standardNeutrons: 14 },
  { atomicNumber: 14, symbol: 'Si', name: 'Silicon', standardNeutrons: 14 },
  { atomicNumber: 15, symbol: 'P', name: 'Phosphorus', standardNeutrons: 16 },
  { atomicNumber: 16, symbol: 'S', name: 'Sulfur', standardNeutrons: 16 },
  { atomicNumber: 17, symbol: 'Cl', name: 'Chlorine', standardNeutrons: 18 },
  { atomicNumber: 18, symbol: 'Ar', name: 'Argon', standardNeutrons: 22 },
  { atomicNumber: 19, symbol: 'K', name: 'Potassium', standardNeutrons: 20 },
  { atomicNumber: 20, symbol: 'Ca', name: 'Calcium', standardNeutrons: 20 },
];

export interface IsotopeAnalysis {
  element: ElementSummary;
  protons: number;
  neutrons: number;
  electrons: number;
  massNumber: number;
  atomicNumber: number;
  nuclearCharge: number;
  missingMassBeforeNeutron: number;
  isotopeLabel: string;
  isCommonIsotope: boolean;
}

export function analyzeIsotope(protons: number, neutrons: number): IsotopeAnalysis {
  const z = Math.max(1, Math.min(20, Math.round(protons)));
  const n = Math.max(0, Math.min(24, Math.round(neutrons)));
  const element = FIRST_20_ELEMENTS[z - 1];
  const massNumber = z + n;
  return {
    element,
    protons: z,
    neutrons: n,
    electrons: z,
    massNumber,
    atomicNumber: z,
    nuclearCharge: z,
    missingMassBeforeNeutron: n,
    isotopeLabel: `${element.name}-${massNumber}`,
    isCommonIsotope: n === element.standardNeutrons,
  };
}
