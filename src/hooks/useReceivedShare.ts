import { useEffect, useState, useSyncExternalStore } from 'react';
import { SHARE_PREFIX } from '../constants/share';
import type { Share } from '../data/share';
import type { ShareProblem } from '../enums/ShareProblem';
import { decodeShare } from '../utils/shareCode';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  window.addEventListener('popstate', onChange);
  return () => {
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener('popstate', onChange);
  };
}

/** Removes the shared data from the address, so that a reload does not offer it again. */
function dismissShare() {
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
  // The browser announces only its own steps.
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/** What the link that was opened holds, or what is wrong with it. */
export function useReceivedShare() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  const code = hash.startsWith(SHARE_PREFIX) ? hash.slice(SHARE_PREFIX.length) : undefined;
  const [decoded, setDecoded] = useState<{ code: string; result: Share | ShareProblem }>();

  useEffect(() => {
    if (code === undefined) return;
    let isCurrent = true;
    void decodeShare(code).then((result) => {
      if (isCurrent) setDecoded({ code, result });
    });
    return () => {
      isCurrent = false;
    };
  }, [code]);

  const received = code !== undefined && decoded?.code === code ? decoded.result : undefined;
  return { received, dismissShare };
}
