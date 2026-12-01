// Five earthy, editorial food-family palettes (no neon rainbows or violet).
const FAMILY_ROAST = {
  accent: "#6b3a24",
  badgeBg: "#f2e8df",
  badgeText: "#562c19",
  markerBg: "#6b3a24"
};

const FAMILY_SPICE = {
  accent: "#c4451e",
  badgeBg: "#f7e7e2",
  badgeText: "#8f2d12",
  markerBg: "#b8401c"
};

const FAMILY_HERB = {
  accent: "#3b6239",
  badgeBg: "#e7efe5",
  badgeText: "#2b4a29",
  markerBg: "#3b6239"
};

const FAMILY_COAST = {
  accent: "#2b5b6c",
  badgeBg: "#e4eef2",
  badgeText: "#1e4553",
  markerBg: "#2b5b6c"
};

const FAMILY_OCHRE = {
  accent: "#9e5c16",
  badgeBg: "#f5ecde",
  badgeText: "#73410d",
  markerBg: "#9e5c16"
};

const CATEGORY_THEMES = {
  Coffee: {
    ...FAMILY_ROAST,
    iconPath:
      '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/>'
  },
  Bakery: {
    ...FAMILY_OCHRE,
    iconPath:
      '<path d="M4.6 13.11 5.79 9.5a2 2 0 0 1 1.9-1.37h8.62a2 2 0 0 1 1.9 1.37l1.19 3.61a2 2 0 0 1-.49 2.04l-1.56 1.56a2 2 0 0 1-1.41.59H8.06a2 2 0 0 1-1.41-.59l-1.56-1.56a2 2 0 0 1-.49-2.04Z"/><path d="M9 8v4"/><path d="M15 8v4"/><path d="M12 7v5"/>'
  },
  Breakfast: {
    ...FAMILY_OCHRE,
    iconPath:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v1.5"/><path d="M12 19.5V21"/>'
  },
  "Street Food": {
    ...FAMILY_SPICE,
    iconPath:
      '<path d="M3 11h18"/><path d="M5 11a7 7 0 0 1 14 0"/><path d="M5 15h14"/><path d="M6 15v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-2"/>'
  },
  "South Indian": {
    ...FAMILY_HERB,
    iconPath:
      '<path d="M4 12a8 8 0 0 0 16 0Z"/><path d="M6 12c1.5-3 4.5-5 6-5s4.5 2 6 5"/><path d="M12 7V4"/>'
  },
  Asian: {
    ...FAMILY_SPICE,
    iconPath:
      '<path d="M12 21a8 8 0 0 0 8-8H4a8 8 0 0 0 8 8Z"/><path d="M7 13V5"/><path d="M11 13V4"/><path d="m15 13 4-9"/>'
  },
  Tibetan: {
    ...FAMILY_COAST,
    iconPath:
      '<path d="M4 13a8 8 0 0 0 16 0Z"/><path d="M6 13c0-3.5 2.7-6 6-6s6 2.5 6 6"/><path d="M9 5c0-1 1-1.5 1-2.5"/><path d="M15 5c0-1 1-1.5 1-2.5"/>'
  },
  Italian: {
    ...FAMILY_HERB,
    iconPath:
      '<path d="M12 2 4.5 19.5a1 1 0 0 0 1.2 1.35L12 18.5l6.3 2.35a1 1 0 0 0 1.2-1.35Z"/><circle cx="12" cy="11" r="1.4"/><circle cx="9.8" cy="15" r="1.2"/><circle cx="14.2" cy="14.5" r="1.2"/>'
  },
  Desserts: {
    ...FAMILY_ROAST,
    iconPath:
      '<path d="M7 10a5 5 0 0 1 10 0"/><path d="M5 10h14l-1.5 9a2 2 0 0 1-2 1.7H8.5a2 2 0 0 1-2-1.7Z"/><circle cx="12" cy="4" r="1.5"/>'
  },
  Coastal: {
    ...FAMILY_COAST,
    iconPath:
      '<path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/>'
  },
  "Irani Cafe": {
    ...FAMILY_ROAST,
    iconPath:
      '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>'
  },
  Biryani: {
    ...FAMILY_SPICE,
    iconPath:
      '<path d="M4 13a8 8 0 0 0 16 0Z"/><path d="M5 13c1-3.5 3.8-5.5 7-5.5s6 2 7 5.5"/><path d="M9 4c0 1.2 1 1.8 1 3"/><path d="M14 3.5c0 1.2 1 1.8 1 3"/>'
  },
  Mughlai: {
    ...FAMILY_OCHRE,
    iconPath:
      '<path d="M4 20 20 4"/><path d="M7 13l4 4"/><path d="M10 10l4 4"/><path d="M13 7l4 4"/>'
  },
  Continental: {
    ...FAMILY_COAST,
    iconPath:
      '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>'
  },
  Bengali: {
    ...FAMILY_SPICE,
    iconPath:
      '<path d="M3 12h18"/><path d="M5 12a7 7 0 0 0 14 0"/><path d="M8 7c0-1.2.8-2 .8-3"/><path d="M12 7c0-1.2.8-2 .8-3"/><path d="M16 7c0-1.2.8-2 .8-3"/>'
  }
};

const DEFAULT_THEME = {
  ...FAMILY_ROAST,
  iconPath:
    '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>'
};

export function getCategoryTheme(category) {
  return CATEGORY_THEMES[category] || DEFAULT_THEME;
}

export function getCategoryIconSvg(category, size = 18) {
  const theme = getCategoryTheme(category);
  return `
    <svg
      viewBox="0 0 24 24"
      width="${size}"
      height="${size}"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      ${theme.iconPath}
    </svg>
  `;
}
