/** Fetches a file of the site by its path inside public/. Throws when it is not there. */
export async function fetchFile(src: string, cache?: RequestCache): Promise<Response> {
  const response = await fetch(import.meta.env.BASE_URL + src, { cache });
  if (!response.ok) throw new Error(`${src}: ${response.status}`);
  return response;
}
