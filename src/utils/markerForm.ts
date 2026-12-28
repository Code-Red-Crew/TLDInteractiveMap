import { SURVIVAL_MODES } from '../constants/modes';
import { markerDataSchema, markerSchema, type Marker } from '../data/schema';
import type { MarkerType } from '../enums/MarkerType';
import type { SurvivalMode } from '../enums/SurvivalMode';
import { markerProblems } from './markerChanges';

/** What a form for a marker has fields for. */
export interface MarkerForm {
  name: string;
  type: MarkerType;
  description: string;
  modes: ReadonlySet<SurvivalMode>;
  /** All its other data as JSON, such as its facts, loot and the building inside. */
  more: string;
}

export function formOf(marker: Marker): MarkerForm {
  const { name, type, description, modes, ...more } = markerDataSchema.parse(marker);
  return {
    name,
    type,
    description: description ?? '',
    modes: new Set(modes ?? SURVIVAL_MODES),
    more: JSON.stringify(more, null, 2),
  };
}

function parsed(json: string): unknown {
  try {
    return JSON.parse(json.trim() || '{}');
  } catch (error) {
    return error instanceof Error ? error : new Error(String(error));
  }
}

/** The marker that a form describes, or what is wrong with it. `base` says where it is. */
export function markerOfForm(
  base: Pick<Marker, 'id' | 'x' | 'y'>,
  { name, type, description, modes, more }: MarkerForm,
): { marker: Marker } | { problems: string[] } {
  const rest = parsed(more);
  if (rest instanceof Error) return { problems: [rest.message] };
  const isInAllModes = modes.size === SURVIVAL_MODES.length;
  const candidate = {
    ...(typeof rest === 'object' ? rest : {}),
    id: base.id,
    type,
    name: name.trim(),
    ...(description.trim() && { description: description.trim() }),
    // Left out when it says nothing.
    ...(!isInAllModes && { modes: SURVIVAL_MODES.filter((mode) => modes.has(mode)) }),
    x: base.x,
    y: base.y,
  };
  const problems = markerProblems(candidate);
  return problems.length > 0 ? { problems } : { marker: markerSchema.parse(candidate) };
}

/** A coordinate as it is typed. Undefined when it is no number. */
export function typedNumber(typed: string): number | undefined {
  const text = typed.trim().replace(',', '.');
  const number = Number(text);
  return text === '' || !Number.isFinite(number) ? undefined : number;
}
