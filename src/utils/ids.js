const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyz'
const ID_LENGTH = 9

/** @param {number} n */
const randomBytes = (n) => {
  if (globalThis.crypto?.getRandomValues)
    return globalThis.crypto.getRandomValues(new Uint8Array(n))
  // eslint-disable-next-line sonarjs/pseudo-random -- ids are no secrets, they only have to differ
  return Array.from({ length: n }, () => Math.floor(Math.random() * 256))
}

/**
 * A new id for a label or a deck: 9 characters from 0-9 and a-z, as the app
 * has always made them (ids of older projects keep working, they are only
 * compared). `taken` (a Set or Map of ids in use) is never returned.
 *
 * @param {{ has: (id: string) => boolean }} [taken]
 */
export const generateId = (taken) => {
  let id
  do {
    id = Array.from(randomBytes(ID_LENGTH), (b) => ALPHABET[b % ALPHABET.length]).join('')
  } while (taken?.has(id))
  return id
}
