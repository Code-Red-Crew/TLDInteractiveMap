/**
 * Paints over a part of a picture with the colours around it, from its edge inwards. `pixels` has four numbers for each
 * pixel, which are changed; `covered` says for each whether it is to be painted over.
 */
export function fillIn(
  pixels: Uint8ClampedArray,
  covered: Uint8Array,
  { width, height }: { width: number; height: number },
) {
  const left = covered.slice();
  let waiting: number[] = [];
  left.forEach((isLeft, at) => {
    if (isLeft) waiting.push(at);
  });
  while (waiting.length > 0) {
    const next: number[] = [];
    const painted: { at: number; color: readonly number[] }[] = [];
    for (const at of waiting) {
      const [x, y] = [at % width, Math.floor(at / width)];
      const sum = [0, 0, 0, 0];
      let count = 0;
      for (let row = Math.max(y - 1, 0); row <= Math.min(y + 1, height - 1); row++) {
        for (let column = Math.max(x - 1, 0); column <= Math.min(x + 1, width - 1); column++) {
          const beside = row * width + column;
          if (left[beside]) continue;
          for (let channel = 0; channel < 4; channel++) {
            sum[channel] = (sum[channel] ?? 0) + (pixels[4 * beside + channel] ?? 0);
          }
          count++;
        }
      }
      if (count === 0) next.push(at);
      else painted.push({ at, color: sum.map((all) => all / count) });
    }
    // Nothing around it to paint with.
    if (painted.length === 0) return;
    for (const { at, color } of painted) {
      pixels.set(color, 4 * at);
      left[at] = 0;
    }
    waiting = next;
  }
}
