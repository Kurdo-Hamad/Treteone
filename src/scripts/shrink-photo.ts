/**
 * Makes a phone photo smaller before it is sent (CLAUDE.md §8).
 *
 * Why: the quote endpoint has a small CPU allowance per request, and turning
 * files into an email costs CPU in proportion to their size. A 12-megapixel
 * nameplate photo is 3–5 MB; at 2400px on its long edge it is well under 1.5 MB
 * and every character on the plate is still legible. It also uploads faster on
 * a plant's phone signal, and drops the photo's hidden details, such as where
 * it was taken.
 *
 * An enhancement, never a gate: drawings, PDFs, PNGs, HEIC files and small
 * photos are left alone, and if anything goes wrong the original is sent.
 */

const LARGE_BYTES = 1024 * 1024;
const MAX_EDGE = 2400;
const QUALITY = 0.85;

export async function shrinkPhoto(file: File): Promise<File> {
  const isPhoto = file.type === 'image/jpeg' || file.type === 'image/webp';
  if (!isPhoto || file.size <= LARGE_BYTES || typeof createImageBitmap !== 'function') return file;

  try {
    // Applies the camera's rotation, which would otherwise be lost.
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d');
    if (!context) return file;

    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', QUALITY);
    });
    if (!blob || blob.type !== 'image/jpeg' || blob.size >= file.size) return file;

    const name = file.name.replace(/\.(jpe?g|webp)$/i, '');
    return new File([blob], `${name}.jpg`, { type: 'image/jpeg' });
  } catch {
    return file;
  }
}
