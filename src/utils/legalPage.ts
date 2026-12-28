// With the extensions: the build reads this file, see vite.config.ts.
import { LEGAL_PAGE_STYLE } from '../constants/pages.ts';
import { LEGAL_PATH, SITE_URL } from '../constants/url.ts';
import { legalText } from '../text_resources/legal.ts';

const paragraphs = (texts: readonly string[] = []) =>
  texts.map((content) => `<p>${content}</p>`).join('\n');

const list = (items: readonly string[] = []) =>
  items.length > 0 ? `<ul>${items.map((item) => `<li>${item}</li>`).join('\n')}</ul>` : '';

/** The privacy and legal notice as a page of its own, which needs no script. */
export function legalPage(): string {
  const { title, description, updated, back, disclaimer, trademark, ownership, sections } =
    legalText;
  const content = sections.map((section) =>
    [
      `<h2>${section.title}</h2>`,
      paragraphs(section.paragraphs),
      list(section.points),
      paragraphs(section.more),
      list(section.links?.map(({ label, href }) => `<a href="${href}">${label}</a>`)),
    ].join('\n'),
  );
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title} – TLD Interactive Map</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${SITE_URL}${LEGAL_PATH}" />
    <meta name="theme-color" content="#161d22" />
    <link rel="icon" type="image/svg+xml" href="../favicon.svg?v=2" />
    <style>${LEGAL_PAGE_STYLE}</style>
  </head>
  <body>
    <main>
      <p><a href="../">${back}</a></p>
      <h1>${title}</h1>
      <p>${updated}</p>
      ${content.join('\n')}
      <footer>${paragraphs([disclaimer, trademark, ownership])}</footer>
    </main>
  </body>
</html>
`;
}
