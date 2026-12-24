/** Where an opened save comes from. */
export interface SaveSource {
  /** It can be read again after the game has changed it. Most browsers only allow that for files dragged onto the page. */
  isLive: boolean;
  /** The file as it is now. */
  read: () => Promise<File>;
}
