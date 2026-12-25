import type { Map as LeafletMap, Popup } from 'leaflet';
import { POPUP_PAN_PADDING_BOTTOM_RIGHT, POPUP_PAN_PADDING_TOP_LEFT } from '../../constants/map';
import { panIntoView } from '../../utils/panIntoView';
import { rotatePoint } from '../../utils/rotation';

/**
 * Makes the popup move the map into view the way it looks on screen. Leaflet's own check does not know
 * that the map is turned by `rotation` degrees and that its container reaches past the visible area.
 * `roomRight` is kept free on the right, in screen pixels, for what lies over the map there.
 */
export function turnPopupPan(
  popup: Popup,
  map: LeafletMap,
  rotation: number,
  roomRight: number,
): void {
  popup._adjustPan = () => {
    const card = popup.getElement()?.querySelector('.leaflet-popup-content-wrapper');
    const visible = map.getContainer().parentElement;
    if (!card || !visible) return;

    const shift = panIntoView(
      card.getBoundingClientRect(),
      visible.getBoundingClientRect(),
      POPUP_PAN_PADDING_TOP_LEFT,
      { ...POPUP_PAN_PADDING_BOTTOM_RIGHT, x: roomRight },
    );
    if (!shift.x && !shift.y) return;
    const turned = rotatePoint(shift, -rotation);
    // Leaflet jumps when it is further than a screen, and a glide that still runs would move the map a second time.
    map.stop();
    map.panBy([turned.x, turned.y]);
  };
}
