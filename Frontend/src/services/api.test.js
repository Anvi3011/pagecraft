import { afterEach, describe, expect, it, vi } from 'vitest';
import { API_REQUEST_TIMEOUT_MS, fetchFromAPI, MAX_PORTFOLIO_IMAGE_BYTES, uploadPortfolioImage, validatePortfolioImage } from './api';

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); localStorage.removeItem('token'); });

describe('portfolio image uploads', () => {
  it('rejects unsupported and oversized files before making requests', async () => {
    const unsupported = new File(['x'], 'photo.svg', { type: 'image/svg+xml' });
    expect(() => validatePortfolioImage(unsupported)).toThrow(/JPG, PNG, WebP or AVIF/);
    const tooLarge = new File([new Uint8Array(MAX_PORTFOLIO_IMAGE_BYTES + 1)], 'large.png', { type: 'image/png' });
    expect(() => validatePortfolioImage(tooLarge)).toThrow(/5 MB or smaller/);
  });

  it('requests a private signed configuration and persists only the returned HTTPS image URL', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ success: true, upload: { cloudName: 'demo', apiKey: 'public-key', uploadPreset: 'restricted', folder: 'pagecraft', timestamp: 123, signature: 'signed-value' } }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ secure_url: 'https://res.cloudinary.com/demo/image/upload/photo.jpg', public_id: 'pagecraft/photo', resource_type: 'image' }) });
    vi.stubGlobal('fetch', fetchMock);
    localStorage.setItem('token', 'test-token');
    const file = new File(['image bytes'], 'photo.png', { type: 'image/png' });
    const uploaded = await uploadPortfolioImage(file);
    expect(fetchMock.mock.calls[0][0]).toContain('/uploads/signature');
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toMatch(/^Bearer /);
    expect(fetchMock.mock.calls[1][0]).toContain('/v1_1/demo/image/upload');
    expect(fetchMock.mock.calls[1][1].body.get('file')).toBe(file);
    expect(uploaded).toEqual({ url: 'https://res.cloudinary.com/demo/image/upload/photo.jpg', publicId: 'pagecraft/photo' });
    localStorage.removeItem('token');
  });

  it('rejects a stalled API request after the timeout so save UI can leave its pending state', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn((_url, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener('abort', () => reject(new Error('aborted')));
    })));
    const pending = fetchFromAPI('/health');
    const assertion = expect(pending).rejects.toThrow('The request took too long');
    await vi.advanceTimersByTimeAsync(API_REQUEST_TIMEOUT_MS);
    await assertion;
  });
});
