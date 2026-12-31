import { PICTOGRAM_MAP } from "./pictogram-map.js";

const STROKE = 'fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';

function g(transform, inner) {
  return `<g transform="${transform}" ${STROKE}>${inner}</g>`;
}

export const PICTOGRAM_PARTS = {
  person(x = 48, y = 50) {
    return g(`translate(${x} ${y})`, `
      <circle cx="0" cy="-16" r="8"></circle>
      <path d="M0 -8v16"></path>
      <path d="M-12 0h24"></path>
      <path d="M0 8l-9 16"></path>
      <path d="M0 8l9 16"></path>
    `);
  },
  coin(x = 48, y = 48) {
    return g(`translate(${x} ${y})`, `
      <circle cx="0" cy="0" r="12"></circle>
      <path d="M0 -6v12"></path>
      <path d="M-4 -3.5c1.2-1.6 6.8-1.6 8 0s-1.2 3.2-4 3.2-5.2 1.4-4 3.2 6.8 1.6 8 0"></path>
    `);
  },
  lock(x = 48, y = 50) {
    return g(`translate(${x} ${y})`, `
      <rect x="-13" y="-2" width="26" height="20" rx="3"></rect>
      <path d="M-7 -2v-8a7 7 0 0 1 14 0v8"></path>
      <circle cx="0" cy="8" r="2.2"></circle>
    `);
  },
  document(x = 48, y = 48) {
    return g(`translate(${x} ${y})`, `
      <path d="M-14 -20h18l10 10v30h-28z"></path>
      <path d="M4 -20v10h10"></path>
      <path d="M-8 -2h16"></path>
      <path d="M-8 6h16"></path>
      <path d="M-8 14h10"></path>
    `);
  },
  magnifier(x = 48, y = 48) {
    return g(`translate(${x} ${y})`, `
      <circle cx="-3" cy="-3" r="11"></circle>
      <path d="M5 5l12 12"></path>
    `);
  },
  box(x = 48, y = 50) {
    return g(`translate(${x} ${y})`, `
      <path d="M-16 -6l16 -10 16 10v22l-16 10 -16 -10z"></path>
      <path d="M-16 -6l16 10 16 -10"></path>
      <path d="M0 4v22"></path>
    `);
  },
  arrow(x = 48, y = 48, dir = "up") {
    const rotate = { up: 0, right: 90, down: 180, left: 270 }[dir] || 0;
    return g(`translate(${x} ${y}) rotate(${rotate})`, `
      <path d="M0 16V-16"></path>
      <path d="M-8 -8L0 -16 8 -8"></path>
    `);
  },
  clock(x = 48, y = 48) {
    return g(`translate(${x} ${y})`, `
      <circle cx="0" cy="0" r="18"></circle>
      <path d="M0 0V-10"></path>
      <path d="M0 0l8 5"></path>
    `);
  },
  warning(x = 48, y = 50) {
    return g(`translate(${x} ${y})`, `
      <path d="M0 -18L18 16H-18z"></path>
      <path d="M0 -6v10"></path>
      <path d="M0 10.5v.2"></path>
    `);
  },
  scale(x = 48, y = 50) {
    return g(`translate(${x} ${y})`, `
      <path d="M0 -18v32"></path>
      <path d="M-16 -10h32"></path>
      <path d="M-16 -10l-8 14h16z"></path>
      <path d="M16 -10l-8 14h16z"></path>
      <path d="M-10 16h20"></path>
    `);
  },
  check(x = 48, y = 48) {
    return g(`translate(${x} ${y})`, `
      <path d="M-10 0l7 8 14 -16"></path>
    `);
  },
  badge(x = 48, y = 48) {
    return g(`translate(${x} ${y})`, `
      <circle cx="0" cy="-2" r="14"></circle>
      <path d="M-7 10l-3 12 10 -6 10 6 -3 -12"></path>
      <path d="M-5 -2l4 4 8 -9"></path>
    `);
  },
  path(x = 48, y = 56) {
    return g(`translate(${x} ${y})`, `
      <path d="M-28 10c10 -16 18 -16 28 0s18 16 28 0"></path>
    `);
  },
};

function wrapSvg(inner) {
  return `<svg class="word-pictogram" viewBox="0 0 96 96" aria-hidden="true">${inner}</svg>`;
}

const RECIPES = {
  ransom: () => `${PICTOGRAM_PARTS.lock(36, 46)}${PICTOGRAM_PARTS.coin(66, 62)}`,
  monetary: () => `${PICTOGRAM_PARTS.coin(34, 40)}${PICTOGRAM_PARTS.coin(50, 52)}${PICTOGRAM_PARTS.coin(66, 40)}`,
  audit: () => `${PICTOGRAM_PARTS.document(40, 48)}${PICTOGRAM_PARTS.magnifier(64, 60)}`,
  elevate: () => `${PICTOGRAM_PARTS.box(40, 58)}${PICTOGRAM_PARTS.arrow(70, 40, "up")}`,
  wrap: () => `${PICTOGRAM_PARTS.box(48, 50)}<g ${STROKE}><path d="M26 38h44"></path><path d="M26 62h44"></path><path d="M48 24v52"></path><path d="M40 24h16v8H40z"></path></g>`,
  liable: () => `${PICTOGRAM_PARTS.person(30, 50)}${PICTOGRAM_PARTS.warning(66, 36)}${PICTOGRAM_PARTS.scale(66, 68)}`,
  "in time": () => `${PICTOGRAM_PARTS.clock(44, 48)}${PICTOGRAM_PARTS.check(70, 66)}`,
  chaos: () => `
    <g transform="rotate(-28 28 34)">${PICTOGRAM_PARTS.box(28, 34)}</g>
    <g transform="rotate(22 70 30)">${PICTOGRAM_PARTS.box(70, 30)}</g>
    <g transform="rotate(12 36 70)">${PICTOGRAM_PARTS.box(36, 70)}</g>
    ${PICTOGRAM_PARTS.arrow(68, 66, "left")}
  `,
  "set out": () => `${PICTOGRAM_PARTS.path(48, 62)}${PICTOGRAM_PARTS.person(30, 46)}${PICTOGRAM_PARTS.arrow(72, 40, "right")}`,
  authority: () => `${PICTOGRAM_PARTS.person(34, 52)}${PICTOGRAM_PARTS.badge(68, 46)}`,
};

const ICONS = {
  person: `<circle cx="0" cy="-14" r="6"></circle><path d="M0 -8v14"></path><path d="M-10 0h20"></path><path d="M0 6l-7 14"></path><path d="M0 6l7 14"></path>`,
  child: `<circle cx="0" cy="-10" r="5"></circle><path d="M0 -5v10"></path><path d="M-8 0h16"></path><path d="M0 5l-6 12"></path><path d="M0 5l6 12"></path>`,
  group: `<circle cx="-10" cy="-10" r="4.5"></circle><circle cx="10" cy="-10" r="4.5"></circle><circle cx="0" cy="-14" r="5"></circle><path d="M-16 8c2-8 8-8 10 0"></path><path d="M6 8c2-8 8-8 10 0"></path><path d="M-8 12c2-10 14-10 16 0"></path>`,
  coin: `<circle cx="0" cy="0" r="14"></circle><path d="M0 -7v14"></path><path d="M-5 -4c1.5-2 8.5-2 10 0s-1.5 4-5 4-6.5 1.8-5 4 8.5 2 10 0"></path>`,
  lock: `<rect x="-12" y="-2" width="24" height="18" rx="3"></rect><path d="M-7 -2v-7a7 7 0 0 1 14 0v7"></path><circle cx="0" cy="7" r="2"></circle>`,
  document: `<path d="M-12 -18h16l8 8v28h-24z"></path><path d="M4 -18v8h8"></path><path d="M-7 -2h14"></path><path d="M-7 6h14"></path><path d="M-7 14h9"></path>`,
  search: `<circle cx="-3" cy="-3" r="10"></circle><path d="M5 5l11 11"></path>`,
  box: `<path d="M-14 -5l14 -9 14 9v20l-14 9 -14 -9z"></path><path d="M-14 -5l14 9 14 -9"></path><path d="M0 4v20"></path>`,
  arrow: `<path d="M0 16V-16"></path><path d="M-8 -8L0 -16 8 -8"></path>`,
  clock: `<circle cx="0" cy="0" r="16"></circle><path d="M0 0V-9"></path><path d="M0 0l7 4"></path>`,
  warn: `<path d="M0 -16L16 14H-16z"></path><path d="M0 -5v9"></path><path d="M0 9.5v.2"></path>`,
  scale: `<path d="M0 -16v28"></path><path d="M-14 -8h28"></path><path d="M-14 -8l-7 12h14z"></path><path d="M14 -8l-7 12h14z"></path><path d="M-8 14h16"></path>`,
  check: `<path d="M-10 0l7 8 14 -16"></path>`,
  badge: `<circle cx="0" cy="-2" r="12"></circle><path d="M-6 9l-3 11 9 -5 9 5 -3 -11"></path><path d="M-4 -2l3.5 3.5 7 -8"></path>`,
  path: `<path d="M-22 8c8 -14 14 -14 22 0s14 14 22 0"></path>`,
  house: `<path d="M-16 2L0 -16 16 2"></path><path d="M-12 2v16h24V2"></path><path d="M-4 18v-8h8v8"></path>`,
  tree: `<path d="M0 18V2"></path><path d="M0 -16c10 0 14 10 8 16H-8c-6 -6 -2 -16 8 -16z"></path>`,
  water: `<path d="M-18 4c6 -8 12 -8 18 0s12 8 18 0"></path><path d="M-18 12c6 -8 12 -8 18 0s12 8 18 0"></path>`,
  fire: `<path d="M0 16c-10 0 -14 -8 -10 -16 2 4 4 4 4 0 0 -8 6 -12 6 -18 8 8 12 16 8 24 -2 6 -6 10 -8 10z"></path>`,
  sun: `<circle cx="0" cy="0" r="8"></circle><path d="M0 -16v-4M0 16v4M-16 0h-4M16 0h4M-11 -11l-3 -3M11 11l3 3M11 -11l3 -3M-11 11l-3 3"></path>`,
  cloud: `<path d="M-14 6h26a8 8 0 0 0 0 -16 10 10 0 0 0 -18 -4 8 8 0 0 0 -8 12z"></path>`,
  rain: `<path d="M-14 0h26a8 8 0 0 0 0 -16 10 10 0 0 0 -18 -4 8 8 0 0 0 -8 12z"></path><path d="M-8 8l-2 8M0 8l-2 8M8 8l-2 8"></path>`,
  star: `<path d="M0 -16l4 10h11l-9 7 3 11L0 6l-9 6 3 -11 -9 -7h11z"></path>`,
  heart: `<path d="M0 14C-16 2 -14 -12 -6 -12c4 0 6 3 6 3s2 -3 6 -3c8 0 10 14 -6 26z"></path>`,
  book: `<path d="M-16 -12h14c4 0 6 2 6 6v20c0 -4 -2 -6 -6 -6h-14z"></path><path d="M16 -12H2c-4 0 -6 2 -6 6v20c0 -4 2 -6 6 -6h14z"></path>`,
  speech: `<path d="M-16 -10h32v20H-4l-8 8v-8h-4z"></path>`,
  eye: `<path d="M-18 0c6 -10 30 -10 36 0 -6 10 -30 10 -36 0z"></path><circle cx="0" cy="0" r="5"></circle>`,
  hand: `<path d="M-6 16v-14c0 -3 4 -3 4 0v-8c0 -3 4 -3 4 0v8c0 -3 4 -3 4 0v10c4 0 6 4 4 8H-8c-4 -4 -2 -8 2 -8z"></path>`,
  plant: `<path d="M0 16V0"></path><path d="M0 2c-10 -2 -12 -12 -4 -14 2 6 4 8 4 14z"></path><path d="M0 0c10 -2 12 -12 4 -14 -2 6 -4 8 -4 14z"></path>`,
  mountain: `<path d="M-20 14L-6 -12 4 4 10 -6 20 14z"></path>`,
  boat: `<path d="M-18 6h36l-6 10h-24z"></path><path d="M0 6V-14"></path><path d="M0 -14l12 10H0"></path>`,
  car: `<path d="M-18 4h36v8h-36z"></path><path d="M-12 4l4 -10h16l4 10"></path><circle cx="-10" cy="14" r="3"></circle><circle cx="10" cy="14" r="3"></circle>`,
  plane: `<path d="M-18 2h28l8 -6v4l-6 4 6 4v4l-8 -6H-18z"></path><path d="M-4 2v10"></path>`,
  phone: `<rect x="-8" y="-16" width="16" height="32" rx="3"></rect><path d="M-3 12h6"></path>`,
  food: `<path d="M-14 4h28v4c0 8 -6 12 -14 12S-14 16 -14 8z"></path><path d="M-8 -12v10M0 -14v12M8 -12v10"></path>`,
  cup: `<path d="M-10 -10h18v16c0 6 -4 10 -9 10s-9 -4 -9 -10z"></path><path d="M8 -6h6c4 0 4 10 0 10H8"></path>`,
  drop: `<path d="M0 -16c8 10 12 16 12 22a12 12 0 0 1 -24 0c0 -6 4 -12 12 -22z"></path>`,
  needle: `<path d="M-14 14L12 -12"></path><path d="M8 -16l8 8"></path><path d="M-16 12l4 4"></path>`,
  pill: `<rect x="-16" y="-7" width="32" height="14" rx="7"></rect><path d="M0 -7v14"></path>`,
  bug: `<ellipse cx="0" cy="2" rx="8" ry="12"></ellipse><path d="M-8 -4l-8 -6M8 -4l8 -6M-8 4h-10M8 4h10M-8 12l-8 6M8 12l8 6"></path><circle cx="0" cy="-12" r="4"></circle>`,
  brain: `<path d="M-4 -14c-10 0 -14 8 -10 14 -6 4 -4 14 4 14h8c8 0 12 -8 8 -14 6 -4 2 -14 -8 -14 -2 -4 -8 -4 -10 0z"></path>`,
  light: `<path d="M-8 -2a8 8 0 1 1 16 0c0 6 -4 8 -4 12h-8c0 -4 -4 -6 -4 -12z"></path><path d="M-4 14h8M-3 18h6"></path>`,
  key: `<circle cx="-8" cy="0" r="7"></circle><path d="M-1 0h18v6"></path><path d="M11 0v6"></path>`,
  shield: `<path d="M0 -16l16 6v10c0 10 -8 16 -16 18C-8 16 -16 10 -16 0V-10z"></path>`,
  flag: `<path d="M-10 16V-16"></path><path d="M-10 -16h20l-4 8 4 8h-20"></path>`,
  building: `<path d="M-16 16V-8h14v24"></path><path d="M-2 16V-16h18v32"></path><path d="M-12 -2h6M-12 6h6M4 -10h6M4 -2h6M4 6h6"></path>`,
  door: `<path d="M-10 16V-16h20v32"></path><circle cx="5" cy="2" r="1.6"></circle>`,
  gift: `<rect x="-14" y="-4" width="28" height="20"></rect><path d="M-14 4h28"></path><path d="M0 -4v20"></path><path d="M0 -4c-8 -10 -14 -2 -8 2M0 -4c8 -10 14 -2 8 2"></path>`,
  cut: `<circle cx="-8" cy="8" r="5"></circle><circle cx="8" cy="8" r="5"></circle><path d="M-5 5L12 -14M5 5L-12 -14"></path>`,
  chain: `<rect x="-16" y="-6" width="14" height="12" rx="6"></rect><rect x="2" y="-6" width="14" height="12" rx="6"></rect>`,
  bag: `<path d="M-14 -4h28l-3 20h-22z"></path><path d="M-6 -4c0 -8 12 -8 12 0"></path>`,
  umbrella: `<path d="M-18 0a18 18 0 0 1 36 0z"></path><path d="M0 0v14c0 4 -6 4 -6 0"></path>`,
  coat: `<path d="M-8 -14l-10 8 4 4v18h28V2l4 -4 -10 -8 -6 6z"></path>`,
  question: `<path d="M-6 -8c0 -8 16 -8 16 0 0 6 -8 6 -8 12"></path><path d="M2 12v.2"></path>`,
  cross: `<path d="M0 -16v32"></path><path d="M-10 -6h20"></path>`,
  chart: `<path d="M-16 14h32"></path><path d="M-10 14V2"></path><path d="M0 14V-8"></path><path d="M10 14V-2"></path>`,
  megaphone: `<path d="M-16 -4h8l16 -10v28L-8 4h-8z"></path><path d="M-8 4v8"></path>`,
  mail: `<rect x="-16" y="-10" width="32" height="22" rx="2"></rect><path d="M-16 -10l16 12 16 -12"></path>`,
  bed: `<path d="M-18 8h36v8"></path><path d="M-18 8V-2h14v10"></path><path d="M-4 -2h22v10"></path>`,
  music: `<path d="M-4 10V-12l16 -4v22"></path><circle cx="-8" cy="10" r="4"></circle><circle cx="8" cy="6" r="4"></circle>`,
  globe: `<circle cx="0" cy="0" r="16"></circle><path d="M-16 0h32"></path><path d="M0 -16c6 6 6 26 0 32"></path><path d="M0 -16c-6 6 -6 26 0 32"></path>`,
  gear: `<circle cx="0" cy="0" r="6"></circle><path d="M0 -16v6M0 10v6M-16 0h6M10 0h6M-11 -11l4 4M7 7l4 4M11 -11l-4 4M-7 7l-4 4"></path>`,
  trash: `<path d="M-10 -8h20l-2 24h-16z"></path><path d="M-14 -8h28"></path><path d="M-4 -14h8v6"></path>`,
  crown: `<path d="M-16 8L-12 -10 -4 2 0 -14 4 2 12 -10 16 8z"></path><path d="M-16 8h32v6h-32z"></path>`,
  leaf: `<path d="M-12 12C-16 -8 4 -18 16 -14 12 8 -4 16 -12 12z"></path><path d="M-8 8L10 -10"></path>`,
  flower: `<circle cx="0" cy="0" r="4"></circle><circle cx="0" cy="-10" r="5"></circle><circle cx="0" cy="10" r="5"></circle><circle cx="-10" cy="0" r="5"></circle><circle cx="10" cy="0" r="5"></circle>`,
  factory: `<path d="M-18 16V-2l10 6V-2l10 6V-8h16v24z"></path><path d="M10 -8V-16h6v8"></path>`,
  school: `<path d="M-18 4L0 -12 18 4"></path><path d="M-14 4v12h28V4"></path><path d="M-4 16V8h8v8"></path>`,
  burst: `<path d="M0 -16l3 10 10 -6 -6 10 12 4 -12 4 6 10 -10 -6 -3 10 -3 -10 -10 6 6 -10 -12 -4 12 -4 -6 -10 10 6z"></path>`,
  bolt: `<path d="M4 -16L-8 2h10L-4 16 12 -4H2z"></path>`,
  moon: `<path d="M6 -14a14 14 0 1 0 0 28 11 11 0 0 1 0 -28z"></path>`,
  dog: `<path d="M-14 4c0 -10 8 -14 16 -10l8 -8 2 8c6 2 8 8 4 14H-8c-6 0 -8 -2 -6 -4z"></path><circle cx="6" cy="-2" r="1.4"></circle>`,
  bird: `<path d="M-16 4c8 -2 12 -10 20 -10 8 0 12 6 12 6l6 -2 -6 6c0 8 -8 12 -16 10 -8 2 -14 -4 -16 -10z"></path>`,
  fish: `<path d="M-16 0c8 -10 24 -10 30 0 -6 10 -22 10 -30 0z"></path><path d="M14 0l8 -8v16z"></path><circle cx="-6" cy="-2" r="1.4"></circle>`,
  computer: `<rect x="-16" y="-14" width="32" height="22" rx="2"></rect><path d="M-8 12h16M0 8v4"></path>`,
  link: `<path d="M-10 -4a8 8 0 0 1 0 12h-2"></path><path d="M10 4a8 8 0 0 1 0 -12h2"></path><path d="M-6 0h12"></path>`,
  road: `<path d="M-10 16L-4 -16h8l6 32"></path><path d="M0 -10v6M0 2v6"></path>`,
  city: `<path d="M-18 16V0h10v16"></path><path d="M-6 16V-12h12v28"></path><path d="M8 16V-4h10v20"></path>`,
  forest: `<path d="M-12 16V6"></path><path d="M-12 -8l8 14h-16z"></path><path d="M8 16V4"></path><path d="M8 -12l10 16H-2z"></path>`,
  hospital: `<rect x="-14" y="-14" width="28" height="30" rx="2"></rect><path d="M0 -8v12M-6 -2h12"></path>`,
  plus: `<path d="M0 -12v24M-12 0h24"></path>`,
  cycle: `<path d="M-12 -4a14 14 0 0 1 22 -6"></path><path d="M12 4a14 14 0 0 1 -22 6"></path><path d="M8 -14l4 4 -6 2"></path><path d="M-8 14l-4 -4 6 -2"></path>`,
  target: `<circle cx="0" cy="0" r="16"></circle><circle cx="0" cy="0" r="9"></circle><circle cx="0" cy="0" r="3"></circle>`,
  idea: `<path d="M-8 -2a8 8 0 1 1 16 0c0 6 -4 8 -4 12h-8c0 -4 -4 -6 -4 -12z"></path><path d="M10 -14l4 -4M14 -6h5"></path>`,
  sad: `<circle cx="0" cy="0" r="16"></circle><path d="M-6 -4v.2M6 -4v.2"></path><path d="M-7 8c3 -4 11 -4 14 0"></path>`,
  happy: `<circle cx="0" cy="0" r="16"></circle><path d="M-6 -4v.2M6 -4v.2"></path><path d="M-7 5c3 5 11 5 14 0"></path>`,
  fear: `<circle cx="0" cy="0" r="16"></circle><path d="M-6 -3v.2M6 -3v.2"></path><circle cx="0" cy="8" r="3"></circle>`,
  sleep: `<path d="M-14 4h20"></path><path d="M8 -10h8l-8 8h8"></path><path d="M-2 -2h6l-6 6h6"></path>`,
  sweat: `<circle cx="0" cy="-2" r="12"></circle><path d="M10 6c3 4 3 8 0 10 -3 -2 -3 -6 0 -10z"></path>`,
  old: `<circle cx="0" cy="-12" r="6"></circle><path d="M0 -6v12"></path><path d="M-10 2h16"></path><path d="M0 6l-6 12"></path><path d="M8 4v14"></path>`,
  walk: `<circle cx="-2" cy="-14" r="5"></circle><path d="M-2 -9l4 10 -8 6"></path><path d="M2 1l8 4"></path><path d="M-6 7l-4 11"></path><path d="M2 8l6 10"></path>`,
  throw: `<circle cx="-8" cy="-12" r="5"></circle><path d="M-8 -7l6 8 10 -4"></path><path d="M-2 1l-4 15"></path><path d="M8 -5l8 -8"></path>`,
  shake: `<circle cx="0" cy="-12" r="5"></circle><path d="M0 -7v12"></path><path d="M-12 -2l-4 -4M12 -2l4 -4M-12 6l-4 4M12 6l4 4"></path>`,
  tear: `<path d="M-14 -12h12l4 8 -6 4 6 6 -8 10"></path><path d="M14 -12H2l-2 6"></path>`,
  crack: `<path d="M-4 -16l6 10 -8 6 8 8 -4 8"></path>`,
  sound: `<path d="M-14 -6h8l10 -8v28L-6 6h-8z"></path><path d="M8 -6c4 4 4 8 0 12"></path><path d="M12 -10c7 6 7 14 0 20"></path>`,
  law: `<path d="M0 -16v28"></path><path d="M-14 -8h28"></path><path d="M-14 -8l-6 12h12z"></path><path d="M14 -8l-6 12h12z"></path>`,
  vote: `<rect x="-14" y="-6" width="28" height="20" rx="2"></rect><path d="M-6 -6V-14h12v8"></path><path d="M-6 4l4 4 8 -8"></path>`,
  body: `<circle cx="0" cy="-12" r="6"></circle><path d="M-10 16c0 -12 4 -16 10 -16s10 4 10 16"></path>`,
  leg: `<path d="M-4 -16c8 0 10 8 8 16l-2 16H-8l4 -16c-2 -8 0 -16 0 -16z"></path>`,
  fist: `<path d="M-10 8c0 -10 4 -16 10 -16s10 6 10 16v6H-10z"></path><path d="M-6 -2h12"></path>`,
  gun: `<path d="M-16 0h24l8 -6v6h4v6H8l-4 10H-4l2 -10h-14z"></path>`,
  drug: `<rect x="-8" y="-16" width="16" height="32" rx="8"></rect><path d="M-8 0h16"></path>`,
  map: `<path d="M-16 -12l10 4 12 -4 10 4v24l-10 -4 -12 4 -10 -4z"></path><path d="M-6 -8v24M6 -12v24"></path>`,
  gauge: `<circle cx="0" cy="2" r="14"></circle><path d="M0 2l8 -8"></path><path d="M-8 10h16"></path>`,
  egg: `<path d="M0 -16c8 0 12 10 12 18a12 12 0 0 1 -24 0c0 -8 4 -18 12 -18z"></path>`,
  seed: `<path d="M0 14c-8 -8 -8 -20 0 -28 8 8 8 20 0 28z"></path>`,
  farm: `<path d="M-16 16V2l16 -12 16 12v14"></path><path d="M-6 16V8h12v8"></path><path d="M10 -16v8"></path>`,
  hole: `<ellipse cx="0" cy="4" rx="16" ry="8"></ellipse><path d="M-8 -8c0 -6 16 -6 16 0"></path>`,
  smoke: `<path d="M-6 14c0 -8 8 -8 8 -16"></path><path d="M4 14c0 -8 8 -8 8 -16"></path><path d="M-14 14c0 -6 6 -6 6 -12"></path>`,
  wave: `<path d="M-18 0c6 -10 12 -10 18 0s12 10 18 0"></path>`,
  spiral: `<path d="M0 0c0 -6 8 -6 8 0s-10 10 -10 0 12 -14 16 0 -8 16 -16 8"></path>`,
  grid: `<path d="M-14 -14h28v28h-28z"></path><path d="M-5 -14v28M5 -14v28M-14 -5h28M-14 5h28"></path>`,
  curve: `<path d="M-16 10c8 -24 24 -24 32 0"></path>`,
  knot: `<path d="M-12 -8c8 0 8 16 0 16s-8 -16 0 -16z"></path><path d="M12 -8c-8 0 -8 16 0 16s8 -16 0 -16z"></path>`,
  bottle: `<path d="M-6 -16h12v6l4 6v18H-10V-4l4 -6z"></path>`,
  cloth: `<path d="M-16 -10h32v8c-8 4 -8 8 0 12v8h-32v-8c8 -4 8 -8 0 -12z"></path>`,
  pin: `<path d="M0 -16v22"></path><circle cx="0" cy="-16" r="4"></circle><path d="M-6 10h12"></path>`,
  column: `<path d="M-8 -16h16v4H-8z"></path><path d="M-6 -12h12v24H-6z"></path><path d="M-10 12h20v4H-10z"></path>`,
  dome: `<path d="M-16 8a16 16 0 0 1 32 0"></path><path d="M-18 8h36v8h-36z"></path>`,
  bridge: `<path d="M-18 8h36"></path><path d="M-18 8c6 -16 30 -16 36 0"></path><path d="M-10 8v8M10 8v8"></path>`,
  island: `<path d="M-18 8c6 -4 12 -2 18 0s12 4 18 0"></path><path d="M-8 6c2 -8 14 -8 16 0"></path><path d="M2 -2v-8"></path>`,
  parachute: `<path d="M-16 0a16 12 0 0 1 32 0"></path><path d="M-16 0L0 14 16 0"></path><path d="M0 14v4"></path>`,
  thermometer: `<path d="M-4 -16h8v22a8 8 0 1 1 -8 0z"></path><path d="M0 -8v16"></path>`,
  microscope: `<path d="M-4 -16h8v10H-4z"></path><path d="M0 -6v10"></path><path d="M-12 12h24"></path><path d="M-8 4h16"></path>`,
  paw: `<circle cx="0" cy="6" r="7"></circle><circle cx="-10" cy="-4" r="3.5"></circle><circle cx="10" cy="-4" r="3.5"></circle><circle cx="-4" cy="-12" r="3.5"></circle><circle cx="6" cy="-12" r="3.5"></circle>`,
  ball: `<circle cx="0" cy="2" r="12"></circle><path d="M-8 -4c6 4 10 4 16 0"></path>`,
  horizon: `<path d="M-18 6h36"></path><path d="M-10 6a10 10 0 0 1 20 0"></path>`,
};

function pictogramKey(word) {
  return String(word || "")
    .trim()
    .toLowerCase();
}

function placeIcon(name, x, y, scale) {
  const body = ICONS[name];
  if (!body) return "";
  return `<g transform="translate(${x} ${y}) scale(${scale})" ${STROKE}>${body}</g>`;
}

function composeParts(parts) {
  const names = (parts || []).filter((name) => ICONS[name]);
  if (names.length === 1) return placeIcon(names[0], 48, 48, 1.2);
  if (names.length === 2) return `${placeIcon(names[0], 32, 50, 0.82)}${placeIcon(names[1], 66, 50, 0.82)}`;
  return `${placeIcon(names[0], 28, 52, 0.7)}${placeIcon(names[1], 68, 32, 0.7)}${placeIcon(names[2], 68, 68, 0.7)}`;
}

export function hasPictogram(word) {
  const key = pictogramKey(word);
  return Boolean(RECIPES[key] || PICTOGRAM_MAP[key]);
}

export function pictogramSvg(word) {
  const key = pictogramKey(word);
  const recipe = RECIPES[key];
  if (recipe) return wrapSvg(recipe());
  const parts = PICTOGRAM_MAP[key];
  return parts ? wrapSvg(composeParts(parts)) : "";
}
