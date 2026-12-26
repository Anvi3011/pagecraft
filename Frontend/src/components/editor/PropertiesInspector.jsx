import { useState } from 'react';
import { ChevronRight, Palette, RotateCcw, Sparkles, Trash2, Upload } from 'lucide-react';
import { uploadPortfolioImage } from '../../services/api.js';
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
  onBlockChange,
}) {
  const resolved = resolvePortfolioTheme(theme);
  const [imageUpload, setImageUpload] = useState({});
  const uploadProjectImage = async (event, itemId) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !selectedBlock) return;
    const blockId = selectedBlock.id;
    const itemKey = itemId || 'item';
    setImageUpload((current) => ({ ...current, [itemKey]: { loading: true, error: '' } }));
    try {
      const result = await uploadPortfolioImage(file);
      onBlockChange?.(blockId, (currentData) => ({ ...currentData, items: (currentData.items || []).map((item) => (item.id || 'item') === itemKey ? { ...item, imageUrl: result.url } : item) }));
      setImageUpload((current) => ({ ...current, [itemKey]: { loading: false, error: '' } }));
    } catch (error) {
      setImageUpload((current) => ({ ...current, [itemKey]: { loading: false, error: error?.message || 'Image upload failed.' } }));
    }
  };

  return (
    <aside id="properties-inspector" className={`properties-panel ${open ? 'mobile-open' : ''}`} aria-label="Theme and design inspector">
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
        {selectedBlock && <InspectorGroup title="Block content" open>
          {(selectedBlock.type === 'header' ? ['name', 'headline', 'location'] : selectedBlock.type === 'about' ? ['title', 'description'] : selectedBlock.type === 'contact' ? ['title', 'description', 'email'] : selectedBlock.type === 'footer' ? ['brand', 'copyright'] : ['title']).map((field) => <label className="property-line" key={field}><span>{field}</span><input aria-label={field} value={selectedBlock.data?.[field] || ''} onChange={(event) => onBlockChange?.(selectedBlock.id, { ...selectedBlock.data, [field]: event.target.value })} /></label>)}
          {selectedBlock.type === 'footer' && <>
            <label className="property-line"><span>Show section navigation</span><input aria-label="Show section navigation" type="checkbox" checked={selectedBlock.data?.showNavigation !== false} onChange={(event) => onBlockChange?.(selectedBlock.id, { ...selectedBlock.data, showNavigation: event.target.checked })} /></label>
            {(Array.isArray(selectedBlock.data?.socialLinks) ? selectedBlock.data.socialLinks : []).map((link, index) => <div className="property-line footer-link-editor" key={link?.id || index}>
              <label><span>Profile link {index + 1} label</span><input aria-label={`Profile link ${index + 1} label`} value={link?.label || ''} onChange={(event) => { const socialLinks = [...(selectedBlock.data.socialLinks || [])]; socialLinks[index] = { ...socialLinks[index], label: event.target.value }; onBlockChange?.(selectedBlock.id, { ...selectedBlock.data, socialLinks }); }} /></label>
              <label><span>Profile link {index + 1} URL</span><input aria-label={`Profile link ${index + 1} URL`} type="url" value={link?.url || ''} onChange={(event) => { const socialLinks = [...(selectedBlock.data.socialLinks || [])]; socialLinks[index] = { ...socialLinks[index], url: event.target.value }; onBlockChange?.(selectedBlock.id, { ...selectedBlock.data, socialLinks }); }} /></label>
              <button type="button" onClick={() => onBlockChange?.(selectedBlock.id, { ...selectedBlock.data, socialLinks: selectedBlock.data.socialLinks.filter((_, linkIndex) => linkIndex !== index) })}>Remove profile link</button>
            </div>)}
            <button type="button" onClick={() => onBlockChange?.(selectedBlock.id, { ...selectedBlock.data, socialLinks: [...(selectedBlock.data?.socialLinks || []), { id: crypto.randomUUID(), label: '', url: '' }] })}>Add profile link</button>
          </>}
          {['skills', 'projects', 'experience'].includes(selectedBlock.type) && <>
            {(selectedBlock.data?.items || []).map((item, index) => <div className="property-line" key={item?.id || index}>
              <label><span>{selectedBlock.type === 'skills' ? `Skill ${index + 1}` : `Item ${index + 1}`}</span><input aria-label={`${selectedBlock.type} item ${index + 1}`} value={selectedBlock.type === 'skills' ? item : (item?.name || item?.company || '')} onChange={(event) => { const items = [...(selectedBlock.data?.items || [])]; items[index] = selectedBlock.type === 'skills' ? event.target.value : { ...items[index], [selectedBlock.type === 'projects' ? 'name' : 'company']: event.target.value }; onBlockChange?.(selectedBlock.id, { ...selectedBlock.data, items }); }} /></label>
              {selectedBlock.type === 'projects' && <>
                <label><span>Description</span><textarea aria-label={`Project description ${index + 1}`} value={item?.description || ''} onChange={(event) => { const items = [...selectedBlock.data.items]; items[index] = { ...items[index], description: event.target.value }; onBlockChange?.(selectedBlock.id, { ...selectedBlock.data, items }); }} /></label>
                <div className="project-image-upload"><label className="project-image-picker"><span><Upload size={13} />{imageUpload[item.id || 'item']?.loading ? 'Uploading image…' : item.imageUrl ? 'Replace project image' : 'Upload project image'}</span><input aria-label={`Upload project image ${index + 1}`} type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={Boolean(imageUpload[item.id || 'item']?.loading)} onChange={(event) => uploadProjectImage(event, item.id)} /></label>{item.imageUrl && <img className="project-image-thumb" src={item.imageUrl} alt={`${item.name || 'Project'} preview`} />}{imageUpload[item.id || 'item']?.error && <p className="project-upload-error" role="alert">{imageUpload[item.id || 'item'].error}</p>}</div>
                {Object.entries(item || {}).filter(([key]) => !['id', 'name', 'description', 'imageUrl'].includes(key)).map(([key, value]) => <label key={key}><span>{key}</span><input aria-label={`Project ${key} ${index + 1}`} value={typeof value === 'string' ? value : JSON.stringify(value)} onChange={(event) => { const items = [...selectedBlock.data.items]; items[index] = { ...items[index], [key]: event.target.value }; onBlockChange?.(selectedBlock.id, { ...selectedBlock.data, items }); }} /></label>)}
              </>}
              {selectedBlock.type === 'experience' && ['role', 'startDate', 'endDate'].map((field) => <label key={field}><span>{field}</span><input aria-label={`Experience ${field} ${index + 1}`} value={item?.[field] || ''} onChange={(event) => { const items = [...selectedBlock.data.items]; items[index] = { ...items[index], [field]: event.target.value }; onBlockChange?.(selectedBlock.id, { ...selectedBlock.data, items }); }} /></label>)}
              {selectedBlock.type === 'experience' && Object.entries(item || {}).filter(([key]) => !['id', 'company', 'role', 'startDate', 'endDate'].includes(key)).map(([key, value]) => <label key={key}><span>{key}</span><input aria-label={`Experience ${key} ${index + 1}`} value={typeof value === 'string' ? value : JSON.stringify(value)} onChange={(event) => { const items = [...selectedBlock.data.items]; items[index] = { ...items[index], [key]: event.target.value }; onBlockChange?.(selectedBlock.id, { ...selectedBlock.data, items }); }} /></label>)}
              <button type="button" onClick={() => onBlockChange?.(selectedBlock.id, { ...selectedBlock.data, items: selectedBlock.data.items.filter((_, itemIndex) => itemIndex !== index) })}>Remove item</button>
            </div>)}
            <button type="button" onClick={() => { const items = [...(selectedBlock.data?.items || [])]; items.push(selectedBlock.type === 'skills' ? '' : selectedBlock.type === 'projects' ? { id: crypto.randomUUID(), name: '', description: '' } : { id: crypto.randomUUID(), company: '', role: '', startDate: '', endDate: '' }); onBlockChange?.(selectedBlock.id, { ...selectedBlock.data, items }); }}>Add item</button>
          </>}
        </InspectorGroup>}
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
