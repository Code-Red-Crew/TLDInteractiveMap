import { OLD_SITE_URL } from '../../constants/url';
import { MoveResult } from '../../enums/MoveResult';
import { useMovedData } from '../../hooks/useMovedData';
import { useProgress } from '../../hooks/useProgress';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { ButtonLink } from '../ui/ButtonLink';
import { Dialog } from '../ui/Dialog';

/** Opens by itself when the player came from the old address of the site and had runs there. */
export function MovedDialog() {
  const { moved, dismissMoved } = useMovedData();
  const { addRuns } = useProgress();

  const content = () => {
    if (!moved) return undefined;
    if (moved.result === MoveResult.Failed) {
      return (
        <>
          <p>{text.move.failed}</p>
          <div className="button-row">
            <ButtonLink href={OLD_SITE_URL}>{text.move.openOld}</ButtonLink>
          </div>
        </>
      );
    }
    return (
      <>
        <p>{moved.result === MoveResult.Taken ? text.move.taken : text.move.question}</p>
        {moved.hasSave && <p>{text.move.saveMissing}</p>}
        {moved.result === MoveResult.Undecided && (
          <div className="button-row">
            <Button
              isPrimary
              onClick={() => {
                addRuns(moved.progress);
                dismissMoved();
              }}
            >
              {text.move.add}
            </Button>
            <Button onClick={dismissMoved}>{text.share.decline}</Button>
          </div>
        )}
      </>
    );
  };

  return (
    <Dialog
      title={text.move.title}
      open={moved !== undefined}
      closeLabel={text.editor.close}
      onClose={dismissMoved}
    >
      <div className="dialog-form">{content()}</div>
    </Dialog>
  );
}
