import { describe, expect, it } from 'vitest'
import { getDeviceId } from './deviceId'

function createMemoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => {
      data.delete(key)
    },
    setItem: (key, value) => {
      data.set(key, value)
    },
  }
}

describe('getDeviceId', () => {
  it('generates once and stays stable for the same storage', () => {
    const storage = createMemoryStorage()

    const first = getDeviceId(storage)
    const second = getDeviceId(storage)

    expect(first).toMatch(/^dev-/)
    expect(second).toBe(first)
    expect(storage.getItem('prudentia-device-id-v1')).toBe(first)
  })

  it('falls back to a deterministic device fingerprint when storage is blocked', () => {
    const blockedStorage = {
      get length() {
        return 0
      },
      clear: () => undefined,
      getItem: () => null,
      key: () => null,
      removeItem: () => undefined,
      setItem: () => {
        throw new Error('blocked')
      },
    } satisfies Storage

    const first = getDeviceId(blockedStorage)
    const second = getDeviceId(blockedStorage)

    expect(first).toMatch(/^dev-/)
    expect(second).toBe(first)
  })
})
