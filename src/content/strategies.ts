const strategies = [
  {
    "id": "eth-usdc-lp-loop",
    "name": "ETH-USDC LP Loop",
    "category": "lp",
    "chain": "eth",
    "protocols": ["aave", "uniswap"],
    "apy": 32.5,
    "apy_basis": "live",
    "risk_tier": "M",
    "tvl_usd": 4567890,
    "fees": {
      "perf_bps": 200,
      "mgmt_bps": 0
    },
    "summary": "Recursive LP position with leveraged exposure to ETH-USDC trading fees. Auto-compounds every 4 hours.",
    "status": "hot",
    "cta_url": "https://app.oolong.xyz/strategy/eth-usdc-lp-loop",
    "updated_at": "2025-10-03"
  },
  {
    "id": "steth-maximizer",
    "name": "stETH Maximizer",
    "category": "staking",
    "chain": "eth",
    "protocols": ["lido", "curve", "convex"],
    "apy": 8.2,
    "apy_basis": "live",
    "risk_tier": "L",
    "tvl_usd": 12340000,
    "fees": {
      "perf_bps": 100,
      "mgmt_bps": 0
    },
    "summary": "Optimized staking yield through Lido with boosted rewards from Curve and Convex.",
    "status": "stable",
    "cta_url": "https://app.oolong.xyz/strategy/steth-maximizer",
    "updated_at": "2025-10-03"
  },
  {
    "id": "base-degen-leverage",
    "name": "Base Degen 3x",
    "category": "leverage",
    "chain": "base",
    "protocols": ["compound", "aerodrome"],
    "apy": 45.8,
    "apy_basis": "backtested",
    "risk_tier": "H",
    "tvl_usd": 890000,
    "fees": {
      "perf_bps": 300,
      "mgmt_bps": 50
    },
    "summary": "3x leveraged farming on Base chain hottest pools. High risk, high reward degen strategy.",
    "status": "new",
    "cta_url": "https://app.oolong.xyz/strategy/base-degen-leverage",
    "updated_at": "2025-10-03"
  },
  {
    "id": "arbitrum-gmx-delta",
    "name": "GMX Delta Neutral",
    "category": "structured",
    "chain": "arbitrum",
    "protocols": ["gmx", "aave"],
    "apy": 18.7,
    "apy_basis": "live",
    "risk_tier": "M",
    "tvl_usd": 2345678,
    "fees": {
      "perf_bps": 200,
      "mgmt_bps": 0
    },
    "summary": "Market-neutral strategy capturing funding rates while hedging directional risk.",
    "status": "stable",
    "cta_url": "https://app.oolong.xyz/strategy/arbitrum-gmx-delta",
    "updated_at": "2025-10-02"
  },
  {
    "id": "polygon-aave-stable",
    "name": "Polygon Stable Farm",
    "category": "lending",
    "chain": "polygon",
    "protocols": ["aave", "quickswap"],
    "apy": 12.3,
    "apy_basis": "live",
    "risk_tier": "L",
    "tvl_usd": 5678900,
    "fees": {
      "perf_bps": 150,
      "mgmt_bps": 0
    },
    "summary": "Low-risk stable coin lending with auto-rebalancing between best rates.",
    "cta_url": "https://app.oolong.xyz/strategy/polygon-aave-stable",
    "updated_at": "2025-10-03"
  },
  {
    "id": "sol-marinade-loop",
    "name": "Marinade mSOL Loop",
    "category": "staking",
    "chain": "sol",
    "protocols": ["marinade", "solend"],
    "apy": 15.6,
    "apy_basis": "live",
    "risk_tier": "M",
    "tvl_usd": 3456789,
    "fees": {
      "perf_bps": 200,
      "mgmt_bps": 0
    },
    "summary": "Leveraged liquid staking on Solana with recursive borrowing for enhanced yield.",
    "status": "hot",
    "cta_url": "https://app.oolong.xyz/strategy/sol-marinade-loop",
    "updated_at": "2025-10-03"
  },
  {
    "id": "avax-trader-joe",
    "name": "TraderJoe AutoCompounder",
    "category": "lp",
    "chain": "avalanche",
    "protocols": ["traderjoe", "benqi"],
    "apy": 28.4,
    "apy_basis": "projected",
    "risk_tier": "M",
    "tvl_usd": 1234567,
    "fees": {
      "perf_bps": 200,
      "mgmt_bps": 0
    },
    "summary": "Auto-compounding LP positions on TraderJoe V2 with optimal rebalancing.",
    "cta_url": "https://app.oolong.xyz/strategy/avax-trader-joe",
    "updated_at": "2025-10-02"
  },
  {
    "id": "bnb-venus-supply",
    "name": "Venus Supply Optimizer",
    "category": "lending",
    "chain": "bnb",
    "protocols": ["venus", "pancakeswap"],
    "apy": 9.8,
    "apy_basis": "live",
    "risk_tier": "L",
    "tvl_usd": 7890123,
    "fees": {
      "perf_bps": 100,
      "mgmt_bps": 0
    },
    "summary": "Optimized lending across Venus markets with automatic rate arbitrage.",
    "status": "stable",
    "cta_url": "https://app.oolong.xyz/strategy/bnb-venus-supply",
    "updated_at": "2025-10-01"
  },
  {
    "id": "eth-convex-crv",
    "name": "Convex CRV Maximizer",
    "category": "staking",
    "chain": "eth",
    "protocols": ["convex", "curve"],
    "apy": 22.1,
    "apy_basis": "live",
    "risk_tier": "M",
    "tvl_usd": 8901234,
    "fees": {
      "perf_bps": 200,
      "mgmt_bps": 0
    },
    "summary": "Maximum CRV and CVX rewards through optimized Convex staking strategies.",
    "cta_url": "https://app.oolong.xyz/strategy/eth-convex-crv",
    "updated_at": "2025-10-03"
  },
  {
    "id": "arbitrum-pendle-pt",
    "name": "Pendle PT Yield",
    "category": "structured",
    "chain": "arbitrum",
    "protocols": ["pendle", "sushiswap"],
    "apy": 16.9,
    "apy_basis": "projected",
    "risk_tier": "M",
    "tvl_usd": 2345678,
    "fees": {
      "perf_bps": 250,
      "mgmt_bps": 25
    },
    "summary": "Fixed yield generation through Pendle principal tokens with maturity matching.",
    "status": "new",
    "cta_url": "https://app.oolong.xyz/strategy/arbitrum-pendle-pt",
    "updated_at": "2025-10-03"
  },
  {
    "id": "base-aerodrome-vote",
    "name": "Aerodrome Voter",
    "category": "lp",
    "chain": "base",
    "protocols": ["aerodrome"],
    "apy": 35.2,
    "apy_basis": "backtested",
    "risk_tier": "M",
    "tvl_usd": 1567890,
    "fees": {
      "perf_bps": 200,
      "mgmt_bps": 0
    },
    "summary": "Maximized voting rewards through strategic veAERO positions and bribes.",
    "status": "hot",
    "cta_url": "https://app.oolong.xyz/strategy/base-aerodrome-vote",
    "updated_at": "2025-10-03"
  },
  {
    "id": "sui-cetus-concentrate",
    "name": "Cetus Concentrated LP",
    "category": "lp",
    "chain": "sui",
    "protocols": ["cetus", "turbos"],
    "apy": 42.7,
    "apy_basis": "projected",
    "risk_tier": "H",
    "tvl_usd": 567890,
    "fees": {
      "perf_bps": 300,
      "mgmt_bps": 50
    },
    "summary": "Concentrated liquidity management on Sui with active range rebalancing.",
    "status": "new",
    "cta_url": "https://app.oolong.xyz/strategy/sui-cetus-concentrate",
    "updated_at": "2025-10-03"
  }
]

export default strategies;