import { afterEach, describe, expect, it, vi } from 'vitest';
import { LOCALE_STORAGE_KEY } from '../config';
import { detectBrowserLocale, readStoredLocale, resolveInitialLocale, writeStoredLocale } from '../utils/storage';

const memoryStorage = () => {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
};

const setup = ({ stored, languages = ['en-US'] } = {}) => {
  const localStorage = memoryStorage();
  if (stored !== undefined) localStorage.setItem(LOCALE_STORAGE_KEY, stored);
  vi.stubGlobal('window', { localStorage });
  vi.stubGlobal('navigator', { languages, language: languages[0] });
  return localStorage;
};

afterEach(() => vi.unstubAllGlobals());

describe('locale storage', () => {
  it('reads a saved supported locale', () => {
    setup({ stored: 'nl' });
    expect(readStoredLocale()).toBe('nl');
  });

  it('ignores invalid saved values', () => {
    setup({ stored: 'de' });
    expect(readStoredLocale()).toBeNull();
  });

  it('writes only supported locales', () => {
    const storage = setup();
    writeStoredLocale('fr');
    expect(storage.getItem(LOCALE_STORAGE_KEY)).toBe('fr');
    writeStoredLocale('xx');
    expect(storage.getItem(LOCALE_STORAGE_KEY)).toBe('fr');
  });

  it('maps regional browser tags to a supported locale', () => {
    setup({ languages: ['de-DE', 'nl-BE', 'fr-BE'] });
    expect(detectBrowserLocale()).toBe('nl');
  });

  it('prefers the saved choice over the browser language', () => {
    setup({ stored: 'en', languages: ['fr-BE'] });
    expect(resolveInitialLocale()).toBe('en');
  });

  it('prefers a language URL over a saved choice', () => {
    const localStorage = setup({ stored: 'en', languages: ['en-US'] });
    vi.stubGlobal('window', { localStorage, location: { pathname: '/fr/pricing' } });
    expect(resolveInitialLocale()).toBe('fr');
  });

  it('defaults to English when nothing matches', () => {
    setup({ languages: ['de-DE'] });
    expect(resolveInitialLocale()).toBe('en');
  });

  it('survives storage that throws', () => {
    vi.stubGlobal('window', {
      localStorage: {
        getItem: () => { throw new Error('blocked'); },
        setItem: () => { throw new Error('blocked'); },
      },
    });
    vi.stubGlobal('navigator', { languages: [] });
    expect(readStoredLocale()).toBeNull();
    expect(() => writeStoredLocale('fr')).not.toThrow();
    expect(resolveInitialLocale()).toBe('en');
  });
});
