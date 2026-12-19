export const PRODUCTS = [
  {
    id: 'floppy-pack',
    name: 'Floppy Disk Collection (10-pack)',
    price: 299,
    blurb: 'Holds 1.44 MB of your finest unresolved dreams.',
    art: 'floppy',
  },
  {
    id: 'mech-keyboard',
    name: 'Retro Mechanical Keyboard',
    price: 2499,
    blurb: 'Loud enough to announce every typo to the next building.',
    art: 'keyboard',
  },
  {
    id: 'crt-monitor',
    name: 'CRT Monitor 14"',
    price: 4999,
    blurb: 'Heavier than your long-term commitments.',
    art: 'crt',
  },
  {
    id: 'pixel-mouse',
    name: 'Pixel Mouse',
    price: 449,
    blurb: 'Ball included. Lint cleaning sold separately.',
    art: 'mouse',
  },
  {
    id: 'mystery-usb',
    name: 'Mystery USB Drive',
    price: 99,
    blurb: 'Contents unknown. Insert at your own existential risk.',
    art: 'usb',
  },
  {
    id: 'kaku-cd',
    name: 'Kaku OS Premium CD',
    price: 699,
    blurb: 'Scratch-resistant (it is emphatically not).',
    art: 'cd',
  },
  {
    id: 'vintage-speaker',
    name: 'Vintage Computer Speaker',
    price: 899,
    blurb: 'Two mono beeps and a whole lot of static.',
    art: 'speaker',
  },
  {
    id: 'mouse-pad',
    name: 'Retro Mouse Pad',
    price: 199,
    blurb: 'Surface area: ample. Wrist support: purely emotional.',
    art: 'mousepad',
  },
];

export const PRODUCT_MAP = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
