/** The picture with no side longer than `pixels`. */
export function smallerPicture(picture: HTMLImageElement, pixels: number): TexImageSource {
  const { naturalWidth, naturalHeight } = picture;
  const scale = pixels / Math.max(naturalWidth, naturalHeight);
  if (scale >= 1) return picture;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(naturalWidth * scale);
  canvas.height = Math.round(naturalHeight * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot draw on a canvas');
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas;
}
