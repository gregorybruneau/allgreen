/** The languages Allgreen speaks, its interface, plan phrases and failure messages alike. */
export const LOCALES = ['en', 'fr', 'de', 'es', 'it'] as const
export type Locale = (typeof LOCALES)[number]

/** Each language in its own words, for the language picker. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: 'English',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español',
  it: 'Italiano',
}

export const isLocale = (x: unknown): x is Locale => LOCALES.includes(x as Locale)

/** A language tag such as `de-CH` as one of ours, English otherwise. */
export const localeOf = (tag: string | undefined): Locale => {
  const l = tag?.slice(0, 2).toLowerCase()
  return isLocale(l) ? l : 'en'
}
