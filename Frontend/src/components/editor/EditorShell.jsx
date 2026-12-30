import { useCallback, useEffect, useRef, useState } from 'react';
import EditorCanvas from './EditorCanvas.jsx';
import EditorTopbar from './EditorTopbar.jsx';
import InsertSidebar from './InsertSidebar.jsx';
import PropertiesInspector from './PropertiesInspector.jsx';
import SectionLibrary from './SectionLibrary.jsx';
import { samplePortfolio } from './editorSampleData.js';
import { clonePortfolio, deleteBlockById, reorderBlocks, supportedBlockTypes } from './portfolioBlockState.js';
import { addTemplateBlock } from './sectionLibraryState.js';
import { createSerializedPortfolioSave } from './serializedPortfolioSave.js';
import { listPortfolios, loadPortfolio, savePortfolio, publishPortfolio, unpublishPortfolio } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext';
import {
  resetPortfolioTheme,
  updatePortfolioColor,
  updatePortfolioColorScheme,
  updatePortfolioFont,
  updatePortfolioFontPairing,
  updatePortfolioTemplate,
} from './portfolioThemeState.js';

export default function EditorShell() {
  const { isAuthenticated, user } = useAuth();
  const [portfolio, setPortfolio] = useState(() => clonePortfolio(samplePortfolio));
  const [portfolioId, setPortfolioId] = useState(null);
  const [publicUrl, setPublicUrl] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const publishingRef = useRef(false);
  const [saveState, setSaveState] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const baseline = useRef(null);
  const mounted = useRef(false);
  const latestPortfolio = useRef(portfolio);
  const latestPortfolioId = useRef(portfolioId);
  const autosaveTimer = useRef(null);
  const saveQueue = useRef(null);
  if (!saveQueue.current) saveQueue.current = createSerializedPortfolioSave(savePortfolio, (state, job) => {
    if (state === 'saved' && job) baseline.current = JSON.stringify(job.portfolio);
    if (mounted.current) setSaveState(state);
  });
  const initialized = useRef(false);
  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All sections');
  const [selectedTemplate, setSelectedTemplate] = useState('hero-split');
  const [viewport, setViewport] = useState('desktop');
  const [zoom, setZoom] = useState(.52);
  const [panMode, setPanMode] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [showInsert, setShowInsert] = useState(true);
  const [showLibrary, setShowLibrary] = useState(true);
  const [showInspector, setShowInspector] = useState(true);
  const [mobilePanel, setMobilePanel] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [isCompact, setIsCompact] = useState(() => window.matchMedia('(max-width: 1080px)').matches);
  const canvasRef = useRef(null);
  const librarySearchRef = useRef(null);
  const pendingBlockSelection = useRef(null);

  latestPortfolio.current = portfolio;
  latestPortfolioId.current = portfolioId;
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const current = latestPortfolio.current;
      const id = latestPortfolioId.current;
      if (initialized.current && id && JSON.stringify(current) !== baseline.current) {
        void saveQueue.current?.enqueue(current, id).catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated || initialized.current) return;
    let live = true;
    (async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const id = params.get('portfolio');
        if (id) {
          const loaded = await loadPortfolio(id);
          if (live && loaded?.portfolio) {
            baseline.current = JSON.stringify(loaded.portfolio);
            setPortfolio(loaded.portfolio); setPortfolioId(loaded.portfolio._id || id);
            setPublicUrl(loaded.portfolio.published && loaded.portfolio.slug ? `${window.location.origin}/published/${loaded.portfolio.slug}` : null);
            initialized.current = true; setSaveState('saved');
          }
        } else {
          const result = await listPortfolios();
          if (!live) return;
          if (result.portfolios?.length) {
            const loaded = await loadPortfolio(result.portfolios[0]._id);
            if (live && loaded?.portfolio) {
              baseline.current = JSON.stringify(loaded.portfolio);
              setPortfolio(loaded.portfolio); setPortfolioId(loaded.portfolio._id);
              setPublicUrl(loaded.portfolio.published && loaded.portfolio.slug ? `${window.location.origin}/published/${loaded.portfolio.slug}` : null);
              initialized.current = true; setSaveState('saved');
            }
          } else {
            const created = await savePortfolio(clonePortfolio(samplePortfolio));
            if (live && created?.portfolio) {
              baseline.current = JSON.stringify(created.portfolio);
              setPortfolio(created.portfolio); setPortfolioId(created.portfolio._id); initialized.current = true; setSaveState('saved');
            }
          }
        }
      } catch (error) {
        if (live) { setLoadError(error?.message || 'Could not load this portfolio.'); setSaveState('error'); }
      }
    })();
    return () => { live = false; };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!initialized.current || !portfolioId) return;
    const snapshot = JSON.stringify(portfolio);
    if (snapshot === baseline.current) {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
      autosaveTimer.current = null;
      return;
    }
    saveQueue.current.markDirty();
    setSaveState('unsaved');
    const timer = setTimeout(() => {
      autosaveTimer.current = null;
      void saveQueue.current.enqueue(portfolio, portfolioId).catch(() => {});
    }, 500);
    autosaveTimer.current = timer;
    return () => {
      clearTimeout(timer);
      if (autosaveTimer.current === timer) autosaveTimer.current = null;
    };
  }, [portfolio, portfolioId]);
  const editorZoomRef = useRef(.52);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1080px)');
    const update = () => setIsCompact(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const pendingId = pendingBlockSelection.current;
    if (!pendingId) return;
    if (portfolio.blocks?.some((block) => block.id === pendingId)) setSelectedBlockId(pendingId);
    pendingBlockSelection.current = null;
  }, [portfolio]);

  useEffect(() => {
    const closeOverlay = (event) => {
      if (event.key === 'Escape') {
        setPreviewMode((current) => {
          if (current) setZoom(editorZoomRef.current);
          return false;
        });
        setMobilePanel(null);
      }
    };
    window.addEventListener('keydown', closeOverlay);
    return () => {
      window.removeEventListener('keydown', closeOverlay);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message, duration = 2200) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), duration);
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
    setSearch('');
    if (isCompact) setMobilePanel('library');
    else setShowLibrary(true);
    window.setTimeout(() => librarySearchRef.current?.focus(), 0);
  };

  const columns = [showInsert ? '184px' : null, showLibrary ? '205px' : null, 'minmax(320px, 1fr)', showInspector ? '264px' : null].filter(Boolean).join(' ');

  const fitCanvas = () => {
    const canvasWidth = canvasRef.current?.clientWidth ?? 900;
    const previewWidth = viewport === 'desktop' ? 1120 : viewport === 'tablet' ? 768 : 390;
    setZoom(Math.max(.35, Math.min(1, Math.floor(((canvasWidth - 80) / previewWidth) * 100) / 100)));
  };

  const togglePreviewMode = () => {
    setMobilePanel(null);
    setPreviewMode((current) => {
      if (!current) {
        editorZoomRef.current = zoom;
        const previewWidth = viewport === 'desktop' ? 1120 : viewport === 'tablet' ? 768 : 390;
        const fullWidth = window.innerWidth || 1280;
        setZoom(Math.max(.35, Math.min(1, Math.floor(((fullWidth - 80) / previewWidth) * 100) / 100)));
        return true;
      }
      setZoom(editorZoomRef.current);
      return false;
    });
  };

  const selectCategory = (category) => {
    setActiveCategory(category);
    if (isCompact) setMobilePanel('library');
  };

  const addSectionTemplate = useCallback((template) => {
    if (!supportedBlockTypes.includes(template?.type)) return;
    setPortfolio((current) => {
      const result = addTemplateBlock(current, template);
      pendingBlockSelection.current = result.selectedBlockId;
      return result.portfolio;
    });
    if (template?.label) {
      showToast(`Added ${template.label} section`);
    }
  }, [showToast]);
  const reorderPortfolioBlocks = useCallback((sourceId, destinationId) => {
    setPortfolio((current) => reorderBlocks(current, sourceId, destinationId));
  }, []);
  const deletePortfolioBlock = useCallback((blockId) => {
    setPortfolio((current) => deleteBlockById(current, blockId));
    setSelectedBlockId((current) => (current === blockId ? null : current));
  }, []);
  const updatePortfolioBlock = useCallback((blockId, data) => {
    setPortfolio((current) => ({ ...current, blocks: current.blocks.map((block) => block.id === blockId ? { ...block, data: typeof data === 'function' ? data(block.data) : data } : block) }));
  }, []);

  const changeTemplate = useCallback((templateId) => {
    setPortfolio((current) => updatePortfolioTemplate(current, templateId));
  }, []);
  const changeColorScheme = useCallback((schemeId) => {
    setPortfolio((current) => updatePortfolioColorScheme(current, schemeId));
  }, []);
  const changeColor = useCallback((colorKey, hexValue) => {
    setPortfolio((current) => updatePortfolioColor(current, colorKey, hexValue));
  }, []);
  const changeFontPairing = useCallback((pairingId) => {
    setPortfolio((current) => updatePortfolioFontPairing(current, pairingId));
  }, []);
  const changeFont = useCallback((role, fontId) => {
    setPortfolio((current) => updatePortfolioFont(current, role, fontId));
  }, []);
  const resetTheme = useCallback(() => {
    setPortfolio((current) => resetPortfolioTheme(current));
  }, []);
  const saveNow = useCallback(() => {
    if (!portfolioId || JSON.stringify(portfolio) === baseline.current) return;
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = null;
    return saveQueue.current.enqueue(portfolio, portfolioId).catch(() => {});
  }, [portfolio, portfolioId]);
  const savePortfolioTitle = useCallback(async (title) => {
    const current = latestPortfolio.current;
    const next = { ...current, title };
    if (title === current.title && JSON.stringify(current) === baseline.current) return;
    latestPortfolio.current = next;
    setPortfolio(next);
    if (!portfolioId) throw new Error('This portfolio is not ready to save yet.');
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = null;
    await saveQueue.current.enqueue(next, portfolioId);
  }, [portfolioId]);
  const copyPublicUrl = useCallback(async () => {
    if (!publicUrl) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard is unavailable');
      await navigator.clipboard.writeText(publicUrl);
      showToast('Public link copied');
    } catch {
      showToast(`Copy this public link: ${publicUrl}`, 8000);
    }
  }, [publicUrl, showToast]);
  const publishCurrentPortfolio = useCallback(async () => {
    if (!portfolioId || publishingRef.current) return;
    publishingRef.current = true;
    setPublishing(true);
    try {
      let attempts = 0;
      while (JSON.stringify(latestPortfolio.current) !== baseline.current) {
        if (attempts++ >= 10) throw new Error('Pause editing briefly and publish again.');
        if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
        autosaveTimer.current = null;
        await saveQueue.current.enqueue(latestPortfolio.current, portfolioId);
      }
      const result = await publishPortfolio(portfolioId);
      setPublicUrl(result.url);
      showToast('Portfolio published');
    } catch (error) {
      setSaveState('error');
      showToast(error?.message || 'Could not publish this portfolio.');
    } finally {
      publishingRef.current = false;
      setPublishing(false);
    }
  }, [portfolioId, showToast]);

  const selectedBlock = Array.isArray(portfolio.blocks)
    ? portfolio.blocks.find((block) => block?.id === selectedBlockId) ?? null
    : null;

  if (saveState === 'loading' || (!initialized.current && !loadError)) return <main className="editor-load-state" role="status" aria-live="polite"><span className="loading-spinner" aria-hidden="true" />Loading portfolio…</main>;
  if (loadError) return <main className="editor-load-state editor-load-error"><h1>Portfolio unavailable</h1><p role="alert">{loadError}</p><a href="/dashboard">Return to dashboard</a></main>;

  return <div className="editor-app" id="editor" data-save-state={saveState}>
    <EditorTopbar
      onToggleInsert={() => togglePanel('insert')}
      onOpenLibrary={openSectionLibrary}
      onToggleInspector={() => togglePanel('inspector')}
      onPreview={togglePreviewMode}
      onSave={saveNow}
      onCopyLink={copyPublicUrl}
      previewMode={previewMode}
      showInsert={isCompact ? mobilePanel === 'insert' : showInsert}
      showLibrary={isCompact ? mobilePanel === 'library' : showLibrary}
      showInspector={isCompact ? mobilePanel === 'inspector' : showInspector}
      onPublish={publishCurrentPortfolio}
      publishing={publishing}
      onUnpublish={async () => { try { await unpublishPortfolio(portfolioId); setPublicUrl(null); } catch { setSaveState('error'); } }}
      publicUrl={publicUrl}
      title={portfolio.title}
      onTitleSave={savePortfolioTitle}
      userName={user?.name || user?.email || ''}
      saveState={saveState}
    />
    <div className={`editor-workspace ${previewMode ? 'preview-mode' : ''}`} style={{ '--editor-columns': columns }}>
      {!previewMode && (isCompact ? mobilePanel === 'insert' : showInsert) && <InsertSidebar search={search} onSearch={setSearch} activeCategory={activeCategory} onCategoryChange={selectCategory} onAddElement={addSectionTemplate} open={mobilePanel === 'insert'} />}
      {!previewMode && (isCompact ? mobilePanel === 'library' : showLibrary) && <SectionLibrary search={search} onSearch={setSearch} activeCategory={activeCategory} selectedTemplate={selectedTemplate} onSelect={setSelectedTemplate} onAdd={addSectionTemplate} open={mobilePanel === 'library'} onClose={() => { setShowLibrary(false); setMobilePanel(null); }} searchInputRef={librarySearchRef} />}
      <div ref={canvasRef} className="canvas-slot">
        <EditorCanvas portfolio={portfolio} selectedBlockId={selectedBlockId} onBlockSelect={setSelectedBlockId} onReorderBlocks={reorderPortfolioBlocks} onDeleteBlock={deletePortfolioBlock} viewport={viewport} onViewportChange={setViewport} zoom={zoom} onZoomChange={setZoom} panMode={panMode} onPanModeChange={setPanMode} previewMode={previewMode} onPreview={togglePreviewMode} onFit={fitCanvas} />
      </div>
      {!previewMode && (isCompact ? mobilePanel === 'inspector' : showInspector) && (
        <PropertiesInspector
          open={mobilePanel === 'inspector'}
          onClose={() => { setShowInspector(false); setMobilePanel(null); }}
          theme={portfolio.theme}
          selectedBlock={selectedBlock}
          onTemplateChange={changeTemplate}
          onColorSchemeChange={changeColorScheme}
          onColorChange={changeColor}
          onFontPairingChange={changeFontPairing}
          onFontChange={changeFont}
          onResetTheme={resetTheme}
          onDeleteBlock={deletePortfolioBlock}
          onBlockChange={updatePortfolioBlock}
        />
      )}
    </div>
    {toastMessage && <div className="toast-message" role="status">{toastMessage}</div>}
  </div>;
}
