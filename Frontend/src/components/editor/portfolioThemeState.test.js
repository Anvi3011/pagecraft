import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  colorSchemes,
  defaultTheme,
  fontPairings,
  layoutTemplates,
  resetPortfolioTheme,
  resolvePortfolioTheme,
  updatePortfolioColor,
  updatePortfolioColorScheme,
  updatePortfolioFont,
  updatePortfolioFontPairing,
  updatePortfolioTemplate,
} from './portfolioThemeState.js';

const sample = {
  id: 'portfolio-1',
  title: 'Test Portfolio',
  theme: {
    template: 'classic',
    colors: { ...defaultTheme.colors },
    fonts: { ...defaultTheme.fonts },
  },
  blocks: [
    { id: 'header-1', type: 'header', data: { name: 'Jordan Lee', headline: 'Designer' } },
    { id: 'about-1', type: 'about', data: { title: 'About', description: 'Preserved copy' } },
  ],
};

describe('portfolioThemeState', () => {
  it('updates layout template immutably while preserving blocks and content', () => {
    const next = updatePortfolioTemplate(sample, 'editorial');
    assert.notStrictEqual(next, sample);
    assert.strictEqual(next.blocks, sample.blocks);
    assert.deepEqual(next.blocks, sample.blocks);
    assert.equal(next.theme.template, 'editorial');
    assert.deepEqual(next.theme.colors, sample.theme.colors);
    assert.deepEqual(next.theme.fonts, sample.theme.fonts);
    assert.equal(sample.theme.template, 'classic');

    assert.strictEqual(updatePortfolioTemplate(sample, 'unknown-template'), sample);
  });

  it('switches preset colour schemes while preserving blocks, template, and fonts', () => {
    const withTemplate = updatePortfolioTemplate(sample, 'bento');
    const next = updatePortfolioColorScheme(withTemplate, 'midnight');

    assert.strictEqual(next.blocks, sample.blocks);
    assert.equal(next.theme.template, 'bento');
    assert.deepEqual(next.theme.fonts, sample.theme.fonts);
    assert.equal(next.theme.colors.scheme, 'midnight');
    assert.equal(next.theme.colors.background, '#0f1117');
    assert.equal(next.theme.colors.accent, '#8b5cf6');
    assert.strictEqual(updatePortfolioColorScheme(sample, 'missing'), sample);
  });

  it('updates individual custom colors safely and recalculates surface/muted on background changes', () => {
    const midnight = updatePortfolioColorScheme(sample, 'midnight');
    const customBg = updatePortfolioColor(midnight, 'background', '#1e293b');

    assert.strictEqual(customBg.blocks, sample.blocks);
    assert.equal(customBg.theme.colors.scheme, 'custom');
    assert.equal(customBg.theme.colors.background, '#1e293b');
    assert.equal(customBg.theme.colors.surface, undefined);
    assert.equal(customBg.theme.colors.muted, undefined);

    const resolved = resolvePortfolioTheme(customBg.theme);
    assert.equal(resolved.isDark, true);
    assert.notEqual(resolved.colors.surface, '#f7fafc');

    assert.strictEqual(updatePortfolioColor(sample, 'accent', 'not-a-hex'), sample);
    assert.strictEqual(updatePortfolioColor(sample, 'unknownKey', '#111111'), sample);
  });

  it('switches font pairings and individual heading/body fonts without altering content', () => {
    const paired = updatePortfolioFontPairing(sample, 'editorial');
    assert.strictEqual(paired.blocks, sample.blocks);
    assert.equal(paired.theme.fonts.preset, 'editorial');
    assert.equal(paired.theme.fonts.heading, 'Playfair Display');
    assert.equal(paired.theme.fonts.body, 'Source Sans 3');

    const customBody = updatePortfolioFont(paired, 'body', 'IBM Plex Mono');
    assert.strictEqual(customBody.blocks, sample.blocks);
    assert.equal(customBody.theme.fonts.preset, 'custom');
    assert.equal(customBody.theme.fonts.heading, 'Playfair Display');
    assert.equal(customBody.theme.fonts.body, 'IBM Plex Mono');

    assert.strictEqual(updatePortfolioFontPairing(sample, 'missing'), sample);
    assert.strictEqual(updatePortfolioFont(sample, 'body', 'Comic Sans'), sample);
    assert.strictEqual(updatePortfolioFont(sample, 'caption', 'Inter'), sample);
  });

  it('resets theme to defaults while keeping all portfolio blocks intact', () => {
    let customized = updatePortfolioTemplate(sample, 'minimal');
    customized = updatePortfolioColorScheme(customized, 'warm');
    customized = updatePortfolioFontPairing(customized, 'technical');

    const reset = resetPortfolioTheme(customized);
    assert.strictEqual(reset.blocks, sample.blocks);
    assert.equal(reset.theme.template, defaultTheme.template);
    assert.deepEqual(reset.theme.colors, defaultTheme.colors);
    assert.deepEqual(reset.theme.fonts, defaultTheme.fonts);
  });

  it('safely resolves partial or legacy theme objects with valid defaults', () => {
    const legacy = resolvePortfolioTheme({
      colors: { accent: '#9b59b6', background: '#f8f2ff', text: '#26113a' },
    });
    assert.equal(legacy.template, 'classic');
    assert.equal(legacy.colors.accent, '#9b59b6');
    assert.equal(legacy.colors.background, '#f8f2ff');
    assert.equal(legacy.colors.text, '#26113a');
    assert.equal(legacy.fonts.heading, 'Manrope');
    assert.equal(legacy.fonts.body, 'Inter');
    assert.equal(layoutTemplates.length >= 4, true);
    assert.equal(colorSchemes.length >= 6, true);
    assert.equal(fontPairings.length >= 6, true);
  });
});
