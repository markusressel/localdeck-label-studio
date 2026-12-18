<template>
  <div class="app-container" :class="{ 'preview-mode': previewMode, 'is-dragging-global': isDragging }">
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
          <a href="./docs/" target="_blank" rel="noopener" class="button secondary docs-link" title="Open the documentation in a new tab">
            <Icon icon="mdi:help-circle-outline" /> Help
          </a>
          <input type="file" ref="fileInput" @change="importData" accept=".json" hidden />
          <button @click="triggerImport" class="secondary import-btn">
            <Icon icon="mdi:import" /> Import
          </button>
          <button @click="exportData" class="secondary export-btn">
            <Icon icon="mdi:export" /> Export
          </button>
          <button @click="previewMode = !previewMode" class="primary print-btn" :class="{ 'active': previewMode }">
            <Icon icon="mdi:printer" /> {{ previewMode ? 'Close Print' : 'Print' }}
          </button>
        </div>
      </div>
    </header>

    <main class="app-main">
      <AlertBox v-if="saveFailed" type="error" class="save-warning">
        <strong>Your changes could not be saved.</strong> The storage of your browser is full, most likely because of
        large pictures. Click <strong>Export</strong> to keep a copy of the project, and use smaller pictures.
      </AlertBox>
      <div class="workspace">
        <DeckWorkspace />
        <Sidebar />
      </div>
    </main>

    <PrintWorkspace />

    <!-- Offscreen drag ghost for custom drag image -->
    <div class="drag-ghost-holder" aria-hidden="true">
      <div id="drag-ghost">
        <Icon icon="mdi:cursor-move" />
        <span id="drag-ghost-text">Label</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Icon } from '@iconify/vue'
import { onMounted } from 'vue'
import { useStore } from './composables/useStore.js'
import { useProjectFile } from './composables/useProjectFile.js'
import DeckWorkspace from './components/DeckWorkspace.vue'
import Sidebar from './components/Sidebar.vue'
import PrintWorkspace from './components/PrintWorkspace.vue'
import AlertBox from './components/AlertBox.vue'

const store = useStore()
const { fileInput, triggerImport, importData, exportData } = useProjectFile()

const {
  previewMode,
  isDragging,
  loadState,
  seedDefaultLabels,
  labels,
  selectedId,
  saveFailed
} = store

onMounted(() => {
  const loaded = loadState()
  if (!loaded) {
    seedDefaultLabels()
    if (labels.value.length > 0) selectedId.value = labels.value[0].id
  } else if (labels.value.length > 0 && !selectedId.value) {
    selectedId.value = labels.value[0].id
  }
})
</script>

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
  background: rgba(15, 23, 42, 0.85);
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
  filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));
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

/* The drag image of a label (composables/useDragGhost.js), kept out of sight */
.drag-ghost-holder {
  position: absolute;
  top: -2000px;
  left: -2000px;
  pointer-events: none;
}

#drag-ghost {
  background: rgba(16, 185, 129, 0.85);
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  color: white;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.5);
  border: 1px solid rgba(255,255,255,0.3);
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

.app-main {
  transition: opacity 0.4s;
}

@media print {
  @page {
    margin: 0;
  }
  
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    height: 100% !important;
    overflow: hidden !important;
  }
  
  .app-container {
    height: auto;
    padding: 0;
    margin: 0;
    background: white;
  }
  .paper-zoom-wrapper {
    transform: none !important;
    width: auto !important;
    height: auto !important;
    margin: 0 !important;
  }
  .app-header, .app-main {
    display: none !important;
  }
  #print-area {
    display: block !important;
    padding: 0;
    background: transparent;
    top: 0 !important;
    transform: none !important;
    height: auto !important;
  }
  .print-preview-content {
    display: block;
    padding: 0;
    overflow: visible !important;
    height: auto !important;
    max-height: none !important;
  }
  .paper-sheet {
    box-shadow: none !important;
    margin: 0 !important;
    background-image: none !important;
    transform: none !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
    max-height: 100vh !important;
    overflow: hidden !important;
  }
  .sheet-material-transparent::before {
    display: none !important;
  }
  .no-print {
    display: none !important;
  }
}
</style>
