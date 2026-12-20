import { useEffect, useState } from 'react';
import { SHARE_PREFIX } from '../constants/share';
import type { Share } from '../data/share';
import { selectionSearch } from '../utils/selection';
import { encodeShare } from '../utils/shareCode';

/** The link for the share. Undefined for a moment after a change, while it is being packed. */
export function useShareLink(share: Share): string | undefined {
  const json = JSON.stringify(share);
  const [packed, setPacked] = useState<{ json: string; link: string }>();

  useEffect(() => {
    let isCurrent = true;
    const { regionId } = share;
    void encodeShare(share).then((code) => {
      if (!isCurrent) return;
      const page = window.location.origin + window.location.pathname;
      setPacked({ json, link: page + selectionSearch(regionId) + SHARE_PREFIX + code });
    });
    return () => {
      isCurrent = false;
    };
    // The text stands for the share, which is a new object on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [json]);

  return packed?.json === json ? packed.link : undefined;
}
