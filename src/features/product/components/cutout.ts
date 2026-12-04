export interface RelicSize {
  w: number;
  h: number;
}

export function cutoutAndTrim(image: HTMLImageElement): HTMLCanvasElement {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  if (width === 0 || height === 0) {
    throw new Error('The product image has no dimensions.');
  }

  const sourceCanvas = document.createElement('canvas');
  sourceCanvas.width = width;
  sourceCanvas.height = height;
  const sourceContext = sourceCanvas.getContext('2d', { willReadFrequently: true });
  if (!sourceContext) {
    throw new Error('Canvas 2D context is unavailable.');
  }

  sourceContext.drawImage(image, 0, 0);
  const pixels = sourceContext.getImageData(0, 0, width, height);
  const { data } = pixels;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const red = data[index];
      const green = data[index + 1];
      const blue = data[index + 2];
      const isNeutral = Math.max(red, green, blue) - Math.min(red, green, blue) < 18;
      const brightness = (red + green + blue) / 3;

      if (isNeutral && brightness >= 244) {
        data[index + 3] = 0;
      } else if (isNeutral && brightness >= 229) {
        data[index + 3] = Math.round(data[index + 3] * ((244 - brightness) / 15));
      }

      if (data[index + 3] > 12) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    throw new Error('No product pixels remain after removing the background.');
  }

  const contentWidth = maxX - minX + 1;
  const contentHeight = maxY - minY + 1;
  const padding = Math.ceil(Math.max(contentWidth, contentHeight) * 0.035);
  const trimmedCanvas = document.createElement('canvas');
  trimmedCanvas.width = contentWidth + padding * 2;
  trimmedCanvas.height = contentHeight + padding * 2;
  const trimmedContext = trimmedCanvas.getContext('2d');
  if (!trimmedContext) {
    throw new Error('Canvas 2D context is unavailable.');
  }

  trimmedContext.putImageData(pixels, padding - minX, padding - minY);
  return trimmedCanvas;
}

export function fitRelic(aspect: number, maxW = 2.6, maxH = 2.6): RelicSize {
  if (!Number.isFinite(aspect) || aspect <= 0 || maxW <= 0 || maxH <= 0) {
    throw new RangeError('Relic dimensions must be positive finite numbers.');
  }
  const w = Math.min(maxW, maxH * aspect);
  return { w, h: w / aspect };
}
