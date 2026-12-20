import { useState } from 'react';
import type { Region } from '../../data/schema';
import { placementText } from '../../text_resources/placement';
import { MapPanel } from '../map/MapPanel';
import { Button } from '../ui/Button';
import { PlacementForm } from './PlacementForm';

interface PlacementToolProps {
  region: Region;
}

/** Developer tool that turns a click on the map into a marker for the region file. */
export function PlacementTool({ region }: PlacementToolProps) {
  const [open, setOpen] = useState(false);
  const [round, setRound] = useState(0);

  return (
    <MapPanel>
      <Button onClick={() => setOpen(!open)}>
        {open ? placementText.close : placementText.open}
      </Button>
      {/* A new key starts the next marker with an empty form. */}
      {open && <PlacementForm key={round} region={region} onNext={() => setRound(round + 1)} />}
    </MapPanel>
  );
}
