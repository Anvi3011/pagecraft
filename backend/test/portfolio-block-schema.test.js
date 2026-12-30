import test from 'node:test';
import assert from 'node:assert/strict';
import Portfolio from '../src/models/Portfolio.js';

test('Portfolio persists contact and footer as distinct ordered block types', async () => {
  const portfolio = new Portfolio({
    ownerId: '507f1f77bcf86cd799439011',
    title: 'Pagecraft schema test',
    blocks: [
      { id: 'contact-1', type: 'contact', data: { title: 'Contact me', email: 'a@example.com' } },
      { id: 'footer-1', type: 'footer', data: { brand: 'A Studio', socialLinks: [{ id: 'link-1', label: 'Profile', url: 'https://example.com' }] } },
    ],
  });
  await portfolio.validate();
  assert.deepEqual(portfolio.blocks.map((block) => [block.id, block.type]), [['contact-1', 'contact'], ['footer-1', 'footer']]);

  const invalid = new Portfolio({ ownerId: '507f1f77bcf86cd799439011', title: 'Invalid block', blocks: [{ id: 'bad', type: 'contact-footer', data: {} }] });
  await assert.rejects(invalid.validate());
});
