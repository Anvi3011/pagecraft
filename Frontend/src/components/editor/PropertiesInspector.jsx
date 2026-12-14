import { ChevronRight, Palette, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  colorSchemes,
  defaultTheme,
  fontOptions,
  fontPairings,
  layoutTemplates,
  resolveFontStack,
  resolvePortfolioTheme,
} from './portfolioThemeState.js';

function toSixDigitHex(hex, fallback = '#ffffff') {
  if (typeof hex !== 'string') return fallback;
  const clean = hex.trim();
  if (/^#[\da-f]{6}$/i.test(clean)) return clean.toLowerCase();
  if (/^#[\da-f]{3}$/i.test(clean)) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`.toLowerCase();
  }
  return fallback;
}

function TemplatePreview({ templateId }) {
  return (
    <span className={`theme-template-preview preview-${templateId}`} aria-hidden="true">
      <span className="tpl-bar" />
      <span className="tpl-hero">
        <span className="tpl-hero-text" />
        <span className="tpl-hero-media" />
      </span>
      <span className="tpl-grid">
        <span className="tpl-card" />
        <span className="tpl-card" />
        <span className="tpl-card" />
      </span>
    </span>
  );
}

function InspectorGroup({ title, children, open = false }) {
  return (
    <details className="inspector-group" open={open}>
      <summary>{title}<ChevronRight size={13} /></summary>
      <div className="inspector-content">{children}</div>
    </details>
  );
}

export default function PropertiesInspector({
  open,
  onClose,
  theme = defaultTheme,
  selectedBlock = null,
  onTemplateChange,
  onColorSchemeChange,
  onColorChange,
  onFontPairingChange,
  onFontChange,
  onResetTheme,
  onDeleteBlock,
}) {
  const resolved = resolvePortfolioTheme(theme);

  return (
    <aside className={`properties-panel ${open ? 'mobile-open' : ''}`} aria-label="Theme and design inspector">
      <div className="properties-title">
        <h2>Design &amp; Theme</h2>
        <div>
          <button
            type="button"
            className="icon-button"
            onClick={() => onResetTheme?.()}
            title="Reset theme to defaults"
            aria-label="Reset theme"
          >
            <RotateCcw size={13} />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close properties panel"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div className="inspector-scroll">
        <div className="inspector-selection">
          <span className="selection-symbol"><Palette size={14} /></span>
          <span className="selection-text">
            <strong>{selectedBlock ? `${selectedBlock.type[0].toUpperCase()}${selectedBlock.type.slice(1)} selected` : 'Portfolio theme'}</strong>
            <span>{selectedBlock ? 'Theme applies across all sections' : 'Content preserved on all changes'}</span>
          </span>
          {selectedBlock && onDeleteBlock && (
            <button
              type="button"
              className="icon-button inspector-delete-button"
              onClick={() => onDeleteBlock(selectedBlock.id)}
              title={`Remove ${selectedBlock.type} block`}
              aria-label="Remove selected block"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>

        <InspectorGroup title="Layout template" open>
          <div className="theme-template-grid" role="group" aria-label="Layout templates">
            {layoutTemplates.map((template) => {
              const isSelected = resolved.template === template.id;
              return (
                <button
                  key={template.id}
                  type="button"
                  className={`theme-option-card ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onTemplateChange?.(template.id)}
                  aria-pressed={isSelected}
                  title={template.description}
                >
                  <TemplatePreview templateId={template.id} />
                  <span className="theme-option-name">{template.name}</span>
                </button>
              );
            })}
          </div>
        </InspectorGroup>

        <InspectorGroup title="Colour scheme" open>
          <div className="color-scheme-grid" role="group" aria-label="Colour schemes">
            {colorSchemes.map((scheme) => {
              const isSelected = resolved.colors.scheme === scheme.id;
              return (
                <button
                  key={scheme.id}
                  type="button"
                  className={`scheme-chip ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onColorSchemeChange?.(scheme.id)}
                  aria-pressed={isSelected}
                >
                  <span className="scheme-dots" aria-hidden="true">
                    <span className="scheme-dot" style={{ background: scheme.colors.background }} />
                    <span className="scheme-dot" style={{ background: scheme.colors.accent }} />
                    <span className="scheme-dot" style={{ background: scheme.colors.text }} />
                  </span>
                  <span className="scheme-name">{scheme.name}</span>
                </button>
              );
            })}
          </div>

          <div className="custom-colors-list">
            <label className="property-line color-picker-row">
              <span>Accent</span>
              <span className="color-input-wrap">
                <input
                  type="color"
                  aria-label="Accent color"
                  value={toSixDigitHex(resolved.colors.accent, '#1688e8')}
                  onChange={(event) => onColorChange?.('accent', event.target.value)}
                />
                <code>{toSixDigitHex(resolved.colors.accent, '#1688e8').toUpperCase()}</code>
              </span>
            </label>
            <label className="property-line color-picker-row">
              <span>Background</span>
              <span className="color-input-wrap">
                <input
                  type="color"
                  aria-label="Background color"
                  value={toSixDigitHex(resolved.colors.background, '#ffffff')}
                  onChange={(event) => onColorChange?.('background', event.target.value)}
                />
                <code>{toSixDigitHex(resolved.colors.background, '#ffffff').toUpperCase()}</code>
              </span>
            </label>
            <label className="property-line color-picker-row">
              <span>Text</span>
              <span className="color-input-wrap">
                <input
                  type="color"
                  aria-label="Text color"
                  value={toSixDigitHex(resolved.colors.text, '#202a35')}
                  onChange={(event) => onColorChange?.('text', event.target.value)}
                />
                <code>{toSixDigitHex(resolved.colors.text, '#202a35').toUpperCase()}</code>
              </span>
            </label>
          </div>
        </InspectorGroup>

        <InspectorGroup title="Typography" open>
          <div className="font-pairing-grid" role="group" aria-label="Font pairings">
            {fontPairings.map((pairing) => {
              const isSelected = resolved.fonts.preset === pairing.id
                || (resolved.fonts.heading === pairing.heading && resolved.fonts.body === pairing.body && resolved.fonts.preset !== 'custom');
              return (
                <button
                  key={pairing.id}
                  type="button"
                  className={`font-pairing-card ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onFontPairingChange?.(pairing.id)}
                  aria-pressed={isSelected}
                  title={`${pairing.heading} + ${pairing.body}`}
                >
                  <span className="font-pairing-sample" style={{ fontFamily: resolveFontStack(pairing.heading) }}>Aa</span>
                  <span className="font-pairing-meta">
                    <strong>{pairing.name}</strong>
                    <small>{pairing.heading}</small>
                  </span>
                </button>
              );
            })}
          </div>

          <label className="property-line">
            <span>Heading font</span>
            <select
              className="property-select"
              aria-label="Heading font"
              value={resolved.fonts.heading}
              onChange={(event) => onFontChange?.('heading', event.target.value)}
            >
              {fontOptions.map((font) => (
                <option key={font.id} value={font.id}>{font.label}</option>
              ))}
            </select>
          </label>

          <label className="property-line">
            <span>Body font</span>
            <select
              className="property-select"
              aria-label="Body font"
              value={resolved.fonts.body}
              onChange={(event) => onFontChange?.('body', event.target.value)}
            >
              {fontOptions.map((font) => (
                <option key={font.id} value={font.id}>{font.label}</option>
              ))}
            </select>
          </label>
        </InspectorGroup>

        <div className="inspector-notice">
          <Sparkles size={13} />
          <span>Fonts, colour schemes, and layout templates update live while keeping your content intact.</span>
        </div>
      </div>
    </aside>
  );
}
