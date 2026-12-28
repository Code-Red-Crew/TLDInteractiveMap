/** Vehicles that the 3D map draws in their own way. The files of the 3D maps have these values. */
export enum VehicleKind {
  Car = 'car',
  Truck = 'truck',
  /** With a box for goods. */
  Lorry = 'lorry',
  /** The large ones of a mine. */
  DumpTruck = 'dump-truck',
  Tractor = 'tractor',
  Wagon = 'wagon',
  LogWagon = 'log-wagon',
  /** Nothing is on it. */
  FlatWagon = 'flat-wagon',
  /** A tub on wheels. */
  OreWagon = 'ore-wagon',
  Locomotive = 'locomotive',
  SteamLocomotive = 'steam-locomotive',
  /** For goods, on the ground. */
  Container = 'container',
  /** With oars, upside down on the shore. */
  Boat = 'boat',
  Speeder = 'speeder',
  Plane = 'plane',
  BushPlane = 'bush-plane',
  Helicopter = 'helicopter',
  Airliner = 'airliner',
  AirlinerPart = 'airliner-part',
  /** A part that broke off. */
  Wreck = 'wreck',
}
