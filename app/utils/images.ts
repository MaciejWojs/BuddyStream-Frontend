/** In pixels, as in `APP_CONFIG` of the backend. */
export const imageWidths = {
  alert: [256, 1024],
  avatar: [64, 256, 512],
  thumbnail: [320, 640, 1280]
}

/** For an image in one place of one size. A key with an extension, such as a GIF, is a single file. */
export function imageFile(key: string, width: number) {
  return /\.\w+$/.test(key) ? key : `${key}-${width}.webp`
}
