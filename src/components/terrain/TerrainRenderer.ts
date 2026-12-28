import {
  CORNER_NUMBERS,
  SHAPE_INPUTS,
  TREE_INPUTS,
  TREE_NUMBERS,
} from '../../constants/terrainShapes';
import { FAR_LAND, FAR_TREE, HAZE_PARTS } from '../../constants/terrain';
import { LAND_SHADERS, SHAPE_SHADERS, TREE_SHADERS } from '../../constants/terrainShaders';
import { LOW_WALLS } from '../../constants/walls';
import { WallView } from '../../enums/WallView';
import type { Size } from '../../types/geometry';
import type {
  Box3,
  Land,
  Matrix,
  OrbitView,
  Position3,
  SceneModel,
  TreeKind,
} from '../../types/space';
import { distanceTo, isInPicture } from '../../utils/boxes';
import { landTiles } from '../../utils/landTiles';
import { eyeOf, focalLength, viewMatrix } from '../../utils/orbitView';
import { colorParts } from '../../utils/shapeMesh';
import { roomOf, treeTiles } from '../../utils/treeTiles';

/** Bytes of one number in a list for the graphics card. */
const numberBytes = Float32Array.BYTES_PER_ELEMENT;

/** What a part needs to know of a view to leave out what nobody would see. */
export interface Sight {
  matrix: Matrix;
  eye: Position3;
  /** Pixels for a metre that is one metre away. */
  focal: number;
}

export interface Part {
  program: WebGLProgram;
  /** Draws with the program, which is in use and knows the view. */
  draw: (sight: Sight) => void;
}

/** Pixels for a metre at the nearest spot of a box. Undefined when the box is not in the picture. */
const pixelsAt = (box: Box3, { matrix, eye, focal }: Sight) =>
  isInPicture(box, matrix) ? focal / Math.max(distanceTo(box, eye), 1) : undefined;

/**
 * Draws the land, the shapes on it and its trees with WebGL. It knows nothing about markers or the player. What is
 * `protected` is for the workshop, which changes the shapes while they are shown.
 */
export class TerrainRenderer {
  protected readonly gl: WebGL2RenderingContext;
  private readonly land: Land;
  private readonly hasHaze: boolean;
  protected parts: readonly Part[];
  /** Which state of each place in `states` is there. */
  private shown: readonly number[] = [];
  private hasTrees = true;
  private walls = WallView.Full;
  protected surface: WebGLTexture;

  /** Throws when the browser has no WebGL 2, or the graphics card refuses. */
  constructor(
    canvas: HTMLCanvasElement,
    { land, surface, shapes, states, trees, hasHaze }: SceneModel,
  ) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
    if (!gl) throw new Error('This browser has no WebGL 2');
    this.gl = gl;
    this.land = land;
    this.hasHaze = hasHaze;
    // The graphics card gets these ready beside all that follows, which takes longer than anything else here.
    const [shapeProgram, landProgram] = [this.program(SHAPE_SHADERS), this.program(LAND_SHADERS)];
    const treeProgram = trees.length > 0 ? this.program(TREE_SHADERS) : undefined;
    gl.flush();
    this.surface = this.surfaceOf(surface);
    // The land comes last: its pixels take the longest, and those behind a rock or a tree are left out.
    this.parts = [
      this.shapePart(shapeProgram, shapes()),
      ...states.flatMap((place, index) =>
        place.map((make, state) => {
          const part = this.shapePart(shapeProgram, make());
          const draw = (sight: Sight) => {
            if ((this.shown[index] ?? 0) === state) part.draw(sight);
          };
          return { ...part, draw };
        }),
      ),
      ...(treeProgram ? trees.map((kind) => this.treePart(treeProgram, kind)) : []),
      this.landPart(landProgram),
    ];
    this.parts.forEach(({ program }) => this.check(program));
    gl.enable(gl.DEPTH_TEST);
  }

  /** Which state of each place in `states` to draw from now on. The first when it is left out. */
  show(shown: readonly number[]) {
    this.shown = shown;
  }

  showWalls(walls: WallView) {
    this.walls = walls;
  }

  showTrees(isShown: boolean) {
    this.hasTrees = isShown;
  }

  /** `haze` is the colour behind the land, into which far land fades. */
  draw(view: OrbitView, screen: Size, haze: string) {
    const { gl, land } = this;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    const [red, green, blue] = colorParts(haze);
    gl.clearColor(red, green, blue, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const matrix = viewMatrix(view, screen, land);
    const eye = eyeOf(view);
    const sight = {
      matrix,
      eye,
      focal: focalLength({ ...screen, height: gl.drawingBufferHeight }),
    };
    // Without haze it begins farther away than anything is.
    const side = Math.max(land.width, land.depth) * (this.hasHaze ? 1 : 100);
    let last: WebGLProgram | undefined;
    for (const { program, draw } of this.parts) {
      // A program keeps what it was told, and most parts share one.
      if (program === last) {
        draw(sight);
        continue;
      }
      last = program;
      const at = (name: string) => gl.getUniformLocation(program, name);
      gl.useProgram(program);
      gl.uniformMatrix4fv(at('view'), false, matrix);
      gl.uniform3f(at('eye'), eye.x, eye.y, eye.z);
      gl.uniform3f(at('haze'), red, green, blue);
      // Only what lies well behind the middle of the view: zoomed out, the whole map stays clear.
      gl.uniform2f(
        at('hazeReach'),
        view.distance + side * HAZE_PARTS.from,
        view.distance + side * HAZE_PARTS.to,
      );
      gl.uniform3f(
        at('walls'),
        LOW_WALLS[this.walls],
        (eye.x - view.target.x) / view.distance,
        (eye.z - view.target.z) / view.distance,
      );
      gl.uniform2f(at('size'), land.width, land.depth);
      gl.uniform1f(at('detail'), this.hasHaze ? 1 : 0);
      gl.bindTexture(gl.TEXTURE_2D, this.surface);
      draw(sight);
    }
    gl.bindVertexArray(null);
  }

  /** Gives the memory of the graphics card back now, not when the browser gets to it. */
  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  protected surfaceOf(picture: TexImageSource): WebGLTexture {
    const { gl } = this;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    this.finishSurface();
    return texture;
  }

  /** Makes smaller copies of the picture for far land, and keeps it sharp where it is seen from the side. */
  private finishSurface() {
    const { gl } = this;
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const sideways = gl.getExtension('EXT_texture_filter_anisotropic');
    if (!sideways) return;
    const most: unknown = gl.getParameter(sideways.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
    gl.texParameterf(
      gl.TEXTURE_2D,
      sideways.TEXTURE_MAX_ANISOTROPY_EXT,
      typeof most === 'number' ? most : 1,
    );
  }

  /** Begins to make a program. `check` waits until it is ready. */
  private program({ vertex, fragment }: { vertex: string; fragment: string }): WebGLProgram {
    const { gl } = this;
    const program = gl.createProgram();
    for (const [kind, code] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind);
      if (!shader) throw new Error('The graphics card is not available');
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    return program;
  }

  private check(program: WebGLProgram) {
    const { gl } = this;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`The 3D map cannot be drawn: ${gl.getProgramInfoLog(program)}`);
    }
  }

  /** Copies a list to the graphics card and says which numbers of it belong to which input of the program. */
  protected inputs(list: Float32Array, sizes: readonly number[]): WebGLBuffer {
    const { gl } = this;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, list, gl.STATIC_DRAW);
    const stride = sizes.reduce((sum, size) => sum + size, 0) * numberBytes;
    let offset = 0;
    sizes.forEach((size, index) => {
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, size, gl.FLOAT, false, stride, offset);
      offset += size * numberBytes;
    });
    return buffer;
  }

  private landPart(program: WebGLProgram): Part {
    const { gl } = this;
    const { points, triangles, tiles } = landTiles(this.land);
    const corners = gl.createVertexArray();
    gl.bindVertexArray(corners);
    this.inputs(points, [3, 3]);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW);
    return {
      program,
      draw: (sight) => {
        gl.bindVertexArray(corners);
        for (const { box, levels } of tiles) {
          const pixels = pixelsAt(box, sight);
          if (pixels === undefined) continue;
          const level =
            levels.findLast(
              ({ square, error }) =>
                square * pixels <= FAR_LAND.square && error * pixels <= FAR_LAND.error,
            ) ?? levels[0];
          if (!level) continue;
          const offset = level.start * Uint32Array.BYTES_PER_ELEMENT;
          gl.drawElements(gl.TRIANGLES, level.count, gl.UNSIGNED_INT, offset);
        }
      },
    };
  }

  private shapePart(program: WebGLProgram, list: Float32Array): Part {
    const { gl } = this;
    const corners = gl.createVertexArray();
    gl.bindVertexArray(corners);
    this.inputs(list, SHAPE_INPUTS);
    const count = list.length / CORNER_NUMBERS;
    return {
      program,
      draw: () => {
        gl.bindVertexArray(corners);
        gl.drawArrays(gl.TRIANGLES, 0, count);
      },
    };
  }

  protected treePart(program: WebGLProgram, kind: TreeKind): Part {
    const { gl } = this;
    const shapes = [kind.near(), kind.far()] as const;
    const { places, tiles } = treeTiles(kind.places, roomOf(shapes[0]));
    const placeList = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, placeList);
    gl.bufferData(gl.ARRAY_BUFFER, places, gl.STATIC_DRAW);
    const [near, far] = [shapes[0], shapes[1]].map((shape) => {
      const corners = gl.createVertexArray();
      gl.bindVertexArray(corners);
      this.inputs(shape, SHAPE_INPUTS);
      TREE_INPUTS.forEach((_, index) => {
        gl.enableVertexAttribArray(SHAPE_INPUTS.length + index);
        gl.vertexAttribDivisor(SHAPE_INPUTS.length + index, 1);
      });
      return { corners, count: shape.length / CORNER_NUMBERS };
    });
    const stride = TREE_NUMBERS * numberBytes;
    /** Some of the trees that follow each other in the list. */
    const drawTrees = (count: number, start: number, trees: number) => {
      // WebGL has no other way to begin with a later tree.
      let offset = start * stride;
      TREE_INPUTS.forEach((size, index) => {
        const input = SHAPE_INPUTS.length + index;
        gl.vertexAttribPointer(input, size, gl.FLOAT, false, stride, offset);
        offset += size * numberBytes;
      });
      gl.drawArraysInstanced(gl.TRIANGLES, 0, count, trees);
    };
    return {
      program,
      draw: (sight) => {
        if (!this.hasTrees) return;
        for (const [shape, wanted] of [
          [near, false],
          [far, true],
        ] as const) {
          if (!shape) continue;
          gl.bindVertexArray(shape.corners);
          gl.bindBuffer(gl.ARRAY_BUFFER, placeList);
          // Tiles that follow each other are drawn together: seen from afar, that is all of them.
          let [start, trees] = [0, 0];
          for (const { box, highest, start: next, count } of tiles) {
            const pixels = pixelsAt(box, sight);
            if (pixels === undefined || highest * pixels < FAR_TREE !== wanted) continue;
            if (start + trees !== next) {
              if (trees > 0) drawTrees(shape.count, start, trees);
              [start, trees] = [next, 0];
            }
            trees += count;
          }
          if (trees > 0) drawTrees(shape.count, start, trees);
        }
      },
    };
  }
}
