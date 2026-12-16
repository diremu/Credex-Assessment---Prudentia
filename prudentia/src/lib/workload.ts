export const PROVIDERS = [
  'openai',
  'anthropic',
  'google',
  'xai',
  'mistral',
  'deepseek',
  'groq',
] as const

export type ProviderId = (typeof PROVIDERS)[number]

export type TaskType =
  | 'chat'
  | 'classification_extraction'
  | 'summarisation'
  | 'code_generation'
  | 'rag_qa'
  | 'agentic'

export type QualityRequirement = 'must_stay_frontier' | 'good_enough' | 'cheapest_that_works'

export type WorkloadField =
  | 'name'
  | 'provider'
  | 'model'
  | 'requestsPerMonth'
  | 'avgInputTokens'
  | 'avgOutputTokens'
  | 'taskType'
  | 'qualityRequirement'
  | 'repeatedPrefixShare'
  | 'batchEligibleShare'

export interface WorkloadLine {
  id: string
  name: string
  provider: ProviderId
  model: string
  /** Free-text model name used when `model` is `other`. */
  customModel?: string
  requestsPerMonth: number
  avgInputTokens: number
  avgOutputTokens: number
  taskType: TaskType
  qualityRequirement: QualityRequirement
  repeatedPrefixShare: number
  /** Percent of requests that can wait up to 24 hours (0–100). */
  batchEligibleShare: number
  /** Fields filled in by AI extraction and not yet confirmed by the user. */
  inferredFields: WorkloadField[]
}

export const TASK_TYPES: TaskType[] = [
  'chat',
  'classification_extraction',
  'summarisation',
  'code_generation',
  'rag_qa',
  'agentic',
]

export const QUALITY_REQUIREMENTS: QualityRequirement[] = [
  'must_stay_frontier',
  'good_enough',
  'cheapest_that_works',
]

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  google: 'Google (Gemini)',
  xai: 'xAI (Grok)',
  mistral: 'Mistral',
  deepseek: 'DeepSeek',
  groq: 'Groq (open-weight)',
}

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  chat: 'Chat assistant',
  classification_extraction: 'Classification / extraction',
  summarisation: 'Summarisation',
  code_generation: 'Code generation',
  rag_qa: 'RAG / Q&A',
  agentic: 'Agentic / multi-step',
}

export const QUALITY_REQUIREMENT_LABELS: Record<QualityRequirement, string> = {
  must_stay_frontier: 'Must stay frontier',
  good_enough: 'Good enough is fine',
  cheapest_that_works: 'Cheapest that works',
}

/**
 * Model picker options. Five current models per provider plus a free-text
 * fallback. Descriptions are shown under the picker and inside the menu.
 * Checked against each provider's model page on 16 December 2026.
 */
export interface ModelOption {
  id: string
  label: string
  desc: string
}

const OTHER_MODEL: ModelOption = {
  id: 'other',
  label: 'Other (not listed)',
  desc: 'Add the exact model name so we can price it manually.',
}

export const MODEL_OPTIONS: Record<ProviderId, ModelOption[]> = {
  openai: [
    {
      id: 'gpt-6.3-astra',
      label: 'GPT-6.3 Astra · flagship',
      desc: "OpenAI's flagship for the hardest reasoning, coding and long-running agent work.",
    },
    {
      id: 'gpt-6.2-sol',
      label: 'GPT-6.2 Sol · mid-tier',
      desc: "Everyday workhorse for coding, analysis and agents at a quarter of Astra's price.",
    },
    {
      id: 'gpt-6.1-terra',
      label: 'GPT-6.1 Terra · mid-tier',
      desc: 'Fast, efficient model for visual reasoning, computer use and natural writing.',
    },
    {
      id: 'gpt-6-luna',
      label: 'GPT-6 Luna · small',
      desc: 'Cheapest GPT-6 tier for focused, high-volume extraction and classification.',
    },
    {
      id: 'gpt-6.2-astra',
      label: 'GPT-6.2 Astra · flagship',
      desc: 'Previous top model for complex coding and research, still available.',
    },
    OTHER_MODEL,
  ],
  anthropic: [
    {
      id: 'claude-fable-5-2',
      label: 'Claude Fable 5.2 · flagship',
      desc: 'Most demanding reasoning and long-horizon agentic work.',
    },
    {
      id: 'claude-opus-5-5',
      label: 'Claude Opus 5.5 · flagship',
      desc: 'Recommended default for agentic coding and knowledge work.',
    },
    {
      id: 'claude-sonnet-5-5',
      label: 'Claude Sonnet 5.5 · mid-tier',
      desc: 'Best balance of speed and intelligence for everyday production work.',
    },
    {
      id: 'claude-haiku-5-5',
      label: 'Claude Haiku 5.5 · small',
      desc: 'Fastest, cheapest Claude for classification, extraction and routing.',
    },
    {
      id: 'claude-mythos-5-2',
      label: 'Claude Mythos 5.2 · specialist',
      desc: 'Limited-availability Fable variant for verified security teams.',
    },
    OTHER_MODEL,
  ],
  google: [
    {
      id: 'gemini-4-carbon',
      label: 'Gemini 4 Carbon · flagship',
      desc: 'Strongest Gemini for complex software engineering, science and cybersecurity.',
    },
    {
      id: 'gemini-4-neon',
      label: 'Gemini 4 Neon · flagship',
      desc: 'Frontier-level intelligence with faster end-to-end task completion.',
    },
    {
      id: 'gemini-4-hydrogen',
      label: 'Gemini 4 Hydrogen · mid-tier',
      desc: 'Fast, efficient everyday model for coding, agents and multimodal analysis.',
    },
    {
      id: 'gemini-3.8-flash',
      label: 'Gemini 3.8 Flash · mid-tier',
      desc: 'High-throughput Flash model for production chat and extraction.',
    },
    {
      id: 'gemini-3.5-flash-lite',
      label: 'Gemini 3.5 Flash-Lite · small',
      desc: 'Most cost-efficient Gemini for high-volume, low-latency tasks.',
    },
    OTHER_MODEL,
  ],
  xai: [
    {
      id: 'grok-4.7',
      label: 'Grok 4.7 · flagship',
      desc: 'Flagship for code and chat with agentic tool calling and 500K context.',
    },
    {
      id: 'grok-4.6',
      label: 'Grok 4.6 · flagship',
      desc: 'Previous flagship with strong coding and agent performance.',
    },
    {
      id: 'grok-4.5',
      label: 'Grok 4.5 · mid-tier',
      desc: 'First Grok trained for coding and agents, with 500K context.',
    },
    {
      id: 'grok-4.3',
      label: 'Grok 4.3 · mid-tier',
      desc: 'Cheaper 1M-context model with configurable reasoning effort.',
    },
    {
      id: 'grok-4.20-0309-reasoning',
      label: 'Grok 4.20 Reasoning · specialist',
      desc: '1M-context reasoning model for long documents and analysis.',
    },
    OTHER_MODEL,
  ],
  mistral: [
    {
      id: 'mistral-large-4',
      label: 'Mistral Large 4 · flagship',
      desc: 'Most capable Mistral for agentic coding, cybersecurity and 160+ languages.',
    },
    {
      id: 'mistral-medium-2604',
      label: 'Mistral Medium 3.5 · mid-tier',
      desc: 'Dense 128B model for agents, coding and reasoning; retiring April 2027.',
    },
    {
      id: 'mistral-small-2603',
      label: 'Mistral Small 4 · small',
      desc: 'Apache-2.0 hybrid for instruct, reasoning and coding at 256K context.',
    },
    {
      id: 'ministral-14b-2512',
      label: 'Ministral 3 14B · small',
      desc: 'Compact 14B model with strong text and vision for edge deployment.',
    },
    {
      id: 'devstral-2512',
      label: 'Devstral 2 · specialist (coding)',
      desc: 'Open-weight agentic coding model for autonomous software engineering.',
    },
    OTHER_MODEL,
  ],
  deepseek: [
    {
      id: 'deepseek-v4-pro',
      label: 'DeepSeek V4 Pro · flagship',
      desc: 'Larger text-only reasoning model for the hardest problems.',
    },
    {
      id: 'deepseek-flash',
      label: 'DeepSeek V4.1 Flash · mid-tier',
      desc: 'Fast multimodal model with 1M context and the lowest API price.',
    },
    {
      id: 'deepseek-r1',
      label: 'DeepSeek R1 · reasoning (open-weight)',
      desc: 'Open-weight reasoning model for self-hosting or third-party hosts.',
    },
    {
      id: 'deepseek-v3-2',
      label: 'DeepSeek V3.2 · general (open-weight)',
      desc: 'Open-weight general chat model, widely available on third-party hosts.',
    },
    {
      id: 'deepseek-v3',
      label: 'DeepSeek V3 · legacy (open-weight)',
      desc: 'Older open-weight model; use only if it is already deployed.',
    },
    OTHER_MODEL,
  ],
  groq: [
    {
      id: 'openai/gpt-oss-120b',
      label: 'GPT-OSS 120B · flagship',
      desc: "OpenAI's flagship open-weight model for reasoning, tools and agents.",
    },
    {
      id: 'openai/gpt-oss-20b',
      label: 'GPT-OSS 20B · small',
      desc: 'Smaller open-weight reasoning model; fastest cheap option on Groq.',
    },
    {
      id: 'llama-3.3-70b-versatile',
      label: 'Llama 3.3 70B · mid-tier',
      desc: "Meta's general-purpose 70B model for chat and multilingual work.",
    },
    {
      id: 'llama-3.1-8b-instant',
      label: 'Llama 3.1 8B · small',
      desc: 'Very cheap 8B model for classification, routing and summaries.',
    },
    {
      id: 'qwen/qwen3.8-27b',
      label: 'Qwen3.8 27B · mid-tier',
      desc: "Qwen's 27B multimodal model for reasoning, coding and tool use.",
    },
    OTHER_MODEL,
  ],
}

export function createWorkloadLine(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: crypto.randomUUID(),
    name: 'Support bot',
    provider: 'openai',
    model: 'gpt-6.2-sol',
    requestsPerMonth: 40000,
    avgInputTokens: 1200,
    avgOutputTokens: 300,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    repeatedPrefixShare: 50,
    batchEligibleShare: 0,
    inferredFields: [],
    ...overrides,
  }
}
