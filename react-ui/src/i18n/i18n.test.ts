import { describe, expect, it } from 'vitest';

import { en } from './en';
import { vi } from './vi';

describe('i18n dictionaries (I18N-004)', () => {
  it('vi and en have exactly the same keys', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(vi).sort());
  });

  it('has no empty strings and matching {placeholders}', () => {
    const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
    for (const key of Object.keys(vi) as (keyof typeof vi)[]) {
      expect(vi[key].trim(), key).not.toBe('');
      expect(en[key].trim(), key).not.toBe('');
      expect(placeholders(en[key]), `placeholders of ${key}`).toBe(placeholders(vi[key]));
    }
  });
});
