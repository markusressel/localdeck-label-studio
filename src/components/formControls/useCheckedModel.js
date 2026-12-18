import { computed } from 'vue'

// The v-model of CustomCheckbox and CustomSwitch: a boolean, or an array that holds `value` while checked
export function useCheckedModel(props, emit) {
  const isChecked = computed(() => {
    if (Array.isArray(props.modelValue)) {
      return props.modelValue.includes(props.value)
    }
    return !!props.modelValue
  })

  const toggle = () => {
    const checked = !isChecked.value
    if (!Array.isArray(props.modelValue)) {
      emit('update:modelValue', checked)
      return
    }
    const others = props.modelValue.filter(v => v !== props.value)
    emit('update:modelValue', checked ? [...others, props.value] : others)
  }

  return { isChecked, toggle }
}
