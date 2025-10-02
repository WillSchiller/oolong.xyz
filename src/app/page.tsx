"use client";

import Link from "next/link";
import { useState } from "react";
import { Sun, Moon, RotateCcw, Settings, Wallet, ArrowRight } from "lucide-react";

export default function Home() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  
  return (
    <div className={`min-h-screen ${isDarkMode ? 'text-white bg-black' : 'text-white'}`} style={{backgroundColor: isDarkMode ? '#000000' : '#00DECD'}}>
      {/* Navigation */}
      <nav style={{backgroundColor: isDarkMode ? '#000000' : '#00DECD'}}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img 
                src="/logoclear.png" 
                alt="OOLONG" 
                className="w-14 h-14 object-contain"
              />
              <h1 className="text-2xl font-bold tracking-tight font-primary text-white">
                Oolong.xyz
              </h1>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <button onClick={() => setIsDarkMode(!isDarkMode)} className="text-white hover:opacity-70 flex items-center justify-center p-2">
                  {isDarkMode ? (
                    <Sun className="w-5 h-5" />
                  ) : (
                    <Moon className="w-5 h-5" />
                  )}
                </button>
                
                <button className="text-white hover:opacity-70 flex items-center justify-center p-2">
                  <RotateCcw className="w-5 h-5" />
                </button>
                
                <button className="text-white hover:opacity-70 flex items-center justify-center p-2">
                  <Settings className="w-5 h-5" />
                </button>
              </div>
              
              <button className={`px-4 py-2 border-2 rounded-lg font-semibold text-sm flex items-center gap-2 transition-all hover:scale-105 ${isDarkMode ? 'border-oolong-cream text-oolong-cream' : 'border-white text-white'}`}>
                <Wallet className="w-4 h-4" />
                Connect
              </button>
            </div>
          </div>
        </div>
      </nav>
      
      {/* How It Works */}
      <div className={`px-4 py-8 ${isDarkMode ? 'bg-black' : 'bg-oolong-teal'}`}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-black'}`}>
            Flash Leverage System
          </h2>
          <p className={`text-sm mb-6 ${isDarkMode ? 'text-oolong-teal' : 'text-white'}`}>
            ｢ 24/7 Always Open ｣
          </p>
          
          <div className="flex flex-col lg:flex-row items-center justify-center gap-4 mb-8">
            <div className={`p-4 border ${isDarkMode ? 'border-gray-600' : 'border-gray-400'} text-center min-w-[120px]`} style={{backgroundColor: isDarkMode ? '#000000' : '#ffffff'}}>
              <div className={`font-mono text-xs font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>Flash Borrow</div>
              <div className={`font-mono text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-700'}`}>Instant Capital</div>
            </div>
            
            <ArrowRight className="w-6 h-6 hidden lg:block" style={{color: isDarkMode ? '#00DECD' : '#FEEFCD'}} />
            
            <div className={`p-4 border ${isDarkMode ? 'border-gray-600' : 'border-gray-400'} text-center min-w-[120px]`} style={{backgroundColor: isDarkMode ? '#000000' : '#ffffff'}}>
              <div className={`font-mono text-xs font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>Swap Assets</div>
              <div className={`font-mono text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-700'}`}>To Collateral</div>
            </div>
            
            <ArrowRight className="w-6 h-6 hidden lg:block" style={{color: isDarkMode ? '#00DECD' : '#FEEFCD'}} />
            
            <div className={`p-4 border ${isDarkMode ? 'border-gray-600' : 'border-gray-400'} text-center min-w-[120px]`} style={{backgroundColor: isDarkMode ? '#000000' : '#ffffff'}}>
              <div className={`font-mono text-xs font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>Leverage Up</div>
              <div className={`font-mono text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-700'}`}>Deposit + Borrow</div>
            </div>
            
            <ArrowRight className="w-6 h-6 hidden lg:block" style={{color: isDarkMode ? '#00DECD' : '#FEEFCD'}} />
            
            <div className={`p-4 border ${isDarkMode ? 'border-gray-600' : 'border-gray-400'} text-center min-w-[120px]`} style={{backgroundColor: isDarkMode ? '#000000' : '#ffffff'}}>
              <div className={`font-mono text-xs font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>Complete Loop</div>
              <div className={`font-mono text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-700'}`}>Repay Flash</div>
            </div>
          </div>
        </div>
      </div>

      {/* Strategies Table */}
      <div className="px-4 py-6">
        <div className="max-w-6xl mx-auto">
          <div>
            <table className="w-full">
              <thead className={`border-b ${isDarkMode ? 'border-gray-600' : 'border-black'}`}>
                <tr>
                  <th className={`text-left p-2 md:p-4 font-bold text-xs md:text-sm uppercase tracking-wide font-primary ${isDarkMode ? 'text-white' : 'text-black'}`}>Strategy</th>
                  <th className={`text-center p-2 md:p-4 font-bold text-xs md:text-sm uppercase tracking-wide font-primary ${isDarkMode ? 'text-white' : 'text-black'}`}>APY</th>
                  <th className={`text-right p-2 md:p-4 font-bold text-xs md:text-sm uppercase tracking-wide font-primary hidden sm:table-cell ${isDarkMode ? 'text-white' : 'text-black'}`}>TVL</th>
                  <th className={`text-center p-2 md:p-4 font-bold text-xs md:text-sm uppercase tracking-wide font-primary ${isDarkMode ? 'text-white' : 'text-black'}`}>Risk</th>
                </tr>
              </thead>
              <tbody>
                <tr className={`border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} transition-colors ${isDarkMode ? 'hover:bg-gray-900' : 'hover:text-black'}`} 
                    onMouseEnter={(e) => !isDarkMode && (e.currentTarget.style.backgroundColor = '#FEEFCD')} 
                    onMouseLeave={(e) => !isDarkMode && (e.currentTarget.style.backgroundColor = '')}>
                  <td className="p-2 md:p-4">
                    <div className="font-semibold text-sm md:text-lg font-primary">ETH Liquid Staking</div>
                    <div className={`text-xs md:text-sm font-mono ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Lido stETH</div>
                  </td>
                  <td className="p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center">3.2%</td>
                  <td className="p-3 md:p-6 font-mono text-sm md:text-lg font-medium text-right hidden sm:table-cell">$2.1M</td>
                  <td className="p-3 md:p-6 text-center">
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Low</span>
                  </td>
                </tr>
                <tr className={`border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} transition-colors ${isDarkMode ? 'hover:bg-gray-900' : 'hover:text-black'}`} 
                    onMouseEnter={(e) => !isDarkMode && (e.currentTarget.style.backgroundColor = '#FEEFCD')} 
                    onMouseLeave={(e) => !isDarkMode && (e.currentTarget.style.backgroundColor = '')}>
                  <td className="p-2 md:p-4">
                    <div className="font-semibold text-sm md:text-lg font-primary">USDC Yield</div>
                    <div className={`text-xs md:text-sm font-mono ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Aave V3</div>
                  </td>
                  <td className="p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center">4.8%</td>
                  <td className="p-3 md:p-6 font-mono text-sm md:text-lg font-medium text-right hidden sm:table-cell">$850K</td>
                  <td className="p-3 md:p-6 text-center">
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Low</span>
                  </td>
                </tr>
                <tr className={`border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} transition-colors ${isDarkMode ? 'hover:bg-gray-900' : 'hover:text-black'}`} 
                    onMouseEnter={(e) => !isDarkMode && (e.currentTarget.style.backgroundColor = '#FEEFCD')} 
                    onMouseLeave={(e) => !isDarkMode && (e.currentTarget.style.backgroundColor = '')}>
                  <td className="p-2 md:p-4">
                    <div className="font-semibold text-sm md:text-lg font-primary">BTC Delta Neutral</div>
                    <div className={`text-xs md:text-sm font-mono ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Perp + Spot</div>
                  </td>
                  <td className="p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center">12.4%</td>
                  <td className="p-3 md:p-6 font-mono text-sm md:text-lg font-medium text-right hidden sm:table-cell">$1.2M</td>
                  <td className="p-3 md:p-6 text-center">
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">Medium</span>
                  </td>
                </tr>
                <tr className={`border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} transition-colors ${isDarkMode ? 'hover:bg-gray-900' : 'hover:text-black'}`} 
                    onMouseEnter={(e) => !isDarkMode && (e.currentTarget.style.backgroundColor = '#FEEFCD')} 
                    onMouseLeave={(e) => !isDarkMode && (e.currentTarget.style.backgroundColor = '')}>
                  <td className="p-2 md:p-4">
                    <div className="font-semibold text-sm md:text-lg font-primary">SOL Liquid Staking</div>
                    <div className={`text-xs md:text-sm font-mono ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Marinade mSOL</div>
                  </td>
                  <td className="p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center">6.9%</td>
                  <td className="p-3 md:p-6 font-mono text-sm md:text-lg font-medium text-right hidden sm:table-cell">$3.4M</td>
                  <td className="p-3 md:p-6 text-center">
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Low</span>
                  </td>
                </tr>
                <tr className={`border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} transition-colors ${isDarkMode ? 'hover:bg-gray-900' : 'hover:text-black'}`} 
                    onMouseEnter={(e) => !isDarkMode && (e.currentTarget.style.backgroundColor = '#FEEFCD')} 
                    onMouseLeave={(e) => !isDarkMode && (e.currentTarget.style.backgroundColor = '')}>
                  <td className="p-2 md:p-4">
                    <div className="font-semibold text-sm md:text-lg font-primary">Curve 3Pool</div>
                    <div className={`text-xs md:text-sm font-mono ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>USDC/USDT/DAI</div>
                  </td>
                  <td className="p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center">12.4%</td>
                  <td className="p-3 md:p-6 font-mono text-sm md:text-lg font-medium text-right hidden sm:table-cell">$4.8M</td>
                  <td className="p-3 md:p-6 text-center">
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Low</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className={`mt-12 py-8 border-t ${isDarkMode ? 'border-gray-800' : 'border-gray-200'}`}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <img 
                src="/logoclear.png" 
                alt="OOLONG" 
                className="w-8 h-8 object-contain"
              />
              <span className={`font-semibold ${isDarkMode ? 'text-white' : 'text-white'}`}>
                Oolong.xyz
              </span>
            </div>
            <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-white'}`}>
              The Convenience Store of DeFi
            </div>
            <div className="flex items-center gap-4">
              <a href="#" className={`text-sm hover:opacity-70 ${isDarkMode ? 'text-gray-400' : 'text-white'}`}>
                Docs
              </a>
              <a href="#" className={`text-sm hover:opacity-70 ${isDarkMode ? 'text-gray-400' : 'text-white'}`}>
                Discord
              </a>
              <a href="#" className={`text-sm hover:opacity-70 ${isDarkMode ? 'text-gray-400' : 'text-white'}`}>
                Twitter
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}