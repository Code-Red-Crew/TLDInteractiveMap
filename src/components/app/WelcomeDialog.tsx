import { useWelcome } from '../../hooks/useWelcome';
import { text } from '../../text_resources';
import { Dialog } from '../ui/Dialog';
import { DataUse } from './DataUse';

/** Tells players on their first visit that the site is not finished. */
export function WelcomeDialog() {
  const { isWelcomeSeen, dismissWelcome } = useWelcome();

  return (
    <Dialog
      title={text.welcome.title}
      open={!isWelcomeSeen}
      closeLabel={text.welcome.close}
      onClose={dismissWelcome}
    >
      <p>{text.welcome.message}</p>
      <DataUse />
    </Dialog>
  );
}
