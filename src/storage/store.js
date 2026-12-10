import { INITIAL_DATA } from './seed'

const STORAGE_KEY = 'purchase-log:v1'

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : structuredClone(INITIAL_DATA)
  } catch {
    return structuredClone(INITIAL_DATA)
  }
}

export function saveStore(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function resetStore() {
  localStorage.removeItem(STORAGE_KEY)
  return structuredClone(INITIAL_DATA)
}
