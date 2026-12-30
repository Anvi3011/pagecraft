import test from 'node:test';
import assert from 'node:assert/strict';
import { hasRecentVisitCookie, publicVisitCookieName, recordPublishedVisit } from '../src/controllers/portfolio.controller.js';

test('public portfolio reads atomically count published visits and select only public fields', async () => {
  let query;
  let selected;
  const expected = { title: 'Published page', theme: {}, blocks: [], visitCount: 4 };
  const model = {
    findOneAndUpdate(filter, update, options) {
      query = { filter, update, options };
      return { select(fields) { selected = fields; return Promise.resolve(expected); } };
    },
  };

  const result = await recordPublishedVisit(model, 'public-slug');
  assert.deepEqual(query.filter, { slug: 'public-slug', published: true });
  assert.deepEqual(query.update, { $inc: { visitCount: 1 } });
  assert.deepEqual(query.options, { returnDocument: 'after' });
  assert.equal(selected, 'title theme blocks publishedAt updatedAt');
  assert.equal(result, expected);
  assert.equal(Object.hasOwn(result, 'ownerId'), false);
});

test('a short lived anonymous visit cookie prevents immediate repeat counting without storing visitor details', () => {
  const name = publicVisitCookieName('public-slug');
  assert.match(name, /^pc_visit_[a-f\d]{16}$/);
  assert.equal(name.includes('public-slug'), false);
  assert.equal(hasRecentVisitCookie(`${name}=1; other=value`, 'public-slug'), true);
  assert.equal(hasRecentVisitCookie(`${name}=1`, 'another-slug'), false);
  assert.equal(hasRecentVisitCookie(undefined, 'public-slug'), false);
});
