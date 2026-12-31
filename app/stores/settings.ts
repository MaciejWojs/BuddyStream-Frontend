const defaults: UserSettings = { chatLarge: false, chatTimes: true, language: null, notifiesStreams: true }

/** Settings of the signed-in user. They come and go together with the user. */
export const useSettingsStore = defineStore('settings', () => {
  const { send } = useSessionApi()
  const { user } = storeToRefs(useUserStore())
  const settings = computed(() => user.value?.settings ?? defaults)

  /** `PATCH /users/me/settings`. Shown at once, and taken back when the backend refuses. */
  async function change<Name extends keyof UserSettings>(name: Name, value: UserSettings[Name]) {
    const { id } = user.value!
    const before = settings.value[name]
    const show = (shown: UserSettings[Name]) => {
      // Somebody else may have signed in by now.
      if (user.value?.id === id) user.value = { ...user.value, settings: { ...settings.value, [name]: shown } }
    }
    show(value)
    try {
      await send('/users/me/settings', { method: 'PATCH', body: { [name]: value } })
    } catch (error) {
      show(before)
      throw error
    }
  }

  return { settings, change }
})
