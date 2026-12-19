export declare const SHARE_PARAM: 'w'
export declare const SHARE_VERSION: 1

export interface ShareableLine {
  name: string
  provider: string
  model: string
  customModel?: string
  requestsPerMonth: number
  avgInputTokens: number
  avgOutputTokens: number
  taskType: string
  qualityRequirement: string
  repeatedPrefixShare: number
  batchEligibleShare: number
}

export interface DecodedShareLine extends Required<ShareableLine> {
  id: string
  inferredFields: never[]
}

export declare function encodeShareLines(lines: readonly ShareableLine[]): string
export declare function decodeShareLines(token: string): DecodedShareLine[] | null
