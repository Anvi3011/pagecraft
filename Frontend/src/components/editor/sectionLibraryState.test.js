import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sectionTemplates } from './editorSampleData.js';
import { addTemplateBlock } from './sectionLibraryState.js';

const supportedTypes = ['header', 'about', 'skills', 'projects', 'experience', 'contact', 'footer'];

describe('addTemplateBlock', () => {
  it('adds every supported template type in click order with a unique selected block', () => {
    const templates = supportedTypes.map((type) => sectionTemplates.find((template) => template.type === type));
    const original = { id: 'test', theme: { colors: { accent: '#1688e8' } }, blocks: [] };
    let current = original;

    templates.forEach((template, index) => {
      const result = addTemplateBlock(current, template, { createId: () => `new-${index}` });
      assert.equal(result.addedBlock.type, template.type);
      assert.equal(result.addedBlock.id, `new-${index}`);
      assert.equal(result.addedBlock.data.templateId, template.id);
      for (const [key, value] of Object.entries(template.defaults || {})) assert.deepEqual(result.addedBlock.data[key], value);
      assert.equal(result.selectedBlockId, `new-${index}`);
      assert.strictEqual(result.addedBlock, result.portfolio.blocks.at(-1));
      current = result.portfolio;
    });

    assert.deepEqual(current.blocks.map((block) => block.type), supportedTypes);
    assert.equal(new Set(current.blocks.map((block) => block.id)).size, supportedTypes.length);
    assert.strictEqual(current.theme, original.theme);
    assert.deepEqual(original.blocks, []);
  });

  it('keeps different same-type templates distinct while preserving prior blocks', () => {
    const originalBlock = { id: 'old-header', type: 'header', data: { name: 'Saved name' } };
    const original = { blocks: [originalBlock], theme: { template: 'minimal' } };
    const studio = addTemplateBlock(original, sectionTemplates.find((template) => template.id === 'nav-dark'), { createId: () => 'studio-header' });
    const minimal = addTemplateBlock(studio.portfolio, sectionTemplates.find((template) => template.id === 'nav-light'), { createId: () => 'minimal-header' });
    assert.equal(studio.addedBlock.data.templateId, 'nav-dark');
    assert.equal(minimal.addedBlock.data.templateId, 'nav-light');
    assert.equal(studio.addedBlock.data.name, 'Your studio');
    assert.equal(minimal.addedBlock.data.name, 'Your name');
    assert.strictEqual(minimal.portfolio.blocks[0], originalBlock);
    assert.equal(minimal.portfolio.blocks[1].id, 'studio-header');
    assert.equal(minimal.portfolio.blocks[2].id, 'minimal-header');
    assert.strictEqual(minimal.portfolio.theme, original.theme);
  });

  it('rejects templates with unsupported types without changing the portfolio', () => {
    const portfolio = { blocks: [] };
    const result = addTemplateBlock(portfolio, { id: 'future', type: 'future-widget' });

    assert.strictEqual(result.portfolio, portfolio);
    assert.equal(result.addedBlock, null);
    assert.equal(result.selectedBlockId, null);
  });
});
