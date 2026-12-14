export type AtomicModelId =
  | 'dalton'
  | 'thomson'
  | 'rutherford'
  | 'bohr'
  | 'proton'
  | 'chadwick';

export interface QuizQuestion {
  id: string;
  modelId: AtomicModelId;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  specRef: string;
}

export interface AtomicModelSpec {
  id: AtomicModelId;
  order: number;
  year: string;
  scientist: string;
  shortName: string;
  modelName: string;
  aqaSpec: string;
  headline: string;
  summary: string;
  keyExperiment: string;
  particlesKnown: string[];
  observations: Array<{ observation: string; deduction: string }>;
  whatItSolved: string;
  whyReplaced: string;
  nextModelId?: AtomicModelId;
  quizzes: QuizQuestion[];
}

export const ATOMIC_MODELS: AtomicModelSpec[] = [
  {
    id: 'dalton',
    order: 1,
    year: '1803',
    scientist: 'John Dalton',
    shortName: 'Solid Sphere',
    modelName: 'Dalton’s Solid Sphere Model',
    aqaSpec: 'AQA Chem 4.1.1.3 · Phys 4.4.1.3',
    headline: 'Atoms as tiny, indivisible solid spheres',
    summary:
      'Before the discovery of the electron, atoms were thought to be tiny solid spheres that could not be divided. Dalton proposed that every element consists of its own type of identical sphere and that compounds form in simple whole-number ratios.',
    keyExperiment: 'Chemical mass ratios & law of multiple proportions (weighing reacting gases)',
    particlesKnown: ['Indivisible Atom (no subatomic particles known)'],
    observations: [
      {
        observation: 'Elements always react in fixed, repeatable mass ratios (e.g. 2 H : 1 O in water).',
        deduction: 'Matter is made of discrete atoms with characteristic masses for each element.',
      },
      {
        observation: 'Total mass before and after a chemical reaction stays identical.',
        deduction: 'Atoms are rearranged during reactions, never created, destroyed, or split.',
      },
    ],
    whatItSolved: 'Explained conservation of mass and why compounds always have fixed chemical formulas.',
    whyReplaced:
      'In 1897, J.J. Thomson discovered tiny negatively charged electrons inside atoms — proving atoms are NOT indivisible.',
    nextModelId: 'thomson',
    quizzes: [
      {
        id: 'dalton-1',
        modelId: 'dalton',
        prompt: 'Before the discovery of the electron, how did John Dalton describe atoms?',
        options: [
          'Tiny, indivisible solid spheres that could not be divided',
          'A ball of positive charge with electrons embedded inside',
          'A dense positive nucleus surrounded by empty space',
          'Electrons orbiting a nucleus in fixed energy shells',
        ],
        correctIndex: 0,
        explanation:
          'AQA mark scheme: Dalton described atoms as tiny solid spheres that could not be divided into smaller parts.',
        specRef: 'AQA 4.1.1.3',
      },
      {
        id: 'dalton-2',
        modelId: 'dalton',
        prompt: 'According to Dalton’s theory, what happens to atoms during a chemical reaction?',
        options: [
          'They split into protons and electrons',
          'They are rearranged to form new compounds while total mass stays constant',
          'They lose mass by emitting alpha particles',
          'They merge into one larger continuous sphere',
        ],
        correctIndex: 1,
        explanation:
          'Dalton explained conservation of mass by stating that atoms are simply rearranged in whole-number ratios without being created or destroyed.',
        specRef: 'AQA 4.1.1.3',
      },
      {
        id: 'dalton-3',
        modelId: 'dalton',
        prompt: 'Which discovery directly overturned Dalton’s idea that atoms are indivisible?',
        options: [
          'The discovery of neutrons by James Chadwick',
          'The discovery of the electron by J.J. Thomson',
          'The calculation of fixed electron shells by Niels Bohr',
          'The alpha particle scattering experiment',
        ],
        correctIndex: 1,
        explanation:
          'J.J. Thomson’s discovery of the electron (1897) proved that atoms contain even smaller subatomic particles.',
        specRef: 'AQA 4.4.1.3',
      },
      {
        id: 'dalton-4',
        modelId: 'dalton',
        prompt: 'In Dalton’s model, how do atoms of oxygen compare to atoms of hydrogen?',
        options: [
          'They have identical masses but different charges',
          'Oxygen atoms have more protons than hydrogen atoms',
          'Each element is made of identical spheres with a different characteristic mass',
          'Oxygen atoms contain embedded electrons whereas hydrogen atoms do not',
        ],
        correctIndex: 2,
        explanation:
          'Dalton had no knowledge of protons or electrons; he distinguished elements solely by the characteristic mass of their solid spheres.',
        specRef: 'AQA 4.1.1.3',
      },
    ],
  },
  {
    id: 'thomson',
    order: 2,
    year: '1897',
    scientist: 'J.J. Thomson',
    shortName: 'Plum Pudding',
    modelName: 'Thomson’s Plum Pudding Model',
    aqaSpec: 'AQA Chem 4.1.1.3 · Phys 4.4.1.3',
    headline: 'A ball of positive charge with negative electrons embedded',
    summary:
      'Using cathode ray tubes, J.J. Thomson discovered the electron — a subatomic particle far lighter than a hydrogen atom with a negative charge. Because atoms are electrically neutral overall, he suggested the plum pudding model.',
    keyExperiment: 'Cathode ray tube electric & magnetic field deflection experiments',
    particlesKnown: ['Electrons (−)', 'Diffuse sphere of positive charge (+)'],
    observations: [
      {
        observation: 'Cathode rays bent toward the positively charged metal plate in an electric field.',
        deduction: 'The beam consists of negatively charged particles (electrons).',
      },
      {
        observation: 'Identical electrons were produced regardless of which metal cathode was used.',
        deduction: 'Electrons are a fundamental subatomic building block inside all atoms.',
      },
    ],
    whatItSolved: 'Accounted for the existence of negative electrons while keeping the overall atom electrically neutral.',
    whyReplaced:
      'In 1909–1911, Rutherford’s gold foil alpha scattering experiment showed some alpha particles bounced straight back — impossible if positive charge were spread thinly across the whole atom.',
    nextModelId: 'rutherford',
    quizzes: [
      {
        id: 'thomson-1',
        modelId: 'thomson',
        prompt: 'Which description accurately matches J.J. Thomson’s plum pudding model?',
        options: [
          'A tiny positive nucleus with electrons orbiting in shells',
          'A ball of positive charge with negatively charged electrons embedded in it',
          'A ball of negative charge with positive protons scattered inside',
          'A solid neutral sphere with no internal structure',
        ],
        correctIndex: 1,
        explanation:
          'AQA wording: The plum pudding model suggested the atom is a ball of positive charge with negative electrons embedded in it.',
        specRef: 'AQA 4.1.1.3 / 4.4.1.3',
      },
      {
        id: 'thomson-2',
        modelId: 'thomson',
        prompt: 'In a cathode ray tube, which way does the electron beam deflect when the top plate is positive?',
        options: [
          'Upward, toward the positive plate',
          'Downward, toward the negative plate',
          'It continues completely straight with zero deflection',
          'It bounces straight back to the cathode',
        ],
        correctIndex: 0,
        explanation:
          'Opposite charges attract: negatively charged electrons are attracted toward the positively charged top plate.',
        specRef: 'AQA 4.4.1.3',
      },
      {
        id: 'thomson-3',
        modelId: 'thomson',
        prompt: 'Why did Thomson include a sphere of positive charge in his model?',
        options: [
          'Because he had already discovered individual protons',
          'Because whole atoms are electrically neutral, so positive charge was needed to balance the negative electrons',
          'Because gold foil repelled alpha particles',
          'To explain the existence of isotopes',
        ],
        correctIndex: 1,
        explanation:
          'Since atoms have no overall electrical charge, the negative charge of the embedded electrons had to be balanced by an equal positive charge.',
        specRef: 'AQA 4.1.1.3',
      },
      {
        id: 'thomson-4',
        modelId: 'thomson',
        prompt: 'What did the plum pudding model predict would happen when fast alpha particles were fired at thin gold foil?',
        options: [
          'All alpha particles would bounce straight back',
          'Alpha particles would pass almost straight through with only tiny deflections',
          'Alpha particles would orbit the gold atoms in fixed shells',
          'Alpha particles would knock neutrons out of paraffin wax',
        ],
        correctIndex: 1,
        explanation:
          'Because the positive charge and mass were thought to be spread thinly throughout the atom, electric forces would be far too weak to strongly deflect fast alpha particles.',
        specRef: 'AQA 4.4.1.3',
      },
    ],
  },
  {
    id: 'rutherford',
    order: 3,
    year: '1911',
    scientist: 'Ernest Rutherford',
    shortName: 'Nuclear Model',
    modelName: 'Rutherford’s Nuclear Model (Alpha Scattering)',
    aqaSpec: 'AQA Chem 4.1.1.3 · Phys 4.4.1.3',
    headline: 'Mostly empty space with a tiny, dense positive nucleus',
    summary:
      'Hans Geiger and Ernest Marsden, working under Ernest Rutherford, fired positively charged alpha particles at ultra-thin gold foil. The unexpected large-angle deflections proved the plum pudding model was wrong and established the nuclear model.',
    keyExperiment: 'Gold foil alpha particle scattering experiment (Geiger & Marsden, 1909)',
    particlesKnown: ['Tiny dense positive nucleus', 'Surrounding cloud of negative electrons'],
    observations: [
      {
        observation: 'Most alpha particles passed straight through the gold foil undeflected.',
        deduction: 'The atom is mostly empty space.',
      },
      {
        observation: 'A small fraction were deflected through medium angles.',
        deduction: 'The central nucleus is positively charged (repelling positive alpha particles).',
      },
      {
        observation: 'Very few (~1 in 8,000) bounced straight back (> 90°).',
        deduction: 'Nearly all the mass of the atom is concentrated in a tiny, very dense central nucleus.',
      },
    ],
    whatItSolved: 'Explained large-angle alpha scattering and established the tiny central nucleus.',
    whyReplaced:
      'Classical physics predicted orbiting electrons in Rutherford’s model would continuously radiate energy and spiral into the nucleus, collapsing the atom. Niels Bohr solved this in 1913.',
    nextModelId: 'bohr',
    quizzes: [
      {
        id: 'rutherford-1',
        modelId: 'rutherford',
        prompt: 'In the alpha scattering experiment, most alpha particles passed straight through the gold foil. What did this prove?',
        options: [
          'The nucleus is positively charged',
          'Most of the atom is empty space',
          'Electrons orbit in fixed energy levels',
          'Gold atoms contain uncharged neutrons',
        ],
        correctIndex: 1,
        explanation:
          'AQA mark scheme: Most alpha particles passed straight through without hitting anything, showing that the atom is mostly empty space.',
        specRef: 'AQA 4.4.1.3',
      },
      {
        id: 'rutherford-2',
        modelId: 'rutherford',
        prompt: 'Why did a very small number of alpha particles bounce straight back (> 90°) from the gold foil?',
        options: [
          'They collided with negatively charged electrons',
          'They hit a tiny, dense, positively charged central nucleus containing most of the atom’s mass',
          'The gold foil was too thick for any particles to penetrate',
          'They were attracted by the diffuse positive pudding',
        ],
        correctIndex: 1,
        explanation:
          'Only a head-on encounter with a tiny, massive, positively charged nucleus could repel a fast, heavy alpha particle backward.',
        specRef: 'AQA 4.1.1.3 / 4.4.1.3',
      },
      {
        id: 'rutherford-3',
        modelId: 'rutherford',
        prompt: 'Why was the alpha scattering experiment conducted inside a vacuum chamber?',
        options: [
          'So gold foil would not melt',
          'So alpha particles would not collide with and be absorbed by air molecules',
          'To make electrons jump to higher shells',
          'To keep the plum pudding sphere electrically neutral',
        ],
        correctIndex: 1,
        explanation:
          'Alpha particles have a very short range in air (a few cm) and are easily stopped by air molecules, so a vacuum is essential.',
        specRef: 'AQA 4.4.1.3',
      },
      {
        id: 'rutherford-4',
        modelId: 'rutherford',
        prompt: 'What key difference exists between the plum pudding model and Rutherford’s nuclear model?',
        options: [
          'The nuclear model concentrates positive charge and mass in a tiny centre instead of spreading it throughout the atom',
          'The nuclear model removes electrons from the atom completely',
          'The nuclear model replaces positive charge with neutral neutrons',
          'The plum pudding model had fixed electron shells while the nuclear model did not',
        ],
        correctIndex: 0,
        explanation:
          'AQA classic 4-mark comparison: Plum pudding has diffuse positive charge across the whole sphere; nuclear model concentrates mass and positive charge in a tiny central nucleus.',
        specRef: 'AQA 4.1.1.3 / 4.4.1.3',
      },
    ],
  },
  {
    id: 'bohr',
    order: 4,
    year: '1913',
    scientist: 'Niels Bohr',
    shortName: 'Electron Shells',
    modelName: 'Bohr’s Energy Level (Shell) Model',
    aqaSpec: 'AQA Chem 4.1.1.3 · Phys 4.4.1.2–4.4.1.3',
    headline: 'Electrons orbit the nucleus at specific fixed distances',
    summary:
      'Niels Bohr adapted the nuclear model by suggesting electrons orbit the nucleus at specific distances (shells / energy levels). His theoretical calculations matched experimental observations of atomic emission spectra.',
    keyExperiment: 'Atomic line emission spectra & theoretical quantum orbit calculations',
    particlesKnown: ['Positive nucleus', 'Electrons in fixed quantised energy shells'],
    observations: [
      {
        observation: 'Atoms remain stable instead of collapsing as electrons spiral inward.',
        deduction: 'Electrons can only exist in specific fixed energy levels (shells) around the nucleus.',
      },
      {
        observation: 'Heated gases emit only discrete wavelengths (sharp coloured lines) of electromagnetic radiation.',
        deduction: 'Electrons absorb EM radiation to jump to a higher shell and emit EM radiation when dropping to a lower shell.',
      },
    ],
    whatItSolved: 'Explained atomic stability, discrete emission line spectra, and chemical shell configurations (2, 8, 8, 2).',
    whyReplaced:
      'While Bohr’s electron shells remained central to GCSE chemistry, the internal structure of the nucleus itself was still unresolved — leading to the discovery of protons (1920) and neutrons (1932).',
    nextModelId: 'proton',
    quizzes: [
      {
        id: 'bohr-1',
        modelId: 'bohr',
        prompt: 'How did Niels Bohr adapt Rutherford’s nuclear model of the atom?',
        options: [
          'He proposed that electrons orbit the nucleus at specific distances (energy levels)',
          'He replaced the nucleus with a diffuse positive pudding',
          'He discovered uncharged neutrons inside the nucleus',
          'He proved atoms were solid indivisible spheres',
        ],
        correctIndex: 0,
        explanation:
          'AQA mark scheme: Niels Bohr adapted the nuclear model by suggesting that electrons orbit the nucleus at specific distances (shells/energy levels).',
        specRef: 'AQA 4.1.1.3 / 4.4.1.3',
      },
      {
        id: 'bohr-2',
        modelId: 'bohr',
        prompt: 'What happens when an electron in an atom absorbs electromagnetic radiation?',
        options: [
          'It falls closer to the nucleus into a lower energy level',
          'It moves further from the nucleus to a higher energy level',
          'It turns into a proton inside the nucleus',
          'It stops orbiting permanently',
        ],
        correctIndex: 1,
        explanation:
          'AQA Physics 4.4.1.1: Absorbing electromagnetic radiation allows an electron to jump to a higher energy level (further from the nucleus).',
        specRef: 'AQA Phys 4.4.1.1',
      },
      {
        id: 'bohr-3',
        modelId: 'bohr',
        prompt: 'Why was Bohr’s model accepted by the scientific community?',
        options: [
          'His theoretical calculations agreed with experimental observations',
          'He photographed electrons with a light microscope',
          'He weighed individual electrons on a chemical balance',
          'He fired neutrons at paraffin wax',
        ],
        correctIndex: 0,
        explanation:
          'Exact AQA specification phrasing: The theoretical calculations of Bohr agreed with experimental observations (atomic spectra).',
        specRef: 'AQA 4.1.1.3 / 4.4.1.3',
      },
      {
        id: 'bohr-4',
        modelId: 'bohr',
        prompt: 'Using AQA GCSE shell rules, what is the electronic structure of Sodium (atomic number 11)?',
        options: ['2, 9', '2, 8, 1', '8, 2, 1', '2, 6, 3'],
        correctIndex: 1,
        explanation:
          'The first shell holds up to 2 electrons, the second holds up to 8, leaving 1 electron in the third shell: 2, 8, 1.',
        specRef: 'AQA Chem 4.1.1.7',
      },
    ],
  },
  {
    id: 'proton',
    order: 5,
    year: '1920',
    scientist: 'Ernest Rutherford',
    shortName: 'Protons',
    modelName: 'Subdivision of the Nucleus — The Proton',
    aqaSpec: 'AQA Chem 4.1.1.3 · Phys 4.4.1.3',
    headline: 'Nuclear positive charge subdivided into discrete protons',
    summary:
      'Later experiments led to the idea that the positive charge of any nucleus could be subdivided into a whole number of smaller particles, each carrying the exact same amount of positive charge (+1). Rutherford named these particles protons.',
    keyExperiment: 'Alpha particle bombardment of nitrogen gas (knocking out hydrogen nuclei, 1919)',
    particlesKnown: ['Protons (+1, relative mass 1)', 'Electrons (−1, shells)'],
    observations: [
      {
        observation: 'Firing alpha particles into nitrogen gas produced high-energy hydrogen nuclei.',
        deduction: 'Hydrogen nuclei are a fundamental building block present inside heavier nuclei.',
      },
      {
        observation: 'Nuclear charge always increases in whole-number multiples of the hydrogen nucleus charge.',
        deduction: 'Every nucleus contains a whole number of identical positively charged particles called protons (defining the atomic number).',
      },
    ],
    whatItSolved: 'Explained atomic number (why each element has a unique whole-number positive nuclear charge).',
    whyReplaced:
      'Counting protons alone could only account for about HALF the measured mass of most atoms (e.g. Helium has charge +2, yet mass 4). Something neutral with mass 1 was still missing!',
    nextModelId: 'chadwick',
    quizzes: [
      {
        id: 'proton-1',
        modelId: 'proton',
        prompt: 'What did later experiments show about the positive charge of any atomic nucleus?',
        options: [
          'It is a single unbreakable solid lump of charge',
          'It can be subdivided into a whole number of smaller particles, each with the same positive charge',
          'It is spread thinly across the whole atom',
          'It varies randomly between atoms of the same element',
        ],
        correctIndex: 1,
        explanation:
          'Exact AQA specification statement: Later experiments led to the idea that the positive charge of any nucleus could be subdivided into a whole number of smaller particles, each having the same amount of positive charge (protons).',
        specRef: 'AQA 4.1.1.3 / 4.4.1.3',
      },
      {
        id: 'proton-2',
        modelId: 'proton',
        prompt: 'Which element’s nucleus was knocked out of nitrogen gas to provide evidence for protons?',
        options: ['Helium', 'Carbon', 'Hydrogen', 'Gold'],
        correctIndex: 2,
        explanation:
          'A hydrogen-1 nucleus consists of a single proton; Rutherford detected hydrogen nuclei ejected when alpha particles collided with nitrogen nuclei.',
        specRef: 'AQA 4.4.1.3',
      },
      {
        id: 'proton-3',
        modelId: 'proton',
        prompt: 'What determines which chemical element an atom belongs to?',
        options: [
          'The number of protons in its nucleus (atomic number)',
          'The total number of neutrons in its nucleus',
          'The speed of its electrons',
          'The temperature of the sample',
        ],
        correctIndex: 0,
        explanation:
          'All atoms of a particular element have the same number of protons (the atomic number).',
        specRef: 'AQA Chem 4.1.1.5',
      },
      {
        id: 'proton-4',
        modelId: 'proton',
        prompt: 'Even after protons were discovered, what major puzzle remained about nuclei like Helium (charge +2, mass 4)?',
        options: [
          'Why electrons have a negative charge',
          'Why the nucleus had roughly twice as much mass as the protons alone could explain',
          'Why alpha particles passed through gold foil',
          'Why atoms combine in whole-number ratios',
        ],
        correctIndex: 1,
        explanation:
          'Helium had 2 protons (mass 2) but a measured relative atomic mass of 4 — pointing to an undiscovered neutral particle in the nucleus.',
        specRef: 'AQA 4.1.1.3',
      },
    ],
  },
  {
    id: 'chadwick',
    order: 6,
    year: '1932',
    scientist: 'James Chadwick',
    shortName: 'Neutron Model',
    modelName: 'Chadwick’s Discovery of the Neutron',
    aqaSpec: 'AQA Chem 4.1.1.3 · Phys 4.4.1.3',
    headline: 'Neutral particles in the nucleus complete the GCSE nuclear model',
    summary:
      'About 20 years after the nucleus became an accepted scientific idea, James Chadwick provided experimental evidence to show the existence of neutrons within the nucleus — uncharged particles with roughly the same mass as a proton.',
    keyExperiment: 'Alpha bombardment of Beryllium target releasing uncharged radiation that knocked protons out of paraffin wax',
    particlesKnown: ['Protons (+1, mass 1)', 'Neutrons (0, mass 1)', 'Electrons (−1, very small mass, in shells)'],
    observations: [
      {
        observation: 'Radiation emitted from alpha-bombarded Beryllium was NOT deflected by electric or magnetic fields.',
        deduction: 'The particles carry zero electrical charge (neutral).',
      },
      {
        observation: 'When this neutral beam hit paraffin wax, it knocked out high-speed protons.',
        deduction: 'By conservation of momentum, the neutral particles must have almost the exact same mass as a proton (~1 relative mass unit).',
      },
    ],
    whatItSolved: 'Explained the missing atomic mass and explained isotopes (same number of protons, different number of neutrons).',
    whyReplaced:
      'This completes the AQA GCSE Nuclear Model of the Atom (protons and neutrons in a tiny central nucleus, electrons orbiting in fixed shells).',
    quizzes: [
      {
        id: 'chadwick-1',
        modelId: 'chadwick',
        prompt: 'Approximately how long after the nucleus became accepted did James Chadwick provide evidence for the neutron?',
        options: ['2 years', '20 years', '50 years', '100 years'],
        correctIndex: 1,
        explanation:
          'AQA specification wording: The experimental work of James Chadwick provided the evidence to show the existence of neutrons within the nucleus about 20 years after the nucleus became an accepted scientific idea.',
        specRef: 'AQA 4.1.1.3 / 4.4.1.3',
      },
      {
        id: 'chadwick-2',
        modelId: 'chadwick',
        prompt: 'Why were neutrons harder to detect than electrons or protons?',
        options: [
          'They have almost zero mass',
          'They have no electrical charge, so they are not deflected by electric or magnetic fields',
          'They only exist outside the atom in outer shells',
          'They move slower than sound',
        ],
        correctIndex: 1,
        explanation:
          'Because neutrons are electrically neutral (charge 0), they leave no direct ionisation trail and pass undeflected through electric fields.',
        specRef: 'AQA 4.4.1.3',
      },
      {
        id: 'chadwick-3',
        modelId: 'chadwick',
        prompt: 'How did the discovery of neutrons explain the existence of isotopes (such as Carbon-12 and Carbon-14)?',
        options: [
          'Isotopes have different numbers of electrons in the outer shell',
          'Isotopes of the same element have the same number of protons but different numbers of neutrons',
          'Isotopes have different numbers of protons but the same mass number',
          'Isotopes are solid spheres of different sizes',
        ],
        correctIndex: 1,
        explanation:
          'AQA definition: Isotopes are atoms of the same element with the same number of protons (same atomic number) but different numbers of neutrons (different mass number).',
        specRef: 'AQA Chem 4.1.1.5 / Phys 4.4.1.2',
      },
      {
        id: 'chadwick-4',
        modelId: 'chadwick',
        prompt: 'What are the relative mass and relative charge of a neutron in the AQA GCSE specification?',
        options: [
          'Relative mass: 1, Relative charge: 0',
          'Relative mass: 1, Relative charge: +1',
          'Relative mass: very small, Relative charge: −1',
          'Relative mass: 0, Relative charge: 0',
        ],
        correctIndex: 0,
        explanation:
          'AQA subatomic table: Proton (mass 1, charge +1), Neutron (mass 1, charge 0), Electron (very small mass, charge −1).',
        specRef: 'AQA Chem 4.1.1.4',
      },
    ],
  },
];

export const FINAL_EXAM_QUESTIONS: QuizQuestion[] = [
  {
    id: 'exam-1',
    modelId: 'dalton',
    prompt: 'Put these historical atomic models into the correct chronological order (earliest first):',
    options: [
      'Plum Pudding → Solid Sphere → Nuclear Model → Bohr Shells',
      'Solid Sphere → Plum Pudding → Nuclear Model → Bohr Shells',
      'Solid Sphere → Nuclear Model → Plum Pudding → Bohr Shells',
      'Solid Sphere → Plum Pudding → Bohr Shells → Nuclear Model',
    ],
    correctIndex: 1,
    explanation:
      'Dalton Solid Sphere (1803) → Thomson Plum Pudding (1897) → Rutherford Nuclear Model (1911) → Bohr Electron Shells (1913).',
    specRef: 'AQA 4.1.1.3',
  },
  {
    id: 'exam-2',
    modelId: 'thomson',
    prompt: 'Which experimental discovery caused scientists to replace Dalton’s solid sphere model with the plum pudding model?',
    options: [
      'Discovery of the electron',
      'Alpha particle scattering from gold foil',
      'Discovery of the neutron',
      'Discovery of radioactive isotopes',
    ],
    correctIndex: 0,
    explanation:
      'The discovery of the electron by J.J. Thomson proved atoms are divisible and contain negatively charged subatomic particles.',
    specRef: 'AQA 4.1.1.3 / 4.4.1.3',
  },
  {
    id: 'exam-3',
    modelId: 'rutherford',
    prompt: 'In Geiger and Marsden’s gold foil experiment, a small number of alpha particles were deflected through large angles. What conclusion followed from this?',
    options: [
      'Electrons are arranged in shells',
      'The atom has a tiny, dense, positively charged central nucleus',
      'Atoms are neutral because they contain neutrons',
      'Positive charge is spread evenly throughout the whole atom',
    ],
    correctIndex: 1,
    explanation:
      'Positively charged alpha particles are strongly repelled only when they pass close to a concentrated positive charge containing most of the atom’s mass.',
    specRef: 'AQA 4.4.1.3',
  },
  {
    id: 'exam-4',
    modelId: 'rutherford',
    prompt: 'Why did the alpha scattering results prove the plum pudding model could NOT be correct?',
    options: [
      'The plum pudding model had no electrons',
      'In the plum pudding model, positive charge was too spread out to strongly deflect fast alpha particles',
      'The plum pudding model predicted that all alpha particles would bounce straight back',
      'The plum pudding model included neutrons that absorbed alpha particles',
    ],
    correctIndex: 1,
    explanation:
      'A diffuse ball of positive charge exerts only weak electric forces, so alpha particles would pass straight through — contradicting the observed large deflections and backscattering.',
    specRef: 'AQA 4.4.1.3',
  },
  {
    id: 'exam-5',
    modelId: 'bohr',
    prompt: 'When an electron drops from a higher energy level to a lower energy level closer to the nucleus, what happens?',
    options: [
      'The atom emits electromagnetic radiation',
      'The atom absorbs electromagnetic radiation',
      'A proton turns into a neutron',
      'The atomic number increases by 1',
    ],
    correctIndex: 0,
    explanation:
      'AQA Physics 4.4.1.1: Moving to a lower energy level releases energy as emitted electromagnetic radiation.',
    specRef: 'AQA Phys 4.4.1.1',
  },
  {
    id: 'exam-6',
    modelId: 'proton',
    prompt: 'An atom of Lithium-7 has atomic number 3 and mass number 7. How many protons, neutrons, and electrons does a neutral atom have?',
    options: [
      '3 protons, 7 neutrons, 3 electrons',
      '3 protons, 4 neutrons, 3 electrons',
      '4 protons, 3 neutrons, 4 electrons',
      '7 protons, 3 neutrons, 7 electrons',
    ],
    correctIndex: 1,
    explanation:
      'Protons = atomic number (3). Neutral atom electrons = protons (3). Neutrons = mass number − atomic number = 7 − 3 = 4.',
    specRef: 'AQA Chem 4.1.1.5',
  },
  {
    id: 'exam-7',
    modelId: 'chadwick',
    prompt: 'Which scientist provided experimental evidence for neutrons within the nucleus in 1932?',
    options: ['Niels Bohr', 'J.J. Thomson', 'James Chadwick', 'John Dalton'],
    correctIndex: 2,
    explanation:
      'James Chadwick discovered the neutron in 1932, about 20 years after the nuclear model became accepted.',
    specRef: 'AQA 4.1.1.3 / 4.4.1.3',
  },
  {
    id: 'exam-8',
    modelId: 'chadwick',
    prompt: 'Why does a neutral atom have no overall electrical charge?',
    options: [
      'Because neutrons cancel out the charge of protons',
      'Because the number of electrons equals the number of protons',
      'Because electrons have a relative mass of zero',
      'Because the nucleus is surrounded by empty space',
    ],
    correctIndex: 1,
    explanation:
      'Each proton carries +1 charge and each electron carries −1 charge; equal numbers cancel to zero overall charge.',
    specRef: 'AQA Chem 4.1.1.4',
  },
  {
    id: 'exam-9',
    modelId: 'rutherford',
    prompt: 'Approximately how does the radius of an atomic nucleus compare to the radius of the whole atom (AQA GCSE figure)?',
    options: [
      'About 1/10 of the radius of the atom',
      'About 1/100 of the radius of the atom',
      'Less than 1/10,000 of the radius of the atom',
      'About half the radius of the atom',
    ],
    correctIndex: 2,
    explanation:
      'AQA specification: An atom has a radius of about 1 × 10⁻¹⁰ m, and the radius of the nucleus is less than 1/10,000 of that of the atom.',
    specRef: 'AQA Chem 4.1.1.5 / Phys 4.4.1.1',
  },
  {
    id: 'exam-10',
    modelId: 'bohr',
    prompt: 'How do new scientific models of the atom become accepted over older ones?',
    options: [
      'Scientists vote on which diagram looks neater',
      'New experimental evidence contradicts the existing model, so the model is revised or replaced',
      'Older models are discarded every 20 years automatically',
      'Only theoretical guesses are needed without experiments',
    ],
    correctIndex: 1,
    explanation:
      'AQA Working Scientifically: Scientific models change over time when new experimental evidence cannot be explained by the existing model.',
    specRef: 'AQA 4.1.1.3 / 4.4.1.3',
  },
];

export const SUBATOMIC_TABLE = [
  { particle: 'Proton', location: 'Nucleus', relativeMass: '1', relativeCharge: '+1', discovered: '1920 (Rutherford)' },
  { particle: 'Neutron', location: 'Nucleus', relativeMass: '1', relativeCharge: '0', discovered: '1932 (Chadwick)' },
  { particle: 'Electron', location: 'Shells / Energy levels', relativeMass: 'Very small (~1/1840)', relativeCharge: '−1', discovered: '1897 (Thomson)' },
];
