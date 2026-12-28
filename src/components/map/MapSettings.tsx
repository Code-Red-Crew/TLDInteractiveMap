import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { TOOL_ICONS } from '../../constants/toolIcons';
import { MAP_GAP } from '../../constants/layout';
import type { Settings } from '../../data/settings';
import { useOutsidePress } from '../../hooks/useOutsidePress';
import { text } from '../../text_resources';
import { LanguageSelect } from '../sidebar/LanguageSelect';
import { IconButton } from '../ui/IconButton';
import { IconSizeSelect } from './IconSizeSelect';
import { MapBrightnessSelect } from './MapBrightnessSelect';
import { MapDetailsField } from './MapDetailsField';

interface MapSettingsProps {
  settings: Settings;
  /** What the open map has, so that only switches that do something are shown. */
  hasPlaceNames: boolean;
  hasHeights: boolean;
  hasPaperGrain: boolean;
  hasTrees: boolean;
  onChange: (changes: Partial<Settings>) => void;
}

/** A button on the map with a gear, and the panel that it opens: how the map looks, and the language. */
export function MapSettings({
  settings,
  hasPlaceNames,
  hasHeights,
  hasPaperGrain,
  hasTrees,
  onChange,
}: MapSettingsProps) {
  const [isOpen, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const titleId = useId();
  const close = useCallback(() => setOpen(false), []);
  useOutsidePress(root, isOpen, close);

  // As a popover it lies over everything, and is not cut off by the plan of a building, which is low on phones.
  useLayoutEffect(() => {
    if (!isOpen || !root.current || !panel.current) return;
    const button = root.current.getBoundingClientRect();
    const isAtRight = button.left > window.innerWidth / 2;
    Object.assign(panel.current.style, {
      top: `${button.top}px`,
      left: isAtRight ? 'auto' : `${button.right + MAP_GAP}px`,
      right: isAtRight ? `${window.innerWidth - button.left + MAP_GAP}px` : 'auto',
      maxHeight: `${window.innerHeight - button.top - MAP_GAP}px`,
    });
    panel.current.showPopover();
  }, [isOpen]);

  // It does not move along with its button.
  useEffect(() => {
    if (!isOpen) return;
    window.addEventListener('resize', close);
    return () => window.removeEventListener('resize', close);
  }, [isOpen, close]);

  return (
    <div
      ref={root}
      className="map-settings"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isOpen) return;
        // Only the panel, not also the building or marker behind it.
        event.stopPropagation();
        close();
        root.current?.querySelector('button')?.focus();
      }}
    >
      <IconButton
        label={text.settings.title}
        path={TOOL_ICONS.gear}
        isExpanded={isOpen}
        onClick={() => setOpen(!isOpen)}
      />
      {isOpen && (
        <section
          ref={panel}
          className="map-settings-panel"
          aria-labelledby={titleId}
          popover="manual"
        >
          <h2 id={titleId}>{text.settings.title}</h2>
          <MapDetailsField
            showPlaceNames={settings.showPlaceNames}
            showPaperGrain={settings.showPaperGrain}
            showHeights={settings.showHeights}
            showTrees={settings.showTrees}
            groupMarkers={settings.groupMarkers}
            hasPlaceNames={hasPlaceNames}
            hasHeights={hasHeights}
            hasPaperGrain={hasPaperGrain}
            hasTrees={hasTrees}
            onChange={onChange}
          />
          <IconSizeSelect
            value={settings.iconSize}
            onChange={(iconSize) => onChange({ iconSize })}
          />
          <MapBrightnessSelect
            value={settings.mapBrightness}
            onChange={(mapBrightness) => onChange({ mapBrightness })}
          />
          <LanguageSelect />
        </section>
      )}
    </div>
  );
}
