export const MAP_STYLES = [
  {
    id: "voyager",
    label: "Crisp",
    url: "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json"
  },
  {
    id: "positron",
    label: "Minimal",
    url: "https://tiles.openfreemap.org/styles/positron"
  },
  {
    id: "liberty",
    label: "Atlas",
    url: "https://tiles.openfreemap.org/styles/liberty"
  },
  {
    id: "night",
    label: "Night",
    url: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
  }
];

export const MINI_MAP_STYLE = MAP_STYLES[0].url;

export const OSM_FALLBACK_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
  },
  layers: [
    {
      id: "osm-tiles",
      type: "raster",
      source: "osm"
    }
  ]
};
