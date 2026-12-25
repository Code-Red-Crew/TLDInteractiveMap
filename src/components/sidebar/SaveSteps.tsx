import { Fragment } from 'react';
import { SAVE_FOLDER } from '../../constants/gameSave';
import { text } from '../../text_resources';
import { CopyButton } from '../ui/CopyButton';

/** How to find a save of the game and give it to the page. */
export function SaveSteps() {
  const { steps } = text.save;
  return (
    <ol className="save-steps">
      <li>
        {steps.folder}
        <code>
          {SAVE_FOLDER.split('\\').map((part, index) => (
            <Fragment key={part}>
              {/* A long line may only break between folders. */}
              {index > 0 && (
                <>
                  {'\\'}
                  <wbr />
                </>
              )}
              {part}
            </Fragment>
          ))}
        </code>
        <CopyButton
          value={SAVE_FOLDER}
          label={steps.copyFolder}
          copiedMessage={steps.folderCopied}
          failedMessage={steps.folderCopyFailed}
        />
      </li>
      <li>{steps.file}</li>
      <li>{steps.drag}</li>
    </ol>
  );
}
