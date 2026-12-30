import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createCloudinarySignature } from '../src/controllers/upload.controller.js';

test('upload signature is time limited by its timestamp and never returns the storage secret', () => {
  const input = { cloudName: 'demo-cloud', apiKey: 'public-key', apiSecret: 'test-secret', uploadPreset: 'restricted-images' };
  const result = createCloudinarySignature(input, 1_800_000_000);
  const expected = createHash('sha1').update('folder=pagecraft&timestamp=1800000000&upload_preset=restricted-images' + input.apiSecret).digest('hex');
  assert.deepEqual(result, { cloudName: 'demo-cloud', apiKey: 'public-key', uploadPreset: 'restricted-images', folder: 'pagecraft', timestamp: 1_800_000_000, signature: expected });
  assert.equal(Object.hasOwn(result, 'apiSecret'), false);
  assert.equal(createCloudinarySignature({ ...input, apiSecret: '' }, 1_800_000_000), null);
});
