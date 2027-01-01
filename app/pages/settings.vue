<template>
  <div v-if="user">
    <h1>{{ $t('common.settings') }}</h1>

    <div class="columns">
      <div class="column">
        <BasePanel :title="$t('settings.picture')">
          <div class="picture">
            <UserAvatar
              :name="user.username"
              :avatar-key="user.avatar_key"
              :placeholder="user.avatar_placeholder"
              :size="6"
            />
            <div>
              <p>{{ $t('settings.pictureText') }}</p>
              <BaseImagePicker :upload="uploadAvatar">{{ $t('settings.uploadPicture') }}</BaseImagePicker>
            </div>
          </div>
        </BasePanel>

        <BasePanel :title="$t('settings.account')">
          <AccountField
            name="username"
            :label="$t('common.username')"
            :hint="$t('settings.usernameHint')"
            autocomplete="nickname"
            autocapitalize="none"
            spellcheck="false"
            :schema="usernameSchema"
            :save="account.changeUsername"
            :taken="$t('auth.usernameTaken')"
          />
          <AccountField
            name="email"
            :label="$t('common.email')"
            :hint="$t('settings.emailHint')"
            type="email"
            autocomplete="email"
            spellcheck="false"
            :schema="emailSchema"
            :save="account.changeEmail"
            :taken="$t('settings.emailTaken')"
          />
        </BasePanel>
      </div>

      <div class="column">
        <PreferencesPanel />
        <PublishingSettings />
        <ModeratorsPanel id="moderators" :title="$t('settings.moderators')">
          <p class="note">{{ $t('settings.moderatorsText') }}</p>
        </ModeratorsPanel>
        <BlockedUsersPanel v-if="can('USER.MANAGE')" />
        <BasePanel :title="$t('settings.device')">
          <BaseButton variant="outline" icon="lucide:log-out" @click="signOut">{{ $t('common.signOut') }}</BaseButton>
        </BasePanel>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
const { t } = useI18n()
useHead({ title: () => t('common.settings') })

const userStore = useUserStore()
const { user } = storeToRefs(userStore)
const { can } = usePermissions()

const account = useAccountApi()
const uploadImage = useImageUpload()

async function uploadAvatar(image: File) {
  const { key, placeholder } = await uploadImage({ kind: 'avatar' }, () => account.changeAvatar(image))
  user.value = { ...user.value!, avatar_key: key, avatar_placeholder: placeholder }
}

async function signOut() {
  await userStore.logout()
  await navigateTo('/login')
}
</script>

<style scoped>
h1 {
  margin-bottom: 1.5rem;
}

.columns {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(16rem, 5fr);
  align-items: start;
  gap: 1.5rem;
}

.column {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}

.picture {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.picture p,
.note {
  margin-bottom: 0.75rem;
  color: var(--color-text-muted);
}

@media (width < 48rem) {
  .columns {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (width < 48rem), (height < 30rem) {
  .picture {
    flex-wrap: wrap;
  }

  .picture > div {
    flex: 1 1 12rem;
  }
}
</style>
