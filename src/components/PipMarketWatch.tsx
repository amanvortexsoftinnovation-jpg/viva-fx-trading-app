import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { motion } from 'motion/react';
import { Search, TrendingUp, TrendingDown, Activity, Clock } from 'lucide-react';
import { calculateSpreadPips } from '../lib/pipEngine';

interface MarketPair {
  pair: string;
  bid: number;
  ask: number;
  change24h: number;
  volume: number;
  volatility: 'low' | 'medium' | 'high';
  session: 'Tokyo' | 'London' | 'NY' | 'Closed';
  sentiment: number; // -100 to 100 (sell to buy ratio)
}

interface PipMarketWatchProps {
  onSelectPair: (pair: MarketPair) => void;
  selectedPair?: string;
}

export function PipMarketWatch({ onSelectPair, selectedPair }: PipMarketWatchProps) {
  const [search, setSearch] = useState('');
  const [marketData, setMarketData] = useState<MarketPair[]>([]);

  // Initialize market data
  useEffect(() => {
    const pairs: MarketPair[] = [
      {
        pair: 'EUR/USD',
        bid: 1.08545,
        ask: 1.08565,
        change24h: 0.45,
        volume: 15234000,
        volatility: 'medium',
        session: 'London',
        sentiment: 65,
      },
      {
        pair: 'GBP/USD',
        bid: 1.26342,
        ask: 1.26368,
        change24h: -0.23,
        volume: 8432000,
        volatility: 'high',
        session: 'London',
        sentiment: -42,
      },
      {
        pair: 'USD/JPY',
        bid: 149.245,
        ask: 149.265,
        change24h: 0.82,
        volume: 12456000,
        volatility: 'low',
        session: 'Tokyo',
        sentiment: 78,
      },
      {
        pair: 'AUD/USD',
        bid: 0.65432,
        ask: 0.65456,
        change24h: 0.15,
        volume: 5432000,
        volatility: 'medium',
        session: 'Tokyo',
        sentiment: 34,
      },
      {
        pair: 'USD/CAD',
        bid: 1.38765,
        ask: 1.38792,
        change24h: -0.41,
        volume: 6234000,
        volatility: 'low',
        session: 'NY',
        sentiment: -15,
      },
      {
        pair: 'NZD/USD',
        bid: 0.58932,
        ask: 0.58958,
        change24h: 0.67,
        volume: 3234000,
        volatility: 'high',
        session: 'Tokyo',
        sentiment: 56,
      },
      {
        pair: 'EUR/GBP',
        bid: 0.85623,
        ask: 0.85648,
        change24h: -0.12,
        volume: 4532000,
        volatility: 'low',
        session: 'London',
        sentiment: -8,
      },
      {
        pair: 'USD/CHF',
        bid: 0.88234,
        ask: 0.88259,
        change24h: 0.34,
        volume: 3982000,
        volatility: 'medium',
        session: 'London',
        sentiment: 45,
      },
    ];

    setMarketData(pairs);

    // Simulate real-time updates
    const interval = setInterval(() => {
      setMarketData((prev) =>
        prev.map((pair) => {
          const change = (Math.random() - 0.5) * 0.0002;
          return {
            ...pair,
            bid: pair.bid + change,
            ask: pair.ask + change,
            change24h: pair.change24h + (Math.random() - 0.5) * 0.1,
          };
        })
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const filteredPairs = marketData.filter((pair) =>
    pair.pair.toLowerCase().includes(search.toLowerCase())
  );

  const getVolatilityColor = (volatility: string) => {
    switch (volatility) {
      case 'low':
        return 'text-green-600 dark:text-green-400';
      case 'medium':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'high':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getSessionColor = (session: string) => {
    switch (session) {
      case 'Tokyo':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400';
      case 'London':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
      case 'NY':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400';
      default:
        return 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-400';
    }
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl text-gray-900 dark:text-white">Market Watch</h2>
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <Activity className="size-4 animate-pulse text-green-500" />
            Live Data
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Search pairs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Market Pairs List */}
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {filteredPairs.map((pair, index) => {
            const spread = calculateSpreadPips(pair.bid, pair.ask);
            const isPositive = pair.change24h >= 0;
            const isSelected = selectedPair === pair.pair;

            return (
              <motion.div
                key={pair.pair}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <button
                  onClick={() => onSelectPair(pair)}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 bg-white dark:bg-gray-900'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-lg text-gray-900 dark:text-white">{pair.pair}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-0.5 rounded ${getSessionColor(pair.session)}`}>
                          {pair.session}
                        </span>
                        <span className={`text-xs ${getVolatilityColor(pair.volatility)}`}>
                          {pair.volatility} vol
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`flex items-center gap-1 text-sm ${
                        isPositive
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}>
                        {isPositive ? (
                          <TrendingUp className="size-4" />
                        ) : (
                          <TrendingDown className="size-4" />
                        )}
                        {isPositive ? '+' : ''}{pair.change24h.toFixed(2)}%
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Bid</p>
                      <p className="text-gray-900 dark:text-white">{pair.bid.toFixed(5)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Ask</p>
                      <p className="text-gray-900 dark:text-white">{pair.ask.toFixed(5)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Spread</p>
                      <p className="text-orange-600 dark:text-orange-400">
                        {spread.toFixed(1)} pips
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 dark:text-gray-400">Sentiment</span>
                        <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 max-w-[100px]">
                          <div
                            className={`h-1.5 rounded-full transition-all ${
                              pair.sentiment > 0 ? 'bg-green-500' : 'bg-red-500'
                            }`}
                            style={{
                              width: `${Math.abs(pair.sentiment)}%`,
                              marginLeft: pair.sentiment < 0 ? 'auto' : '0',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Vol: {(pair.volume / 1000000).toFixed(1)}M
                    </div>
                  </div>
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
