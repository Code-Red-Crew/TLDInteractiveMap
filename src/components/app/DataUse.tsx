import { LEGAL_PATH } from '../../constants/url';
import { text } from '../../text_resources';

/** Says what the site does with data, with a link to the full notice. It opens in a new tab, so the map stays as it is. */
export function DataUse() {
  return (
    <p className="data-use">
      {text.app.dataUse}{' '}
      <a href={import.meta.env.BASE_URL + LEGAL_PATH} target="_blank" rel="noreferrer">
        {text.app.legalNotice}
      </a>
    </p>
  );
}
