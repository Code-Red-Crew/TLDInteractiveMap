import type { Marker } from '../../data/schema';
import { placementText } from '../../text_resources/placement';
import { CopyButton } from '../ui/CopyButton';

interface MarkerJsonProps {
  marker: Marker;
  problems: readonly string[];
}

export function MarkerJson({ marker, problems }: MarkerJsonProps) {
  const json = JSON.stringify(marker, null, 2);
  const isValid = problems.length === 0;

  return (
    <>
      {isValid ? (
        <pre>{json}</pre>
      ) : (
        <ul className="problems">
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      )}
      <CopyButton
        value={json}
        label={placementText.copy}
        copiedMessage={placementText.copied}
        failedMessage={placementText.copyFailed}
        disabled={!isValid}
      />
    </>
  );
}
