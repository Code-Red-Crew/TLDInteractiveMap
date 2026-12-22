/** Fetches a file of the site by its path inside public/. Throws when it is not there. */
export async function fetchFile(src: string): Promise<Response> {
  const response = await fetch(import.meta.env.BASE_URL + src);
  if (!response.ok) throw new Error(`${src}: ${response.status}`);
  return response;
}
