import { describe, expect, it } from 'vitest'
import { createI18n } from 'vue-i18n'
import { ApiError, NetworkError } from './api.js'
import { appState } from './app-mode.js'
import { errorText, issueText, planIssueText } from './errors.js'
import en from './i18n/en.js'
import fr from './i18n/fr.js'

const i18n = (locale: 'en' | 'fr') =>
  createI18n({ legacy: false, locale, messages: { en, fr } }).global
const err = (code: string, details = {}) => new ApiError(400, code, 'raw server text', details)

describe('errorText', () => {
  it.each([
    ['forbidden', 'npx allgreen ui'],
    ['notFound', 'no longer exists'],
    ['exists', 'already has an Allgreen project'],
    ['tooLarge', '1 MB'],
    ['badRequest', 'could not understand'],
    ['unsupportedMediaType', 'could not understand'],
    ['runInProgress', 'already in progress'],
    ['invalid', 'not valid'],
    ['offSitePath', 'not on the project’s site'],
  ])('translates %s without the raw server text', (code, text) => {
    const message = errorText(err(code), i18n('en'))
    expect(message).toContain(text)
    expect(message).not.toContain('raw server text')
  })

  it.each(['en', 'fr'] as const)(
    'explains an unreadable secrets file in plain words (%s)',
    (locale) => {
      const message = errorText(err('secretsUnreadable'), i18n(locale))
      expect(message).not.toContain('raw server text')
      expect(message).not.toMatch(/JSON|secrets\.local|\//)
      expect(message).toMatch(/secret/i)
    },
  )

  it.each(['en', 'fr'] as const)(
    'tells to unlock the keychain, never to delete a file (%s)',
    (locale) => {
      const message = errorText(err('keychainUnavailable'), i18n(locale))
      expect(message).not.toContain('raw server text')
      expect(message).toMatch(/keychain|trousseau/)
      expect(message).not.toMatch(/fichier|file|supprim|delete/i)
    },
  )

  it.each(['en', 'fr'] as const)('asks to enter the secrets again (%s)', (locale) => {
    const message = errorText(err('keychainEntryUnreadable'), i18n(locale))
    expect(message).not.toContain('raw server text')
    expect(message).toMatch(/Secrets/)
    expect(message).not.toMatch(/unlock|déverrouill/i)
  })

  it('names the secrets that have no value', () => {
    expect(errorText(err('missingSecrets', { names: ['A', 'B_2'] }), i18n('en'))).toContain(
      'A, B_2',
    )
  })

  it('names the missing browsers and the command that installs them', () => {
    const text = errorText(err('browsersMissing', { browsers: ['webkit'] }), i18n('fr'))
    expect(text).toContain('webkit')
    expect(text).toContain('npx allgreen install-browsers')
    expect(text).not.toContain('raw server text')
  })

  it.each(['en', 'fr'] as const)('never points to the terminal in the app (%s)', (locale) => {
    appState.value = { open: null }
    try {
      for (const e of [
        new NetworkError(),
        err('forbidden'),
        err('browsersMissing', { browsers: ['webkit'] }),
      ])
        expect(errorText(e, i18n(locale))).not.toMatch(/npx|terminal/i)
      expect(errorText(err('browsersMissing', { browsers: ['webkit'] }), i18n('en'))).toBe(
        'Some browsers are missing: webkit. Get them from the Browsers screen.',
      )
    } finally {
      appState.value = undefined
    }
  })

  it('says the server may have stopped when the request never got an answer', () => {
    expect(errorText(new NetworkError(), i18n('en'))).toContain('npx allgreen ui')
    expect(errorText(new NetworkError(), i18n('fr'))).toContain('npx allgreen ui')
  })

  it('does not blame the network for a programming error', () => {
    expect(errorText(new TypeError('x is undefined'), i18n('en'))).toContain('x is undefined')
  })

  it('keeps the raw text only for an internal error', () => {
    expect(errorText(err('internal'), i18n('en'))).toContain('raw server text')
    expect(errorText(new Error('boom'), i18n('en'))).toContain('boom')
  })

  it('speaks French', () => {
    const fr = i18n('fr')
    expect(errorText(err('forbidden'), fr)).toContain('npx allgreen ui')
    expect(errorText(err('forbidden'), fr)).not.toBe(errorText(err('forbidden'), i18n('en')))
    expect(errorText(new NetworkError(), fr)).toMatch(/répond/)
    expect(errorText(err('missingSecrets', { names: ['A'] }), fr)).toContain('A')
  })
})

describe('issueText', () => {
  it('uses the field message when there is one', () => {
    expect(issueText({ path: 'devices.3', message: 'Unknown device name' }, i18n('en'))).toBe(
      en.project.invalid.devices,
    )
    expect(issueText({ path: 'baseUrl', message: 'x' }, i18n('fr'))).toBe(
      fr.project.invalid.baseUrl,
    )
  })

  it('names any other setting in plain words, never the raw message', () => {
    const text = issueText({ path: 'basicAuth.extra', message: 'Unrecognized key' }, i18n('en'))
    expect(text).toContain('basicAuth › extra')
    expect(text).not.toContain('Unrecognized')
  })

  it('explains an unreadable file', () => {
    expect(issueText({ path: '', message: 'Unexpected end of JSON input' }, i18n('fr'))).toBe(
      fr.project.unreadable,
    )
  })
})

describe('planIssueText', () => {
  it('names the step, counted from 1, and the plan field in plain words', () => {
    const text = planIssueText({ path: 'steps.2.target.text', message: 'Too small' }, i18n('en'))
    expect(text).toBe(`Step 3: ${en.plan.invalid.text}`)
  })

  it('explains an unreadable plan file and an empty plan name', () => {
    expect(planIssueText({ path: '', message: 'Unexpected token' }, i18n('fr'))).toBe(
      fr.project.unreadable,
    )
    expect(planIssueText({ path: 'name', message: 'x' }, i18n('en'))).toBe(en.plan.invalid.name)
  })

  it('never shows the raw message of an unknown field', () => {
    const text = planIssueText({ path: 'steps.0.extra', message: 'Unrecognized key' }, i18n('en'))
    expect(text).toBe(`Step 1: ${en.plan.invalid.other}`)
    expect(text).not.toMatch(/Unrecognized|steps|› 0/)
  })
})
