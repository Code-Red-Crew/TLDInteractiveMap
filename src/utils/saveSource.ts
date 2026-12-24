import type { SaveSource } from '../types/saveSource';

const isFileEntry = (entry: FileSystemEntry): entry is FileSystemFileEntry => entry.isFile;

/** Firefox and browsers made from it read a chosen file as it is now. Others refuse once it has changed. */
const rereadsChosenFiles = () => CSS.supports('-moz-appearance', 'none');

/** A file that the player chose in a dialog. */
export const chosenFile = (file: File): SaveSource => ({
  isLive: rereadsChosenFiles(),
  read: () => Promise.resolve(file),
});

/**
 * A file that was dragged onto the page. Undefined when it is something else, such as a folder.
 *
 * The newer `getAsFileSystemHandle` is not used: browsers may refuse it for the folder that the game saves in.
 */
export function droppedFile({ items }: DataTransfer): SaveSource | undefined {
  const item = [...items].find(({ kind }) => kind === 'file');
  const entry = item?.webkitGetAsEntry();
  if (entry && isFileEntry(entry)) {
    return {
      isLive: true,
      read: () => new Promise((resolve, reject) => entry.file(resolve, reject)),
    };
  }
  const file = entry ? undefined : item?.getAsFile();
  return file ? chosenFile(file) : undefined;
}
