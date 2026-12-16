import { useCallback, useEffect, useRef, useState } from 'react';
import EditorCanvas from './EditorCanvas.jsx';
import EditorTopbar from './EditorTopbar.jsx';
import InsertSidebar from './InsertSidebar.jsx';
import PropertiesInspector from './PropertiesInspector.jsx';
import SectionLibrary from './SectionLibrary.jsx';
import { samplePortfolio } from './editorSampleData.js';
import { clonePortfolio, reorderBlocks, supportedBlockTypes } from './portfolioBlockState.js';
import { addTemplateBlock } from './sectionLibraryState.js';
import { savePortfolio as savePage, publishPortfolio as publishPage, fetchFromAPI } from '../../services/api.js';

export default function EditorShell({ session, onLogout }) {
  const [status, setStatus] = useState('Sample · not saved');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [portfolioId, setPortfolioId] = useState(null);
  const [publicUrl, setPublicUrl] = useState('');
  const [accountPortfolios, setAccountPortfolios] = useState([]);
  const [portfolio, setPortfolio] = useState(() => clonePortfolio(samplePortfolio));
  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All sections');
  const [selectedTemplate, setSelectedTemplate] = useState('hero-split');
  const [viewport, setViewport] = useState('desktop');
  const [zoom, setZoom] = useState(.7);
  const [panMode, setPanMode] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [showInsert, setShowInsert] = useState(true);
  const [showLibrary, setShowLibrary] = useState(true);
  const [showInspector, setShowInspector] = useState(true);
  const [mobilePanel, setMobilePanel] = useState(null);
  const [isCompact, setIsCompact] = useState(() => window.matchMedia('(max-width: 1080px)').matches);
  const canvasRef = useRef(null);
  const pendingBlockSelection = useRef(false);
  const autosaveTimer = useRef(null);
  const lastSavedContent = useRef('');
  const contentSnapshot = (value) => JSON.stringify({ title: value.title, theme: value.theme, blocks: value.blocks });

  useEffect(() => {
    if (!session?.token) return;
    fetchFromAPI('/portfolios', { headers: { Authorization: `Bearer ${session.token}` } }).then(({ portfolios }) => {
      setAccountPortfolios(portfolios || []);
      const recent = portfolios?.[0];
      if (recent) return fetchFromAPI(`/portfolios/${recent._id}`, { headers: { Authorization: `Bearer ${session.token}` } });
    }).then((result) => {
      if (result?.portfolio) { setPortfolio(result.portfolio); setPortfolioId(result.portfolio._id); setStatus(result.portfolio.published ? 'Published' : 'Saved'); setPublicUrl(result.portfolio.slug ? `${window.location.origin}/published/${result.portfolio.slug}` : ''); lastSavedContent.current = contentSnapshot(result.portfolio); }
    }).catch((error) => { if (error.status === 401) { localStorage.removeItem('pagecraft-session'); setSession(null); } });
  }, [session?.token]);

  useEffect(() => {
    if (!session?.token || !portfolioId || !portfolio.published) return undefined;
    const snapshot = contentSnapshot(portfolio);
    if (snapshot === lastSavedContent.current) return undefined;
    window.clearTimeout(autosaveTimer.current);
    setStatus('Syncing live changes…');
    autosaveTimer.current = window.setTimeout(async () => {
      try {
        await savePage(portfolio, portfolioId, session.token);
        lastSavedContent.current = snapshot;
        setStatus('Live changes synced');
      } catch (error) {
        setStatus('Sync paused');
        setMessage(`Live sync failed: ${error.message}. Use Save to retry.`);
      }
    }, 900);
    return () => window.clearTimeout(autosaveTimer.current);
  }, [portfolio, portfolioId, session?.token]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1080px)');
    const update = () => setIsCompact(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!pendingBlockSelection.current) return;
    const lastBlock = Array.isArray(portfolio.blocks) ? portfolio.blocks.at(-1) : null;
    if (lastBlock?.id) setSelectedBlockId(lastBlock.id);
    pendingBlockSelection.current = false;
  }, [portfolio]);

  useEffect(() => {
    const closeOverlay = (event) => {
      if (event.key === 'Escape') {
        setPreviewMode(false);
        setMobilePanel(null);
      }
    };
    window.addEventListener('keydown', closeOverlay);
    return () => window.removeEventListener('keydown', closeOverlay);
  }, []);

  const togglePanel = useCallback((name) => {
    if (isCompact) {
      setMobilePanel((current) => current === name ? null : name);
      return;
    }
    if (name === 'insert') setShowInsert((visible) => !visible);
    if (name === 'library') setShowLibrary((visible) => !visible);
    if (name === 'inspector') setShowInspector((visible) => !visible);
  }, [isCompact]);

  const openSectionLibrary = () => {
    setActiveCategory('All sections');
    if (isCompact) setMobilePanel('library');
    else setShowLibrary(true);
  };

  const columns = [showInsert ? '184px' : null, showLibrary ? '205px' : null, 'minmax(320px, 1fr)', showInspector ? '238px' : null].filter(Boolean).join(' ');

  const fitCanvas = () => {
    const canvasWidth = canvasRef.current?.clientWidth ?? 900;
    const previewWidth = viewport === 'desktop' ? 1120 : viewport === 'tablet' ? 768 : 390;
    setZoom(Math.max(.35, Math.min(1, Math.floor(((canvasWidth - 80) / previewWidth) * 100) / 100)));
  };

  const selectCategory = (category) => {
    setActiveCategory(category);
    if (isCompact) setMobilePanel('library');
  };

  const addSectionTemplate = useCallback((template) => {
    if (!supportedBlockTypes.includes(template?.type)) return;
    pendingBlockSelection.current = true;
    setPortfolio((current) => addTemplateBlock(current, template).portfolio);
  }, []);
  const reorderPortfolioBlocks = useCallback((sourceId, destinationId) => {
    setPortfolio((current) => reorderBlocks(current, sourceId, destinationId));
  }, []);
  const updateBlock = useCallback((id, data) => setPortfolio((current) => ({ ...current, blocks: current.blocks.map((block) => block.id === id ? { ...block, data } : block) })), []);
  const updateTheme = useCallback((key, value) => setPortfolio((current) => ({ ...current, theme: { ...current.theme, colors: { ...current.theme?.colors, [key]: value } } })), []);
  const deleteSelected = () => { if (!selectedBlockId) return; setPortfolio((current) => ({ ...current, blocks: current.blocks.filter((block) => block.id !== selectedBlockId) })); setSelectedBlockId(null); };
  const duplicateSelected = () => { const block = portfolio.blocks.find((item) => item.id === selectedBlockId); if (!block) return; const copy = structuredClone(block); copy.id = `block-${crypto.randomUUID()}`; const at = portfolio.blocks.findIndex((item) => item.id === selectedBlockId); const blocks = [...portfolio.blocks]; blocks.splice(at + 1, 0, copy); setPortfolio((current) => ({ ...current, blocks })); setSelectedBlockId(copy.id); };

  const saveCurrent = async () => {
    if (!session?.token || busy) return;
    setBusy(true); setMessage('');
    try {
      window.clearTimeout(autosaveTimer.current);
      const result = await savePage(portfolio, portfolioId, session.token);
      setPortfolioId(result.portfolio._id); lastSavedContent.current = contentSnapshot(result.portfolio);
      setPublicUrl(result.portfolio.slug ? `${window.location.origin}/published/${result.portfolio.slug}` : '');
      setStatus(result.portfolio.published ? 'Live changes saved' : 'All changes saved');
      setMessage(result.portfolio.published ? 'Saved. Your public portfolio will update automatically.' : 'Portfolio saved. Publish to create its share link.');
    } catch (error) { setMessage(error.message); if (error.status === 401) logout(); }
    finally { setBusy(false); }
  };
  const publishCurrent = async () => {
    if (!session?.token || busy) return;
    setBusy(true); setMessage('');
    try {
      const saved = await savePage(portfolio, portfolioId, session.token);
      const id = saved.portfolio._id;
      setPortfolioId(id);
      const result = await publishPage(id, session.token); setPortfolio(result.portfolio); setPublicUrl(result.url); setMessage(`Published: ${result.url}`); setStatus('Published'); lastSavedContent.current = contentSnapshot(result.portfolio);
    } catch (error) { setMessage(error.message); if (error.status === 401) logout(); }
    finally { setBusy(false); }
  };
  return <div className="editor-app" id="editor">
    <EditorTopbar
      onToggleInsert={() => togglePanel('insert')}
      onOpenLibrary={openSectionLibrary}
      onToggleInspector={() => togglePanel('inspector')}
      onPreview={() => { setPreviewMode((current) => !current); setMobilePanel(null); }}
      previewMode={previewMode}
      onSave={saveCurrent} onPublish={publishCurrent} status={status} busy={busy} authenticated={!!session} onLogout={onLogout} publicUrl={publicUrl} userName={session?.user?.name} portfolioTitle={portfolio.title}
    />
    {session && <div className="account-toolbar"><span>My portfolios</span><select aria-label="My portfolios" value={portfolioId || ''} onChange={async (event) => { const id = event.target.value; if (id === '__new__') { setPortfolio(clonePortfolio({ ...samplePortfolio, id: undefined, title: 'Untitled portfolio' })); setPortfolioId(null); setPublicUrl(''); setStatus('Unsaved changes'); return; } try { const r = await fetchFromAPI(`/portfolios/${id}`, { headers: { Authorization: `Bearer ${session.token}` } }); setPortfolio(r.portfolio); setPortfolioId(r.portfolio._id); setStatus(r.portfolio.published ? 'Published' : 'Saved'); setPublicUrl(r.portfolio.slug ? `${window.location.origin}/published/${r.portfolio.slug}` : ''); } catch (e) { setMessage(e.message); } }}><option value="">Current draft</option>{accountPortfolios.map((item) => <option key={item._id} value={item._id}>{item.title}{item.published ? ' · Published' : ''}</option>)}<option value="__new__">+ New portfolio</option></select></div>}
    {message && <div className="editor-notice" role="status">{message}</div>}
    <div className={`editor-workspace ${previewMode ? 'preview-mode' : ''}`} style={{ '--editor-columns': columns }}>
      {!previewMode && (isCompact ? mobilePanel === 'insert' : showInsert) && <InsertSidebar search={search} onSearch={setSearch} activeCategory={activeCategory} onCategoryChange={selectCategory} open={mobilePanel === 'insert'} />}
      {!previewMode && (isCompact ? mobilePanel === 'library' : showLibrary) && <SectionLibrary search={search} activeCategory={activeCategory} selectedTemplate={selectedTemplate} onSelect={setSelectedTemplate} onAdd={addSectionTemplate} open={mobilePanel === 'library'} onClose={() => { setShowLibrary(false); setMobilePanel(null); }} />}
      <div ref={canvasRef} className="canvas-slot">
        <EditorCanvas portfolio={portfolio} selectedBlockId={selectedBlockId} onBlockSelect={setSelectedBlockId} onReorderBlocks={reorderPortfolioBlocks} viewport={viewport} onViewportChange={setViewport} zoom={zoom} onZoomChange={setZoom} panMode={panMode} onPanModeChange={setPanMode} previewMode={previewMode} onPreview={() => setPreviewMode(true)} onFit={fitCanvas} />
      </div>
      {!previewMode && (isCompact ? mobilePanel === 'inspector' : showInspector) && <div className="inspector-column"><div className="block-actions"><button onClick={duplicateSelected} disabled={!selectedBlockId}>Duplicate section</button><button onClick={deleteSelected} disabled={!selectedBlockId}>Delete section</button></div><PropertiesInspector open={mobilePanel === 'inspector'} onClose={() => { setShowInspector(false); setMobilePanel(null); }} portfolio={portfolio} selectedBlock={portfolio.blocks.find((block) => block.id === selectedBlockId)} onUpdateBlock={updateBlock} onUpdateTheme={updateTheme} /></div>}
    </div>
  </div>;
}
