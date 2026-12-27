// Writes src/assets/icons.json: the drawings of all Material Design Icons whose name (mdi:...) is in the code, such as
// those of the buttons and the starter labels. The app ships them, so they show without the network.
// Run `npm run icons` after using a new icon; src/__tests__/bundled-icons.test.js finds a forgotten one.
import { globSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { icons as mdi } from '@iconify-json/mdi'

const root = fileURLToPath(new URL('..', import.meta.url))

const names = new Set()
for (const file of globSync('src/**/*.{js,vue}', { cwd: root })) {
  if (file.includes('__tests__')) continue
  for (const [, name] of readFileSync(`${root}/${file}`, 'utf8').matchAll(
    /['"]mdi:([a-z0-9-]+)['"]/g,
  ))
    names.add(name)
}

const icons = {}
const aliases = {}
for (const name of [...names].sort()) {
  const alias = mdi.aliases?.[name]
  if (alias) aliases[name] = alias
  const parent = alias?.parent ?? name
  if (!mdi.icons[parent]) throw new Error(`There is no icon mdi:${name}`)
  icons[parent] = mdi.icons[parent]
}

const { prefix, width, height } = mdi
writeFileSync(
  `${root}/src/assets/icons.json`,
  `${JSON.stringify({ prefix, width, height, icons, aliases }, null, 2)}\n`,
)
