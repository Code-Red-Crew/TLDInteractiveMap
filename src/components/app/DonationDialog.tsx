import {
  DONATION_ADDRESS,
  DONATION_COINS,
  DONATION_NETWORKS,
  DONATION_QR_FILE,
} from '../../constants/donations';
import { text } from '../../text_resources';
import { CopyButton } from '../ui/CopyButton';
import { Dialog } from '../ui/Dialog';

interface DonationDialogProps {
  open: boolean;
  onClose: () => void;
}

/** Where to send a donation in crypto. Nothing is loaded from other sites. */
export function DonationDialog({ open, onClose }: DonationDialogProps) {
  const { donation } = text;

  return (
    <Dialog title={donation.title} open={open} closeLabel={text.editor.close} onClose={onClose}>
      <div className="dialog-form donation">
        <p>{donation.hint}</p>
        <p>{donation.accepted(DONATION_COINS, DONATION_NETWORKS)}</p>
        <img
          src={import.meta.env.BASE_URL + DONATION_QR_FILE}
          alt={donation.qrCode}
          width={262}
          height={262}
        />
        <code>{DONATION_ADDRESS}</code>
        <CopyButton
          value={DONATION_ADDRESS}
          label={donation.copy}
          copiedMessage={donation.copied}
          failedMessage={donation.copyFailed}
          isPrimary
        />
        <p>{donation.warning}</p>
      </div>
    </Dialog>
  );
}
