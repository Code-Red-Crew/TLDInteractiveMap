/** Loads an image of the site by its path inside public/, ready to be drawn. Throws when it is not there. */
export async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = import.meta.env.BASE_URL + src;
  await image.decode();
  return image;
}
