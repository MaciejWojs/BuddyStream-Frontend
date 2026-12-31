/** Takes an item out of the list before the backend agrees. Puts it back and throws when the backend refuses. */
export async function takeOut<Item>(list: Ref<Item[]>, item: Item, send: () => Promise<unknown>) {
  const index = list.value.indexOf(item)
  list.value = list.value.filter(other => other !== item)
  try {
    await send()
  } catch (error) {
    list.value = list.value.toSpliced(index, 0, item)
    throw error
  }
}
