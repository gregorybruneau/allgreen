import type { BrowserContext, Page } from '@playwright/test'
import type { RecordedAction } from './recorded.js'

type Sink = (page: Page, action: unknown, code: string) => void

/** The non-public part of Playwright's `BrowserContext` the recorder uses (Playwright 1.65.1). */
type RecordingContext = {
  _startRecording(
    params: { language: 'jsonl' },
    sink: { actionAdded: Sink; actionUpdated: Sink; signalAdded: Sink },
  ): Promise<void>
}

/**
 * Starts Playwright's recorder on `context`, reporting each action (`added`, or `updated` when it replaces the
 * previous one) to `on`; it stops with the context. The only module that knows this internal API.
 */
export async function startRecording(
  context: BrowserContext,
  on: (kind: 'added' | 'updated', page: Page, action: RecordedAction) => void,
): Promise<void> {
  const ctx = context as unknown as RecordingContext
  const sink =
    (kind: 'added' | 'updated'): Sink =>
    (page, _action, code) =>
      on(kind, page, JSON.parse(code) as RecordedAction)
  await ctx._startRecording(
    { language: 'jsonl' },
    {
      actionAdded: sink('added'),
      actionUpdated: sink('updated'),
      // a popup or a download after a click: `code` is that click with its signal, or empty
      signalAdded: (page, action, code) => code && sink('updated')(page, action, code),
    },
  )
}
