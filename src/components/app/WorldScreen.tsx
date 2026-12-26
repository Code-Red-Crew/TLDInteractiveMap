import { useLayoutEffect, useRef } from 'react';
import { regions } from '../../data/regions';
import { world } from '../../data/world';
import { followExit, selectionActions } from '../../hooks/selectionActions';
import { useSettings } from '../../hooks/useSettings';
import { text } from '../../text_resources';
import { ownedExpansions } from '../../utils/ownedExpansions';
import { AboutMap } from '../sidebar/AboutMap';
import { LanguageSelect } from '../sidebar/LanguageSelect';
import { OfflineMaps } from '../sidebar/OfflineMaps';
import { WorldKey } from '../world/WorldKey';
import { WorldMap } from '../world/WorldMap';
import { DataUse } from './DataUse';
import { WorldOverview } from './WorldOverview';

/** The first screen: the world map, with a list of the regions and their exits below it. */
export function WorldScreen() {
  const { settings } = useSettings();
  const mapFrame = useRef<HTMLDivElement>(null);

  // On phones the map is wider than the screen. Its middle is Mystery Lake, where most games start.
  useLayoutEffect(() => {
    const frame = mapFrame.current;
    if (frame) frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2;
  }, []);

  return (
    <div className="world" data-map-brightness={settings.mapBrightness}>
      <main>
        <h1 className="visually-hidden">{text.pages.home.title}</h1>
        <div className="world-sheet">
          <header>
            <h2>{text.world.title}</h2>
            <p>{text.world.hint}</p>
            <LanguageSelect />
          </header>
          <div className="world-frame" ref={mapFrame}>
            <WorldMap
              world={world}
              regions={regions}
              owned={ownedExpansions(settings)}
              onOpen={selectionActions.select}
            />
          </div>
          <WorldKey />
        </div>
        <div className="world-details">
          <p>{text.world.note}</p>
          <h2>{text.connections.title}</h2>
          <WorldOverview
            regions={regions}
            onOpenRegion={selectionActions.select}
            onOpenExit={selectionActions.select}
            onFollow={followExit}
          />
          <OfflineMaps regions={regions} />
          <AboutMap
            description={text.pages.home.description}
            links={regions.map(({ id, name }) => ({
              href: `${import.meta.env.BASE_URL}${id}/`,
              label: text.pages.regionLink(name),
            }))}
          />
          <footer className="legal">
            <p>{text.app.disclaimer}</p>
            <p>{text.app.trademark}</p>
            <DataUse />
          </footer>
        </div>
      </main>
    </div>
  );
}
