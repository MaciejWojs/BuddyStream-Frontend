<template>
  <div v-if="user">
    <h1>Ustawienia konta</h1>

    <div class="columns">
      <div class="column">
        <BasePanel title="Zdjęcie profilowe">
          <div class="picture">
            <UserAvatar
              :name="user.username"
              :avatar-key="user.avatar_key"
              :placeholder="user.avatar_placeholder"
              :size="6"
            />
            <div>
              <p>Widać je na czacie, na kanale i w kartach transmisji.</p>
              <BaseImagePicker :upload="uploadAvatar">Wgraj zdjęcie</BaseImagePicker>
            </div>
          </div>
        </BasePanel>

        <BasePanel title="Dane konta">
          <AccountField
            name="username"
            label="Nazwa użytkownika"
            hint="Od 3 do 30 znaków: litery bez polskich znaków, cyfry, _ i -. Zacznij od litery."
            autocomplete="nickname"
            autocapitalize="none"
            spellcheck="false"
            :schema="usernameSchema"
            :save="account.changeUsername"
            taken="Ta nazwa jest już zajęta. Wybierz inną."
          />
          <AccountField
            name="email"
            label="E-mail"
            hint="Adres zmieni się od razu po zapisaniu."
            type="email"
            autocomplete="email"
            spellcheck="false"
            :schema="emailSchema"
            :save="account.changeEmail"
            taken="Ten e-mail należy do innego konta."
          />
        </BasePanel>
      </div>

      <div class="column">
        <ModeratorsPanel id="moderators" title="Moderatorzy na twoim czacie">
          <p class="note">Mogą usuwać i przywracać wiadomości oraz blokować widzów podczas twoich transmisji.</p>
        </ModeratorsPanel>
        <BlockedUsersPanel v-if="can('USER.MANAGE')" />
        <BasePanel title="To urządzenie">
          <BaseButton variant="outline" icon="lucide:log-out" @click="signOut">Wyloguj się</BaseButton>
        </BasePanel>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
useHead({ title: 'Ustawienia konta' })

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
</style>
