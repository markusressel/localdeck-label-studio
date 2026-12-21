import { ref, onMounted, onUnmounted } from 'vue'

// Whether Ctrl (Cmd on a Mac) is held. Every label preview asks, and a project
// can show hundreds of them, so they share one pair of window listeners.
const ctrlPressed = ref(false)
let users = 0

/** @param {KeyboardEvent} e */
const onKey = (e) => {
  ctrlPressed.value = e.ctrlKey || e.metaKey
}
// A key released in another window never reaches this one
const onBlur = () => {
  ctrlPressed.value = false
}

export function useCtrlKey() {
  onMounted(() => {
    if (users++ > 0) return
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKey)
    window.addEventListener('blur', onBlur)
  })
  onUnmounted(() => {
    if (--users > 0) return
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('keyup', onKey)
    window.removeEventListener('blur', onBlur)
    ctrlPressed.value = false
  })
  return ctrlPressed
}
