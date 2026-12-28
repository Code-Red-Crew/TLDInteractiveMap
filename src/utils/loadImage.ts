import { fetchFile } from './fetchFile';

/** Loads a picture of the site by its path inside public/. It is unpacked beside the page, which goes on meanwhile. */
export async function loadImage(src: string): Promise<ImageBitmap> {
  const file = await (await fetchFile(src)).blob();
  // As it is: the graphics card gets the same colours and edges as from an image element.
  return createImageBitmap(file, { premultiplyAlpha: 'none' });
}
