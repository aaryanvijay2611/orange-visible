// Browser-side image validation (MIME + magic bytes) and canvas compression.

const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_DIMENSION = 1600;
const MAX_COMPRESSED_BYTES = 1024 * 1024; // 1 MB

export const MAX_RAW_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB raw upload ceiling
export const AVATAR_IMAGE_OPTIONS = {
  maxBytes: 512 * 1024, // 512 KB compressed target
  maxDimension: 512,
  cropSquare: true,
} as const;

export function validateImageFile(file: File): string | null {
  if (file.size <= 0) {
    return "The selected file is empty.";
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    return "Image file must be 15 MB or smaller.";
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Only PNG, JPEG, or WebP images are allowed.";
  }
  return null;
}

/** Verifies file header magic bytes so renamed non-image files are rejected. */
export async function validateImageMagicBytes(file: File): Promise<string | null> {
  try {
    const buffer = await file.slice(0, 12).arrayBuffer();
    const bytes = new Uint8Array(buffer);

    const isPng =
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a;

    const isJpeg =
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff;

    const isWebp =
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;

    if (!isPng && !isJpeg && !isWebp) {
      return "This file does not appear to be a valid PNG, JPEG, or WebP image.";
    }
    return null;
  } catch {
    return "Could not read the selected image file.";
  }
}

export interface CompressImageOptions {
  maxBytes?: number;
  maxDimension?: number;
  cropSquare?: boolean;
}

/**
 * Compresses an image file in the browser so its longest side is <= maxDimension
 * (default 1600 px) and its size is <= maxBytes (default 1 MB).
 * When cropSquare is true, extracts a centered 1:1 square before resizing.
 */
export async function compressImageInBrowser(
  file: File,
  options: CompressImageOptions = {}
): Promise<File> {
  const maxBytes = options.maxBytes ?? MAX_COMPRESSED_BYTES;
  const maxDimension = options.maxDimension ?? MAX_DIMENSION;
  const cropSquare = options.cropSquare ?? false;

  const fileError = validateImageFile(file);
  if (fileError) {
    throw new Error(fileError);
  }

  const magicError = await validateImageMagicBytes(file);
  if (magicError) {
    throw new Error(magicError);
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Could not decode this image. Please choose a valid PNG, JPEG, or WebP file.");
  }

  const { width, height } = bitmap;
  if (width <= 0 || height <= 0) {
    bitmap.close();
    throw new Error("This image has invalid dimensions.");
  }

  let sx = 0;
  let sy = 0;
  let sw = width;
  let sh = height;
  let targetWidth: number;
  let targetHeight: number;

  if (cropSquare) {
    const minSide = Math.min(width, height);
    sx = Math.floor((width - minSide) / 2);
    sy = Math.floor((height - minSide) / 2);
    sw = minSide;
    sh = minSide;
    const side = Math.max(1, Math.min(minSide, maxDimension));
    targetWidth = side;
    targetHeight = side;
  } else {
    const longestSide = Math.max(width, height);
    const scale = longestSide > maxDimension ? maxDimension / longestSide : 1;
    targetWidth = Math.max(1, Math.round(width * scale));
    targetHeight = Math.max(1, Math.round(height * scale));
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Could not process image in this browser.");
  }

  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
  bitmap.close();

  const outputType = file.type === "image/png" ? "image/webp" : file.type;

  for (const quality of [0.85, 0.72, 0.58, 0.45, 0.35]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outputType, quality)
    );
    if (blob && blob.size <= maxBytes) {
      const resolvedType = ALLOWED_IMAGE_TYPES.has(blob.type)
        ? blob.type
        : outputType;
      const resolvedExt =
        resolvedType === "image/png"
          ? "png"
          : resolvedType === "image/webp"
            ? "webp"
            : "jpg";
      return new File([blob], `upload.${resolvedExt}`, { type: resolvedType });
    }
  }

  const maxLabel =
    maxBytes < 1024 * 1024
      ? `${Math.round(maxBytes / 1024)} KB`
      : `${Math.round((maxBytes / (1024 * 1024)) * 10) / 10} MB`;
  throw new Error(
    `Image is still larger than ${maxLabel} after compression. Try a smaller image.`
  );
}
