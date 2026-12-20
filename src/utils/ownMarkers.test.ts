import { expect, test } from 'vitest';
import { ALL_MODES } from '../constants/modes';
import { createRun, firstProgress, progressSchema } from '../data/progress';
import type { Marker, Region } from '../data/schema';
import { MarkerType } from '../enums/MarkerType';
import {
  createOwnMarkerId,
  isOwnMarker,
  mergedSharedMarkers,
  withNote,
  withoutOwnMarker,
  withOwnMarker,
  withOwnMarkers,
} from './ownMarkers';
import { withRun } from './runs';

const cave: Marker = { id: 'cave', type: MarkerType.Cave, name: 'Cave', x: 1, y: 1 };
const lake: Region = {
  id: 'lake',
  name: 'Lake',
  image: { src: 'maps/lake.webp', width: 100, height: 100 },
  markers: [cave],
};
const rifle: Marker = {
  id: createOwnMarkerId(),
  type: MarkerType.Container,
  name: 'Rifle',
  description: 'Under the bed',
  x: 5,
  y: 5,
};
const first = createRun('First', ALL_MODES);
const second = createRun('Second', ALL_MODES);
// The second run is the active one.
const progress = withRun(firstProgress(first), second);
const inFirstRun = { activeRunId: first.id };
const names = (p: typeof progress) => withOwnMarkers(lake, p).markers.map(({ name }) => name);

test('tells own markers from those of the map', () => {
  expect(isOwnMarker(rifle)).toBe(true);
  expect(isOwnMarker(cave)).toBe(false);
});

test('a marker of one run is not shown in another', () => {
  const changed = withOwnMarker(progress, 'lake', rifle, false);
  expect(names(changed)).toEqual(['Cave', 'Rifle']);
  expect(names({ ...changed, ...inFirstRun })).toEqual(['Cave']);
});

test('a shared marker is shown in every run, but only in its region', () => {
  const changed = withOwnMarker(progress, 'lake', rifle, true);
  expect(names(changed)).toEqual(['Cave', 'Rifle']);
  expect(names({ ...changed, ...inFirstRun })).toEqual(['Cave', 'Rifle']);
  expect(withOwnMarkers({ ...lake, id: 'valley' }, changed).markers).toEqual([cave]);
});

test('editing replaces the marker and can move it to or from all runs', () => {
  const renamed = { ...rifle, name: 'Old rifle' };
  const own = withOwnMarker(progress, 'lake', rifle, false);
  const shared = withOwnMarker(own, 'lake', renamed, true);
  expect(names(shared)).toEqual(['Cave', 'Old rifle']);
  expect(names({ ...shared, ...inFirstRun })).toEqual(['Cave', 'Old rifle']);

  const back = withOwnMarker(shared, 'lake', rifle, false);
  expect(names(back)).toEqual(['Cave', 'Rifle']);
  expect(names({ ...back, ...inFirstRun })).toEqual(['Cave']);
});

test.each([true, false])('deletes a marker (shared: %s)', (shared) => {
  const changed = withOwnMarker(progress, 'lake', rifle, shared);
  expect(names(withoutOwnMarker(changed, 'lake', rifle.id))).toEqual(['Cave']);
});

test('shows a marker once when the run still has a copy of a shared one', () => {
  const own = withOwnMarker(progress, 'lake', rifle, false);
  expect(names({ ...own, sharedMarkers: { lake: [{ ...rifle, name: 'Shared' }] } })).toEqual([
    'Cave',
    'Shared',
  ]);
});

test('importing shared markers adds only new ones', () => {
  const other = { ...rifle, id: createOwnMarkerId(), name: 'Other' };
  const merged = mergedSharedMarkers(
    { lake: [rifle] },
    { lake: [{ ...rifle, name: 'Older copy' }, other], valley: [other] },
  );
  expect(merged).toEqual({ lake: [rifle, other], valley: [other] });
});

test('sets, changes and removes a note', () => {
  const noted = withNote({}, 'lake', 'cave', ' Dry ');
  expect(noted).toEqual({ lake: { cave: 'Dry' } });
  expect(withNote(noted, 'lake', 'cave', 'Wet')).toEqual({ lake: { cave: 'Wet' } });
  expect(withNote(noted, 'lake', 'cave', ' ')).toEqual({ lake: {} });
});

test('what it creates can be read back', () => {
  const changed = withOwnMarker(withOwnMarker(progress, 'lake', rifle, true), 'lake', rifle, false);
  expect(progressSchema.parse(JSON.parse(JSON.stringify(changed)))).toEqual(changed);
});

test('reads data from before there were notes and own markers', () => {
  const { id, name, mode, found } = first;
  const old = { version: 1, activeRunId: id, runs: [{ id, name, mode, found }] };
  expect(progressSchema.parse(old)).toEqual(firstProgress(first));
});

test('keeps fields that a newer version of the site may add', () => {
  const newer = { ...progress, runs: [{ ...second, routes: ['r'] }], later: 1 };
  expect(progressSchema.parse(newer)).toEqual(newer);
});
