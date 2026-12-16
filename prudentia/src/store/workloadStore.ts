import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  createWorkloadLine,
  MODEL_OPTIONS,
  PROVIDERS,
  type ProviderId,
  type WorkloadLine,
} from '../lib/workload'

/** Bring a persisted line in step with the current model catalog. */
function normalizeLine(line: WorkloadLine): WorkloadLine {
  const provider: ProviderId = PROVIDERS.includes(line.provider) ? line.provider : 'openai'
  const options = MODEL_OPTIONS[provider]
  const model = options.some((option) => option.id === line.model)
    ? line.model
    : options[0].id
  return { ...line, provider, model }
}

interface WorkloadState {
  lines: WorkloadLine[]
  addLine: () => void
  updateLine: (id: string, patch: Partial<WorkloadLine>) => void
  removeLine: (id: string) => void
  reset: () => void
}

export const useWorkloadStore = create<WorkloadState>()(
  persist(
    (set) => ({
      lines: [createWorkloadLine()],
      addLine: () =>
        set((state) => ({
          lines: [
            ...state.lines,
            createWorkloadLine({ name: `Workload line ${state.lines.length + 1}` }),
          ],
        })),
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
      reset: () => set({ lines: [createWorkloadLine()] }),
    }),
    {
      name: 'prudentia-workload-v1',
      version: 2,
      migrate: (persisted) => {
        const state = persisted as { lines?: WorkloadLine[] } | undefined
        const lines = state?.lines?.length ? state.lines.map(normalizeLine) : [createWorkloadLine()]
        return { lines }
      },
    },
  ),
)
