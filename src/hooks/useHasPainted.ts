import { useEffect, useState } from 'react';

/** False until the browser has shown the component once. For work that would keep it from doing so. */
export function useHasPainted(): boolean {
  const [hasPainted, setPainted] = useState(false);

  useEffect(() => {
    // The first one comes right before the browser paints, the second one after that.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setPainted(true));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return hasPainted;
}
