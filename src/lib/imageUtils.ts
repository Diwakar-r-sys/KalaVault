import { SCHEMA_LIMITS } from '../types';

/**
 * Compresses a user-selected image entirely in the browser so it fits safely
 * inside a single Firestore document on the free Spark plan (no Cloud Storage).
 */
export async function compressImageToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = objectUrl;
    });

    const maxWidths = [720, 560, 420];
    const qualities = [0.78, 0.65, 0.5];

    for (const maxW of maxWidths) {
      const scale = img.width > maxW ? maxW / img.width : 1;
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas is unavailable in this browser.');
      ctx.drawImage(img, 0, 0, width, height);

      for (const quality of qualities) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length <= SCHEMA_LIMITS.IMAGE_DATA_MAX) {
          return dataUrl;
        }
      }
    }

    throw new Error('Image is still too large. Please try a smaller image or paste an Image URL.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
