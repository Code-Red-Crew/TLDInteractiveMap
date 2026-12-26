import { HAZE_PARTS } from '../../constants/terrain';
import { LAND_SHADERS, SHAPE_SHADERS, TREE_SHADERS } from '../../constants/terrainShaders';
import type { Terrain } from '../../data/terrainSchema';
import type { Size } from '../../types/geometry';
import type { Land, OrbitView } from '../../types/space';
import { eyeOf, viewMatrix } from '../../utils/orbitView';
import { landShape, standingShapes, treePlaces, treeShape } from '../../utils/terrainShapes';
import { colorParts } from '../../utils/shapeMesh';

/** Bytes of one number in a list for the graphics card. */
const numberBytes = Float32Array.BYTES_PER_ELEMENT;

interface Part {
  program: WebGLProgram;
  corners: WebGLVertexArrayObject;
  draw: () => void;
}

/** Draws the land, the shapes on it and its trees with WebGL. It knows nothing about markers or the player. */
export class TerrainRenderer {
  private readonly gl: WebGL2RenderingContext;
  private readonly land: Land;
  private readonly parts: readonly Part[];
  private readonly surface: WebGLTexture;

  /** Throws when the browser has no WebGL 2, or the graphics card refuses. */
  constructor(canvas: HTMLCanvasElement, terrain: Terrain, land: Land) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
    if (!gl) throw new Error('This browser has no WebGL 2');
    this.gl = gl;
    this.land = land;
    this.surface = this.emptySurface();
    this.parts = [
      this.landPart(),
      this.shapePart(standingShapes(terrain, land)),
      this.treePart(treePlaces(terrain, land)),
    ];
    gl.enable(gl.DEPTH_TEST);
  }

  /** Shows a picture of the whole map on the land. */
  setSurface(picture: TexImageSource) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, this.surface);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    this.finishSurface();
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
    const side = Math.max(land.width, land.depth);
    for (const { program, corners, draw } of this.parts) {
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
      gl.uniform2f(at('size'), land.width, land.depth);
      gl.bindVertexArray(corners);
      gl.bindTexture(gl.TEXTURE_2D, this.surface);
      draw();
    }
    gl.bindVertexArray(null);
  }

  /** Gives the memory of the graphics card back now, not when the browser gets to it. */
  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  /** One pixel in the colour of paper. */
  private emptySurface(): WebGLTexture {
    const { gl } = this;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const pixel = new Uint8Array([206, 195, 170, 255]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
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
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`The 3D map cannot be drawn: ${gl.getProgramInfoLog(program)}`);
    }
    return program;
  }

  /** Copies a list to the graphics card and says which numbers of it belong to which input of the program. */
  private inputs(list: Float32Array, sizes: readonly number[], firstInput = 0, perShape = 0) {
    const { gl } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, list, gl.STATIC_DRAW);
    const stride = sizes.reduce((sum, size) => sum + size, 0) * numberBytes;
    let offset = 0;
    sizes.forEach((size, index) => {
      const input = firstInput + index;
      gl.enableVertexAttribArray(input);
      gl.vertexAttribPointer(input, size, gl.FLOAT, false, stride, offset);
      gl.vertexAttribDivisor(input, perShape);
      offset += size * numberBytes;
    });
  }

  private landPart(): Part {
    const { gl } = this;
    const { corners: list, triangles } = landShape(this.land);
    const corners = gl.createVertexArray();
    gl.bindVertexArray(corners);
    this.inputs(list, [3, 3]);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW);
    return {
      program: this.program(LAND_SHADERS),
      corners,
      draw: () => gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_INT, 0),
    };
  }

  private shapePart(list: Float32Array): Part {
    const { gl } = this;
    const corners = gl.createVertexArray();
    gl.bindVertexArray(corners);
    this.inputs(list, [3, 3, 3]);
    return {
      program: this.program(SHAPE_SHADERS),
      corners,
      draw: () => gl.drawArrays(gl.TRIANGLES, 0, list.length / 9),
    };
  }

  private treePart(places: Float32Array): Part {
    const { gl } = this;
    const tree = treeShape();
    const corners = gl.createVertexArray();
    gl.bindVertexArray(corners);
    this.inputs(tree, [3, 3, 3]);
    this.inputs(places, [4], 3, 1);
    return {
      program: this.program(TREE_SHADERS),
      corners,
      draw: () => gl.drawArraysInstanced(gl.TRIANGLES, 0, tree.length / 9, places.length / 4),
    };
  }
}
