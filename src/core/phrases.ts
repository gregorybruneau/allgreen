import type { Locale } from './locales.js'
import type { PhraseBook } from './phrases/common.js'
import * as de from './phrases/de.js'
import * as en from './phrases/en.js'
import * as es from './phrases/es.js'
import * as fr from './phrases/fr.js'
import * as it from './phrases/it.js'
import type { Step, Target } from './schema.js'

export type { Locale } from './locales.js'

const BOOKS: Record<Locale, PhraseBook> = { en, fr, de, es, it }

/** Readable noun phrase for a target, e.g. `the 2nd "Add to cart" button in the "Product B" region`. */
export const targetPhrase = (target: Target, locale: Locale): string =>
  BOOKS[locale].targetPhrase(target)

/** Readable phrase for a step; secret values show as `••••` (neither value nor name). */
export const stepPhrase = (step: Step, locale: Locale): string => BOOKS[locale].stepPhrase(step)
