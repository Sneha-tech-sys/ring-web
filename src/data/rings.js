// The catalogue. Every ring on the site comes from this list.
//
// To add your own ring:
//   1. Put the model in /public/models (e.g. /public/models/aurelia.glb).
//      Draco-compressed files are supported.
//   2. Set `model: '/models/aurelia.glb'` below. While `model` is null the
//      site draws a built-in placeholder ring from `style`, `shape`, `metal`.
//   3. Put photos in /public/photos and list them in `photos` (first = main,
//      second = shown on hover). A photo is either a path, or
//      { dark: path, light: path } to show a different image per theme.
//      Until you add photography, `npm run photos` renders the images from
//      the 3D rings so they always match.
// Meshes or materials in the .glb whose name contains "diamond", "gem" or
// "stone" get the refractive diamond material; everything else is treated as
// metal and tinted to the selected metal (set `keepMaterials: true` to keep
// the materials authored in the file).

export const METALS = {
  platinum: { label: 'Platinum', color: '#E3E4E6', swatch: '#D9DADC' },
  'white-gold': { label: 'White Gold', color: '#F1EEE6', swatch: '#ECE8DC' },
  'yellow-gold': { label: 'Yellow Gold', color: '#F2C265', swatch: '#D9B45A' },
  'rose-gold': { label: 'Rose Gold', color: '#EFA98F', swatch: '#D99A84' },
}

// Stone colours offered in Collections. `tint` colours the light passing
// through the stone.
export const STONES = {
  white: { label: 'White diamond', tint: '#ffffff', swatch: '#f4f7fb' },
  champagne: { label: 'Champagne', tint: '#ffdf9e', swatch: '#f0d08c' },
  pink: { label: 'Blush pink', tint: '#ffb9cf', swatch: '#f3a9c2' },
  blue: { label: 'Sapphire blue', tint: '#8fbcff', swatch: '#6f9fe8' },
  green: { label: 'Emerald green', tint: '#8fe0b0', swatch: '#5fc48f' },
}

export const SHAPES = {
  round: 'Round',
  oval: 'Oval',
  cushion: 'Cushion',
  princess: 'Princess',
  emerald: 'Emerald',
  pear: 'Pear',
}

export const CATEGORIES = {
  solitaire: 'Solitaire',
  halo: 'Halo',
  'three-stone': 'Three Stone',
  pave: 'Pavé',
  vintage: 'Vintage',
}

export const SIZES = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9]

const ALL_METALS = Object.keys(METALS)
const ALL_SHAPES = Object.keys(SHAPES)
const photos = (id) =>
  [1, 2].map((view) => ({
    dark: `/photos/${id}-${view}-dark.webp`,
    light: `/photos/${id}-${view}-light.webp`,
  }))

// Resolves a photo entry to the image for the current theme.
export const photoSrc = (photo, theme) =>
  typeof photo === 'string' ? photo : (photo?.[theme] ?? photo?.dark ?? '')

export const RINGS = [
  {
    id: 'aurelia',
    name: 'Aurelia',
    category: 'solitaire',
    style: 'solitaire',
    price: 185000,
    metal: 'platinum',
    metals: ALL_METALS,
    shape: 'round',
    shapes: ALL_SHAPES,
    sizes: SIZES,
    model: null,
    photos: photos('aurelia'),
    featured: true,
    added: '2026-11-02',
    description: 'A single stone on a slender band. Nothing added, nothing missing.',
  },
  {
    id: 'seraphine',
    name: 'Seraphine',
    category: 'halo',
    style: 'halo',
    price: 264000,
    metal: 'rose-gold',
    metals: ALL_METALS,
    shape: 'oval',
    shapes: ['oval', 'round', 'cushion', 'pear'],
    sizes: SIZES,
    model: null,
    photos: photos('seraphine'),
    featured: true,
    added: '2026-10-12',
    description: 'An oval centre stone ringed with a fine halo of light.',
  },
  {
    id: 'trinity',
    name: 'Trinity',
    category: 'three-stone',
    style: 'three-stone',
    price: 318000,
    metal: 'yellow-gold',
    metals: ALL_METALS,
    shape: 'emerald',
    shapes: ['emerald', 'round', 'oval', 'cushion'],
    sizes: SIZES,
    model: null,
    photos: photos('trinity'),
    featured: true,
    added: '2026-09-21',
    description: 'Three stones for what was, what is and what will be.',
  },
  {
    id: 'nocturne',
    name: 'Nocturne',
    category: 'pave',
    style: 'pave',
    price: 229000,
    metal: 'white-gold',
    metals: ALL_METALS,
    shape: 'cushion',
    shapes: ALL_SHAPES,
    sizes: SIZES,
    model: null,
    photos: photos('nocturne'),
    featured: true,
    added: '2026-12-01',
    description: 'A cushion-cut stone on shoulders set with a line of small diamonds.',
  },
  {
    id: 'heirloom',
    name: 'Heirloom',
    category: 'vintage',
    style: 'vintage',
    price: 342000,
    metal: 'yellow-gold',
    metals: ['yellow-gold', 'rose-gold', 'platinum'],
    shape: 'pear',
    shapes: ['pear', 'oval', 'round', 'cushion'],
    sizes: SIZES,
    model: null,
    photos: photos('heirloom'),
    featured: true,
    added: '2026-08-15',
    description: 'A pear-shaped stone with a halo and set shoulders, in the old manner.',
  },
  {
    id: 'vesper',
    name: 'Vesper',
    category: 'solitaire',
    style: 'solitaire',
    price: 198000,
    metal: 'yellow-gold',
    metals: ALL_METALS,
    shape: 'princess',
    shapes: ['princess', 'cushion', 'emerald'],
    sizes: SIZES,
    model: null,
    photos: photos('vesper'),
    added: '2026-07-30',
    description: 'A square-cut solitaire with clean, architectural lines.',
  },
  {
    id: 'isolde',
    name: 'Isolde',
    category: 'halo',
    style: 'halo',
    price: 276000,
    metal: 'platinum',
    metals: ALL_METALS,
    shape: 'cushion',
    shapes: ['cushion', 'round', 'oval'],
    sizes: SIZES.slice(1, 9),
    model: null,
    photos: photos('isolde'),
    added: '2026-11-20',
    description: 'A soft cushion cut, framed by a close-set halo.',
  },
  {
    id: 'odette',
    name: 'Odette',
    category: 'pave',
    style: 'pave',
    price: 212000,
    metal: 'rose-gold',
    metals: ALL_METALS,
    shape: 'round',
    shapes: ALL_SHAPES,
    sizes: SIZES,
    model: null,
    photos: photos('odette'),
    added: '2026-06-18',
    description: 'A round brilliant on a band that glitters from every angle.',
  },
  {
    id: 'liora',
    name: 'Liora',
    category: 'three-stone',
    style: 'three-stone',
    price: 296000,
    metal: 'platinum',
    metals: ['platinum', 'white-gold', 'yellow-gold'],
    shape: 'oval',
    shapes: ['oval', 'round', 'emerald'],
    sizes: SIZES.slice(0, 8),
    model: null,
    photos: photos('liora'),
    added: '2026-10-28',
    description: 'An oval centre between two smaller stones.',
  },
  {
    id: 'calla',
    name: 'Calla',
    category: 'solitaire',
    style: 'solitaire',
    price: 172000,
    metal: 'rose-gold',
    metals: ALL_METALS,
    shape: 'pear',
    shapes: ['pear', 'oval', 'round'],
    sizes: SIZES,
    model: null,
    photos: photos('calla'),
    added: '2026-05-09',
    description: 'A pear-shaped solitaire, light on the hand.',
  },
  {
    id: 'rosaline',
    name: 'Rosaline',
    category: 'vintage',
    style: 'vintage',
    price: 358000,
    metal: 'rose-gold',
    metals: ['rose-gold', 'yellow-gold', 'white-gold'],
    shape: 'oval',
    shapes: ['oval', 'cushion', 'round'],
    sizes: SIZES.slice(2),
    model: null,
    photos: photos('rosaline'),
    added: '2026-12-10',
    description: 'An oval stone in a full halo with diamond-set shoulders.',
  },
  {
    id: 'elara',
    name: 'Elara',
    category: 'halo',
    style: 'halo',
    price: 248000,
    metal: 'white-gold',
    metals: ALL_METALS,
    shape: 'emerald',
    shapes: ['emerald', 'cushion', 'princess'],
    sizes: SIZES,
    model: null,
    photos: photos('elara'),
    added: '2026-09-05',
    description: 'A step-cut emerald shape with a crisp rectangular halo.',
  },
]

export const RING_BY_ID = Object.fromEntries(RINGS.map((r) => [r.id, r]))
export const FEATURED = RINGS.filter((r) => r.featured)
