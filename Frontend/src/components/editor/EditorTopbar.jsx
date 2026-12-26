import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Cloud, Layers, Menu, PanelLeft, Plus, Save, Settings2, Sparkles } from 'lucide-react';

export default function EditorTopbar({ onToggleInsert, onOpenLibrary, onToggleInspector, onPreview, previewMode, showInsert = false, showLibrary = false, showInspector = false, onPublish, publishing = false, onUnpublish, onCopyLink, publicUrl, title = 'Untitled Portfolio', onTitleSave, userName = '', saveState = 'saved', onSave }) {
  const initials = (userName || 'Pagecraft').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(title);
  const [titleError, setTitleError] = useState('');
  const [titleSaving, setTitleSaving] = useState(false);
  const titleInput = useRef(null);
  const titleBusy = useRef(false);
  const cancelBlur = useRef(false);

  useEffect(() => { if (!editingTitle) setDraftTitle(title); }, [title, editingTitle]);
  useEffect(() => { if (editingTitle) titleInput.current?.focus(); }, [editingTitle]);

  const commitTitle = async () => {
    if (titleBusy.current) return;
    const nextTitle = draftTitle.trim();
    if (!nextTitle) { setTitleError('Portfolio title cannot be empty.'); return; }
    if (nextTitle.length > 120) { setTitleError('Use 120 characters or fewer.'); return; }
    if (nextTitle === title && saveState !== 'error') { setEditingTitle(false); setTitleError(''); return; }
    titleBusy.current = true;
    setTitleSaving(true);
    setTitleError('');
    try {
      await onTitleSave?.(nextTitle);
      setEditingTitle(false);
    } catch (error) {
      setTitleError(error?.message || 'Could not save the portfolio title.');
    } finally {
      titleBusy.current = false;
      setTitleSaving(false);
    }
  };

  return <header className="topbar">
    <div className="topbar-left">
      <a className="brand" href="#editor" aria-label="Pagecraft editor"><span className="brand-mark"><Layers size={17} strokeWidth={2.5} /></span><span className="brand-name">pagecraft</span></a>
      <span className="top-divider" />
      <div className="top-actions" aria-label="Editor panels">
        <button className={`icon-button ${showInsert && !previewMode ? 'is-active' : ''}`} aria-label="Insert panel" aria-controls="insert-panel" aria-expanded={showInsert && !previewMode} title={showInsert && !previewMode ? 'Hide insert panel' : 'Show insert panel'} onClick={onToggleInsert}><PanelLeft size={15} /></button>
        <button className={`icon-button ${showLibrary && !previewMode ? 'is-active' : ''}`} aria-label="Add section" aria-controls="section-template-library" aria-expanded={showLibrary && !previewMode} title="Add a section from the library" onClick={onOpenLibrary}><Plus size={16} /></button>
      </div>
    </div>
    <div className="topbar-center">
      <div className="document-name">
        {editingTitle ? <div className="title-editor-wrap">
          <input
            ref={titleInput}
            className="title-edit-input"
            aria-label="Portfolio title"
            aria-invalid={Boolean(titleError)}
            maxLength={120}
            value={draftTitle}
            disabled={titleSaving}
            onChange={(event) => { setDraftTitle(event.target.value); setTitleError(''); }}
            onBlur={() => { if (cancelBlur.current) { cancelBlur.current = false; return; } if (!titleBusy.current) void commitTitle(); }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') { event.preventDefault(); void commitTitle(); }
              if (event.key === 'Escape') { event.preventDefault(); cancelBlur.current = true; setDraftTitle(title); setTitleError(''); setEditingTitle(false); }
            }}
          />
          {titleError && <span className="title-edit-error" role="alert">{titleError}</span>}
        </div> : <button type="button" className="title-edit-button" aria-label={`Edit portfolio title: ${title}`} onClick={() => { cancelBlur.current = false; setDraftTitle(title); setTitleError(''); setEditingTitle(true); }}>{title || 'Untitled Portfolio'}</button>}
        <span role="status" aria-live="polite" className={`save-indicator ${saveState === 'error' ? 'is-error' : ''}`}><Cloud size={12} /> {titleSaving ? 'Saving title…' : saveState === 'saving' ? 'Saving…' : saveState === 'saved' ? 'Saved' : saveState === 'error' ? 'Save failed — edit to retry' : 'Unsaved changes'}</span>
      </div>
    </div>
    <div className="topbar-right">
      <span className="avatar" aria-label={`${userName || 'Account'} profile`}>{initials}</span>
      <button className={`icon-button ${showInspector && !previewMode ? 'is-active' : ''}`} aria-label="Design and theme settings" aria-controls="properties-inspector" aria-expanded={showInspector && !previewMode} title={showInspector && !previewMode ? 'Hide design and theme settings' : 'Show design and theme settings'} onClick={onToggleInspector}><Settings2 size={15} /></button>
      <button className={`text-button ${previewMode ? 'is-active' : ''}`} onClick={onPreview} title={previewMode ? 'Return to editor' : 'Preview portfolio'} aria-label={previewMode ? 'Return to editor' : 'Preview portfolio'}>{previewMode ? <><Menu size={14} /> Edit</> : <><Sparkles size={13} /> Preview</>}</button>
      <button className="text-button" onClick={onSave} disabled={saveState === 'saved' || saveState === 'loading' || saveState === 'saving'} title="Save portfolio" aria-label="Save portfolio"><Save size={13} /> Save</button>
      <button className="publish-button" onClick={onPublish} disabled={publishing} title="Publish portfolio" aria-label={publishing ? 'Publishing portfolio' : 'Publish portfolio'}>{publishing ? 'Publishing…' : 'Publish'} {!publishing && <ChevronDown size={12} />}</button>
      {publicUrl && <><a href={publicUrl} target="_blank" rel="noreferrer">Public URL</a><button className="text-button" onClick={onCopyLink}>Copy link</button><button className="text-button" onClick={onUnpublish}>Unpublish</button></>}
    </div>
  </header>;
}
