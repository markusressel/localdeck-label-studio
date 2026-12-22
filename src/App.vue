<script setup>
import { Icon } from '@iconify/vue'
import { onMounted, useTemplateRef } from 'vue'
import { useStore } from './composables/useStore.js'
import { useProjectFile } from './composables/useProjectFile.js'
import { useSavedProject } from './composables/useSavedProject.js'
import DeckWorkspace from './components/DeckWorkspace.vue'
import Sidebar from './components/Sidebar.vue'
import PrintWorkspace from './components/PrintWorkspace.vue'
import AlertBox from './components/AlertBox.vue'
import UnreadableProjectDialog from './components/UnreadableProjectDialog.vue'

const store = useStore()
const fileInputRef = useTemplateRef('fileInputRef')
const { triggerImport, importData, exportData } = useProjectFile(fileInputRef)

const {
  isUnreadable,
  importFailed,
  openSavedProject,
  startNewProject,
  downloadUnreadable,
  importInstead,
} = useSavedProject()

const { previewMode, isDragging, saveFailed } = store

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

    <main class="app-main">
      <AlertBox v-if="saveFailed" type="error" class="save-warning">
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
  padding-top: 5rem;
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
  padding: 1rem 2rem;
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

/* Only the icon in a narrow window, so that the Print button stays on the screen */
@media (max-width: 900px) {
  .github-text {
    display: none;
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
  padding: 1.5rem 1rem 1rem 1rem;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: opacity 0.4s;
}

.save-warning {
  flex-shrink: 0;
  margin-bottom: 1rem;
}

.workspace {
  display: flex;
  flex: 1;
  min-height: 0;
  gap: 2rem;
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
