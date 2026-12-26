import { useState } from 'react';
import type { RegionSummary } from '../../data/regions';
import { OfflineState } from '../../enums/OfflineState';
import { useOfflineMaps } from '../../hooks/useOfflineMaps';
import { text } from '../../text_resources';
import { ActionLine } from '../ui/ActionLine';
import { Dialog } from '../ui/Dialog';
import { OfflineMapList } from './OfflineMapList';

interface OfflineMapsProps {
  regions: readonly RegionSummary[];
}

/** One line: how many maps open without internet, with a button to choose them. Nothing where that is impossible. */
export function OfflineMaps({ regions }: OfflineMapsProps) {
  const { maps, save, saveAll, remove } = useOfflineMaps();
  const [isOpen, setIsOpen] = useState(false);
  if (maps.size === 0) return null;
  const savedCount = [...maps.values()].filter(({ state }) => state === OfflineState.Saved).length;

  return (
    <>
      <ActionLine
        question={text.offlineMaps.summary(savedCount, regions.length)}
        action={text.offlineMaps.choose}
        onAction={() => setIsOpen(true)}
      />
      <Dialog
        title={text.offlineMaps.title}
        open={isOpen}
        closeLabel={text.editor.close}
        onClose={() => setIsOpen(false)}
      >
        <OfflineMapList
          regions={regions}
          maps={maps}
          onSave={save}
          onSaveAll={saveAll}
          onRemove={remove}
        />
      </Dialog>
    </>
  );
}
