import { createHash } from 'node:crypto';

export function createCloudinarySignature({ cloudName, apiKey, apiSecret, uploadPreset }, timestamp = Math.floor(Date.now() / 1000)) {
  if (![cloudName, apiKey, apiSecret, uploadPreset].every((value) => typeof value === 'string' && value.trim())) return null;
  const folder = 'pagecraft';
  const signature = createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}&upload_preset=${uploadPreset}${apiSecret}`).digest('hex');
  return { cloudName, apiKey, uploadPreset, folder, timestamp, signature };
}

export function getUploadSignature(req, res) {
  const result = createCloudinarySignature({
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
    uploadPreset: process.env.CLOUDINARY_UPLOAD_PRESET,
  });
  if (!result) return res.status(503).json({ success: false, message: 'Image uploads are not configured yet.' });
  return res.json({ success: true, upload: result });
}
