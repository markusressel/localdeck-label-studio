<script setup>
import { Icon } from '@iconify/vue'
import { onMounted, useTemplateRef, watch } from 'vue'
import { useEventListener } from './composables/useEventListener.js'
import { useStore } from './composables/useStore.js'
import { useProjectFile } from './composables/useProjectFile.js'
import { useSavedProject } from './composables/useSavedProject.js'
import { useUndoKeys } from './composables/useUndoKeys.js'
import DeckWorkspace from './components/DeckWorkspace.vue'
import Sidebar from './components/Sidebar.vue'
import PrintWorkspace from './components/PrintWorkspace.vue'
import AlertBox from './components/AlertBox.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import UnreadableProjectDialog from './components/UnreadableProjectDialog.vue'

const store = useStore()
const fileInputRef = useTemplateRef('fileInputRef')
const {
  triggerImport,
  importData,
  exportData,
  pendingImport,
  importFailed: fileFailed,
  confirmImport,
  cancelImport,
} = useProjectFile(fileInputRef)

const {
  isUnreadable,
  importFailed,
  openSavedProject,
  startNewProject,
  downloadUnreadable,
  importInstead,
} = useSavedProject()

const { previewMode, isDragging, saveFailed, changedInOtherTab, undo, redo, canUndo, canRedo } =
  store

// The print view covers what an undo changes: don't change what the user can't see
useUndoKeys({ undo, redo, isEnabled: () => !previewMode.value })

// An open list or dialog holds the focus, and Escape closes only that
const isInPopup = (/** @type {EventTarget | null} */ target) =>
  target instanceof Element && !!target.closest('[role="listbox"], [role="dialog"]')
useEventListener(window, 'keydown', (e) => {
  if (e.key === 'Escape' && !isInPopup(e.target)) previewMode.value = false
})

// The control that had the focus is gone with the print view: go back to where it was opened
const printButtonRef = useTemplateRef('printButtonRef')
watch(
  previewMode,
  (isOpen) => {
    if (!isOpen && document.activeElement === document.body) printButtonRef.value?.focus()
  },
  { flush: 'post' },
)

onMounted(openSavedProject)
</script>

<template>
  <div
    class="app-container"
    :class="{ 'preview-mode': previewMode, 'is-dragging-global': isDragging }"
  >
    <header class="app-header">
      <div class="header-content">
        <div class="logo-area">
          <img src="/favicon.svg" alt="LocalDeck Logo" class="app-logo" />
          <div class="logo-text">
            <h1>LocalDeck Label Studio</h1>
            <p class="subtitle">Design perfect keycap labels</p>
          </div>
        </div>
        <div class="settings">
          <div class="undo-buttons">
            <button
              type="button"
              class="secondary undo-btn"
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              :disabled="!canUndo || previewMode"
              @click="undo"
            >
              <Icon icon="mdi:undo" />
            </button>
            <button
              type="button"
              class="secondary undo-btn"
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              :disabled="!canRedo || previewMode"
              @click="redo"
            >
              <Icon icon="mdi:redo" />
            </button>
          </div>
          <!-- The documentation is published next to the app, under /docs/ (see .github/workflows/deploy.yml) -->
          <a
            href="./docs/"
            target="_blank"
            rel="noopener"
            class="button secondary docs-link"
            title="Open the documentation in a new tab"
          >
            <Icon icon="mdi:help-circle-outline" /> Help
          </a>
          <a
            href="https://github.com/markusressel/localdeck-label-studio"
            target="_blank"
            rel="noopener"
            class="button secondary github-link"
            title="Open the project on GitHub in a new tab"
            aria-label="GitHub"
          >
            <Icon icon="mdi:github" /> <span class="github-text">GitHub</span>
          </a>
          <input
            ref="fileInputRef"
            type="file"
            accept=".json"
            aria-label="Project file"
            hidden
            @change="importData"
          />
          <button type="button" class="secondary import-btn" @click="triggerImport">
            <Icon icon="mdi:import" /> Import
          </button>
          <button type="button" class="secondary export-btn" @click="exportData">
            <Icon icon="mdi:export" /> Export
          </button>
          <button
            ref="printButtonRef"
            type="button"
            class="primary print-btn"
            :class="{ active: previewMode }"
            @click="previewMode = !previewMode"
          >
            <Icon icon="mdi:printer" /> {{ previewMode ? 'Close Print' : 'Print' }}
          </button>
        </div>
      </div>
    </header>

    <!-- The print view covers it -->
    <main class="app-main" :inert="previewMode">
      <AlertBox
        v-if="fileFailed"
        key="file-failed"
        type="error"
        class="app-notice"
        closable
        @close="fileFailed = false"
      >
        <strong>This file holds no project.</strong> Your project is unchanged. Choose a file that
        you saved with <strong>Export</strong>.
      </AlertBox>
      <AlertBox
        v-if="changedInOtherTab"
        key="other-tab"
        type="info"
        class="app-notice"
        closable
        @close="changedInOtherTab = false"
      >
        <strong>Your project was changed in another tab.</strong> This tab shows the changes, too.
        If they replaced something you did here, <strong>Undo</strong> brings it back.
      </AlertBox>
      <AlertBox v-if="saveFailed" key="save-failed" type="error" class="app-notice">
        <strong>Your changes could not be saved.</strong> The storage of your browser is full, most
        likely because of large pictures. Click <strong>Export</strong> to keep a copy of the
        project, and use smaller pictures.
      </AlertBox>
      <div class="workspace">
        <DeckWorkspace />
        <Sidebar />
      </div>
    </main>

    <PrintWorkspace />

    <ConfirmDialog
      v-if="pendingImport"
      title="Replace your project?"
      message="The imported file replaces your project: its labels, decks and settings. Export your project first if you want to keep it."
      confirm-label="Replace"
      @confirm="confirmImport"
      @cancel="cancelImport"
    />

    <UnreadableProjectDialog
      v-if="isUnreadable"
      :import-failed="importFailed"
      @import="importInstead"
      @download="downloadUnreadable"
      @start-new="startNewProject"
    />

    <!-- Offscreen drag ghost for custom drag image -->
    <div class="drag-ghost-holder" aria-hidden="true">
      <div id="drag-ghost">
        <Icon icon="mdi:cursor-move" />
        <span id="drag-ghost-text">Label</span>
      </div>
    </div>
  </div>
</template>

<style>
.app-container {
  --header-height: 68px;
  padding-top: var(--header-height);
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: var(--overlay-bg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--card-border);
  z-index: 50;
}

.header-content {
  max-width: 1600px;
  margin: 0 auto;
  height: calc(var(--header-height) - 1px);
  padding: 0 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo-area {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.app-logo {
  width: 42px;
  height: 42px;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3));
}

.logo-text {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.logo-area h1 {
  margin: 0;
  font-size: 1.5rem;
  background: linear-gradient(to right, var(--primary), var(--blue-500));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.print-btn {
  height: 42px;
}

/* In a narrow window, the buttons move together, so that the title keeps its line and Print stays on the screen */
@media (max-width: 1200px) {
  .app-header .settings {
    gap: 0.5rem;
  }

  .github-text {
    display: none;
  }
}

@media (max-width: 860px) {
  .logo-text {
    display: none;
  }
}

/* Only the icons of the buttons. Their text stays for screen readers */
@media (max-width: 620px) {
  .app-header .settings > button,
  .app-header .settings > a {
    padding: 0.55rem;
    font-size: 0;
  }

  .app-header .settings {
    gap: 0.25rem;
  }

  .undo-btn {
    padding-inline: 0.55rem;
  }

  .app-header .settings svg {
    font-size: 1.1rem;
  }
}

/* The drag image of a label (components/dragGhost.js), kept out of sight */
.drag-ghost-holder {
  position: absolute;
  top: -2000px;
  left: -2000px;
  pointer-events: none;
}

#drag-ghost {
  background: color-mix(in srgb, var(--primary) 85%, transparent);
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  color: white;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.3);
  font-weight: 500;
  white-space: nowrap;
}

.app-main {
  flex: 1;
  max-width: 1600px;
  margin: 0 auto;
  width: 100%;
  padding: 1rem;
  /* Unlike hidden, clip also can't be scrolled by a control that gets the focus */
  overflow: clip;
  min-height: 0;
  display: flex;
  flex-direction: column;
  transition: opacity 0.4s;
}

.undo-buttons {
  display: flex;
  gap: 0.25rem;
}

.undo-btn {
  padding-inline: 0.75rem;
}

.undo-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.app-notice {
  flex-shrink: 0;
  margin-bottom: 1rem;
}

.workspace {
  display: flex;
  flex: 1;
  min-height: 0;
  gap: 1.25rem;
}

/* Too narrow for two columns: Project Settings and Edit Label go below the deck, and the page scrolls */
@media (max-width: 860px) {
  .app-main {
    overflow: hidden auto;
  }

  .workspace {
    flex: none;
    flex-direction: column;
  }

  .workspace > .grid-section {
    flex: none;
    height: max(420px, 100vh - var(--header-height) - 2rem);
  }

  .workspace > .sidebar-section {
    width: 100%;
    height: max(420px, 100vh - var(--header-height) - 2rem);
  }
}

/* #print-area display moved to handle slide animation */

/* Make preview-mode NOT flashbang with white background */
.preview-mode {
  background-color: var(--bg);
}

.preview-mode .app-main {
  opacity: 0.2;
  pointer-events: none;
  transition: opacity 0.4s;
}
</style>
