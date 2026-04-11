import { Proposal } from './types'

export const mockProposals: Proposal[] = [
  {
    id: 'prop-127',
    number: 127,
    title: 'Treasury Diversification into Real World Assets',
    description: 'Allocate 15% of treasury to tokenized T-bills via Ondo Finance',
    proposer: '0x1234...5678',
    status: 'active',
    votingDeadline: '2025-01-10T00:00:00Z',
    aiAnalysis: {
      verdict: 'for',
      confidence: 87,
      reasoning: 'Strong risk-adjusted returns with minimal correlation to existing holdings',
      keyFactors: [
        { name: 'Treasury Check', impact: 'positive', weight: 0.3, description: 'Diversification reduces systemic risk' },
        { name: 'Developer History', impact: 'positive', weight: 0.25, description: 'Ondo has proven track record' },
        { name: 'Market Delta', impact: 'neutral', weight: 0.2, description: 'RWAs provide stability in volatility' },
        { name: 'Regulatory Risk', impact: 'negative', weight: 0.25, description: 'Potential SEC scrutiny on tokenized securities' }
      ]
    },
    fundAllocation: {
      current: 0,
      proposed: 15
    },
    metrics: {
      totalVotes: 1234567,
      forPercentage: 72,
      againstPercentage: 28
    }
  },
  {
    id: 'prop-126',
    number: 126,
    title: 'Protocol Fee Distribution Update',
    description: 'Redirect 30% of protocol fees to veToken stakers',
    proposer: '0xabcd...efgh',
    status: 'active',
    votingDeadline: '2025-01-08T00:00:00Z',
    aiAnalysis: {
      verdict: 'for',
      confidence: 91,
      reasoning: 'Aligns incentives and increases long-term holder value',
      keyFactors: [
        { name: 'Token Economics', impact: 'positive', weight: 0.4, description: 'Creates sustainable yield for stakers' },
        { name: 'Protocol Revenue', impact: 'neutral', weight: 0.3, description: 'Sufficient runway remains' },
        { name: 'Voter Turnout', impact: 'positive', weight: 0.3, description: 'High engagement expected' }
      ]
    },
    fundAllocation: {
      current: 8.2,
      proposed: 12.5
    },
    metrics: {
      totalVotes: 892345,
      forPercentage: 85,
      againstPercentage: 15
    }
  },
  {
    id: 'prop-125',
    number: 125,
    title: 'Emergency Oracle Migration',
    description: 'Switch primary price feed from Chainlink to Pyth Network',
    proposer: '0x9876...4321',
    status: 'passed',
    votingDeadline: '2025-01-01T00:00:00Z',
    aiAnalysis: {
      verdict: 'for',
      confidence: 94,
      reasoning: 'Pyth offers faster updates and lower latency for DeFi operations',
      keyFactors: [
        { name: 'Oracle Reliability', impact: 'positive', weight: 0.35, description: '99.99% uptime on Pyth' },
        { name: 'Latency', impact: 'positive', weight: 0.35, description: '400ms vs 1s updates' },
        { name: 'Integration Risk', impact: 'negative', weight: 0.3, description: 'Migration requires audit' }
      ]
    },
    fundAllocation: {
      current: 5.0,
      proposed: 5.0
    },
    metrics: {
      totalVotes: 2156789,
      forPercentage: 91,
      againstPercentage: 9
    }
  },
  {
    id: 'prop-124',
    number: 124,
    title: 'Cross-Chain Expansion to Sui',
    description: 'Deploy protocol contracts on Sui Network with 5% treasury allocation',
    proposer: '0xfedc...ba98',
    status: 'active',
    votingDeadline: '2025-01-12T00:00:00Z',
    aiAnalysis: {
      verdict: 'abstain',
      confidence: 52,
      reasoning: 'Insufficient data on Sui ecosystem maturity; requires further analysis',
      keyFactors: [
        { name: 'Ecosystem Growth', impact: 'positive', weight: 0.25, description: 'Sui TVL up 340% in 90d' },
        { name: 'Technical Risk', impact: 'negative', weight: 0.35, description: 'Move language requires specialized audits' },
        { name: 'Competition', impact: 'neutral', weight: 0.2, description: 'Limited DeFi presence currently' },
        { name: 'Bridge Security', impact: 'negative', weight: 0.2, description: 'Wormhole dependency adds risk' }
      ]
    },
    fundAllocation: {
      current: 0,
      proposed: 5
    },
    metrics: {
      totalVotes: 456123,
      forPercentage: 48,
      againstPercentage: 52
    }
  },
  {
    id: 'prop-123',
    number: 123,
    title: 'Reduce Minimum Deposit Threshold',
    description: 'Lower minimum deposit from 0.1 ETH to 0.01 ETH',
    proposer: '0x5555...6666',
    status: 'rejected',
    votingDeadline: '2024-12-28T00:00:00Z',
    aiAnalysis: {
      verdict: 'against',
      confidence: 76,
      reasoning: 'Gas costs make small deposits inefficient; may attract dust attacks',
      keyFactors: [
        { name: 'Gas Efficiency', impact: 'negative', weight: 0.4, description: 'Deposits under 0.05 ETH lose value to gas' },
        { name: 'Attack Surface', impact: 'negative', weight: 0.35, description: 'Dust spam potential increases' },
        { name: 'Accessibility', impact: 'positive', weight: 0.25, description: 'Would onboard more retail users' }
      ]
    },
    fundAllocation: {
      current: 0,
      proposed: 0
    },
    metrics: {
      totalVotes: 678234,
      forPercentage: 34,
      againstPercentage: 66
    }
  }
]
