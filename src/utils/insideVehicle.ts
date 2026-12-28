import { ROOM_COLORS as COLORS } from '../constants/rooms';
import type { InsideVehicle } from '../data/roomsSchema';
import { VehicleInside } from '../enums/VehicleInside';
import type { Land } from '../types/space';
import {
  addAirlinerFront,
  addAirlinerMiddle,
  addBushPlane,
  addCrashedBushPlane,
  addHelicopter,
} from './insideAircraft';
import { addSedan, addTractor, addTruck } from './insideCars';
import { addRailSpeeder, addWagon } from './insideRailway';
import { ShapeFrame } from './shapeFrame';
import { ShapeMesh } from './shapeMesh';

const vehicles: Record<VehicleInside, (frame: ShapeFrame) => void> = {
  [VehicleInside.Wagon]: addWagon,
  [VehicleInside.RailSpeeder]: addRailSpeeder,
  [VehicleInside.Truck]: (frame) => addTruck(frame, COLORS.truck),
  [VehicleInside.TruckDamaged]: (frame) => addTruck(frame, COLORS.truckWreck, true),
  [VehicleInside.TruckPrison]: (frame) => addTruck(frame, COLORS.truckPrison),
  [VehicleInside.Sedan]: (frame) => addSedan(frame, COLORS.sedan),
  [VehicleInside.SedanDamaged]: (frame) => addSedan(frame, COLORS.sedanWreck, true),
  [VehicleInside.Tractor]: addTractor,
  [VehicleInside.BushPlane]: addCrashedBushPlane,
  [VehicleInside.BushPlaneIntact]: addBushPlane,
  [VehicleInside.Helicopter]: addHelicopter,
  [VehicleInside.AirlinerFront]: addAirlinerFront,
  [VehicleInside.AirlinerMiddle]: addAirlinerMiddle,
};

/** A vehicle with its roof off. */
export function insideVehicle({ vehicle, middle, turn }: InsideVehicle, land: Land): Float32Array {
  const mesh = new ShapeMesh();
  const [x, y] = middle;
  vehicles[vehicle](
    new ShapeFrame(mesh, { x: x * land.metresPerPixel, z: y * land.metresPerPixel, angle: turn }),
  );
  return mesh.data();
}
