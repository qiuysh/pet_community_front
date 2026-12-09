import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MAP_ATTRIBUTION,
  DEFAULT_MAP_TILE_URL,
  emptyPostLocation,
  hasPostCoordinates,
  normalizeMapTileURL,
} from './postLocation';

describe('postLocation', () => {
  it('hasPostCoordinates requires both finite numbers', () => {
    expect(hasPostCoordinates(31.2, 121.5)).toBe(true);
    expect(hasPostCoordinates(null, 121.5)).toBe(false);
    expect(hasPostCoordinates(31.2, undefined)).toBe(false);
  });

  it('emptyPostLocation clears text and coords', () => {
    expect(emptyPostLocation()).toEqual({ location: '', latitude: null, longitude: null });
  });

  it('normalizeMapTileURL keeps valid sources and falls back on unsafe ones', () => {
    expect(normalizeMapTileURL('https://tiles.example.com/{z}/{x}/{y}.png')).toBe(
      'https://tiles.example.com/{z}/{x}/{y}.png',
    );
    expect(normalizeMapTileURL(undefined)).toBe(DEFAULT_MAP_TILE_URL);
    expect(normalizeMapTileURL('https://tiles.example.com/static.png')).toBe(DEFAULT_MAP_TILE_URL);
    expect(normalizeMapTileURL('http://tiles.example.com/{z}/{x}/{y}.png')).toBe(DEFAULT_MAP_TILE_URL);
    expect(normalizeMapTileURL('https://tiles.example.com/{z}/{x}/{y}.png?access_key=demo')).toBe(
      DEFAULT_MAP_TILE_URL,
    );
    expect(DEFAULT_MAP_ATTRIBUTION).toContain('OpenStreetMap');
  });
});
