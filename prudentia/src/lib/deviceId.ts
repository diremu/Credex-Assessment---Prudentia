const DEVICE_ID_KEY = 'prudentia-device-id-v1'

function safeLocalStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function hashString(input: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57

  for (let index = 0; index < input.length; index += 1) {
    const code = input.charCodeAt(index)
    h1 = Math.imul(h1 ^ code, 2654435761)
    h2 = Math.imul(h2 ^ code, 1597334677)
  }

  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)

  return (
    (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0')
  )
}

/**
 * Stable, non-sensitive device hints used to derive an ID when persistent
 * storage is unavailable. No personal data is read or sent.
 */
export function getDeviceFingerprint(): string {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return 'server'

  const parts = [
    navigator.userAgent,
    navigator.language,
    (navigator.languages ?? []).join(','),
    navigator.platform,
    String(navigator.hardwareConcurrency ?? ''),
    `${window.screen.width}x${window.screen.height}x${window.screen.colorDepth}`,
    Intl.DateTimeFormat().resolvedOptions().timeZone ?? '',
    String(new Date().getTimezoneOffset()),
  ]

  return hashString(parts.join('|'))
}

function createId(fingerprint: string): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `dev-${crypto.randomUUID()}`
    }
  } catch {
    // Fall through to the fingerprint-based ID.
  }
  return `dev-${fingerprint}`
}

/**
 * Return a unique ID for this browser/device without requiring signup.
 * It is generated once and persisted in localStorage. If storage is blocked
 * (e.g. private mode), a deterministic device fingerprint is used instead.
 */
export function getDeviceId(storage: Storage | null = safeLocalStorage()): string {
  const fingerprint = getDeviceFingerprint()
  const fingerprintId = `dev-${fingerprint}`

  if (storage) {
    try {
      const existing = storage.getItem(DEVICE_ID_KEY)
      if (existing) return existing
    } catch {
      // Storage access can throw in locked-down browsers.
      return fingerprintId
    }

    const id = createId(fingerprint)
    try {
      storage.setItem(DEVICE_ID_KEY, id)
      return id
    } catch {
      // Ignore write failures; the fingerprint fallback still identifies the device.
    }
  }

  return fingerprintId
}
