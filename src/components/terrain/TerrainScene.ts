import { MAX_PIXEL_RATIO, SHOW_DISTANCE, SHOWN_PART } from '../../constants/terrain';
import type { Marker, Place } from '../../data/schema';
import type { Terrain } from '../../data/terrainSchema';
import type { DrawnMarker } from '../../types/drawnMarker';
import type { Point, Size } from '../../types/geometry';
import type { Land, OrbitView } from '../../types/space';
import { isInSight, onLand, readLand } from '../../utils/land';
import { zoomToSplit } from '../../utils/markerGroups';
import { focalLength, projection } from '../../utils/orbitView';
import { OrbitControls } from './OrbitControls';
import { flatZoom, TerrainOverlay, type LandLine } from './TerrainOverlay';
import { TerrainRenderer } from './TerrainRenderer';

interface SceneHandlers {
  onSelect: (marker: Marker) => void;
  /** A click beside all markers. */
  onClickLand: () => void;
}

/** Everything that exists only while the 3D map is on the page. */
interface Stage {
  host: HTMLElement;
  picture: HTMLCanvasElement;
  overlayCanvas: HTMLCanvasElement;
  renderer: TerrainRenderer;
  overlay: TerrainOverlay;
  controls: OrbitControls;
  resizes: ResizeObserver;
}

/** A 3D map: joins its picture, what is drawn over it and the controls. Draws only when something changed. */
export class TerrainScene {
  readonly land: Land;
  private readonly terrain: Terrain;
  private stage: Stage | undefined;
  private frame = 0;
  private handlers: SceneHandlers = { onSelect: () => undefined, onClickLand: () => undefined };

  constructor(terrain: Terrain, image: Size) {
    this.terrain = terrain;
    this.land = readLand(terrain, image);
  }

  /** Puts the map into an element. `onRefused` is called when this browser cannot draw it, or stops doing so. */
  attach(host: HTMLElement, onRefused: () => void) {
    const [picture, overlayCanvas] = [
      document.createElement('canvas'),
      document.createElement('canvas'),
    ] as const;
    picture.className = 'terrain-picture';
    let renderer: TerrainRenderer;
    try {
      renderer = new TerrainRenderer(picture, this.terrain, this.land);
    } catch (error) {
      console.error(error);
      onRefused();
      return;
    }
    picture.addEventListener('webglcontextlost', () => {
      // Also sent when the map is closed.
      if (this.stage?.picture === picture) onRefused();
    });
    host.append(picture, overlayCanvas);
    const overlay = new TerrainOverlay(overlayCanvas, this.land);
    const controls = new OrbitControls(host, this.land, {
      onView: (view) => {
        host.style.setProperty('--map-rotation', `${-view.bearing}deg`);
        this.redraw();
      },
      onClick: this.handleClick,
      onHover: this.handleHover,
    });
    const resizes = new ResizeObserver(() => this.redraw());
    resizes.observe(host);
    this.stage = { host, picture, overlayCanvas, renderer, overlay, controls, resizes };
    // The names are drawn with a font that may still load.
    void document.fonts.ready.then(() => this.redraw());
    this.redraw();
  }

  detach() {
    const { stage } = this;
    this.stage = undefined;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (!stage) return;
    stage.controls.dispose();
    stage.resizes.disconnect();
    stage.renderer.dispose();
    stage.picture.remove();
    stage.overlayCanvas.remove();
  }

  /** For the buttons. */
  controls(): OrbitControls | undefined {
    return this.stage?.controls;
  }

  setHandlers(handlers: SceneHandlers) {
    this.handlers = handlers;
  }

  setMarkers(markers: readonly DrawnMarker[], isGrouped: boolean) {
    this.stage?.overlay.setMarkers(markers, isGrouped);
    this.redraw();
  }

  setPlaces(places: readonly Place[], highlighted: Place | undefined) {
    this.stage?.overlay.setPlaces(places, highlighted);
    this.redraw();
  }

  setLines(lines: readonly LandLine[]) {
    this.stage?.overlay.setLines(lines);
    this.redraw();
  }

  /** Lays a picture of the whole map over the land. */
  setSurface(picture: TexImageSource) {
    this.stage?.renderer.setSurface(picture);
    this.redraw();
  }

  /** Goes to a spot of the map, unless it can be seen well already: not below the `lowest` part of the screen. */
  show(spot: Point, lowest: number) {
    const { stage } = this;
    if (!stage) return;
    const view = stage.controls.current();
    const screen = this.screen(stage);
    const target = onLand(this.land, spot);
    const { eye, place } = projection(view, screen);
    const at = place(target);
    const isSeen =
      at !== undefined &&
      at.away < 4 * SHOW_DISTANCE &&
      at.x > screen.width * SHOWN_PART.least &&
      at.x < screen.width * SHOWN_PART.most &&
      at.y > screen.height * SHOWN_PART.least &&
      at.y < screen.height * lowest &&
      isInSight(this.land, eye, target);
    if (isSeen) return;
    stage.controls.goTo({ ...view, target, distance: Math.min(view.distance, SHOW_DISTANCE) });
  }

  private screen({ host }: Stage): Size {
    return { width: Math.max(host.clientWidth, 1), height: Math.max(host.clientHeight, 1) };
  }

  private redraw() {
    if (this.frame || !this.stage) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      if (this.stage) this.draw(this.stage, this.stage.controls.current());
    });
  }

  private draw(stage: Stage, view: OrbitView) {
    const { picture, renderer, overlay, host } = stage;
    const screen = this.screen(stage);
    const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
    const [width, height] = [
      Math.round(screen.width * ratio),
      Math.round(screen.height * ratio),
    ] as const;
    if (picture.width !== width) picture.width = width;
    if (picture.height !== height) picture.height = height;
    renderer.draw(view, screen, getComputedStyle(host).getPropertyValue('--haze').trim());
    overlay.draw(view, screen);
  }

  private readonly handleHover = (point: Point | undefined) => {
    const { stage } = this;
    if (!stage?.overlay.setHovered(point)) return;
    const name = stage.overlay.hoveredName();
    stage.host.classList.toggle('is-over-marker', name !== undefined);
    if (name === undefined) stage.host.removeAttribute('title');
    else stage.host.title = name;
    this.redraw();
  };

  /** Opens a marker, or goes nearer to a group until it comes apart. */
  private readonly handleClick = (point: Point) => {
    const { stage } = this;
    if (!stage) return;
    const drawn = stage.overlay.markerAt(point);
    if (!drawn) {
      this.handlers.onClickLand();
      return;
    }
    if (!drawn.members) {
      this.handlers.onSelect(drawn.marker);
      return;
    }
    const view = stage.controls.current();
    const screen = this.screen(stage);
    const zoom = zoomToSplit(drawn.members, screen, flatZoom(view, this.land, screen));
    stage.controls.goTo({
      ...view,
      target: onLand(this.land, drawn.spot),
      distance: (focalLength(screen) * this.land.metresPerPixel) / 2 ** zoom,
    });
  };
}
