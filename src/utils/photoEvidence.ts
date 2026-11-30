const MAX_PHOTO_BYTES = 12 * 1024 * 1024;

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => (typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('That photo could not be read.')));
    reader.onerror = () => reject(new Error('That photo could not be read. Try another file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('That photo could not be opened.'));
    image.src = src;
  });
}

/**
 * Reads a photo chosen in the browser, shrinks it and encodes it as a JPEG data
 * URL so demo storage stays small. Falls back to the original data URL when the
 * canvas is unavailable.
 */
export async function photoFileToDataUrl(file: File, maxEdge = 960, quality = 0.72): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Choose a JPG, PNG or WebP photo.');
  if (file.size > MAX_PHOTO_BYTES) throw new Error('That photo is larger than 12 MB. Choose a smaller one.');

  const original = await readAsDataUrl(file);
  try {
    const image = await loadImage(original);
    const longestEdge = Math.max(image.naturalWidth, image.naturalHeight);
    if (!longestEdge) return original;
    const scale = Math.min(1, maxEdge / longestEdge);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) return original;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', quality);
  } catch {
    return original;
  }
}
