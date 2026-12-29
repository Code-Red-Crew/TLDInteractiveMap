import * as z from 'zod';
import { KEPT_VIEW_KEY } from '../constants/workshop';
import type { PageView } from '../types/pageView';
import type { OrbitView } from '../types/space';

const keptViewSchema = z.object({
  view: z.object({
    target: z.object({ x: z.number(), y: z.number(), z: z.number() }),
    distance: z.number(),
    bearing: z.number(),
    tilt: z.number(),
  }),
  /** Where the page looked meanwhile. Null when it was loaded again, and starts anew. */
  page: z.string().nullable(),
});

const keyOf = (place: string) => `${KEPT_VIEW_KEY}${place}`;
const written = (page: PageView | undefined) => JSON.stringify(page ?? '');

/** Keeps where the workshop looked at a place, while the browser tab is open. */
export function keepView(
  place: string,
  view: OrbitView,
  page: PageView | undefined,
  isPageLeaving: boolean,
) {
  const kept: z.infer<typeof keptViewSchema> = { view, page: isPageLeaving ? null : written(page) };
  sessionStorage.setItem(keyOf(place), JSON.stringify(kept));
}

/** Where the workshop looked at a place, unless the page looks somewhere else since then. */
export function keptView(place: string, page: PageView | undefined): OrbitView | undefined {
  const text = sessionStorage.getItem(keyOf(place));
  if (text === null) return undefined;
  const { data } = keptViewSchema.safeParse(JSON.parse(text));
  return data && (data.page === null || data.page === written(page)) ? data.view : undefined;
}
