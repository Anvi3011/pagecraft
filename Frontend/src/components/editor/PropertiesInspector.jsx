import { ChevronRight, CircleHelp, Palette, Square } from 'lucide-react';

const fieldsByType = {
  header: [['name', 'Name'], ['headline', 'Headline'], ['location', 'Location']],
  about: [['title', 'Section title'], ['description', 'Description']],
  skills: [['title', 'Section title'], ['items', 'Skills (comma separated)']],
  projects: [['title', 'Section title']],
  experience: [['title', 'Section title']],
  contact: [['title', 'Section title'], ['email', 'Email']],
};
export default function PropertiesInspector({ open, onClose, portfolio, selectedBlock, onUpdateBlock, onUpdateTheme }) {
  const fields = selectedBlock ? fieldsByType[selectedBlock.type] || [] : [];
  const setField = (key, value) => {
    const data = { ...selectedBlock.data, [key]: key === 'items' && selectedBlock.type === 'skills' ? value.split(',').map((item) => item.trim()).filter(Boolean) : value };
    onUpdateBlock?.(selectedBlock.id, data);
  };
  return <aside className={`properties-panel ${open ? 'mobile-open' : ''}`} aria-label="Properties inspector">
    <div className="properties-title"><h2>Properties</h2><div><button className="icon-button" title="Inspector help" aria-label="Inspector help"><CircleHelp size={13} /></button><button className="icon-button" onClick={onClose} aria-label="Close properties panel"><ChevronRight size={14} /></button></div></div>
    <div className="inspector-scroll">
      <div className="inspector-selection"><span className="selection-symbol"><Square size={14} /></span><span className="selection-text"><strong>{selectedBlock?.type || 'Portfolio page'}</strong><span>{selectedBlock ? 'Selected section' : portfolio?.title || 'Sample preview'}</span></span></div>
      {selectedBlock ? <section className="editable-properties"><h3>Content</h3>{fields.map(([key, label]) => <label key={key}>{label}{key === 'description' ? <textarea value={selectedBlock.data?.[key] || ''} onChange={(event) => setField(key, event.target.value)} rows={5} /> : <input value={key === 'items' ? (selectedBlock.data?.items || []).join(', ') : selectedBlock.data?.[key] || ''} onChange={(event) => setField(key, event.target.value)} />}</label>)}</section> : <section className="editable-properties"><h3>Portfolio theme</h3><label>Accent color<input type="color" value={portfolio?.theme?.colors?.accent || '#1688e8'} onChange={(event) => onUpdateTheme?.('accent', event.target.value)} /></label><label>Background<input type="color" value={portfolio?.theme?.colors?.background || '#ffffff'} onChange={(event) => onUpdateTheme?.('background', event.target.value)} /></label><label>Text color<input type="color" value={portfolio?.theme?.colors?.text || '#202a35'} onChange={(event) => onUpdateTheme?.('text', event.target.value)} /></label></section>}
      <div className="inspector-notice"><Palette size={13} /><span>Changes update the preview immediately. Save to keep them.</span></div>
    </div>
  </aside>;
}
