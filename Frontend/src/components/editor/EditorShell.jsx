import { useCallback, useEffect, useRef, useState } from 'react';
import EditorCanvas from './EditorCanvas.jsx';
import EditorTopbar from './EditorTopbar.jsx';
import InsertSidebar from './InsertSidebar.jsx';
import PropertiesInspector from './PropertiesInspector.jsx';
import SectionLibrary from './SectionLibrary.jsx';
import { samplePortfolio } from './editorSampleData.js';
import { clonePortfolio, deleteBlockById, reorderBlocks, supportedBlockTypes } from './portfolioBlockState.js';
import { addTemplateBlock } from './sectionLibraryState.js';
import {
  resetPortfolioTheme,
  updatePortfolioColor,
  updatePortfolioColorScheme,
  updatePortfolioFont,
  updatePortfolioFontPairing,
  updatePortfolioTemplate,
} from './portfolioThemeState.js';

export default function EditorShell() {
  // This remains local-only until a later phase connects persistence.
  const [portfolio, setPortfolio] = useState(() => clonePortfolio(samplePortfolio));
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
  const pendingBlockSelection = useRef(false);
  const editorZoomRef = useRef(.52);
  const toastTimerRef = useRef(null);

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

  const showToast = useCallback((message) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2200);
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
    pendingBlockSelection.current = true;
    setPortfolio((current) => addTemplateBlock(current, template).portfolio);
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

  const selectedBlock = Array.isArray(portfolio.blocks)
    ? portfolio.blocks.find((block) => block?.id === selectedBlockId) ?? null
    : null;

  return <div className="editor-app" id="editor">
    <EditorTopbar
      onToggleInsert={() => togglePanel('insert')}
      onOpenLibrary={openSectionLibrary}
      onToggleInspector={() => togglePanel('inspector')}
      onPreview={togglePreviewMode}
      previewMode={previewMode}
      showInspector={isCompact ? mobilePanel === 'inspector' : showInspector}
    />
    <div className={`editor-workspace ${previewMode ? 'preview-mode' : ''}`} style={{ '--editor-columns': columns }}>
      {!previewMode && (isCompact ? mobilePanel === 'insert' : showInsert) && <InsertSidebar search={search} onSearch={setSearch} activeCategory={activeCategory} onCategoryChange={selectCategory} onAddElement={addSectionTemplate} open={mobilePanel === 'insert'} />}
      {!previewMode && (isCompact ? mobilePanel === 'library' : showLibrary) && <SectionLibrary search={search} activeCategory={activeCategory} selectedTemplate={selectedTemplate} onSelect={setSelectedTemplate} onAdd={addSectionTemplate} open={mobilePanel === 'library'} onClose={() => { setShowLibrary(false); setMobilePanel(null); }} />}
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
        />
      )}
    </div>
    {toastMessage && <div className="toast-message" role="status">{toastMessage}</div>}
  </div>;
}
