"use client";

import StrategyCard from "./StrategyCard";

interface Strategy {
  id: string;
  name: string;
  category: string;
  chain: string;
  protocols: string[];
  apy: number;
  apy_basis: string;
  risk_tier: "L" | "M" | "H";
  tvl_usd: number;
  status?: "hot" | "new" | "stable" | "paused";
  summary: string;
  cta_url?: string;
}

interface ShelfGridProps {
  strategies: Strategy[];
  loading?: boolean;
}

export default function ShelfGrid({ strategies, loading = false }: ShelfGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 tablet:grid-cols-2 desktop:grid-cols-3 wide:grid-cols-4 gap-lg">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="h-80 bg-oolong-cream animate-pulse rounded-md"
          />
        ))}
      </div>
    );
  }

  if (strategies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-3xl text-center">
        <svg
          width="120"
          height="120"
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-lg opacity-50"
        >
          <rect
            x="30"
            y="40"
            width="60"
            height="40"
            fill="#00DECD"
            transform="skewY(-2)"
          />
          <rect
            x="40"
            y="45"
            width="5"
            height="30"
            fill="#FEFDF2"
            transform="skewY(-2)"
          />
          <rect
            x="55"
            y="45"
            width="5"
            height="30"
            fill="#FEFDF2"
            transform="skewY(-2)"
          />
          <rect
            x="70"
            y="45"
            width="5"
            height="30"
            fill="#FDB8B8"
            transform="skewY(-2)"
          />
          <line
            x1="10"
            y1="100"
            x2="110"
            y2="100"
            stroke="#00DECD"
            strokeWidth="2"
          />
        </svg>
        <h3 className="text-xl font-bold text-oolong-teal mb-2 font-secondary">
          Shelf is Empty
        </h3>
        <p className="text-text-light">
          No strategies match your filters. Try adjusting them!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 tablet:grid-cols-2 desktop:grid-cols-3 wide:grid-cols-4 gap-lg">
      {strategies.map((strategy) => (
        <StrategyCard
          key={strategy.id}
          id={strategy.id}
          name={strategy.name}
          category={strategy.category}
          chain={strategy.chain}
          protocols={strategy.protocols}
          apy={strategy.apy}
          apyBasis={strategy.apy_basis}
          riskTier={strategy.risk_tier}
          tvlUsd={strategy.tvl_usd}
          status={strategy.status}
          summary={strategy.summary}
          ctaUrl={strategy.cta_url}
        />
      ))}
    </div>
  );
}