import { useMemo } from 'react';
import { AREA_STYLE } from '../../constants/areas';
import { DRAWING_COLOR_VALUES } from '../../constants/drawings';
import { PHONE_QUERY } from '../../constants/layout';
import { ROUTE_DASHES, ROUTE_WEIGHT } from '../../constants/routes';
import { SMALL_SURFACE_PIXELS } from '../../constants/terrain';
import type { Area, Route } from '../../data/progress';
import type { Region } from '../../data/schema';
import { terrainSchema } from '../../data/terrainSchema';
import { useLoaded } from '../../hooks/useLoaded';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useToggleSet } from '../../hooks/useToggleSet';
import { text } from '../../text_resources';
import { fetchFile } from '../../utils/fetchFile';
import { forestOf } from '../../utils/forest';
import { readLand } from '../../utils/land';
import { circlePoints, lineOnLand } from '../../utils/landLines';
import { loadImage } from '../../utils/loadImage';
import { combinedState } from '../../utils/loadState';
import { climbEnds } from '../../utils/ropeShapes';
import { smallerPicture } from '../../utils/smallerPicture';
import { standingShapes, stateShapes } from '../../utils/terrainShapes';
import { BurntNote } from './BurntNote';
import { SceneView, type SceneViewProps } from './SceneView';
import type { LandLine } from './TerrainOverlay';

interface TerrainViewProps extends Omit<
  SceneViewProps,
  'label' | 'model' | 'state' | 'lines' | 'leave'
> {
  image: Region['image'];
  files: NonNullable<Region['image']['terrain']>;
  routes: readonly Route[];
  areas: readonly Area[];
  /** Back to the flat map. */
  onLeave: () => void;
}

/** Only the small one is kept: phones have less memory. */
async function loadSmallImage(src: string): Promise<TexImageSource> {
  const picture = await loadImage(src);
  const smaller = smallerPicture(picture, SMALL_SURFACE_PIXELS);
  if (smaller !== picture) picture.close();
  return smaller;
}

const loadTerrain = async (src: string) => terrainSchema.parse(await (await fetchFile(src)).json());

const dashes = (list: string) => list.split(' ').map(Number);

/** The map of a region in 3D, over the flat one. */
export function TerrainView({
  image,
  files,
  routes,
  areas,
  onLeave,
  card,
  ...view
}: TerrainViewProps) {
  const isPhone = useMediaQuery(PHONE_QUERY);
  const { loaded: terrain, state: terrainState } = useLoaded(files.src, loadTerrain);
  const { loaded: surface, state: surfaceState } = useLoaded<TexImageSource>(
    files.surface,
    isPhone ? loadSmallImage : loadImage,
  );
  const land = useMemo(() => terrain && readLand(terrain, image), [terrain, image]);
  const model = useMemo(
    () =>
      terrain &&
      land &&
      surface && {
        land,
        surface,
        shapes: () => standingShapes(terrain, land),
        states: [
          ...(terrain.burnable ?? []).map(({ standing, burnt }) => [standing, burnt]),
          ...(terrain.loot ?? []).map(({ things }) => [{ houses: [], things }]),
        ].map((place) => place.map((state) => () => stateShapes(terrain, land, state))),
        trees: forestOf(terrain, land),
        hasHaze: true,
      },
    [terrain, land, surface],
  );
  // Buildings that the player wants to see in their other state.
  const { selected: changedIds, toggle: toggleState } = useToggleSet<string>([]);
  const states = useMemo(() => {
    const shownIds = new Set(view.markers.map(({ id }) => id));
    return [
      // Standing comes first, as in the model.
      ...(terrain?.burnable ?? []).map(({ marker, startsBurnt }) =>
        Number(startsBurnt !== changedIds.has(marker)),
      ),
      // Loot has one state. In the next one, nothing is there.
      ...(terrain?.loot ?? []).map(({ marker }) => Number(!shownIds.has(marker))),
    ];
  }, [terrain, changedIds, view.markers]);
  const heights = useMemo(() => new Map(Object.entries(terrain?.markerHeights ?? {})), [terrain]);
  const climbs = useMemo(() => climbEnds(terrain?.ropes ?? []), [terrain]);
  const burnable = terrain?.burnable?.find(({ marker }) => marker === view.selected?.id);

  const lines = useMemo((): readonly LandLine[] => {
    if (!land) return [];
    return [
      ...areas.map((area) => ({
        points: lineOnLand(circlePoints(area), land),
        color: DRAWING_COLOR_VALUES[area.color],
        width: AREA_STYLE.weight,
        dash: dashes(AREA_STYLE.dashArray),
      })),
      ...routes.map((route) => ({
        points: lineOnLand(route.points, land),
        color: DRAWING_COLOR_VALUES[route.color],
        width: ROUTE_WEIGHT,
        dash: dashes(ROUTE_DASHES),
      })),
    ];
  }, [land, areas, routes]);

  return (
    <SceneView
      {...view}
      label={text.terrain.open}
      model={model}
      state={combinedState(terrainState, surfaceState)}
      lines={lines}
      states={states}
      climbs={climbs}
      heights={heights}
      card={
        card && (
          <>
            {card}
            {burnable && (
              <BurntNote
                isBurnt={burnable.startsBurnt !== changedIds.has(burnable.marker)}
                burntIn={burnable.burntIn}
                of={burnable.of}
                burntAt={burnable.burntAt}
                onToggle={() => toggleState([burnable.marker])}
              />
            )}
          </>
        )
      }
      leave={{ label: text.terrain.close, onLeave }}
    />
  );
}
