import { afterEach, describe, expect, it, vi } from 'vitest';
import { dictionaries } from '../locales';
import { interpolate } from '../utils/interpolate';
import { lookup, translate, __resetMissingReports } from '../utils/translate';

afterEach(() => {
  vi.restoreAllMocks();
  __resetMissingReports();
});

describe('interpolate', () => {
  it('fills named placeholders', () => {
    expect(interpolate('Hello {{ name }}, {{n}} new', { name: 'Ana', n: 3 })).toBe('Hello Ana, 3 new');
  });

  it('leaves unknown placeholders visible', () => {
    expect(interpolate('Hi {{name}}', {})).toBe('Hi {{name}}');
  });
});

describe('translate', () => {
  it('resolves a key per locale', () => {
    expect(translate('en', 'common.language.label')).toBe('Language');
    expect(translate('fr', 'common.language.label')).toBe('Langue');
    expect(translate('nl', 'common.language.label')).toBe('Taal');
  });

  it('falls back to English when a locale key is missing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    dictionaries.fr.common.__onlyEnglish = undefined;
    dictionaries.en.common.__onlyEnglish = 'English only';
    try {
      expect(translate('fr', 'common.__onlyEnglish')).toBe('English only');
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('Missing "fr" translation'));
    } finally {
      delete dictionaries.en.common.__onlyEnglish;
      delete dictionaries.fr.common.__onlyEnglish;
    }
  });

  it('returns the key and reports a missing English source key', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(translate('nl', 'common.does.not.exist')).toBe('common.does.not.exist');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Missing English source key'));
  });

  it('does not return nested objects as text', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(translate('en', 'common.language')).toBe('common.language');
  });
});

const leafPaths = (node, prefix = '') =>
  Object.entries(node).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return value && typeof value === 'object' && !Array.isArray(value)
      ? leafPaths(value, path)
      : [path];
  });

describe('dictionaries', () => {
  const englishPaths = leafPaths(dictionaries.en).sort();

  it.each(['fr', 'nl'])('%s has exactly the English keys', (locale) => {
    expect(leafPaths(dictionaries[locale]).sort()).toEqual(englishPaths);
  });

  it.each(['en', 'fr', 'nl'])('%s has no empty strings and list lengths match English', (locale) => {
    for (const path of englishPaths) {
      const value = lookup(dictionaries[locale], path);
      const source = lookup(dictionaries.en, path);
      if (Array.isArray(source)) {
        expect(Array.isArray(value), path).toBe(true);
        expect(value.length, path).toBe(source.length);
        value.forEach((item) => expect(String(item).trim(), path).not.toBe(''));
      } else {
        expect(typeof value, path).toBe('string');
        expect(value.trim(), path).not.toBe('');
      }
    }
  });

  it.each(['fr', 'nl'])('%s keeps the same {{placeholders}} as English', (locale) => {
    const names = (text) => [...String(text).matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]).sort();
    for (const path of englishPaths) {
      const source = [lookup(dictionaries.en, path)].flat();
      const target = [lookup(dictionaries[locale], path)].flat();
      source.forEach((text, i) => expect(names(target[i]), path).toEqual(names(text)));
    }
  });
});
