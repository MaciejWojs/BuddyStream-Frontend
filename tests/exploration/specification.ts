import { always, eventually, extract, now } from '@antithesishq/bombadil'
import { isAction } from '@antithesishq/bombadil/actions'
import { weighted } from '@antithesishq/bombadil/browser'
import {
  back,
  clicks,
  hovers,
  inputs,
  navigation,
  scroll,
  waitOnce
} from '@antithesishq/bombadil/browser/defaults/actions'

export {
  noHttpErrorCodes,
  noUncaughtExceptions,
  noUnhandledPromiseRejections
} from '@antithesishq/bombadil/browser/defaults/properties'

/** Only somebody faster than a person leaves the page while it still loads, or while it opens the full screen. */
const harmless = /Hydration completed but contains mismatches|Element is not connected/

const errors = extract(({ console }) =>
  console.filter(({ level }) => level === 'error').map(entry => JSON.stringify(entry))
)
const overflow = extract(({ document, window }) => document.documentElement.scrollWidth - window.innerWidth)
const hasMain = extract(({ document }) => !!document.querySelector('main'))
const text = extract(({ document }) => document.body?.innerText ?? '')

export const noConsoleErrors = always(() => errors.current.every(error => harmless.test(error)))

export const noSidewaysScrolling = always(
  now(() => overflow.current > 0).implies(eventually(() => overflow.current <= 0).within(2, 'seconds'))
)

export const pageComesBack = always(
  now(() => !hasMain.current).implies(eventually(() => hasMain.current).within(10, 'seconds'))
)

export const noBrokenText = always(() => !/\b(undefined|NaN|Invalid Date)\b|\[object Object\]/.test(text.current))

// Signing out would make everybody a guest.
const stay = clicks.filter(action => !(isAction(action, 'Click') && /Wyloguj|Sign out/.test(JSON.stringify(action))))

export const actions = weighted([
  [100, stay],
  [60, inputs],
  [25, hovers],
  [20, scroll],
  [10, back],
  [5, navigation],
  [5, waitOnce]
])
