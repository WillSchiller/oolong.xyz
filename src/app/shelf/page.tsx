"use client";

import { useState, useMemo } from "react";
import Button from "@/components/Button";
import strategies from "@/content/strategies";

type SortOption = "apy" | "tvl" | "risk" | "name";
type CategoryFilter = "all" | "staking" | "lending" | "lp" | "leverage" | "structured";
type ChainFilter = "all" | "eth" | "base" | "arbitrum" | "sol" | "polygon" | "avalanche" | "bnb" | "sui";
type RiskFilter = "all" | "L" | "M" | "H";

export default function ShelfPage() {
  const [sortBy, setSortBy] = useState<SortOption>("apy");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [chain, setChain] = useState<ChainFilter>("all");
  const [risk, setRisk] = useState<RiskFilter>("all");

  const filteredAndSortedStrategies = useMemo(() => {
    let filtered = [...strategies];

    if (category !== "all") {
      filtered = filtered.filter((s) => s.category === category);
    }

    if (chain !== "all") {
      filtered = filtered.filter((s) => s.chain === chain);
    }

    if (risk !== "all") {
      filtered = filtered.filter((s) => s.risk_tier === risk);
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "apy":
          return b.apy - a.apy;
        case "tvl":
          return b.tvl_usd - a.tvl_usd;
        case "risk":
          const riskOrder: Record<string, number> = { L: 0, M: 1, H: 2 };
          return riskOrder[a.risk_tier] - riskOrder[b.risk_tier];
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    return filtered;
  }, [sortBy, category, chain, risk]);

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `$${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `$${(num / 1000).toFixed(1)}K`;
    }
    return `$${num.toFixed(0)}`;
  };

  const riskColors: Record<string, string> = {
    L: "bg-green-100 text-green-800",
    M: "bg-yellow-100 text-yellow-800",
    H: "bg-red-100 text-red-800",
  };

  return (
    <div className="min-h-screen bg-oolong-porcelain pt-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Strategy Shelf
          </h1>
          <p className="text-gray-600">
            Browse and filter our collection of DeFi strategies
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              >
                <option value="apy">Highest APY</option>
                <option value="tvl">Highest TVL</option>
                <option value="risk">Lowest Risk</option>
                <option value="name">Name A-Z</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryFilter)}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              >
                <option value="all">All Categories</option>
                <option value="staking">Staking</option>
                <option value="lending">Lending</option>
                <option value="lp">LP</option>
                <option value="leverage">Leverage</option>
                <option value="structured">Structured</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Chain
              </label>
              <select
                value={chain}
                onChange={(e) => setChain(e.target.value as ChainFilter)}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              >
                <option value="all">All Chains</option>
                <option value="eth">Ethereum</option>
                <option value="base">Base</option>
                <option value="arbitrum">Arbitrum</option>
                <option value="sol">Solana</option>
                <option value="polygon">Polygon</option>
                <option value="avalanche">Avalanche</option>
                <option value="bnb">BNB Chain</option>
                <option value="sui">Sui</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Risk Level
              </label>
              <select
                value={risk}
                onChange={(e) => setRisk(e.target.value as RiskFilter)}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              >
                <option value="all">All Risks</option>
                <option value="L">Low Risk</option>
                <option value="M">Medium Risk</option>
                <option value="H">High Risk</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              <span className="font-semibold text-gray-900">{filteredAndSortedStrategies.length}</span> strategies found
            </p>
            <Button
              variant="dark"
              size="sm"
              onClick={() => {
                setSortBy("apy");
                setCategory("all");
                setChain("all");
                setRisk("all");
              }}
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Strategy Grid */}
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredAndSortedStrategies.map((strategy) => (
            <div
              key={strategy.id}
              className="bg-white rounded-xl p-6 border border-gray-100 hover:shadow-lg transition-all duration-200 hover:-translate-y-1"
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-gray-900 leading-tight">
                  {strategy.name}
                </h3>
                {strategy.status && (
                  <span className="bg-oolong-teal text-white px-2 py-1 rounded-md text-xs font-medium uppercase shrink-0 ml-2">
                    {strategy.status}
                  </span>
                )}
              </div>
              
              <div className="mb-4">
                <div className="text-3xl font-black text-gray-900">
                  {strategy.apy.toFixed(1)}%
                </div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">APY</div>
              </div>
              
              <div className="flex items-center gap-3 mb-4">
                <span className="capitalize text-xs font-medium text-gray-600">{strategy.category}</span>
                <span className="uppercase text-xs font-medium text-gray-600">{strategy.chain}</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${riskColors[strategy.risk_tier]}`}>
                  {strategy.risk_tier} Risk
                </span>
              </div>
              
              <div className="mb-4">
                <div className="text-sm font-semibold text-gray-900">
                  {formatNumber(strategy.tvl_usd)} TVL
                </div>
              </div>
              
              <p className="text-sm text-gray-600 mb-5 line-clamp-2 leading-relaxed">
                {strategy.summary}
              </p>
              
              <Button variant="dark" size="sm" fullWidth>
                Add to Portfolio
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}