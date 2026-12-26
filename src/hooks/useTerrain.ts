import { useEffect, useState } from 'react';
import type { Region } from '../data/schema';
import { terrainSchema, type Terrain } from '../data/terrainSchema';
import { LoadState } from '../enums/LoadState';
import { fetchFile } from '../utils/fetchFile';
import { loadImage } from '../utils/loadImage';

export interface LoadedTerrain {
  terrain: Terrain;
  surface: HTMLImageElement;
}

type TerrainFiles = NonNullable<Region['image']['terrain']>;

/** The land of a 3D map and the picture that lies on it. */
export function useTerrain({ src, surface }: TerrainFiles) {
  const [result, setResult] = useState<{ src: string; loaded?: LoadedTerrain }>();

  useEffect(() => {
    let isCurrent = true;
    Promise.all([fetchFile(src).then((response) => response.json()), loadImage(surface)])
      .then(([data, picture]) => {
        const terrain = terrainSchema.parse(data);
        if (isCurrent) setResult({ src, loaded: { terrain, surface: picture } });
      })
      .catch((error: unknown) => {
        console.error(error);
        if (isCurrent) setResult({ src });
      });
    return () => {
      isCurrent = false;
    };
  }, [src, surface]);

  if (result?.src !== src) return { state: LoadState.Loading };
  const { loaded } = result;
  return { loaded, state: loaded ? LoadState.Ready : LoadState.Failed };
}
