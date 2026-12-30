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

function pictogramKey(word) {
  return String(word || "")
    .trim()
    .toLowerCase();
}

export function hasPictogram(word) {
  return Boolean(RECIPES[pictogramKey(word)]);
}

export function pictogramSvg(word) {
  const recipe = RECIPES[pictogramKey(word)];
  return recipe ? wrapSvg(recipe()) : "";
}
