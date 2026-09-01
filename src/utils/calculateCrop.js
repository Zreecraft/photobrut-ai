/**
 * Dynamic Center-Crop Algorithm for Canvas.drawImage()
 *
 * Since canvas doesn't support CSS object-fit, this function calculates
 * the source rectangle (sx, sy, sWidth, sHeight) needed to center-crop
 * a source image to perfectly fill a target slot — just like object-cover.
 *
 * @param {number} sourceWidth  - Natural width of the source image
 * @param {number} sourceHeight - Natural height of the source image
 * @param {number} targetWidth  - Width of the destination slot
 * @param {number} targetHeight - Height of the destination slot
 * @returns {{ sx: number, sy: number, sWidth: number, sHeight: number }}
 */
export function calculateCrop(sourceWidth, sourceHeight, targetWidth, targetHeight) {
  if (!sourceWidth || !sourceHeight || !targetWidth || !targetHeight) {
    return { sx: 0, sy: 0, sWidth: sourceWidth || 0, sHeight: sourceHeight || 0 };
  }

  const sourceRatio = sourceWidth / sourceHeight;
  const targetRatio = targetWidth / targetHeight;

  let sx, sy, sWidth, sHeight;

  if (sourceRatio > targetRatio) {
    // Source image is wider than the slot → crop sides
    sHeight = sourceHeight;
    sWidth = sourceHeight * targetRatio;
    sx = (sourceWidth - sWidth) / 2;
    sy = 0;
  } else {
    // Source image is taller or equal → crop top/bottom
    sWidth = sourceWidth;
    sHeight = sourceWidth / targetRatio;
    sx = 0;
    sy = (sourceHeight - sHeight) / 2;
  }

  return { sx, sy, sWidth, sHeight };
}
