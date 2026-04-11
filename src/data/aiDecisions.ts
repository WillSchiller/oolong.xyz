import { AIDecision } from './types'

export const mockDecisionFeed: AIDecision[] = [
  {
    id: 'dec-001',
    timestamp: '2025-01-02T14:32:00Z',
    type: 'analysis',
    message: 'Scanning MetaDAO Proposal #127: Treasury Diversification into RWAs',
    confidence: 87,
    factors: [
      { name: 'Treasury Health', impact: 'positive', weight: 0.3, description: 'Strong runway of 18 months' },
      { name: 'Developer History', impact: 'positive', weight: 0.25, description: '12 successful proposals from team' },
      { name: 'Market Correlation', impact: 'neutral', weight: 0.2, description: 'Low correlation with existing holdings' },
      { name: 'Smart Contract Risk', impact: 'negative', weight: 0.25, description: 'Unaudited contracts detected' }
    ]
  },
  {
    id: 'dec-002',
    timestamp: '2025-01-02T14:31:45Z',
    type: 'decision',
    message: 'VERDICT: Allocating 2.5% to SUI/sSUI Delta Engine based on funding rate arbitrage',
    confidence: 92,
    factors: [
      { name: 'Funding Rate', impact: 'positive', weight: 0.35, description: '+0.02% daily average' },
      { name: 'Liquidity Depth', impact: 'positive', weight: 0.3, description: '$12M available' }
    ]
  },
  {
    id: 'dec-003',
    timestamp: '2025-01-02T14:31:12Z',
    type: 'execution',
    message: 'Rebalanced ETH-USDC position: +0.8% allocation shift to maintain delta neutrality',
    confidence: 95,
    factors: [
      { name: 'Delta Drift', impact: 'neutral', weight: 0.5, description: 'Exceeded 0.05 threshold' },
      { name: 'Gas Optimization', impact: 'positive', weight: 0.5, description: 'Batch execution saved 12% on fees' }
    ]
  },
  {
    id: 'dec-004',
    timestamp: '2025-01-02T14:30:28Z',
    type: 'alert',
    message: 'RISK ALERT: Detected unusual TVL outflow from Curve 3Pool (-8% in 4h)',
    confidence: 78,
    factors: [
      { name: 'TVL Velocity', impact: 'negative', weight: 0.6, description: 'Abnormal withdrawal rate' },
      { name: 'Whale Activity', impact: 'negative', weight: 0.4, description: '3 large holders exiting' }
    ]
  },
  {
    id: 'dec-005',
    timestamp: '2025-01-02T14:29:55Z',
    type: 'analysis',
    message: 'Evaluating Base ecosystem opportunities: Aerodrome liquidity incentives expiring',
    confidence: 71,
    factors: [
      { name: 'Incentive Decay', impact: 'negative', weight: 0.4, description: 'Rewards reduce 50% in 14 days' },
      { name: 'Protocol TVL', impact: 'positive', weight: 0.35, description: 'Organic growth +22% MoM' },
      { name: 'Competition', impact: 'neutral', weight: 0.25, description: 'Velodrome fork risk assessed' }
    ]
  },
  {
    id: 'dec-006',
    timestamp: '2025-01-02T14:28:40Z',
    type: 'decision',
    message: 'HOLD: Maintaining current stETH position despite Lido governance proposal',
    confidence: 84,
    factors: [
      { name: 'Governance Risk', impact: 'neutral', weight: 0.3, description: 'Proposal unlikely to pass' },
      { name: 'Yield Stability', impact: 'positive', weight: 0.4, description: 'Consistent 4.2% APR' },
      { name: 'Exit Liquidity', impact: 'positive', weight: 0.3, description: 'Deep DEX pools available' }
    ]
  },
  {
    id: 'dec-007',
    timestamp: '2025-01-02T14:27:15Z',
    type: 'analysis',
    message: 'Cross-chain arbitrage scan: Solana-Base USDC rate differential at 0.03%',
    confidence: 65,
    factors: [
      { name: 'Rate Spread', impact: 'neutral', weight: 0.5, description: 'Below execution threshold' },
      { name: 'Bridge Cost', impact: 'negative', weight: 0.5, description: 'Would consume 80% of profit' }
    ]
  },
  {
    id: 'dec-008',
    timestamp: '2025-01-02T14:26:02Z',
    type: 'execution',
    message: 'Auto-compounded GMX rewards: +$4,230 reinvested into GLP position',
    confidence: 98,
    factors: [
      { name: 'Compound Frequency', impact: 'positive', weight: 0.6, description: 'Optimal 4h intervals' },
      { name: 'Slippage', impact: 'positive', weight: 0.4, description: '0.02% below estimate' }
    ]
  }
]
