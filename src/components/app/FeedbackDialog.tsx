import { useOnline } from '../../hooks/useOnline';
import { text } from '../../text_resources';
import { feedbackFormLink, type FeedbackPlace } from '../../utils/feedback';
import { ButtonLink } from '../ui/ButtonLink';
import { Dialog } from '../ui/Dialog';

interface FeedbackDialogProps {
  open: boolean;
  /** What the feedback is probably about. */
  place: FeedbackPlace;
  onClose: () => void;
}

/** Leads to the feedback form, and says what it gets from the map. */
export function FeedbackDialog({ open, place, onClose }: FeedbackDialogProps) {
  const isOnline = useOnline();
  const { origin, pathname } = window.location;

  return (
    <Dialog
      title={text.feedback.title}
      open={open}
      closeLabel={text.editor.close}
      onClose={onClose}
    >
      <div className="dialog-form">
        <p>{text.feedback.hint}</p>
        <p>{text.feedback.place(place.names)}</p>
        <p>{text.feedback.privacy}</p>
        {isOnline ? (
          <ButtonLink href={feedbackFormLink(place, origin + pathname)}>
            {text.feedback.openForm}
          </ButtonLink>
        ) : (
          <p role="status">{text.feedback.offline}</p>
        )}
      </div>
    </Dialog>
  );
}
