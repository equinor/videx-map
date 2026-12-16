import { GeoJSONModule } from '../src/GeoJSONModule';
import { FeatureProps } from '../src/GeoJSONModule/interfaces';

describe('GeoJSONModule fill', () => {
  const square = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
    [0, 0],
  ];
  const collection = (): GeoJSON.FeatureCollection => ({
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: {},
        geometry: { type: 'Polygon', coordinates: [square] },
      },
      {
        type: 'Feature',
        properties: {},
        geometry: { type: 'MultiPolygon', coordinates: [[square], [square]] },
      },
    ],
  });
  const createModule = () => {
    const module = new GeoJSONModule({});
    // Only the projection is used when adding features
    module.pixiOverlay = {
      utils: {
        latLngToLayerPoint: ([lat, lng]: [number, number]) => ({
          x: lng,
          y: lat,
        }),
      },
    } as unknown as GeoJSONModule['pixiOverlay'];
    return module;
  };
  const props = (fillOpacity: number) => (): FeatureProps => ({
    id: 0,
    label: '',
    style: { lineColor: '#000000', lineWidth: 0.1, fillOpacity },
  });

  test('Should skip fill meshes when fill is transparent', () => {
    const module = createModule();
    module.set(collection(), props(0));
    expect(module.polygons.features[0].fill).toBeUndefined();
    expect(module.multipolygons.features.every(f => !f.fill)).toBeTruthy();
    expect(module.polygons.container.children).toHaveLength(1);
    expect(module.multipolygons.container.children).toHaveLength(2);
  });

  test('Should create fill meshes when fill is visible', () => {
    const module = createModule();
    module.set(collection(), props(0.5));
    expect(module.polygons.features[0].fill).toBeDefined();
    expect(module.multipolygons.features.every(f => f.fill)).toBeTruthy();
    expect(module.polygons.container.children).toHaveLength(2);
    expect(module.multipolygons.container.children).toHaveLength(4);
  });
});

describe('GeoJSONModule minZoom', () => {
  test('Should be visible at all zooms without minZoom', () => {
    const module = new GeoJSONModule({});
    module.resize(0);
    expect(module.root.visible).toBeTruthy();
  });

  test('Should hide features below minZoom', () => {
    const module = new GeoJSONModule({ minZoom: 8 });
    module.resize(7);
    expect(module.root.visible).toBeFalsy();
    module.resize(8);
    expect(module.root.visible).toBeTruthy();
  });

  test('Should stay hidden within zoom range when visibility is off', () => {
    const module = new GeoJSONModule({ minZoom: 8 });
    module.resize(10);
    module.setVisibility(false);
    expect(module.root.visible).toBeFalsy();
    module.setVisibility(true);
    expect(module.root.visible).toBeTruthy();
  });

  test('Should apply a new minZoom at the current zoom', () => {
    const module = new GeoJSONModule({});
    module.resize(5);
    module.setMinZoom(8);
    expect(module.root.visible).toBeFalsy();
    module.setMinZoom(undefined);
    expect(module.root.visible).toBeTruthy();
  });
});
