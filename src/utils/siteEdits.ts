// What the plugins in `vite.edits.ts` and `vite.workshop.ts` run of the site's own code.
export { WORKSHOP_PATH } from '../constants/workshop';
export { TRAIL_PICTURES } from '../constants/trails';
export { editsFileSchema } from '../data/editsSchema';
export { interiorSchema } from '../data/interiorSchema';
export { regionSchema } from '../data/schema';
export { EditedFile } from '../enums/EditedFile';
export {
  editedInterior,
  editedRegion,
  editedRooms,
  editedTerrain,
  staleInInterior,
  staleInRegion,
} from './applyEdits';
export { insideList } from './insideList';
export { interiorIdsOf } from './regionFiles';
export { allTileSrcs } from './tiles';
export { editedTrails, isTrailEdit, readTrails, staleTrailEdits, withTrails } from './trails';
