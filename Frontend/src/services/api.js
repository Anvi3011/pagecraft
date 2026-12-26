const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5059/api';
export const API_REQUEST_TIMEOUT_MS = 30_000;

/**
 * Common API request helper.
 * Pass { auth: true } to automatically attach the stored JWT as a Bearer token.
 */
export async function fetchFromAPI(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (options.auth) {
    const token = localStorage.getItem('token');
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const { signal: callerSignal, auth: _auth, ...fetchOptions } = options;
  const controller = new AbortController();
  let timedOut = false;
  const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, API_REQUEST_TIMEOUT_MS);
  const relayAbort = () => controller.abort(callerSignal?.reason);
  if (callerSignal?.aborted) relayAbort();
  else callerSignal?.addEventListener('abort', relayAbort, { once: true });
  let response;
  try {
    response = await fetch(url, { ...fetchOptions, signal: controller.signal, headers });
  } catch (error) {
    if (timedOut) throw new Error('The request took too long. Check your connection and try again.');
    throw error;
  } finally {
    clearTimeout(timeout);
    callerSignal?.removeEventListener('abort', relayAbort);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (options.auth && response.status === 401) {
      localStorage.removeItem('token');
      window.dispatchEvent(new Event('pagecraft:auth-expired'));
    }
    const error = new Error(data?.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

/**
 * Health check service
 */
export const checkHealth = () => fetchFromAPI('/health');

/**
 * Auth services
 */
export const registerUser = (payload) =>
  fetchFromAPI('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const loginUser = (payload) =>
  fetchFromAPI('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const getCurrentUser = () =>
  fetchFromAPI('/auth/me', {
    method: 'GET',
    auth: true,
  });

export const listPortfolios = () => fetchFromAPI('/portfolios', { auth: true });
export const loadPortfolio = (id) => fetchFromAPI(`/portfolios/${encodeURIComponent(id)}`, { auth: true });
export const savePortfolio = (page, id) => fetchFromAPI(id ? `/portfolios/${encodeURIComponent(id)}` : '/portfolios', {
  method: id ? 'PUT' : 'POST', auth: true, body: JSON.stringify({ page }),
});
export const publishPortfolio = (id) => fetchFromAPI(`/portfolios/${encodeURIComponent(id)}/publish`, { method: 'POST', auth: true });
export const unpublishPortfolio = (id) => fetchFromAPI(`/portfolios/${encodeURIComponent(id)}/unpublish`, { method: 'POST', auth: true });
export const getPublicPortfolio = (slug) => fetchFromAPI(`/public/${encodeURIComponent(slug)}`, { credentials: 'include' });
export const duplicatePortfolio = (id) => fetchFromAPI(`/portfolios/${encodeURIComponent(id)}/duplicate`, { method: 'POST', auth: true });
export const deletePortfolio = (id) => fetchFromAPI(`/portfolios/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true });

export const MAX_PORTFOLIO_IMAGE_BYTES = 5 * 1024 * 1024;
const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
export function validatePortfolioImage(file) {
  if (!file || !allowedImageTypes.has(file.type)) throw new Error('Choose a JPG, PNG, WebP or AVIF image.');
  if (file.size > MAX_PORTFOLIO_IMAGE_BYTES) throw new Error('Images must be 5 MB or smaller.');
  if (file.size === 0) throw new Error('This image file is empty.');
  return true;
}

export async function uploadPortfolioImage(file) {
  validatePortfolioImage(file);
  const { upload } = await fetchFromAPI('/uploads/signature', { method: 'POST', auth: true });
  if (!upload?.cloudName || !upload?.apiKey || !upload?.signature || !upload?.timestamp || !upload?.uploadPreset) throw new Error('Image upload is not configured correctly.');
  const form = new FormData();
  form.append('file', file);
  form.append('api_key', upload.apiKey);
  form.append('timestamp', String(upload.timestamp));
  form.append('signature', upload.signature);
  form.append('folder', upload.folder || 'pagecraft');
  form.append('upload_preset', upload.uploadPreset);
  let response;
  try { response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(upload.cloudName)}/image/upload`, { method: 'POST', body: form }); }
  catch { throw new Error('Could not reach the image storage service. Please try again.'); }
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.resource_type !== 'image' || !result?.secure_url) throw new Error('Image upload failed. Check the file and try again.');
  return { url: result.secure_url, publicId: result.public_id };
}

export default {
  fetchFromAPI,
  checkHealth,
  registerUser,
  loginUser,
  getCurrentUser,
};
