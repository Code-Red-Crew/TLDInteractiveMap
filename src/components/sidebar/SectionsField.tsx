import { SidebarSection } from '../../enums/SidebarSection';
import { text } from '../../text_resources';
import { CheckboxField } from '../ui/CheckboxField';
import { Collapsible } from '../ui/Collapsible';

interface SectionsFieldProps {
  hidden: readonly SidebarSection[];
  onToggle: (section: SidebarSection) => void;
}

/** Chooses which parts of the sidebar are shown. It is always there itself, so that they can be brought back. */
export function SectionsField({ hidden, onToggle }: SectionsFieldProps) {
  return (
    <fieldset className="sections-field">
      <legend className="visually-hidden">{text.sidebar.sections}</legend>
      <Collapsible
        header={<span>{text.sidebar.sections}</span>}
        toggleLabel={text.sidebar.chooseSections}
      >
        <p>{text.sidebar.sectionsHint}</p>
        {Object.values(SidebarSection).map((section) => (
          <CheckboxField
            key={section}
            checked={!hidden.includes(section)}
            onChange={() => onToggle(section)}
          >
            {text.sidebar.sectionNames[section]}
          </CheckboxField>
        ))}
      </Collapsible>
    </fieldset>
  );
}
