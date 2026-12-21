import { computed, toValue } from 'vue'

/**
 * The checked state of CustomCheckbox and CustomSwitch, whose v-model is a boolean, or an array that holds `value`
 * while checked.
 *
 * @param {import('vue').Ref<boolean | unknown[] | null>} model
 * @param {import('vue').MaybeRefOrGetter<unknown>} value
 */
export function useCheckedModel(model, value) {
  const isChecked = computed(() =>
    Array.isArray(model.value) ? model.value.includes(toValue(value)) : !!model.value,
  )

  const toggle = () => {
    const checked = !isChecked.value
    if (!Array.isArray(model.value)) {
      model.value = checked
      return
    }
    const others = model.value.filter((v) => v !== toValue(value))
    model.value = checked ? [...others, toValue(value)] : others
  }

  return { isChecked, toggle }
}
