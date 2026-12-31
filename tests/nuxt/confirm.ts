import type { VueWrapper } from '@vue/test-utils'

/** Answers a `BaseConfirm` without holding its button. */
export async function confirm(wrapper: VueWrapper) {
  await wrapper.findAll('dialog button').at(-1)!.trigger('dblclick')
}
