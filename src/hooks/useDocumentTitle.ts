import { useEffect } from 'react';

/** Sets the title of the browser tab, which search engines and bookmarks use too. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
