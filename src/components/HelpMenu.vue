<script setup>
import { Icon } from '@iconify/vue'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'reka-ui'
import {
  APP_VERSION,
  DOCS_URL,
  IDEA_URL,
  RELEASES_URL,
  bugReportUrl,
} from './helpMenu/helpLinks.js'

const MENU_GAP = 8

const LINKS = [
  { label: 'Documentation', icon: 'mdi:book-open-variant', href: DOCS_URL },
  {
    label: 'Report a bug',
    icon: 'mdi:bug-outline',
    href: bugReportUrl(APP_VERSION, navigator.userAgent),
  },
  { label: 'Suggest an idea', icon: 'mdi:lightbulb-on-outline', href: IDEA_URL },
  { label: "What's new", icon: 'mdi:tag-outline', href: RELEASES_URL },
]
</script>

<template>
  <!-- The page stays usable while the menu is open: a click beside it closes the menu and does its work -->
  <DropdownMenuRoot :modal="false">
    <DropdownMenuTrigger class="secondary help-btn">
      <Icon icon="mdi:help-circle-outline" /> Help
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        as-child
        align="end"
        :side-offset="MENU_GAP"
        :collision-padding="MENU_GAP"
      >
        <!-- An element of our own, as the scoped styles below don't reach the one of Reka UI -->
        <div class="help-menu">
          <DropdownMenuItem v-for="{ label, icon, href } in LINKS" :key="label" as-child>
            <a class="help-link" :href="href" target="_blank" rel="noopener">
              <Icon :icon="icon" /> {{ label }}
            </a>
          </DropdownMenuItem>
          <p class="help-version">Version {{ APP_VERSION }}</p>
        </div>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<style scoped>
.help-menu {
  min-width: 200px;
  padding: 0.35rem;
  background: var(--card-bg);
  border: 1px solid var(--input-border);
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
  z-index: 100;
}

.help-link {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.6rem 0.7rem;
  border-radius: 6px;
  color: var(--text-main);
  font-size: 0.9rem;
  text-decoration: none;
  outline: none;
}

.help-link[data-highlighted] {
  background: var(--card-border);
}

.help-version {
  margin: 0.35rem 0 0;
  padding: 0.55rem 0.7rem 0.35rem;
  border-top: 1px solid var(--card-border);
  color: var(--text-muted);
  font-size: 0.8rem;
  user-select: text;
}
</style>
