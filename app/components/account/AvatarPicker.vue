<template>
  <div ref="zone" class="picture" :class="{ over: isOverDropZone }">
    <UserAvatar :name="user.username" :avatar-key="user.avatar_key" :placeholder="user.avatar_placeholder" :size="6" />
    <div>
      <p>{{ $t('settings.pictureText') }}</p>
      <p class="drop">{{ $t('settings.pictureDrop') }}</p>
      <BaseImagePicker ref="picker" :upload="change">{{ $t('settings.uploadPicture') }}</BaseImagePicker>
    </div>
    <AvatarCropper ref="cropper" />
  </div>
</template>

<script setup lang="ts">
/** The picture of the user. A new one is chosen or dropped here, and cropped before it is sent. */
const { upload } = defineProps<{
  user: Pick<User, 'username' | 'avatar_key' | 'avatar_placeholder'>
  upload: (image: File) => Promise<unknown>
}>()

const zone = useTemplateRef('zone')
const picker = useTemplateRef('picker')
const cropper = useTemplateRef('cropper')

const { isOverDropZone } = useDropZone(zone, {
  multiple: false,
  onDrop: files => picker.value?.send(files?.[0])
})

async function change(file: File) {
  const image = await cropper.value!.crop(file)
  if (image) await upload(image)
}
</script>

<style scoped>
.picture {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.over > .avatar {
  outline: 3px dashed var(--color-brand);
  outline-offset: 4px;
}

p {
  margin-bottom: 0.75rem;
  color: var(--color-text-muted);
}

@media (width < 48rem), (height < 30rem) {
  .picture {
    flex-wrap: wrap;
  }

  .picture > div {
    flex: 1 1 12rem;
  }
}

/* Nothing to drag a file with. */
@media (hover: none) {
  .drop {
    display: none;
  }
}
</style>
