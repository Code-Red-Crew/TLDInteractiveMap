import type { Region } from '../../data/schema';
import type { Share } from '../../data/share';
import { useReceivedShare } from '../../hooks/useReceivedShare';
import { text } from '../../text_resources';
import { Dialog } from '../ui/Dialog';
import { ReceivedShare } from './ReceivedShare';

interface ReceivedShareDialogProps {
  regions: readonly Pick<Region, 'id' | 'name'>[];
  runName: string;
  onAdd: (share: Share, inAllRuns: boolean) => void;
}

/** Opens by itself when the address holds something that was shared. */
export function ReceivedShareDialog({ regions, runName, onAdd }: ReceivedShareDialogProps) {
  const { received, dismissShare } = useReceivedShare();

  const content = () => {
    if (received === undefined) return undefined;
    if (typeof received === 'string') return <p>{text.share.problems[received]}</p>;

    const region = regions.find(({ id }) => id === received.regionId);
    if (!region) return <p>{text.share.unknownRegion}</p>;
    return (
      <ReceivedShare
        share={received}
        regionName={region.name}
        runName={runName}
        onAdd={(inAllRuns) => {
          dismissShare();
          onAdd(received, inAllRuns);
        }}
        onDecline={dismissShare}
      />
    );
  };

  return (
    <Dialog
      title={text.share.receivedTitle}
      open={received !== undefined}
      closeLabel={text.editor.close}
      onClose={dismissShare}
    >
      {content()}
    </Dialog>
  );
}
