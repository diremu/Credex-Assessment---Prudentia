import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Catalog } from '../lib/catalog'
import { createWorkloadLine, type WorkloadLine } from '../lib/workload'

interface WorkloadState {
  lines: WorkloadLine[]
  addLine: (catalog: Catalog) => void
  replaceLines: (lines: WorkloadLine[], catalog: Catalog) => void
  updateLine: (id: string, patch: Partial<WorkloadLine>) => void
  removeLine: (id: string) => void
  reset: (catalog: Catalog) => void
  syncWithCatalog: (catalog: Catalog) => void
}

/** Bring a workload line in sync with the catalog */
function normalizeLine(line: WorkloadLine, catalog: Catalog): WorkloadLine {
  const provider =
    catalog.providers.find((item) => item.id === line.provider) ?? catalog.providers[0]
  const model = provider.models.some((item) => item.id === line.model)
    ? line.model
    : provider.models[0].id
  return { ...line, provider: provider.id, model }
}

export const useWorkloadStore = create<WorkloadState>()(
  persist(
    (set) => ({
      lines: [],
      addLine: (catalog) =>
        set((state) => ({
          lines: [
            ...state.lines,
            createWorkloadLine(catalog, { name: `Workload line ${state.lines.length + 1}` }),
          ],
        })),
      replaceLines: (lines, catalog) =>
        set({
          lines:
            lines.length > 0
              ? lines.map((line) => normalizeLine(line, catalog))
              : [createWorkloadLine(catalog)],
        }),
      updateLine: (id, patch) =>
        set((state) => ({
          lines: state.lines.map((line) => {
            if (line.id !== id) return line
            // Editing a field confirms any value the AI had inferred for it.
            const inferredFields = line.inferredFields.filter(
              (field) => !(field in patch),
            )
            return { ...line, ...patch, inferredFields }
          }),
        })),
      removeLine: (id) =>
        set((state) => ({
          lines: state.lines.length > 1 ? state.lines.filter((line) => line.id !== id) : state.lines,
        })),
      reset: (catalog) => set({ lines: [createWorkloadLine(catalog)] }),
      syncWithCatalog: (catalog) =>
        set((state) => ({
          lines:
            state.lines.length > 0
              ? state.lines.map((line) => normalizeLine(line, catalog))
              : [createWorkloadLine(catalog)],
        })),
    }),
    {
      name: 'prudentia-workload-v1',
      version: 2,
      migrate: (persisted) => {
        const state = persisted as { lines?: WorkloadLine[] } | undefined
        const lines = Array.isArray(state?.lines) ? state.lines : []
        return { lines }
      },
    },
  ),
)
