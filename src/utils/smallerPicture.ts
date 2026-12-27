/** The picture with no side longer than `pixels`. */
export function smallerPicture(picture: ImageBitmap, pixels: number): TexImageSource {
  const { width, height } = picture;
  const scale = pixels / Math.max(width, height);
  if (scale >= 1) return picture;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot draw on a canvas');
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas;
}
