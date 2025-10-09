"use client";

import Link from "next/link";
import { useState } from "react";
import { Sun, Moon, RotateCcw, Settings, Wallet, ArrowRight, Menu, X } from "lucide-react";

export default function Home() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleRowHover = (e: React.MouseEvent<HTMLTableRowElement>) => {
    const row = e.currentTarget;
    row.style.backgroundColor = '#FEEFCD';
    const textElements = row.querySelectorAll('div, td');
    textElements.forEach(el => {
      if (el instanceof HTMLElement) {
        el.style.color = '#000000';
      }
    });
  };

  const handleRowLeave = (e: React.MouseEvent<HTMLTableRowElement>) => {
    const row = e.currentTarget;
    row.style.backgroundColor = '';
    const textElements = row.querySelectorAll('div, td');
    textElements.forEach(el => {
      if (el instanceof HTMLElement) {
        el.style.color = '';
      }
    });
  };
  
  return (
    <div className={`min-h-screen ${isDarkMode ? 'text-white bg-black' : 'text-white'}`} style={{backgroundColor: isDarkMode ? '#000000' : '#00DECD'}}>
      {/* Navigation */}
      <nav className={`border-b ${isDarkMode ? 'border-gray-600' : 'border-white border-opacity-20'}`} style={{backgroundColor: isDarkMode ? '#000000' : '#00DECD'}}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img 
                src="/logothick.png" 
                alt="OOLONG" 
                className="w-14 h-14 object-contain"
              />
              <h1 className="text-2xl font-bold tracking-tight font-primary text-white">
                Oolong.xyz
              </h1>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-2">
                <button onClick={() => setIsDarkMode(!isDarkMode)} className="text-white hover:opacity-70 flex items-center justify-center p-2 rounded-md">
                  {isDarkMode ? (
                    <Sun className="w-5 h-5" />
                  ) : (
                    <Moon className="w-5 h-5" />
                  )}
                </button>
                
                <button className="text-white hover:opacity-70 flex items-center justify-center p-2 rounded-md">
                  <Settings className="w-5 h-5" />
                </button>
              </div>
              
              <button className="px-4 py-2 border-2 border-white text-white rounded-lg font-semibold text-sm flex items-center gap-2 transition-all hover:scale-105">
                <Wallet className="w-4 h-4" />
                Connect
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-white hover:opacity-70 flex items-center justify-center p-2 rounded-md"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-white border-opacity-20">
            <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
              <div className="flex items-center justify-between">
                <button onClick={() => setIsDarkMode(!isDarkMode)} className="text-white hover:opacity-70 flex items-center gap-2 p-2 rounded-md">
                  {isDarkMode ? (
                    <>
                      <Sun className="w-5 h-5" />
                      <span className="text-sm">Light Mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-5 h-5" />
                      <span className="text-sm">Dark Mode</span>
                    </>
                  )}
                </button>
              </div>
              
              <div className="flex items-center gap-4">
                <button className="text-white hover:opacity-70 flex items-center gap-2 p-2 rounded-md">
                  <Settings className="w-5 h-5" />
                  <span className="text-sm">Settings</span>
                </button>
              </div>
              
              <button className="w-full px-4 py-3 border-2 border-white text-white rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all">
                <Wallet className="w-4 h-4" />
                Connect Wallet
              </button>
            </div>
          </div>
        )}
      </nav>
      
      {/* Banner Section */}
      <div className={`py-8 ${isDarkMode ? 'bg-black' : 'bg-oolong-teal'}`}>
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Flash Leverage Flow */}
          <div className="lg:col-span-2">
              <h2 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-black'}`}>
                Flash Leverage System
              </h2>
              <p className={`text-sm mb-6 ${isDarkMode ? 'text-white' : 'text-gray-600'}`}>
                ｢ 24/7 Always Open ｣
              </p>
              
              <div className="flex flex-col lg:flex-row items-start gap-6 mb-8 flex-wrap">
                <div className={`p-3 border ${isDarkMode ? 'border-gray-600' : 'border-gray-400'} text-left min-w-[120px] rounded-md`} style={{backgroundColor: isDarkMode ? '#ffffff' : '#000000'}}>
                  <div className={`font-mono text-xs font-bold ${isDarkMode ? 'text-black' : 'text-white'}`}>Flash Borrow</div>
                  <div className={`font-mono text-xs ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`}>Instant Capital</div>
                </div>
                
                <ArrowRight className="w-5 h-5 hidden lg:block self-center" style={{color: isDarkMode ? '#00DECD' : '#FEEFCD'}} />
                
                <div className={`p-3 border ${isDarkMode ? 'border-gray-600' : 'border-gray-400'} text-left min-w-[110px] rounded-md`} style={{backgroundColor: isDarkMode ? '#ffffff' : '#000000'}}>
                  <div className={`font-mono text-xs font-bold ${isDarkMode ? 'text-black' : 'text-white'}`}>Swap Assets</div>
                  <div className={`font-mono text-xs ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`}>To Collateral</div>
                </div>
                
                <ArrowRight className="w-5 h-5 hidden lg:block self-center" style={{color: isDarkMode ? '#00DECD' : '#FEEFCD'}} />
                
                <div className={`p-3 border ${isDarkMode ? 'border-gray-600' : 'border-gray-400'} text-left min-w-[130px] rounded-md`} style={{backgroundColor: isDarkMode ? '#ffffff' : '#000000'}}>
                  <div className={`font-mono text-xs font-bold ${isDarkMode ? 'text-black' : 'text-white'}`}>Leverage Up</div>
                  <div className={`font-mono text-xs ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`}>Deposit + Borrow</div>
                </div>
                
                <ArrowRight className="w-5 h-5 hidden lg:block self-center" style={{color: isDarkMode ? '#00DECD' : '#FEEFCD'}} />
                
                <div className={`p-3 border ${isDarkMode ? 'border-gray-600' : 'border-gray-400'} text-left min-w-[115px] rounded-md`} style={{backgroundColor: isDarkMode ? '#ffffff' : '#000000'}}>
                  <div className={`font-mono text-xs font-bold ${isDarkMode ? 'text-black' : 'text-white'}`}>Complete Loop</div>
                  <div className={`font-mono text-xs ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`}>Repay Flash</div>
                </div>
              </div>
          </div>

          {/* Rate Scanner */}
          <div className="lg:col-span-1">
            <h2 className={`text-2xl font-bold mb-2 uppercase tracking-wide ${isDarkMode ? 'text-white' : 'text-black'}`}>
              Rate Scanner
            </h2>
            <p className={`text-sm mb-6 ${isDarkMode ? 'text-white' : 'text-gray-600'}`}>
              Scans rates across protocols & routes to best rates
            </p>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between items-center">
                <span className={`text-xs font-mono ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>AAVE USDC</span>
                <span className={`text-xs font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>4.12%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-xs font-mono ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>COMPOUND ETH</span>
                <span className={`text-xs font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>2.89%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-xs font-mono ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>LIDO STETH</span>
                <span className={`text-xs font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>3.21%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-xs font-mono ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>CURVE 3POOL</span>
                <span className={`text-xs font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>12.4%</span>
              </div>
            </div>
            <div className={`text-xs font-bold ${isDarkMode ? 'text-black' : 'text-white'} ${isDarkMode ? 'bg-white' : 'bg-black'} px-2 py-1 inline-block`}>
              ｢ BEST ROUTES ｣
            </div>
          </div>
          
        </div>
      </div>

      {/* Strategies Table */}
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4">
          <div>
            <table className="w-full">
              <thead className={`border-b ${isDarkMode ? 'border-gray-600' : 'border-black'}`}>
                <tr>
                  <th className={`text-left p-2 md:p-4 font-bold text-xs md:text-sm uppercase tracking-wide font-primary ${isDarkMode ? 'text-white' : 'text-black'}`}>Strategy</th>
                  <th className={`text-center p-2 md:p-4 font-bold text-xs md:text-sm uppercase tracking-wide font-primary ${isDarkMode ? 'text-white' : 'text-black'}`}>APY</th>
                  <th className={`text-center p-2 md:p-4 font-bold text-xs md:text-sm uppercase tracking-wide font-primary ${isDarkMode ? 'text-white' : 'text-black'}`}>Max Leverage</th>
                  <th className={`text-right p-2 md:p-4 font-bold text-xs md:text-sm uppercase tracking-wide font-primary hidden sm:table-cell ${isDarkMode ? 'text-white' : 'text-black'}`}>TVL</th>
                  <th className={`text-center p-2 md:p-4 font-bold text-xs md:text-sm uppercase tracking-wide font-primary ${isDarkMode ? 'text-white' : 'text-black'}`}>Risk</th>
                </tr>
              </thead>
              <tbody>
                <tr className={`border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} cursor-pointer transition-colors`} 
                    onMouseEnter={handleRowHover}
                    onMouseLeave={handleRowLeave}>
                  <td className="p-2 md:p-4">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center">
                        <img src="/sui.png" alt="SUI" className="w-8 h-8 md:w-10 md:h-10 object-contain" />
                        <img src="/ssui-with-circle.svg" alt="sSUI" className="w-8 h-8 md:w-10 md:h-10 object-contain -ml-2 md:-ml-3" />
                      </div>
                      <div>
                        <div className={`font-semibold text-sm md:text-lg font-primary ${isDarkMode ? 'text-white' : 'text-black'}`}>SUI/sSUI</div>
                        <div className={`text-xs md:text-sm font-mono ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Scallop.io</div>
                      </div>
                    </div>
                  </td>
                  <td className={`p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center ${isDarkMode ? 'text-white' : 'text-black'}`}>8.4%</td>
                  <td className={`p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center ${isDarkMode ? 'text-white' : 'text-black'}`}>5x</td>
                  <td className={`p-3 md:p-6 font-mono text-sm md:text-lg font-medium text-right hidden sm:table-cell ${isDarkMode ? 'text-white' : 'text-black'}`}>$2.1M</td>
                  <td className="p-3 md:p-6 text-center">
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">Medium</span>
                  </td>
                </tr>
                <tr className={`border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} cursor-pointer transition-colors`} 
                    onMouseEnter={handleRowHover}
                    onMouseLeave={handleRowLeave}>
                  <td className="p-2 md:p-4">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center">
                        <img src="/usdc.svg" alt="USDC" className="w-8 h-8 md:w-10 md:h-10 object-contain" />
                        <img src="/ssui-with-circle.svg" alt="sSUI" className="w-8 h-8 md:w-10 md:h-10 object-contain -ml-2 md:-ml-3" />
                      </div>
                      <div>
                        <div className={`font-semibold text-sm md:text-lg font-primary ${isDarkMode ? 'text-white' : 'text-black'}`}>USDC/sSUI</div>
                        <div className={`text-xs md:text-sm font-mono ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Scallop.io</div>
                      </div>
                    </div>
                  </td>
                  <td className={`p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center ${isDarkMode ? 'text-white' : 'text-black'}`}>4.8%</td>
                  <td className={`p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center ${isDarkMode ? 'text-white' : 'text-black'}`}>3x</td>
                  <td className={`p-3 md:p-6 font-mono text-sm md:text-lg font-medium text-right hidden sm:table-cell ${isDarkMode ? 'text-white' : 'text-black'}`}>$850K</td>
                  <td className="p-3 md:p-6 text-center">
                    <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded">High</span>
                  </td>
                </tr>
                <tr className={`border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} cursor-pointer transition-colors`} 
                    onMouseEnter={handleRowHover}
                    onMouseLeave={handleRowLeave}>
                  <td className="p-2 md:p-4">
                    <div className="font-semibold text-sm md:text-lg font-primary">BTC Delta Neutral</div>
                    <div className={`text-xs md:text-sm font-mono ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Perp + Spot</div>
                  </td>
                  <td className={`p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center ${isDarkMode ? 'text-white' : 'text-black'}`}>12.4%</td>
                  <td className={`p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center ${isDarkMode ? 'text-white' : 'text-black'}`}>2x</td>
                  <td className={`p-3 md:p-6 font-mono text-sm md:text-lg font-medium text-right hidden sm:table-cell ${isDarkMode ? 'text-white' : 'text-black'}`}>$1.2M</td>
                  <td className="p-3 md:p-6 text-center">
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">Medium</span>
                  </td>
                </tr>
                <tr className={`border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} cursor-pointer transition-colors`} 
                    onMouseEnter={handleRowHover}
                    onMouseLeave={handleRowLeave}>
                  <td className="p-2 md:p-4">
                    <div className="font-semibold text-sm md:text-lg font-primary">SOL Liquid Staking</div>
                    <div className={`text-xs md:text-sm font-mono ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Marinade mSOL</div>
                  </td>
                  <td className={`p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center ${isDarkMode ? 'text-white' : 'text-black'}`}>6.9%</td>
                  <td className={`p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center ${isDarkMode ? 'text-white' : 'text-black'}`}>4x</td>
                  <td className={`p-3 md:p-6 font-mono text-sm md:text-lg font-medium text-right hidden sm:table-cell ${isDarkMode ? 'text-white' : 'text-black'}`}>$3.4M</td>
                  <td className="p-3 md:p-6 text-center">
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Low</span>
                  </td>
                </tr>
                <tr className={`border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} cursor-pointer transition-colors`} 
                    onMouseEnter={handleRowHover}
                    onMouseLeave={handleRowLeave}>
                  <td className="p-2 md:p-4">
                    <div className="font-semibold text-sm md:text-lg font-primary">Curve 3Pool</div>
                    <div className={`text-xs md:text-sm font-mono ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>USDC/USDT/DAI</div>
                  </td>
                  <td className={`p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center ${isDarkMode ? 'text-white' : 'text-black'}`}>12.4%</td>
                  <td className={`p-3 md:p-6 font-mono text-base md:text-lg font-medium text-center ${isDarkMode ? 'text-white' : 'text-black'}`}>8x</td>
                  <td className={`p-3 md:p-6 font-mono text-sm md:text-lg font-medium text-right hidden sm:table-cell ${isDarkMode ? 'text-white' : 'text-black'}`}>$4.8M</td>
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
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <img 
                src="/logothick.png" 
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