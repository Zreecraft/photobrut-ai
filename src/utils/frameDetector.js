/**
 * Auto-detects transparent cutout bounding boxes in a PNG frame image.
 * Uses Connected Component Analysis on Alpha Channel.
 * @param {HTMLImageElement} imgElement
 * @param {number} canvasWidth
 * @param {number} canvasHeight
 * @returns {Array<{ x: number, y: number, width: number, height: number }>}
 */
export function detectPngHoles(imgElement, canvasWidth = 1080, canvasHeight = 1920) {
  if (!imgElement || !imgElement.complete) return [];

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(imgElement, 0, 0, canvasWidth, canvasHeight);

  let imgData;
  try {
    imgData = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
  } catch (e) {
    return [];
  }

  const data = imgData.data;

  // Grid sampling resolution (step size 8px for high accuracy & speed)
  const step = 8;
  const cols = Math.floor(canvasWidth / step);
  const rows = Math.floor(canvasHeight / step);
  const grid = Array.from({ length: rows }, () => new Array(cols).fill(false));

  // Mark grid cells as transparent if alpha < 120
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const pxX = c * step + Math.floor(step / 2);
      const pxY = r * step + Math.floor(step / 2);
      const idx = (pxY * canvasWidth + pxX) * 4;
      const alpha = data[idx + 3];
      if (alpha < 120) {
        grid[r][c] = true;
      }
    }
  }

  const visited = Array.from({ length: rows }, () => new Array(cols).fill(false));
  const holeBoxes = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] && !visited[r][c]) {
        let minR = r, maxR = r, minC = c, maxC = c;
        let count = 0;
        const queue = [[r, c]];
        visited[r][c] = true;

        while (queue.length > 0) {
          const [currR, currC] = queue.shift();
          count++;
          if (currR < minR) minR = currR;
          if (currR > maxR) maxR = currR;
          if (currC < minC) minC = currC;
          if (currC > maxC) maxC = currC;

          const neighbors = [
            [currR - 1, currC],
            [currR + 1, currC],
            [currR, currC - 1],
            [currR, currC + 1],
          ];

          for (const [nR, nC] of neighbors) {
            if (nR >= 0 && nR < rows && nC >= 0 && nC < cols && grid[nR][nC] && !visited[nR][nC]) {
              visited[nR][nC] = true;
              queue.push([nR, nC]);
            }
          }
        }

        // Filter out small noise artifacts (must be at least 30 grid cells area)
        if (count > 30) {
          const x = minC * step;
          const y = minR * step;
          const w = (maxC - minC + 1) * step;
          const h = (maxR - minR + 1) * step;
          holeBoxes.push({ x, y, width: w, height: h });
        }
      }
    }
  }

  // Sort hole boxes top-to-bottom, left-to-right
  holeBoxes.sort((a, b) => {
    if (Math.abs(a.y - b.y) > 40) return a.y - b.y;
    return a.x - b.x;
  });

  return holeBoxes;
}
