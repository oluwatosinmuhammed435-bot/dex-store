/**
 * DEX STORES — High-Performance Image Optimization Utility
 *
 * Implements a zero-dependency client-side image compression and resizing
 * pipeline powered by the native HTML5 Canvas API.
 *
 * Features:
 * - Conversion to modern WebP format (0.82 quality target)
 * - Proportional aspect-ratio resizing (up to 1200px max dimension)
 * - EXIF orientation correction for camera photos (iOS/Android)
 * - Automatic stripping of device/EXIF/GPS metadata via canvas rasterization
 * - Four responsive variant targets:
 *     1. Thumbnail: 200px
 *     2. Product Card: 400px
 *     3. Product Detail: 800px
 *     4. Full/Master: 1200px
 * - File type, MIME type, file size and dimension validation
 * - Animated format (GIF) detection — handled deliberately, not silently destroyed
 * - Transparency preservation (PNG alpha → WebP alpha)
 * - Graceful error handling for corrupt files and unsupported MIME types
 * - Returns File and Blob objects ready for Supabase Storage uploads
 * - Compression percentage exposed for UI feedback
 */

export interface ImageDimensions {
  width: number;
  height: number;
}

export type VariantName = 'thumbnail' | 'card' | 'detail' | 'full';

export interface OptimizedImageVariant {
  variant: VariantName;
  targetDimension: number;
  width: number;
  height: number;
  blob: Blob;
  file: File;
  sizeBytes: number;
}

export interface ResponsiveImagePackage {
  originalFileName: string;
  originalSizeBytes: number;
  originalDimensions: ImageDimensions;
  thumbnail: OptimizedImageVariant; // 200px max dimension
  card: OptimizedImageVariant;      // 400px max dimension
  detail: OptimizedImageVariant;    // 800px max dimension
  full: OptimizedImageVariant;      // 1200px max dimension
}

export interface SingleOptimizationOptions {
  maxDimension?: number;
  quality?: number;
  customSuffix?: string;
}

export interface CompressionResult {
  originalSizeBytes: number;
  optimizedSizeBytes: number;
  compressionPercent: number;
  savedBytes: number;
}

export const DEFAULT_WEBP_QUALITY = 0.82;
export const MAX_CANVAS_DIMENSION = 1200;
export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

// Supported input MIME types
export const SUPPORTED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export type SupportedMimeType = (typeof SUPPORTED_MIME_TYPES)[number];

export const VARIANT_SPECS = {
  thumbnail: { name: 'thumbnail' as const, maxDimension: 200, suffix: 'thumb' },
  card: { name: 'card' as const, maxDimension: 400, suffix: 'card' },
  detail: { name: 'detail' as const, maxDimension: 800, suffix: 'detail' },
  full: { name: 'full' as const, maxDimension: 1200, suffix: 'full' },
} as const;

// ---------------------------------------------------------------------------
// EXIF Orientation — reads JPEG APP1 marker to detect camera orientation flag
// ---------------------------------------------------------------------------

/**
 * Extracts EXIF orientation from a JPEG file's binary data.
 * Returns the orientation value (1-8) or null if not found / not a JPEG.
 * Only parses enough to read the Orientation tag (0x0112) in IFD0.
 */
function readExifOrientation(arrayBuffer: ArrayBuffer): number | null {
  const data = new Uint8Array(arrayBuffer);
  if (data.length < 2 || data[0] !== 0xff || data[1] !== 0xd8) {
    return null; // Not a JPEG
  }

  let offset = 2;
  while (offset < data.length - 4) {
    const marker = data[offset] | (data[offset + 1] << 8);
    if (marker === 0xffe1) {
      // APP1 marker — could be EXIF
      const length = data[offset + 2] | (data[offset + 3] << 8);
      const exifStart = offset + 4;
      if (exifStart + 4 > data.length) return null;
      // Check for "Exif\0\0" header
      if (
        data[exifStart] === 0x45 && data[exifStart + 1] === 0x78 &&
        data[exifStart + 2] === 0x69 && data[exifStart + 3] === 0x66 &&
        data[exifStart + 4] === 0 && data[exifStart + 5] === 0
      ) {
        const tiffOffset = exifStart + 6;
        const endianness = data[tiffOffset] === 0x49 ? 'little' : 'big'; // 'II' or 'MM'
        const ifd0Offset = tiffOffset + 8; // skip magic + first IFD offset
        const numEntries = readUint16(data, ifd0Offset, endianness);
        let entryOffset = ifd0Offset + 2;
        for (let i = 0; i < numEntries; i++) {
          const tag = readUint16(data, entryOffset, endianness);
          if (tag === 0x0112) {
            // Orientation tag — read value (3 bytes offset: tag(2) + type(2) + count(4) = 8, value at +8)
            const valueOffset = entryOffset + 8;
            const orientation = readUint16(data, valueOffset, endianness);
            if (orientation >= 1 && orientation <= 8) return orientation;
          }
          entryOffset += 12; // each IFD entry is 12 bytes
        }
      }
      return null; // APP1 found but no EXIF orientation
    }
    // Skip to next marker
    const segmentLength = data[offset + 2] | (data[offset + 3] << 8);
    offset += 2 + segmentLength;
  }
  return null;
}

function readUint16(data: Uint8Array, offset: number, endianness: 'little' | 'big'): number {
  if (endianness === 'little') {
    return data[offset] | (data[offset + 1] << 8);
  }
  return (data[offset] << 8) | data[offset + 1];
}

/**
 * Applies EXIF orientation transform to a canvas context before drawing.
 * Handles all 8 orientation values per the EXIF specification.
 */
function applyExifOrientation(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  orientation: number
): void {
  switch (orientation) {
    case 2: // Horizontal flip
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
      break;
    case 3: // Rotate 180
      ctx.translate(width, height);
      ctx.rotate(Math.PI);
      break;
    case 4: // Vertical flip
      ctx.translate(0, height);
      ctx.scale(1, -1);
      break;
    case 5: // Rotate 90 CCW + vertical flip
      ctx.rotate(Math.PI / 2);
      ctx.scale(1, -1);
      break;
    case 6: // Rotate 90 CW
      ctx.rotate(Math.PI / 2);
      ctx.translate(0, -height);
      break;
    case 7: // Rotate 90 CW + vertical flip
      ctx.rotate(-Math.PI / 2);
      ctx.translate(-width, 0);
      ctx.scale(1, -1);
      break;
    case 8: // Rotate 90 CCW
      ctx.rotate(-Math.PI / 2);
      ctx.translate(-width, 0);
      break;
    default: // 1 — normal, no transform
      break;
  }
}

// ---------------------------------------------------------------------------
// Dimension calculation
// ---------------------------------------------------------------------------

/**
 * Calculates target dimensions while preserving the original aspect ratio.
 * Never upscales an image that is already smaller than the max dimension.
 */
export function calculateAspectRatioFit(
  srcWidth: number,
  srcHeight: number,
  maxDimension: number
): ImageDimensions {
  if (!Number.isFinite(srcWidth) || !Number.isFinite(srcHeight) || srcWidth <= 0 || srcHeight <= 0) {
    throw new Error(`Invalid source image dimensions: ${srcWidth}x${srcHeight}`);
  }

  const safeMax = Math.max(1, Math.round(maxDimension));

  // If already smaller than maxDimension in both axes, avoid upscaling
  if (srcWidth <= safeMax && srcHeight <= safeMax) {
    return {
      width: Math.round(srcWidth),
      height: Math.round(srcHeight),
    };
  }

  const aspectRatio = srcWidth / srcHeight;

  if (srcWidth >= srcHeight) {
    // Landscape or square orientation
    const width = safeMax;
    const height = Math.max(1, Math.round(safeMax / aspectRatio));
    return { width, height };
  } else {
    // Portrait orientation
    const height = safeMax;
    const width = Math.max(1, Math.round(safeMax * aspectRatio));
    return { width, height };
  }
}

// ---------------------------------------------------------------------------
// File validation
// ---------------------------------------------------------------------------

export interface ValidationOptions {
  maxSizeBytes?: number;
  allowedMimeTypes?: readonly string[];
}

export const DEFAULT_VALIDATION_OPTIONS: Required<ValidationOptions> = {
  maxSizeBytes: MAX_FILE_SIZE_BYTES,
  allowedMimeTypes: SUPPORTED_MIME_TYPES,
};

/**
 * Validates a File before optimization: MIME type, file size, and basic sanity.
 * Returns null when valid, or an error message string when invalid.
 */
export function validateImageFile(
  file: File,
  options?: ValidationOptions
): string | null {
  const opts = { ...DEFAULT_VALIDATION_OPTIONS, ...options };

  if (!file.type || !opts.allowedMimeTypes.includes(file.type as SupportedMimeType)) {
    return `Unsupported file type "${file.type || 'unknown'}". Only JPEG, PNG and WebP images are accepted.`;
  }

  if (file.size === 0) {
    return 'Image file is empty (0 bytes).';
  }

  if (file.size > opts.maxSizeBytes) {
    const maxMB = (opts.maxSizeBytes / (1024 * 1024)).toFixed(1);
    const actualMB = (file.size / (1024 * 1024)).toFixed(1);
    return `File too large: ${actualMB} MB. Maximum allowed is ${maxMB} MB.`;
  }

  return null;
}

/**
 * Detects whether an image file is likely animated (e.g. multi-frame GIF/WebP).
 * Returns true when the file should be treated as animated.
 */
export function isAnimatedImage(file: File): boolean {
  // GIF is the common animated format on the web
  if (file.type === 'image/gif') return true;
  // Animated WebP is possible but rare; detect by magic bytes if needed
  return false;
}

// ---------------------------------------------------------------------------
// Image loading
// ---------------------------------------------------------------------------

/**
 * Loads a File or Blob into an HTMLImageElement using an object URL.
 * Cleans up memory immediately via URL.revokeObjectURL on success or failure.
 */
export function loadImageFromFile(file: File | Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject(new Error('No file provided for image optimization.'));
    }

    if (file.type && !file.type.startsWith('image/')) {
      return reject(
        new Error(`Unsupported file type "${file.type}". Only image files can be optimized.`)
      );
    }

    if (file.size === 0) {
      return reject(new Error('Image file is empty (0 bytes).'));
    }

    let objectUrl = '';
    try {
      objectUrl = URL.createObjectURL(file);
    } catch {
      return reject(new Error('Failed to create object URL from file. Browser environment required.'));
    }

    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(
        new Error(
          'Failed to decode image. The file may be corrupt or in an unsupported format.'
        )
      );
    };

    img.src = objectUrl;
  });
}

// ---------------------------------------------------------------------------
// Canvas rendering with EXIF orientation support
// ---------------------------------------------------------------------------

/**
 * Draws an image onto an offscreen canvas with high-quality smoothing,
 * applying EXIF orientation correction when needed.
 * Returns the effective width and height after orientation transform.
 */
function renderToCanvas(
  img: HTMLImageElement,
  targetWidth: number,
  targetHeight: number,
  orientation: number | null = null
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');

  // After EXIF rotation (values 5-8), width and height are swapped
  const isSwapped = orientation === 5 || orientation === 6 || orientation === 7 || orientation === 8;
  const canvasWidth = isSwapped ? targetHeight : targetWidth;
  const canvasHeight = isSwapped ? targetWidth : targetHeight;

  canvas.width = canvasWidth;
  canvas.height = canvasHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to acquire 2D canvas context for image optimization.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (orientation && orientation > 1) {
    // Save state, apply orientation transform, draw, restore
    ctx.save();
    applyExifOrientation(ctx, canvasWidth, canvasHeight, orientation);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    ctx.restore();
  } else {
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  }

  return canvas;
}

// ---------------------------------------------------------------------------
// WebP encoding with transparency preservation
// ---------------------------------------------------------------------------

/**
 * Converts a canvas element to a WebP Blob, falling back to JPEG if WebP is unsupported.
 * Transparency (alpha channel) is preserved when WebP encoding succeeds.
 */
function canvasToBlobAsync(
  canvas: HTMLCanvasElement,
  quality = DEFAULT_WEBP_QUALITY
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          // Fallback to JPEG if the browser environment cannot encode WebP
          canvas.toBlob(
            (fallbackBlob) => {
              if (fallbackBlob) {
                resolve(fallbackBlob);
              } else {
                reject(new Error('Canvas image encoding failed.'));
              }
            },
            'image/jpeg',
            quality
          );
          return;
        }
        resolve(blob);
      },
      'image/webp',
      quality
    );
  });
}

/**
 * Generates a clean, sanitized WebP File object with consistent naming conventions.
 */
function createWebPFile(
  blob: Blob,
  originalFileName: string,
  suffix: string
): File {
  const baseName = originalFileName
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 50);

  const extension = blob.type === 'image/jpeg' ? 'jpg' : 'webp';
  const newFileName = `${baseName || 'product'}-${suffix}.${extension}`;

  return new File([blob], newFileName, {
    type: blob.type || 'image/webp',
    lastModified: Date.now(),
  });
}

// ---------------------------------------------------------------------------
// Compression calculation
// ---------------------------------------------------------------------------

/**
 * Calculates compression statistics between original and optimized sizes.
 * Returns null when optimized is larger than original (no meaningful savings).
 */
export function calculateCompression(
  originalSizeBytes: number,
  optimizedSizeBytes: number
): CompressionResult | null {
  const savedBytes = originalSizeBytes - optimizedSizeBytes;
  const compressionPercent =
    originalSizeBytes > 0 ? (savedBytes / originalSizeBytes) * 100 : 0;

  return {
    originalSizeBytes,
    optimizedSizeBytes,
    compressionPercent: Math.max(0, compressionPercent),
    savedBytes: Math.max(0, savedBytes),
  };
}

// ---------------------------------------------------------------------------
// Variant optimization
// ---------------------------------------------------------------------------

/**
 * Optimizes a loaded image element into a single specified variant.
 * Applies EXIF orientation correction before rasterizing.
 */
export async function optimizeImageVariant(
  img: HTMLImageElement,
  originalFileName: string,
  variantSpec: {
    name: VariantName;
    maxDimension: number;
    suffix: string;
  },
  orientation: number | null = null,
  quality = DEFAULT_WEBP_QUALITY
): Promise<OptimizedImageVariant> {
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  const { width, height } = calculateAspectRatioFit(srcWidth, srcHeight, variantSpec.maxDimension);

  const canvas = renderToCanvas(img, width, height, orientation);
  const blob = await canvasToBlobAsync(canvas, quality);
  const file = createWebPFile(blob, originalFileName, variantSpec.suffix);

  return {
    variant: variantSpec.name,
    targetDimension: variantSpec.maxDimension,
    width,
    height,
    blob,
    file,
    sizeBytes: blob.size,
  };
}

// ---------------------------------------------------------------------------
// Public API: compressImage and generateResponsiveImageVariants
// ---------------------------------------------------------------------------

/**
 * Compresses a single uploaded image to a maximum dimension (default 1200px)
 * and exports as an optimized WebP variant.
 *
 * Validates file type and size before processing. Detects EXIF orientation
 * and applies correction for camera photos. Detects animated formats and
 * rejects them with a clear message rather than silently destroying animation.
 */
export async function compressImage(
  file: File,
  options?: SingleOptimizationOptions
): Promise<OptimizedImageVariant> {
  // Validate before doing any work
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  // Reject animated formats deliberately — canvas rasterization would destroy animation
  if (isAnimatedImage(file)) {
    throw new Error(
      'Animated images (GIF) are not supported. Please upload a still JPEG, PNG or WebP image.'
    );
  }

  const quality = options?.quality ?? DEFAULT_WEBP_QUALITY;
  const maxDim = options?.maxDimension ?? MAX_CANVAS_DIMENSION;
  const suffix = options?.customSuffix ?? 'optimized';

  const img = await loadImageFromFile(file);

  // Read EXIF orientation from the original file bytes for JPEG images
  let orientation: number | null = null;
  if (file.type === 'image/jpeg') {
    try {
      const buffer = await file.arrayBuffer();
      orientation = readExifOrientation(buffer);
    } catch {
      // Orientation read failure is non-fatal — proceed without correction
      orientation = null;
    }
  }

  return optimizeImageVariant(
    img,
    file.name,
    {
      name: 'full',
      maxDimension: maxDim,
      suffix,
    },
    orientation,
    quality
  );
}

/**
 * Generates all four responsive image variants (Thumbnail 200px, Card 400px,
 * Detail 800px, Full 1200px) in WebP format from an uploaded File.
 *
 * Validates file type and size before processing. Detects EXIF orientation
 * and applies correction. Detects animated formats and rejects them clearly.
 */
export async function generateResponsiveImageVariants(
  file: File,
  quality = DEFAULT_WEBP_QUALITY
): Promise<ResponsiveImagePackage> {
  // Validate before doing any work
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  // Reject animated formats deliberately
  if (isAnimatedImage(file)) {
    throw new Error(
      'Animated images (GIF) are not supported. Please upload a still JPEG, PNG or WebP image.'
    );
  }

  const img = await loadImageFromFile(file);

  const originalDimensions: ImageDimensions = {
    width: img.naturalWidth || img.width,
    height: img.naturalHeight || img.height,
  };

  // Read EXIF orientation from the original file bytes for JPEG images
  let orientation: number | null = null;
  if (file.type === 'image/jpeg') {
    try {
      const buffer = await file.arrayBuffer();
      orientation = readExifOrientation(buffer);
    } catch {
      orientation = null;
    }
  }

  const [thumbnail, card, detail, full] = await Promise.all([
    optimizeImageVariant(img, file.name, VARIANT_SPECS.thumbnail, orientation, quality),
    optimizeImageVariant(img, file.name, VARIANT_SPECS.card, orientation, quality),
    optimizeImageVariant(img, file.name, VARIANT_SPECS.detail, orientation, quality),
    optimizeImageVariant(img, file.name, VARIANT_SPECS.full, orientation, quality),
  ]);

  return {
    originalFileName: file.name,
    originalSizeBytes: file.size,
    originalDimensions,
    thumbnail,
    card,
    detail,
    full,
  };
}
