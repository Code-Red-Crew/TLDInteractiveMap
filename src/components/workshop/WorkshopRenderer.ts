import { KEPT_SURFACES } from '../../constants/workshop';
import { CORNER_NUMBERS, SHAPE_INPUTS } from '../../constants/terrainShapes';
import type { SceneModel, TreeKind } from '../../types/space';
import { TerrainRenderer, type Part } from '../terrain/TerrainRenderer';

interface ChangeableList {
  buffer: WebGLBuffer;
  part: Part;
  count: number;
  isShown: boolean;
}

/** Draws a 3D map of which the shapes, trees and ground can change while it is open. */
export class WorkshopRenderer extends TerrainRenderer {
  private readonly lists = new Map<string, ChangeableList>();
  private readonly surfaces = new Map<TexImageSource, WebGLTexture>();
  private readonly fixedParts: readonly Part[];
  private readonly shapeProgram: WebGLProgram | undefined;
  private readonly treeProgram: WebGLProgram | undefined;
  private treeParts: readonly Part[];

  constructor(canvas: HTMLCanvasElement, model: Omit<SceneModel, 'states'>) {
    super(canvas, { ...model, states: [] });
    this.surfaces.set(model.surface, this.surface);
    // As the map puts them together: the shapes, one part for each kind of tree, and the land.
    const [shapes, ...others] = this.parts;
    this.treeParts = others.slice(0, -1);
    this.fixedParts = [...(shapes ? [shapes] : []), ...others.slice(-1)];
    this.shapeProgram = shapes?.program;
    this.treeProgram = this.treeParts[0]?.program;
  }

  /** Shapes under a name. Replaces those that it had. */
  setShapes(name: string, numbers: Float32Array) {
    const { gl } = this;
    const list = this.lists.get(name) ?? this.addList(name);
    if (!list) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, list.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, numbers, gl.DYNAMIC_DRAW);
    list.count = numbers.length / CORNER_NUMBERS;
  }

  /** Writes over a part of the shapes under a name, from one of its numbers on. */
  patchShapes(name: string, start: number, numbers: Float32Array) {
    const { gl } = this;
    const list = this.lists.get(name);
    if (!list) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, list.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, start * Float32Array.BYTES_PER_ELEMENT, numbers);
  }

  showShapes(name: string, isShown: boolean) {
    const list = this.lists.get(name);
    if (list) list.isShown = isShown;
  }

  setTreeKinds(kinds: readonly TreeKind[]) {
    const { treeProgram } = this;
    if (!treeProgram) return;
    this.treeParts = kinds.map((kind) => this.treePart(treeProgram, kind));
    this.arrange();
  }

  setSurface(picture: TexImageSource) {
    const texture = this.surfaces.get(picture) ?? this.surfaceOf(picture);
    this.surface = texture;
    // The latest last. Copying one to the graphics card takes long enough to be felt while a trail is dragged.
    this.surfaces.delete(picture);
    this.surfaces.set(picture, texture);
    for (const [old, unused] of [...this.surfaces].slice(0, -KEPT_SURFACES)) {
      this.gl.deleteTexture(unused);
      this.surfaces.delete(old);
    }
  }

  private addList(name: string): ChangeableList | undefined {
    const { gl, shapeProgram: program } = this;
    if (!program) return undefined;
    const corners = gl.createVertexArray();
    gl.bindVertexArray(corners);
    const buffer = this.inputs(new Float32Array(), SHAPE_INPUTS);
    gl.bindVertexArray(null);
    const list: ChangeableList = {
      buffer,
      count: 0,
      isShown: true,
      part: {
        program,
        draw: () => {
          if (!list.isShown || list.count === 0) return;
          gl.bindVertexArray(corners);
          gl.drawArrays(gl.TRIANGLES, 0, list.count);
        },
      },
    };
    this.lists.set(name, list);
    this.arrange();
    return list;
  }

  /** The land stays last, see `TerrainRenderer`. */
  private arrange() {
    const [shapes, land] = this.fixedParts;
    this.parts = [
      ...(shapes ? [shapes] : []),
      ...[...this.lists.values()].map(({ part }) => part),
      ...this.treeParts,
      ...(land ? [land] : []),
    ];
  }
}
