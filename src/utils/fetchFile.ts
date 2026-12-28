import { preload } from 'react-dom';

const addressOf = (src: string) => import.meta.env.BASE_URL + src;

/** Begins to load a file that `fetchFile` is going to ask for soon. */
export function expectFile(src: string) {
  preload(addressOf(src), { as: 'fetch', crossOrigin: 'anonymous' });
}

/** Fetches a file of the site by its path inside public/. Throws when it is not there. */
export async function fetchFile(src: string): Promise<Response> {
  const response = await fetch(addressOf(src));
  if (!response.ok) throw new Error(`${src}: ${response.status}`);
  return response;
}
