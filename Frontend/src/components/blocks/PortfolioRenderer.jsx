import BlockRenderer from './BlockRenderer.jsx';
import { resolvePortfolioTheme } from '../editor/portfolioThemeState.js';

export default function PortfolioRenderer({ portfolio, width = 1120, zoom = 1, BlockWrapper, shouldWrapBlock }) {
  const safePortfolio = portfolio && typeof portfolio === 'object' && !Array.isArray(portfolio) ? portfolio : {};
  const blocks = Array.isArray(safePortfolio.blocks) ? safePortfolio.blocks : [];
  const resolvedTheme = resolvePortfolioTheme(safePortfolio.theme);
  const { colors, fonts } = resolvedTheme;
  const safeWidth = Number.isFinite(width) && width > 0 ? width : 1120;
  const safeZoom = Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
  const viewportSize = safeWidth <= 520 ? 'compact' : safeWidth <= 840 ? 'medium' : 'wide';
  const keyOccurrences = new Map();

  const pageStyle = {
    width: safeWidth,
    fontFamily: fonts.bodyStack,
    '--page-zoom': safeZoom,
    '--portfolio-accent': colors.accent,
    '--portfolio-accent-contrast': colors.accentContrast,
    '--portfolio-accent-soft': colors.accentSoft,
    '--portfolio-background': colors.background,
    '--portfolio-surface': colors.surface,
    '--portfolio-text': colors.text,
    '--portfolio-muted': colors.muted,
    '--portfolio-border': colors.border,
    '--portfolio-font-heading': fonts.headingStack,
    '--portfolio-font-body': fonts.bodyStack,
  };

  return <div className="canvas-stage" style={{ width: `${safeWidth * safeZoom}px`, minHeight: `${1500 * safeZoom}px` }}>
    <main
      className="portfolio-page"
      data-template={resolvedTheme.template}
      data-theme-mode={resolvedTheme.isDark ? 'dark' : 'light'}
      data-size={viewportSize}
      aria-label={typeof safePortfolio.title === 'string' ? safePortfolio.title : 'Portfolio preview'}
      style={pageStyle}
    >
      {blocks.length > 0
        ? blocks.map((block, index) => {
          const baseKey = block && typeof block.id === 'string' ? `block-${block.id}` : `malformed-block-${index}`;
          const occurrence = keyOccurrences.get(baseKey) ?? 0;
          keyOccurrences.set(baseKey, occurrence + 1);
          const key = occurrence === 0 ? baseKey : `${baseKey}-${occurrence}`;
          if (BlockWrapper && shouldWrapBlock?.(block, index)) {
            return <BlockWrapper key={key} block={block} index={index}><BlockRenderer block={block} /></BlockWrapper>;
          }
          return <BlockRenderer key={key} block={block} />;
        })
        : <p className="portfolio-empty" role="status">This portfolio has no sections yet.</p>}
    </main>
  </div>;
}
