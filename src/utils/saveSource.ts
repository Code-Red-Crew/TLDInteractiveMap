import type { SaveSource } from '../types/saveSource';

const isFileEntry = (entry: FileSystemEntry): entry is FileSystemFileEntry => entry.isFile;

/** A file that the player chose in a dialog. Once the game changes it, the browser refuses to read it. */
export const chosenFile = (file: File): SaveSource => ({
  isLive: false,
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
