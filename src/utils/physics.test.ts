import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AlphaParticleState,
  analyzeIsotope,
  calculateBohrTransition,
  calculateCathodeDeflectionY,
  calculateDaltonMass,
  classifyScatteringAngle,
  formatWholeNumberRatio,
  getElectronConfiguration,
  stepAlphaParticle,
} from './physics';
import {
  calculateOverallMastery,
  EMPTY_PROGRESS,
  getGcseGradeBand,
  isModelMastered,
  recordFinalExamAttempt,
  recordModelQuizAttempt,
} from './quizLogic';

test('Dalton mass and whole-number ratio calculations', () => {
  assert.equal(calculateDaltonMass({ H: 2, O: 1 }), 18);
  assert.equal(calculateDaltonMass({ C: 1, O: 2 }), 44);
  assert.equal(calculateDaltonMass({ C: 1, H: 4 }), 16);
  assert.equal(formatWholeNumberRatio({ H: 4, O: 2 }), 'H:2 · O:1');
  assert.equal(formatWholeNumberRatio({}), 'No atoms selected');
});

test('Thomson cathode ray deflects toward positive plate', () => {
  // Positive voltage means top plate is positive -> negative Y (upward)
  const up = calculateCathodeDeflectionY(8, 1);
  assert.ok(up < 0, 'Electron should deflect upward toward positive top plate');
  // Negative voltage means bottom plate is positive -> positive Y (downward)
  const down = calculateCathodeDeflectionY(-8, 1);
  assert.ok(down > 0, 'Electron should deflect downward toward positive bottom plate');
  assert.equal(calculateCathodeDeflectionY(0, 1), 0);
  assert.equal(calculateCathodeDeflectionY(10, 0), 0);
});

test('Rutherford scattering angle classification matches AQA categories', () => {
  assert.equal(classifyScatteringAngle(0), 'straight');
  assert.equal(classifyScatteringAngle(9.5), 'straight');
  assert.equal(classifyScatteringAngle(-42), 'deflected');
  assert.equal(classifyScatteringAngle(90), 'deflected');
  assert.equal(classifyScatteringAngle(135), 'backscattered');
  assert.equal(classifyScatteringAngle(-178), 'backscattered');
});

test('Rutherford nuclear model deflects close alpha particles much more than plum pudding', () => {
  const initial: AlphaParticleState = { x: 260, y: 172, vx: 220, vy: 0, counted: false, trail: [] };
  const nuclei = [{ x: 300, y: 180 }];
  let nucP: AlphaParticleState = { ...initial };
  let plumP: AlphaParticleState = { ...initial };
  for (let i = 0; i < 40; i++) {
    nucP = stepAlphaParticle(nucP, nuclei, 'nuclear', 5, 0.01);
    plumP = stepAlphaParticle(plumP, nuclei, 'plum-pudding', 5, 0.01);
  }
  assert.ok(
    Math.abs(nucP.vy) > Math.abs(plumP.vy) * 10,
    'Nuclear model should produce dramatically stronger Coulomb deflection'
  );
});

test('Bohr transitions compute accurate Hydrogen Balmer & Lyman wavelengths', () => {
  // H-alpha: n=3 -> n=2 = 1.89 eV, ~656 nm (Visible Red)
  const hAlpha = calculateBohrTransition(3, 2);
  assert.equal(hAlpha.type, 'emission');
  assert.equal(hAlpha.spectrumRegion, 'Visible');
  assert.ok(hAlpha.wavelengthNm >= 650 && hAlpha.wavelengthNm <= 660);

  // Absorption: n=1 -> n=2 = 10.2 eV, ~122 nm (Ultraviolet)
  const lyman = calculateBohrTransition(1, 2);
  assert.equal(lyman.type, 'absorption');
  assert.equal(lyman.spectrumRegion, 'Ultraviolet');
  assert.equal(lyman.deltaEnergyEv, 10.2);

  const none = calculateBohrTransition(2, 2);
  assert.equal(none.type, 'none');
});

test('AQA GCSE electron configurations follow 2,8,8,2 rule', () => {
  assert.deepEqual(getElectronConfiguration(1), [1]);
  assert.deepEqual(getElectronConfiguration(6), [2, 4]);
  assert.deepEqual(getElectronConfiguration(11), [2, 8, 1]);
  assert.deepEqual(getElectronConfiguration(18), [2, 8, 8]);
  assert.deepEqual(getElectronConfiguration(20), [2, 8, 8, 2]);
});

test('Chadwick isotope analysis identifies mass number and missing neutron mass', () => {
  const c12 = analyzeIsotope(6, 6);
  assert.equal(c12.isotopeLabel, 'Carbon-12');
  assert.equal(c12.massNumber, 12);
  assert.equal(c12.missingMassBeforeNeutron, 6);
  assert.equal(c12.isCommonIsotope, true);

  const c14 = analyzeIsotope(6, 8);
  assert.equal(c14.isotopeLabel, 'Carbon-14');
  assert.equal(c14.massNumber, 14);
  assert.equal(c14.isCommonIsotope, false);
});

test('Quiz mastery and best-score persistence rules', () => {
  let state = EMPTY_PROGRESS;
  state = recordModelQuizAttempt(state, 'rutherford', 2, 4, '2026-01-01T00:00:00Z');
  assert.equal(isModelMastered(state.modelQuizzes.rutherford), false);

  // Higher score updates bestScore and unlocks mastery (3/4 = 75%)
  state = recordModelQuizAttempt(state, 'rutherford', 3, 4, '2026-01-02T00:00:00Z');
  assert.equal(state.modelQuizzes.rutherford.bestScore, 3);
  assert.equal(isModelMastered(state.modelQuizzes.rutherford), true);

  // Lower retry score must NOT overwrite bestScore
  state = recordModelQuizAttempt(state, 'rutherford', 1, 4, '2026-01-03T00:00:00Z');
  assert.equal(state.modelQuizzes.rutherford.bestScore, 3);

  const mastery = calculateOverallMastery(['dalton', 'thomson', 'rutherford', 'bohr'], state.modelQuizzes);
  assert.equal(mastery.masteredCount, 1);
  assert.equal(mastery.percentage, 25);

  state = recordFinalExamAttempt(state, 8, 10);
  state = recordFinalExamAttempt(state, 6, 10);
  assert.equal(state.finalExamBest?.score, 8);
  assert.equal(getGcseGradeBand(9, 10).gradeLabel, 'Grade 8–9 Standard');
});
