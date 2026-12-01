import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Locale } from '@/lib/format';
import { readPreference, writePreference } from '@/lib/safeStorage';

import { en } from './en';
import { vi, type TranslationKey } from './vi';

export type Lang = 'vi' | 'en';
type Vars = Record<string, string | number>;

const DICTIONARIES: Record<Lang, Record<string, string>> = { vi, en };
const STORAGE_KEY = 'cinebook.lang';

export interface I18nValue {
  lang: Lang;
  locale: Locale;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey, vars?: Vars) => string;
  /** Dịch mã lỗi từ API; mã lạ rơi về error.unknown (I18N-006). */
  tError: (code: string) => string;
  /** Nhãn thể loại; khoá lạ trả nguyên văn (là text, an toàn khi render). */
  tGenre: (genre: string) => string;
}

export const I18nContext = createContext<I18nValue | null>(null);

function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? `{${name}}`));
}

function initialLang(): Lang {
  return readPreference(STORAGE_KEY) === 'en' ? 'en' : 'vi';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    writePreference(STORAGE_KEY, next);
  }, []);

  const value = useMemo<I18nValue>(() => {
    const dict = DICTIONARIES[lang];
    const lookup = (key: string): string => dict[key] ?? vi[key as TranslationKey] ?? key;
    return {
      lang,
      locale: lang === 'vi' ? 'vi-VN' : 'en-US',
      setLang,
      t: (key, vars) => interpolate(lookup(key), vars),
      tError: (code) => {
        const key = `error.${code}`;
        return key in dict ? lookup(key) : lookup('error.unknown');
      },
      tGenre: (genre) => {
        const key = `genre.${genre}`;
        return key in dict ? lookup(key) : genre;
      },
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
