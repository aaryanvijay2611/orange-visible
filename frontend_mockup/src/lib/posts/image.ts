// Browser-side image validation and canvas compression to <= 1 MB and <= 1600 px.

const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_DIMENSION = 1600;
const MAX_COMPRESSED_BYTES = 1024 * 1024; // 1 MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Only PNG, JPEG, or WebP images are allowed.";
  }
  return null;
}

export interface CompressImageOptions {
  maxBytes?: number;
  maxDimension?: number;
}

/**
 * Compresses an image file in the browser so its longest side is <= maxDimension
 * (default 1600 px) and its size is <= maxBytes (default 1 MB).
 */
export async function compressImageInBrowser(
  file: File,
  options: CompressImageOptions = {}
): Promise<File> {
  const maxBytes = options.maxBytes ?? MAX_COMPRESSED_BYTES;
  const maxDimension = options.maxDimension ?? MAX_DIMENSION;

  const typeError = validateImageFile(file);
  if (typeError) {
    throw new Error(typeError);
  }

  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;
  const longestSide = Math.max(width, height);
  const scale = longestSide > maxDimension ? maxDimension / longestSide : 1;
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Could not process image in this browser.");
  }

  ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
  bitmap.close();

  const outputType = file.type === "image/png" ? "image/webp" : file.type;
  const extension = outputType === "image/webp" ? "webp" : "jpg";

  for (const quality of [0.85, 0.72, 0.58, 0.45]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outputType, quality)
    );
    if (blob && blob.size <= maxBytes) {
      return new File([blob], `upload.${extension}`, { type: outputType });
    }
  }

  const maxMb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
  throw new Error(
    `Image is still larger than ${maxMb} MB after compression. Try a smaller image.`
  );
}
