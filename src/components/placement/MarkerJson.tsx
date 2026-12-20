import { useState } from 'react';
import type { Marker } from '../../data/schema';
import { placementText } from '../../text_resources/placement';
import { Button } from '../ui/Button';

interface MarkerJsonProps {
  marker: Marker;
  problems: readonly string[];
}

export function MarkerJson({ marker, problems }: MarkerJsonProps) {
  const json = JSON.stringify(marker, null, 2);
  const [result, setResult] = useState<{ json: string; message: string }>();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setResult({ json, message: placementText.copied });
    } catch {
      setResult({ json, message: placementText.copyFailed });
    }
  };

  return (
    <>
      {problems.length > 0 ? (
        <ul className="problems">
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      ) : (
        <pre>{json}</pre>
      )}
      <Button disabled={problems.length > 0} onClick={copy}>
        {placementText.copy}
      </Button>
      {/* Hidden again once the marker changes, because the copy is then out of date. */}
      <p role="status">{result?.json === json && result.message}</p>
    </>
  );
}
