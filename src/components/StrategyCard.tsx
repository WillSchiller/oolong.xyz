"use client";

import Card from "./Card";
import Button from "./Button";

interface StrategyCardProps {
  id?: string;
  name: string;
  category: string;
  chain: string;
  protocols: string[];
  apy: number;
  apyBasis: string;
  riskTier: "L" | "M" | "H";
  tvlUsd: number;
  status?: "hot" | "new" | "stable" | "paused";
  summary: string;
  ctaUrl?: string;
}

export default function StrategyCard({
  id,
  name,
  category,
  chain,
  protocols,
  apy,
  apyBasis,
  riskTier,
  tvlUsd,
  status,
  summary,
  ctaUrl,
}: StrategyCardProps) {
  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `$${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `$${(num / 1000).toFixed(1)}K`;
    }
    return `$${num.toFixed(0)}`;
  };

  const riskColors = {
    L: "bg-green-100 text-green-800 border-green-300",
    M: "bg-yellow-100 text-yellow-800 border-yellow-300",
    H: "bg-red-100 text-red-800 border-red-300",
  };

  const statusStyles = {
    hot: "bg-oolong-pink text-white font-secondary",
    new: "bg-oolong-teal text-white font-secondary",
    stable: "bg-gray-100 text-gray-700",
    paused: "bg-gray-300 text-gray-600",
  };

  return (
    <Card hover className="h-full flex flex-col relative overflow-hidden">
      {/* Diagonal stripe decoration */}
      <div className="absolute top-0 right-0 w-2 h-full bg-oolong-pink transform skew-x-[-20deg] translate-x-1" />
      
      {/* Status badge */}
      {status && (
        <div className="absolute top-2 right-2 z-10">
          <span className={`px-2 py-1 text-xs font-bold uppercase rounded ${statusStyles[status]}`}>
            {status}
          </span>
        </div>
      )}

      {/* Header */}
      <div className="mb-3">
        <h3 className="text-lg font-bold text-oolong-teal font-secondary line-clamp-1">
          {name}
        </h3>
        <div className="flex items-center gap-2 mt-1 text-xs text-text-light">
          <span className="uppercase">{chain}</span>
          <span>•</span>
          <span className="capitalize">{category}</span>
        </div>
      </div>

      {/* APY Display - Big and Bold */}
      <div className="mb-3">
        <div className="text-3xl font-black text-text-dark tabular-nums">
          {apy.toFixed(1)}%
        </div>
        <div className="text-xs text-text-light">{apyBasis} APY</div>
      </div>

      {/* Risk & TVL */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-light">Risk</span>
          <span className={`px-2 py-0.5 text-xs font-semibold rounded border ${riskColors[riskTier]}`}>
            {riskTier}
          </span>
        </div>
        <div className="text-sm font-semibold text-text-dark">
          {formatNumber(tvlUsd)} TVL
        </div>
      </div>

      {/* Summary */}
      <p className="text-sm text-text-light mb-3 line-clamp-2 flex-grow">
        {summary}
      </p>

      {/* Protocols */}
      <div className="flex flex-wrap gap-1 mb-4">
        {protocols.map((protocol) => (
          <span
            key={protocol}
            className="px-2 py-0.5 text-xs bg-oolong-cream rounded font-secondary"
          >
            {protocol}
          </span>
        ))}
      </div>

      {/* CTA Button */}
      <Button
        variant="primary"
        size="sm"
        fullWidth
        onClick={() => {
          if (ctaUrl) {
            window.open(ctaUrl, "_blank");
          }
        }}
      >
        + Add to Bag
      </Button>
    </Card>
  );
}