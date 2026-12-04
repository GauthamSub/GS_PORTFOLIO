// ME2900 air motor: the Workshop subpage at /workshop/air-motor.
// Transcribed from docs/me2900-review/asset-manifest.json (reviewed 2026-11-19).
// Part labels name visible geometry only: functional names, alloys,
// dimensions and per-part process sequences are unconfirmed.
// Photos are built by scripts/prepare-machine-shop.py from the original HEICs.

const dir = '/assets/machine-shop-me2900'

export const airMotor = {
  slug: 'air-motor',
  path: '/workshop/air-motor',
  label: 'ME2900 Air Motor',
  title: 'ME2900 Air Motor — Machining',
  mobileTitle: 'ME2900 Air Motor — Machining',
  org: 'Ohio State ME 2900 · Design–Build–Test Fabrication',
  specRole: 'Component fabrication',
  tools: 'Mills · Lathes · Hand files · CNC',
  domain: 'Coursework · machining',
  contribution: 'Fabricated these air motor components in the ME 2900 shop using mills, lathes, hand files and CNC equipment.',
  status: 'Assembled and run in the shop',
  video: {
    src: `${dir}/air-motor-run.mp4`,
    poster: `${dir}/air-motor-run.webp`,
    posterAlt: 'Assembled radial air motor with a spinning flywheel',
    captions: `${dir}/air-motor-run.vtt`,
    width: 1080,
    height: 998,
    duration: 14,
  },
}

export const parts = [
  {
    id: 'block',
    number: '01',
    label: 'Engraved rectangular block',
    // `in`: inspector photos that show the feature; `gallery`: only a gallery photo does.
    features: [
      { name: 'Lettering', in: ['IMG_8644'] },
      { name: 'Large reverse-side bore', in: ['IMG_8647'] },
      { name: 'Threaded openings', in: [], gallery: 'IMG_8645' },
    ],
    description: 'Engraved front face, with a large bore visible on the opposite side.',
    process: 'CNC use is confirmed for this coursework; the engraving method and this part\'s operation sequence are not recorded.',
  },
  {
    id: 'plate',
    number: '02',
    label: 'Square machined plate',
    features: [
      { name: 'Central opening', in: ['IMG_8644', 'IMG_8647'] },
      { name: 'Four-hole pattern', in: ['IMG_8644', 'IMG_8647'] },
      { name: 'Circular recess', in: ['IMG_8644', 'IMG_8647'] },
      { name: 'Recessed hole entrances (opposite face)', in: [], gallery: 'IMG_8645' },
    ],
    description: 'Square component with a central opening, a surrounding four-hole pattern and a circular recess on one face.',
    process: 'Geometry is consistent with milling and hole-making. The specific hole operations are not recorded.',
  },
  {
    id: 'cylinder',
    number: '03',
    label: 'Slotted cylindrical part',
    features: [
      { name: 'Cylindrical surface', in: ['IMG_8644'] },
      { name: 'Slot', in: ['IMG_8647'] },
      { name: 'Cross-hole', in: ['IMG_8644'] },
    ],
    description: 'Cylindrical outer surface cut through by a slot, with a cross-hole.',
    process: 'Geometry is consistent with turning plus milling and hole-making. Stock, alloy, tooling and sequence are not recorded.',
  },
  {
    id: 'link',
    number: '04',
    label: 'Two-hole flat link',
    features: [
      { name: 'End holes', in: ['IMG_8644', 'IMG_8647'] },
      { name: 'Rounded ends', in: ['IMG_8644', 'IMG_8647'] },
      { name: 'Flat edges', in: ['IMG_8644', 'IMG_8647'] },
    ],
    description: 'Narrow flat component with a hole at each rounded end.',
    process: 'File use is confirmed for this coursework; which edges were filed is not recorded.',
  },
]

const photo = (id, size, caption, alt, anchors) => ({
  id,
  size,
  caption,
  alt,
  anchors,
  src: `${dir}/${id}.jpg`,
  inspectorSrc: `${dir}/inspector/${id}.webp`,
  previewSrc: `${dir}/previews/${id}.webp`,
})

const portrait = [3024, 4032]

// Every photo is turned to IMG_8644's orientation (block at the bottom, link
// upright on the right; see scripts/prepare-machine-shop.py). Anchors are
// fractions of that turned, uncropped image: [x, y] from top-left.
// A 90 deg clockwise turn maps (x, y) to (1 - y, x); 180 maps it to (1 - x, 1 - y).
export const views = [
  photo('IMG_8644', portrait, 'Front overview: all four components',
    'Four machined air motor components on a workbench: engraved block, square plate, slotted cylindrical part and two-hole link',
    { block: [0.4, 0.74], plate: [0.39, 0.45], cylinder: [0.49, 0.25], link: [0.7, 0.42] }),
  photo('IMG_8647', portrait, 'Bore-side view: large bore and slotted part',
    'Bore side of the machined block beside the square plate, slotted cylindrical part and two-hole link',
    { block: [0.41, 0.76], plate: [0.41, 0.47], cylinder: [0.45, 0.28], link: [0.65, 0.46] }),
]

// ME 2900 design–build–test, as far as the record goes. `state`: done or none
// (no record). Equipment is user-confirmed for the set, not per part.
export const traveler = [
  { stage: 'Drawings', state: 'none', note: 'Part drawings are not published here.' },
  { stage: 'Fabrication', state: 'done', note: 'All four components machined in the ME 2900 shop. Equipment used across the set: mills, lathes, hand files and CNC.' },
  { stage: 'Inspection', state: 'none', note: 'No dimensions, tolerances or measurements are recorded.' },
  { stage: 'Assembly', state: 'done', note: 'The run video shows the engraved blocks mounted around the central flywheel.' },
  { stage: 'Bench run', state: 'done', note: 'The video shows the assembled motor turning continuously during the recorded excerpt.' },
]

export const viewLabels = { IMG_8644: 'Front overview', IMG_8647: 'Bore-side view' }

// Remaining photos, gallery only. Captions describe faces and layouts, not iterations.
export const gallery = [
  photo('IMG_8645', portrait, 'Reverse faces: threaded openings and recessed hole entrances',
    'Reverse faces of the machined components showing the block bore, threaded openings and plate hole entrances'),
  photo('IMG_8643', [2268, 3024], 'Front layout, lower block edge cropped',
    'Front faces of the four machined components, block lettering at the lower edge'),
  photo('IMG_8646', portrait, 'Plain block face and component layout',
    'Plain face of the machined block beside the square plate, slotted part and link'),
  photo('IMG_8648', portrait, 'Overlapping layout near the bore (not an assembled fit)',
    'Machined components overlapping on a workbench, cylindrical part placed near the block bore'),
]
