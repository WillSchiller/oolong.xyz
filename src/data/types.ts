export interface Factor {
  name: string
  impact: 'positive' | 'negative' | 'neutral'
  weight: number
  description: string
}

export interface AIDecision {
  id: string
  timestamp: string
  type: 'analysis' | 'decision' | 'execution' | 'alert'
  message: string
  confidence: number
  factors: Factor[]
  outcome?: string
}

export interface Proposal {
  id: string
  number: number
  title: string
  description: string
  proposer: string
  status: 'active' | 'passed' | 'rejected' | 'pending'
  votingDeadline: string
  aiAnalysis: {
    verdict: 'for' | 'against' | 'abstain'
    confidence: number
    reasoning: string
    keyFactors: Factor[]
  }
  fundAllocation: {
    current: number
    proposed: number
  }
  metrics: {
    totalVotes: number
    forPercentage: number
    againstPercentage: number
  }
}

export interface AgentPosition {
  id: string
  name: string
  protocol: string
  chain: string
  confidenceScore: number
  deltaNeutrality: number
  allocation: number
  aiVerdict: 'bullish' | 'bearish' | 'neutral' | 'hold'
  ingredients: Factor[]
  performance: {
    day: number
    week: number
    month: number
  }
  lastAnalysis: string
  nextRebalance: string
}

export interface FundHealth {
  totalAum: number
  aumChange24h: number
  diversificationScore: number
  aiConfidenceAvg: number
  activePositions: number
  pendingRebalances: number
  riskScore: number
  uptime: number
}

export interface AISettings {
  securityBias: number
  growthBias: number
  technicalBias: number
  riskTolerance: 'conservative' | 'moderate' | 'aggressive'
  autoRebalance: boolean
}
