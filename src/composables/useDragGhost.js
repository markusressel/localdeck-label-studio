// The drag image of labels dragged from the library or a key: the offscreen
// pill with the label's text in App.vue (#drag-ghost)

/** Call in a dragstart handler: shows `text` in the pill and uses it as the drag image. */
export const setDragGhost = (e, text) => {
  const ghost = document.getElementById('drag-ghost')
  const ghostText = document.getElementById('drag-ghost-text')
  if (!ghost || !ghostText || !e.dataTransfer?.setDragImage) return
  ghostText.textContent = text || 'Label'
  e.dataTransfer.setDragImage(ghost, 15, 15)
}
