export const layoutTemplates = [
  {
    id: 'classic',
    name: 'Classic Split',
    description: 'Balanced hero with portrait & structured sections',
  },
  {
    id: 'minimal',
    name: 'Minimal Centered',
    description: 'Single-column centered reading flow',
  },
  {
    id: 'editorial',
    name: 'Editorial Magazine',
    description: 'Split section headers with crisp framing',
  },
  {
    id: 'bento',
    name: 'Modern Bento',
    description: 'Modular rounded cards & soft surface contrast',
  },
];

export const colorSchemes = [
  {
    id: 'ocean',
    name: 'Ocean Blue',
    colors: {
      accent: '#1688e8',
      background: '#ffffff',
      surface: '#f7fafc',
      text: '#202a35',
      muted: '#6f7986',
    },
  },
  {
    id: 'midnight',
    name: 'Midnight Studio',
    colors: {
      accent: '#8b5cf6',
      background: '#0f1117',
      surface: '#181c26',
      text: '#f4f6fb',
      muted: '#9aa4b5',
    },
  },
  {
    id: 'warm',
    name: 'Warm Editorial',
    colors: {
      accent: '#c85a32',
      background: '#fbf8f3',
      surface: '#f2ece1',
      text: '#231f1b',
      muted: '#6e655c',
    },
  },
  {
    id: 'forest',
    name: 'Forest Sage',
    colors: {
      accent: '#15803d',
      background: '#f7faf8',
      surface: '#ecf3ee',
      text: '#16261e',
      muted: '#556b5e',
    },
  },
  {
    id: 'monochrome',
    name: 'Slate Mono',
    colors: {
      accent: '#111827',
      background: '#ffffff',
      surface: '#f3f4f6',
      text: '#111827',
      muted: '#6b7280',
    },
  },
  {
    id: 'rose',
    name: 'Rose Quartz',
    colors: {
      accent: '#e11d48',
      background: '#fff9fa',
      surface: '#fdf0f3',
      text: '#2a1b21',
      muted: '#7c636d',
    },
  },
];

export const fontOptions = [
  { id: 'Manrope', label: 'Manrope', category: 'Sans', stack: "'Manrope', ui-sans-serif, system-ui, sans-serif" },
  { id: 'Inter', label: 'Inter', category: 'Sans', stack: "'Inter', ui-sans-serif, system-ui, sans-serif" },
  { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', category: 'Sans', stack: "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif" },
  { id: 'DM Sans', label: 'DM Sans', category: 'Sans', stack: "'DM Sans', ui-sans-serif, system-ui, sans-serif" },
  { id: 'Source Sans 3', label: 'Source Sans 3', category: 'Sans', stack: "'Source Sans 3', ui-sans-serif, system-ui, sans-serif" },
  { id: 'Space Grotesk', label: 'Space Grotesk', category: 'Display', stack: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif" },
  { id: 'Playfair Display', label: 'Playfair Display', category: 'Serif', stack: "'Playfair Display', Georgia, serif" },
  { id: 'Merriweather', label: 'Merriweather', category: 'Serif', stack: "'Merriweather', Georgia, serif" },
  { id: 'Fraunces', label: 'Fraunces', category: 'Serif', stack: "'Fraunces', Georgia, serif" },
  { id: 'IBM Plex Mono', label: 'IBM Plex Mono', category: 'Mono', stack: "'IBM Plex Mono', ui-monospace, monospace" },
];

export const fontPairings = [
  { id: 'modern', name: 'Modern Studio', description: 'Clean geometric sans', heading: 'Manrope', body: 'Inter' },
  { id: 'editorial', name: 'Editorial Serif', description: 'Refined serif & sans', heading: 'Playfair Display', body: 'Source Sans 3' },
  { id: 'geometric', name: 'Geometric Bold', description: 'Contemporary product', heading: 'Plus Jakarta Sans', body: 'DM Sans' },
  { id: 'classic', name: 'Classic Print', description: 'Bookish serif & neutral', heading: 'Merriweather', body: 'Inter' },
  { id: 'technical', name: 'Technical Mono', description: 'Studio display & mono', heading: 'Space Grotesk', body: 'IBM Plex Mono' },
  { id: 'humanist', name: 'Warm Craft', description: 'Expressive & inviting', heading: 'Fraunces', body: 'Plus Jakarta Sans' },
];

export const defaultTheme = {
  template: 'classic',
  colors: {
    scheme: 'ocean',
    ...colorSchemes[0].colors,
  },
  fonts: {
    preset: 'modern',
    heading: 'Manrope',
    body: 'Inter',
  },
};

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const validTemplateIds = new Set(layoutTemplates.map((item) => item.id));
const fontStackMap = new Map(fontOptions.map((item) => [item.id, item.stack]));
const hexColorPattern = /^#[\da-f]{3}(?:[\da-f]{3}|[\da-f]{5})?$/i;

export const sanitizeHexColor = (value, fallback) => (
  typeof value === 'string' && hexColorPattern.test(value.trim()) ? value.trim() : fallback
);

function parseHexRgb(hex) {
  const clean = sanitizeHexColor(hex, '#ffffff').slice(1);
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function toHexRgb([r, g, b]) {
  return `#${[r, g, b].map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')).join('')}`;
}

function mixHex(hexA, hexB, weightB) {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  return toHexRgb(a.map((channel, index) => channel * (1 - weightB) + b[index] * weightB));
}

export function getRelativeLuminance(hex) {
  const channels = parseHexRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function isDarkColor(hex) {
  return getRelativeLuminance(hex) < 0.35;
}

export function resolveFontStack(fontId, fallbackId) {
  if (typeof fontId === 'string' && fontStackMap.has(fontId)) {
    return fontStackMap.get(fontId);
  }
  return fontStackMap.get(fallbackId) ?? fontOptions[0].stack;
}

export function resolvePortfolioTheme(theme) {
  const raw = isRecord(theme) ? theme : {};
  const rawColors = isRecord(raw.colors) ? raw.colors : {};
  const rawFonts = isRecord(raw.fonts) ? raw.fonts : {};

  const template = typeof raw.template === 'string' && validTemplateIds.has(raw.template)
    ? raw.template
    : defaultTheme.template;

  const accent = sanitizeHexColor(rawColors.accent, defaultTheme.colors.accent);
  const background = sanitizeHexColor(rawColors.background, defaultTheme.colors.background);
  const text = sanitizeHexColor(rawColors.text, defaultTheme.colors.text);

  const darkBg = isDarkColor(background);
  const fallbackSurface = darkBg ? mixHex(background, '#ffffff', 0.06) : mixHex(background, '#0f172a', 0.03);
  const fallbackMuted = mixHex(text, background, 0.38);

  const surface = sanitizeHexColor(rawColors.surface, fallbackSurface);
  const muted = sanitizeHexColor(rawColors.muted, fallbackMuted);
  const border = darkBg ? mixHex(background, '#ffffff', 0.14) : mixHex(background, '#0f172a', 0.1);
  const accentContrast = isDarkColor(accent) ? '#ffffff' : '#111827';
  const accentSoft = mixHex(background, accent, darkBg ? 0.22 : 0.11);

  const heading = typeof rawFonts.heading === 'string' && fontStackMap.has(rawFonts.heading)
    ? rawFonts.heading
    : defaultTheme.fonts.heading;
  const body = typeof rawFonts.body === 'string' && fontStackMap.has(rawFonts.body)
    ? rawFonts.body
    : defaultTheme.fonts.body;

  const scheme = typeof rawColors.scheme === 'string' && rawColors.scheme.trim()
    ? rawColors.scheme
    : defaultTheme.colors.scheme;
  const fontPreset = typeof rawFonts.preset === 'string' && rawFonts.preset.trim()
    ? rawFonts.preset
    : defaultTheme.fonts.preset;

  return {
    template,
    isDark: darkBg,
    colors: {
      scheme,
      accent,
      accentContrast,
      accentSoft,
      background,
      surface,
      text,
      muted,
      border,
    },
    fonts: {
      preset: fontPreset,
      heading,
      body,
      headingStack: resolveFontStack(heading, defaultTheme.fonts.heading),
      bodyStack: resolveFontStack(body, defaultTheme.fonts.body),
    },
  };
}

function cloneThemeSection(theme) {
  const raw = isRecord(theme) ? theme : {};
  return {
    template: typeof raw.template === 'string' && validTemplateIds.has(raw.template) ? raw.template : defaultTheme.template,
    colors: isRecord(raw.colors) ? { ...raw.colors } : { ...defaultTheme.colors },
    fonts: isRecord(raw.fonts) ? { ...raw.fonts } : { ...defaultTheme.fonts },
  };
}

export function updatePortfolioTemplate(portfolio, templateId) {
  if (!isRecord(portfolio) || !validTemplateIds.has(templateId)) return portfolio;
  const currentTheme = cloneThemeSection(portfolio.theme);
  if (currentTheme.template === templateId) return portfolio;
  return {
    ...portfolio,
    theme: {
      ...currentTheme,
      template: templateId,
    },
  };
}

export function updatePortfolioColorScheme(portfolio, schemeId) {
  if (!isRecord(portfolio)) return portfolio;
  const preset = colorSchemes.find((item) => item.id === schemeId);
  if (!preset) return portfolio;

  const currentTheme = cloneThemeSection(portfolio.theme);
  return {
    ...portfolio,
    theme: {
      ...currentTheme,
      colors: {
        scheme: preset.id,
        ...preset.colors,
      },
    },
  };
}

export function updatePortfolioColor(portfolio, colorKey, hexValue) {
  const allowedKeys = ['accent', 'background', 'surface', 'text', 'muted'];
  if (!isRecord(portfolio) || !allowedKeys.includes(colorKey)) return portfolio;
  const validHex = sanitizeHexColor(hexValue, null);
  if (!validHex) return portfolio;

  const currentTheme = cloneThemeSection(portfolio.theme);
  const nextColors = {
    ...currentTheme.colors,
    scheme: 'custom',
    [colorKey]: validHex,
  };

  // When changing background or text directly, clear preset-locked surface/muted
  // so they recalculate legibly against the new palette.
  if (colorKey === 'background') {
    delete nextColors.surface;
    delete nextColors.muted;
  } else if (colorKey === 'text') {
    delete nextColors.muted;
  }

  return {
    ...portfolio,
    theme: {
      ...currentTheme,
      colors: nextColors,
    },
  };
}

export function updatePortfolioFontPairing(portfolio, pairingId) {
  if (!isRecord(portfolio)) return portfolio;
  const pairing = fontPairings.find((item) => item.id === pairingId);
  if (!pairing) return portfolio;

  const currentTheme = cloneThemeSection(portfolio.theme);
  return {
    ...portfolio,
    theme: {
      ...currentTheme,
      fonts: {
        preset: pairing.id,
        heading: pairing.heading,
        body: pairing.body,
      },
    },
  };
}

export function updatePortfolioFont(portfolio, role, fontId) {
  if (!isRecord(portfolio) || (role !== 'heading' && role !== 'body') || !fontStackMap.has(fontId)) {
    return portfolio;
  }

  const currentTheme = cloneThemeSection(portfolio.theme);
  const nextFonts = {
    ...currentTheme.fonts,
    preset: 'custom',
    [role]: fontId,
  };

  return {
    ...portfolio,
    theme: {
      ...currentTheme,
      fonts: nextFonts,
    },
  };
}

export function resetPortfolioTheme(portfolio) {
  if (!isRecord(portfolio)) return portfolio;
  return {
    ...portfolio,
    theme: {
      template: defaultTheme.template,
      colors: { ...defaultTheme.colors },
      fonts: { ...defaultTheme.fonts },
    },
  };
}
