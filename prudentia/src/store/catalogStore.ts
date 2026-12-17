import { create } from 'zustand'
import { fetchCatalog, type Catalog } from '../lib/catalog'

export type CatalogStatus = 'idle' | 'loading' | 'ready' | 'error'

interface CatalogState {
  catalog: Catalog | null
  status: CatalogStatus
  error: string | null
  loadCatalog: () => Promise<Catalog | null>
}

let pendingLoad: Promise<Catalog | null> | null = null

export const useCatalogStore = create<CatalogState>()((set, get) => ({
  catalog: null,
  status: 'idle',
  error: null,
  loadCatalog: () => {
    const existing = get().catalog
    if (existing) return Promise.resolve(existing)
    if (pendingLoad) return pendingLoad

    set({ status: 'loading', error: null })
    pendingLoad = fetchCatalog()
      .then((catalog) => {
        set({ catalog, status: 'ready', error: null })
        return catalog
      })
      .catch((error: unknown) => {
        set({
          status: 'error',
          error: error instanceof Error ? error.message : 'Could not load the model catalog.',
        })
        return null
      })
      .finally(() => {
        pendingLoad = null
      })

    return pendingLoad
  },
}))
