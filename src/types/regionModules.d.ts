// Made from the region and interior files while the site is built, by `vite.regionData.ts`.

declare module 'virtual:regions' {
  const regions: readonly import('../data/regions').RegionSummary[];
  export default regions;
}

declare module 'virtual:search-index' {
  const index: import('../data/searchIndex').SearchIndex;
  export default index;
}
