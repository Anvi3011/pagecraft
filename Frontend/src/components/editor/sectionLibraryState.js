import { createPortfolioBlock } from './portfolioBlockState.js';

export function addTemplateBlock(portfolio, template, options) {
  if (!portfolio || typeof portfolio !== 'object' || !template || typeof template !== 'object') {
    return { portfolio, addedBlock: null, selectedBlockId: null };
  }

  const blocks = Array.isArray(portfolio.blocks) ? portfolio.blocks : [];
  const block = createPortfolioBlock(template.type, {
    ...options,
    existingBlocks: blocks,
    templateId: template.id,
    templateData: template.defaults,
  });
  if (!block) return { portfolio, addedBlock: null, selectedBlockId: null };
  if (blocks.some((entry) => entry?.id === block.id)) return { portfolio, addedBlock: null, selectedBlockId: null };
  const nextPortfolio = { ...portfolio, blocks: [...blocks, block] };
  return { portfolio: nextPortfolio, addedBlock: block, selectedBlockId: block.id };
}
