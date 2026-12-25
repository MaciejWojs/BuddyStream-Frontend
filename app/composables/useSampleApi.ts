import type { sampleApi } from '~/mocks/samples'

/** The stream that the signed-in user broadcasts in the sample data. */
export const SAMPLE_OWN_STREAM = 'wlasna'

/**
 * Stands in for `useApi` where the backend has no endpoint yet. To connect one, call `useApi` instead.
 * The sample data loads only when it is asked for.
 */
export function useSampleApi() {
  return async <T>(...request: Parameters<typeof sampleApi>) => {
    const { sampleApi } = await import('~/mocks/samples')
    return (await sampleApi(...request)) as T
  }
}
