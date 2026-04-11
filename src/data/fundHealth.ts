import { FundHealth, AISettings } from './types'

export const mockFundHealth: FundHealth = {
  totalAum: 24567890,
  aumChange24h: 3.2,
  diversificationScore: 78,
  aiConfidenceAvg: 84,
  activePositions: 7,
  pendingRebalances: 2,
  riskScore: 42,
  uptime: 99.97
}

export const defaultAISettings: AISettings = {
  securityBias: 60,
  growthBias: 50,
  technicalBias: 70,
  riskTolerance: 'moderate',
  autoRebalance: true
}
