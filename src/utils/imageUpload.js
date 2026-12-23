// Image upload helpers for the admin panel.
// Staff can pick or drop a photo in any image field; the file is resized and
// compressed in the browser so it can be stored in localStorage with the rest
// of the editable content.

export const MAX_IMAGE_FILE_BYTES = 20 * 1024 * 1024; // 20 MB source limit
export const MAX_IMAGE_DIMENSION = 1280; // longest side after resizing
const IMAGE_QUALITY = 0.8;
const MAX_DATA_URL_LENGTH = 2_000_000; // keep saved content well inside localStorage quota

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('read'));
    reader.readAsDataURL(file);
  });
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('read'));
    };
    image.src = objectUrl;
  });
}

const isImageFile = (file) =>
  (typeof file.type === 'string' && file.type.startsWith('image/')) ||
  /\.(jpe?g|png|webp|gif|avif|bmp|svg)$/i.test(file.name || '');

// Convert a chosen / dropped image file into a compact data URL.
// Rejects with Error('type' | 'size' | 'tooBig' | 'read') so the UI can show
// a translated message.
export async function fileToImageDataUrl(file) {
  if (!file || !isImageFile(file)) throw new Error('type');
  if (file.size > MAX_IMAGE_FILE_BYTES) throw new Error('size');

  // Keep GIF animations and SVG vectors as they are (drawing them on a canvas
  // would flatten an animation or rasterise a vector).
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') {
    const raw = await readAsDataUrl(file);
    if (raw.length > MAX_DATA_URL_LENGTH) throw new Error('tooBig');
    return raw;
  }

  const image = await loadImage(file);
  const sourceWidth = image.naturalWidth || image.width;
  const sourceHeight = image.naturalHeight || image.height;
  if (!sourceWidth || !sourceHeight) throw new Error('read');

  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(sourceWidth, sourceHeight));
  const width = Math.max(1, Math.round(sourceWidth * scale));
  const height = Math.max(1, Math.round(sourceHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return readAsDataUrl(file);
  ctx.drawImage(image, 0, 0, width, height);

  // WebP keeps transparency and compresses photos well; fall back to JPEG on
  // browsers that cannot encode WebP from a canvas.
  let dataUrl = canvas.toDataURL('image/webp', IMAGE_QUALITY);
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = canvas.toDataURL('image/jpeg', IMAGE_QUALITY);
  }
  if (dataUrl.length > MAX_DATA_URL_LENGTH) throw new Error('tooBig');
  return dataUrl;
}
