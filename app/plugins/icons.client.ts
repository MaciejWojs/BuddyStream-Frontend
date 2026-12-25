// @ts-expect-error Nuxt Icon generates it without types.
import { init } from '#build/nuxt-icon-client-bundle'
import { addIcon } from '@iconify/vue'

/**
 * Nuxt Icon reads its bundle only when an icon did not come with the page. An icon that changes later, like the one
 * for pause, would then be empty.
 */
export default defineNuxtPlugin(() => init(addIcon))
