import { changeSettings } from '../../hooks/useSettings';
import { Locale } from '../../enums/Locale';
import { locale, text } from '../../text_resources';
import { languageNames } from '../../text_resources/languageNames';
import { SelectField } from '../ui/SelectField';

/** Changes the language of the whole site, which is loaded again for it. */
export function LanguageSelect() {
  return (
    <SelectField
      label={text.settings.language}
      options={Object.values(Locale).map((id) => ({ id, name: languageNames[id] }))}
      value={locale}
      onChange={(id) => {
        changeSettings({ locale: id });
        window.location.reload();
      }}
    />
  );
}
