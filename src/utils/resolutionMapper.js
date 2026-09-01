/**
 * Resolution Mapper — maps captured photo dimensions to Tensor.art-compatible
 * target dimensions (always multiples of 8) while preserving aspect ratio.
 *
 * Tensor.art / Stable Diffusion require widths and heights divisible by 8.
 * This utility takes the raw captured pixel dimensions and returns the closest
 * high-quality landscape or portrait resolution that satisfies that constraint.
 */

// ---------------------------------------------------------------------------
// Supported resolution tiers — ordered from highest quality downward.
// Each entry: { w, h } where both are multiples of 8.
// ---------------------------------------------------------------------------

const LANDSCAPE_TIERS = [
  { w: 1024, h: 576 },  // 16:9  — 1K landscape
  { w: 1024, h: 768 },  // 4:3   — 1K landscape
  { w: 1024, h: 640 },  // 8:5   — 1K landscape
  { w: 896,  h: 504 },  // 16:9  — slightly smaller
  { w: 896,  h: 672 },  // 4:3
  { w: 768,  h: 432 },  // 16:9  — compact
  { w: 768,  h: 512 },  // 3:2
];

const PORTRAIT_TIERS = [
  { w: 576,  h: 1024 }, // 9:16  — 1K portrait
  { w: 768,  h: 1024 }, // 3:4   — 1K portrait
  { w: 640,  h: 1024 }, // 5:8   — 1K portrait
  { w: 504,  h: 896 },  // 9:16  — slightly smaller
  { w: 672,  h: 896 },  // 3:4
  { w: 432,  h: 768 },  // 9:16  — compact
  { w: 512,  h: 768 },  // 2:3
];

const SQUARE_TIERS = [
  { w: 1024, h: 1024 },
  { w: 768,  h: 768 },
  { w: 512,  h: 512 },
];

// ---------------------------------------------------------------------------
// roundTo8 — snap any number to the nearest multiple of 8
// ---------------------------------------------------------------------------
function roundTo8(n) {
  return Math.max(8, Math.round(n / 8) * 8);
}

// ---------------------------------------------------------------------------
// closestAspectRatio — pure ratio label (no resolution numbers)
// Used by both frontend and backend to derive the Tensor.art aspect-ratio string.
// ---------------------------------------------------------------------------
export function closestAspectRatio(width, height) {
  if (!width || !height) return '1:1';
  const ratio = width / height;
  const candidates = [
    { label: '1:1',  value: 1 },
    { label: '4:3',  value: 4 / 3 },
    { label: '3:4',  value: 3 / 4 },
    { label: '3:2',  value: 3 / 2 },
    { label: '2:3',  value: 2 / 3 },
    { label: '16:9', value: 16 / 9 },
    { label: '9:16', value: 9 / 16 },
  ];
  let best = candidates[0];
  let bestDist = Math.abs(ratio - best.value);
  for (const c of candidates) {
    const dist = Math.abs(ratio - c.value);
    if (dist < bestDist) {
      best = c;
      bestDist = dist;
    }
  }
  return best.label;
}

// ---------------------------------------------------------------------------
// mapToTensorArtResolution — returns { width, height, aspectRatio }
//
// Takes the raw captured pixel dimensions and returns the best-matching
// Tensor.art-compatible resolution (both dimensions multiples of 8) plus
// the corresponding aspect-ratio label string.
//
// Logic:
//   1. Compute the captured ratio.
//   2. Pick landscape / portrait / square tier list based on ratio.
//   3. From that list, pick the tier whose own ratio is closest to the
//      captured ratio, AND whose total pixel count is as close as possible
//      to the captured pixel count (quality preservation).
// ---------------------------------------------------------------------------
export function mapToTensorArtResolution(capturedWidth, capturedHeight) {
  const ratio = capturedWidth / capturedHeight;
  const isLandscape = ratio > 1.05;
  const isPortrait = ratio < 0.95;

  const tiers = isLandscape ? LANDSCAPE_TIERS : isPortrait ? PORTRAIT_TIERS : SQUARE_TIERS;

  const capturedPixels = capturedWidth * capturedHeight;

  let bestTier = tiers[0];
  let bestScore = Infinity;

  for (const tier of tiers) {
    const tierRatio = tier.w / tier.h;
    // Score = weighted combination of ratio difference and pixel-count difference
    const ratioDiff = Math.abs(ratio - tierRatio);
    const pixelDiff = Math.abs(capturedPixels - tier.w * tier.h) / capturedPixels;
    const score = ratioDiff * 10 + pixelDiff; // ratio matters more
    if (score < bestScore) {
      bestScore = score;
      bestTier = tier;
    }
  }

  return {
    width: bestTier.w,
    height: bestTier.h,
    aspectRatio: closestAspectRatio(bestTier.w, bestTier.h),
  };
}
