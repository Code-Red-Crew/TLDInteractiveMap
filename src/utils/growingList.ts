import { FIRST_ROOM } from '../constants/terrainShapes';

/** What the lists for the graphics card have in common, such as `Float32Array`. */
interface NumberList<T> {
  readonly length: number;
  [index: number]: number;
  set: (numbers: ArrayLike<number>) => void;
  subarray: (from: number, to: number) => T;
}

/** A list for the graphics card that gets longer: a plain list of millions of numbers takes several times the memory. */
export class GrowingList<T extends NumberList<T>> {
  private list: T;
  private used = 0;
  private readonly create: (length: number) => T;

  constructor(create: (length: number) => T) {
    this.create = create;
    this.list = create(FIRST_ROOM);
  }

  get length(): number {
    return this.used;
  }

  push(...numbers: readonly number[]) {
    if (this.used + numbers.length > this.list.length) {
      const longer = this.create(2 * (this.used + numbers.length));
      longer.set(this.list);
      this.list = longer;
    }
    for (const number of numbers) this.list[this.used++] = number;
  }

  /** What is in it now, without a copy. */
  data(): T {
    return this.list.subarray(0, this.used);
  }
}
