/** The backend takes every picture in the field `image`. */
export function createImageForm(image: File) {
  const form = new FormData()
  form.append('image', image)
  return form
}
