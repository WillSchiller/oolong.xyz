import { AgentPosition } from './types'

export const mockAgents: AgentPosition[] = [
  {
    id: 'agent-001',
    name: 'SUI/sSUI Delta Engine',
    protocol: 'Scallop.io',
    chain: 'sui',
    confidenceScore: 92,
    deltaNeutrality: 0.12,
    allocation: 18.5,
    aiVerdict: 'bullish',
    ingredients: [
      { name: 'Funding Rate', impact: 'positive', weight: 0.35, description: '+0.02% daily average' },
      { name: 'Liquidity Depth', impact: 'positive', weight: 0.3, description: '$12M available' },
      { name: 'Protocol TVL', impact: 'positive', weight: 0.2, description: 'Trending up 15%' },
      { name: 'Smart Contract', impact: 'neutral', weight: 0.15, description: 'Audited by OtterSec' }
    ],
    performance: { day: 0.32, week: 2.1, month: 8.4 },
    lastAnalysis: '2025-01-02T14:00:00Z',
    nextRebalance: '2025-01-02T18:00:00Z'
  },
  {
    id: 'agent-002',
    name: 'ETH-USDC LP Optimizer',
    protocol: 'Uniswap V3',
    chain: 'ethereum',
    confidenceScore: 88,
    deltaNeutrality: -0.03,
    allocation: 24.2,
    aiVerdict: 'neutral',
    ingredients: [
      { name: 'Range Efficiency', impact: 'positive', weight: 0.4, description: '94% in-range time' },
      { name: 'Fee APR', impact: 'positive', weight: 0.3, description: '18.2% realized' },
      { name: 'IL Risk', impact: 'negative', weight: 0.2, description: 'ETH volatility elevated' },
      { name: 'Gas Costs', impact: 'neutral', weight: 0.1, description: 'Batch rebalancing active' }
    ],
    performance: { day: 0.05, week: 0.89, month: 4.2 },
    lastAnalysis: '2025-01-02T13:45:00Z',
    nextRebalance: '2025-01-02T16:00:00Z'
  },
  {
    id: 'agent-003',
    name: 'stETH Yield Maximizer',
    protocol: 'Lido + AAVE',
    chain: 'ethereum',
    confidenceScore: 95,
    deltaNeutrality: 0.0,
    allocation: 15.8,
    aiVerdict: 'bullish',
    ingredients: [
      { name: 'Staking APR', impact: 'positive', weight: 0.35, description: '4.2% base yield' },
      { name: 'Leverage Factor', impact: 'positive', weight: 0.25, description: '1.8x via recursive' },
      { name: 'Liquidation Buffer', impact: 'positive', weight: 0.25, description: '42% margin maintained' },
      { name: 'Protocol Health', impact: 'positive', weight: 0.15, description: 'Lido dominance stable' }
    ],
    performance: { day: 0.02, week: 0.14, month: 0.62 },
    lastAnalysis: '2025-01-02T14:15:00Z',
    nextRebalance: '2025-01-03T00:00:00Z'
  },
  {
    id: 'agent-004',
    name: 'GMX Delta Neutral',
    protocol: 'GMX V2',
    chain: 'arbitrum',
    confidenceScore: 81,
    deltaNeutrality: 0.08,
    allocation: 12.3,
    aiVerdict: 'hold',
    ingredients: [
      { name: 'GLP Yield', impact: 'positive', weight: 0.3, description: '22% APR from fees' },
      { name: 'Trader P&L', impact: 'neutral', weight: 0.25, description: 'Slight trader profit week' },
      { name: 'Open Interest', impact: 'positive', weight: 0.25, description: 'Balanced long/short' },
      { name: 'Utilization', impact: 'positive', weight: 0.2, description: '67% capacity used' }
    ],
    performance: { day: 0.06, week: 0.42, month: 1.87 },
    lastAnalysis: '2025-01-02T14:10:00Z',
    nextRebalance: '2025-01-02T20:00:00Z'
  },
  {
    id: 'agent-005',
    name: 'Aerodrome Vote Farmer',
    protocol: 'Aerodrome',
    chain: 'base',
    confidenceScore: 74,
    deltaNeutrality: 0.45,
    allocation: 8.7,
    aiVerdict: 'bearish',
    ingredients: [
      { name: 'Vote APR', impact: 'positive', weight: 0.35, description: '35% from bribes' },
      { name: 'Emission Decay', impact: 'negative', weight: 0.3, description: 'Rewards -50% in 14d' },
      { name: 'AERO Price', impact: 'negative', weight: 0.2, description: 'Downtrend detected' },
      { name: 'Lock Duration', impact: 'neutral', weight: 0.15, description: '6mo remaining' }
    ],
    performance: { day: -0.12, week: -0.45, month: 2.3 },
    lastAnalysis: '2025-01-02T13:30:00Z',
    nextRebalance: '2025-01-02T15:00:00Z'
  },
  {
    id: 'agent-006',
    name: 'Pendle PT Yield',
    protocol: 'Pendle',
    chain: 'ethereum',
    confidenceScore: 89,
    deltaNeutrality: 0.0,
    allocation: 11.2,
    aiVerdict: 'bullish',
    ingredients: [
      { name: 'Fixed Yield', impact: 'positive', weight: 0.4, description: '8.5% locked to June' },
      { name: 'Maturity Risk', impact: 'positive', weight: 0.25, description: '178 days remaining' },
      { name: 'Underlying APY', impact: 'positive', weight: 0.2, description: 'sUSDe yield stable' },
      { name: 'Liquidity', impact: 'neutral', weight: 0.15, description: '$45M pool depth' }
    ],
    performance: { day: 0.02, week: 0.16, month: 0.71 },
    lastAnalysis: '2025-01-02T14:20:00Z',
    nextRebalance: '2025-01-05T00:00:00Z'
  },
  {
    id: 'agent-007',
    name: 'Curve 3Pool Stable',
    protocol: 'Curve + Convex',
    chain: 'ethereum',
    confidenceScore: 67,
    deltaNeutrality: 0.0,
    allocation: 9.3,
    aiVerdict: 'bearish',
    ingredients: [
      { name: 'Base APY', impact: 'neutral', weight: 0.3, description: '2.1% from swap fees' },
      { name: 'CRV Emissions', impact: 'negative', weight: 0.3, description: 'Declining weekly' },
      { name: 'TVL Trend', impact: 'negative', weight: 0.25, description: '-8% outflow detected' },
      { name: 'Peg Stability', impact: 'positive', weight: 0.15, description: 'All assets at peg' }
    ],
    performance: { day: 0.01, week: 0.04, month: 0.18 },
    lastAnalysis: '2025-01-02T14:25:00Z',
    nextRebalance: '2025-01-02T22:00:00Z'
  }
]
