/** @import { ElementRef } from '../../types.js' */

import { ref, nextTick, onBeforeUnmount } from 'vue'

// Space kept free between a popover and the window edge
const VIEWPORT_MARGIN = 8

/**
 * A popover teleported to <body> and placed with position: fixed next to its anchor, so no
 * `overflow: hidden` or scrolling parent clips it. It opens below the anchor, or above it when
 * there is more room there, stays inside the window and scrolls when it fits neither way.
 *
 * While open it follows scrolling and resizing, and closes on a pointer press or focus outside
 * the anchor and the popover, and on Escape (which gives the focus back to the anchor).
 * All listeners are removed on close and on unmount.
 *
 * @param {object} options
 * @param {ElementRef} options.anchorRef - the element the popover belongs to
 * @param {ElementRef} options.popoverRef - the teleported popover element
 * @param {ElementRef | null} [options.contentRef] - the part that scrolls when the
 *   popover is too high, if it is not the popover itself
 * @param {number} [options.gap] - space between anchor and popover
 * @param {'center'|'start'} [options.align] - centered on the anchor, or at its left edge
 * @param {boolean} [options.matchWidth] - as wide as the anchor
 * @param {number} [options.maxHeight] - never higher than this, in px, even with room for more
 * @param {(() => HTMLElement | null | undefined) | null} [options.focusTarget] - what gets the focus back on Escape
 * @param {(() => void) | null} [options.onClose] - called whenever the popover closes
 */
export function usePopover({
  anchorRef,
  popoverRef,
  contentRef = null,
  gap = 8,
  align = 'center',
  matchWidth = false,
  maxHeight = Infinity,
  focusTarget = null,
  onClose = null,
}) {
  const isOpen = ref(false)
  const placedAbove = ref(false)
  // --arrow-x points an arrow of the popover at the middle of the anchor
  /** @type {import('vue').Ref<import('vue').CSSProperties & { '--arrow-x': string }>} */
  const style = ref({ top: '0px', left: '0px', maxHeight: 'none', '--arrow-x': '50%' })

  const updatePosition = () => {
    const anchorEl = anchorRef.value
    const popover = popoverRef.value
    if (!anchorEl || !popover) return
    const anchor = anchorEl.getBoundingClientRect()
    const content = contentRef?.value || popover
    // The full height: what is shown plus what the scrolling part hides
    const height = Math.min(
      maxHeight,
      popover.offsetHeight + content.scrollHeight - content.clientHeight,
    )
    const width = matchWidth ? anchor.width : popover.offsetWidth
    if (matchWidth) style.value.width = width + 'px'

    const spaceBelow = window.innerHeight - anchor.bottom - gap - VIEWPORT_MARGIN
    const spaceAbove = anchor.top - gap - VIEWPORT_MARGIN
    placedAbove.value = height > spaceBelow && spaceAbove > spaceBelow
    const space = Math.max(0, placedAbove.value ? spaceAbove : spaceBelow)
    const shownHeight = Math.min(height, space)

    style.value.maxHeight = Math.min(space, maxHeight) + 'px'
    style.value.top =
      (placedAbove.value ? anchor.top - gap - shownHeight : anchor.bottom + gap) + 'px'

    const center = anchor.left + anchor.width / 2
    const preferredLeft = align === 'center' ? center - width / 2 : anchor.left
    const left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(preferredLeft, window.innerWidth - VIEWPORT_MARGIN - width),
    )
    style.value.left = left + 'px'
    style.value['--arrow-x'] = center - left + 'px'
  }

  const isInside = (/** @type {Node | null} */ target) =>
    !!target && (anchorRef.value?.contains(target) || popoverRef.value?.contains(target))

  const onOutside = (/** @type {Event} */ e) => {
    if (!isInside(/** @type {Node | null} */ (e.target))) close()
  }

  const onKeydown = (/** @type {KeyboardEvent} */ e) => {
    if (e.key !== 'Escape') return
    e.preventDefault()
    e.stopPropagation()
    close({ restoreFocus: true })
  }

  const addListeners = () => {
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    document.addEventListener('pointerdown', onOutside, true)
    document.addEventListener('focusin', onOutside)
    document.addEventListener('keydown', onKeydown)
  }

  const removeListeners = () => {
    window.removeEventListener('scroll', updatePosition, true)
    window.removeEventListener('resize', updatePosition)
    document.removeEventListener('pointerdown', onOutside, true)
    document.removeEventListener('focusin', onOutside)
    document.removeEventListener('keydown', onKeydown)
  }

  const open = async () => {
    if (isOpen.value) return
    isOpen.value = true
    addListeners()
    // Measure the popover once it is rendered
    await nextTick()
    if (isOpen.value) updatePosition()
  }

  const close = ({ restoreFocus = false } = {}) => {
    if (!isOpen.value) return
    const focusWasInside = isInside(document.activeElement)
    isOpen.value = false
    removeListeners()
    if (restoreFocus && focusWasInside) {
      const target = focusTarget ? focusTarget() : anchorRef.value
      target?.focus?.()
    }
    onClose?.()
  }

  const toggle = () => (isOpen.value ? close() : open())

  onBeforeUnmount(removeListeners)

  return { isOpen, placedAbove, style, open, close, toggle, updatePosition }
}
