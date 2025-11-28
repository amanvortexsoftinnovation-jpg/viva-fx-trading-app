import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, TrendingUp, Clock } from 'lucide-react';
import { Input } from './ui/input';
import { Card } from './ui/card';

interface UniversalSearchProps {
  onClose: () => void;
}

const instruments = [
  // Major Forex Pairs
  { symbol: 'EUR/USD', name: 'Euro / US Dollar', type: 'Forex', exchange: 'FX' },
  { symbol: 'GBP/USD', name: 'British Pound / US Dollar', type: 'Forex', exchange: 'FX' },
  { symbol: 'USD/JPY', name: 'US Dollar / Japanese Yen', type: 'Forex', exchange: 'FX' },
  { symbol: 'AUD/USD', name: 'Australian Dollar / US Dollar', type: 'Forex', exchange: 'FX' },
  { symbol: 'USD/CAD', name: 'US Dollar / Canadian Dollar', type: 'Forex', exchange: 'FX' },
  { symbol: 'USD/CHF', name: 'US Dollar / Swiss Franc', type: 'Forex', exchange: 'FX' },
  { symbol: 'NZD/USD', name: 'New Zealand Dollar / US Dollar', type: 'Forex', exchange: 'FX' },
  { symbol: 'EUR/GBP', name: 'Euro / British Pound', type: 'Forex', exchange: 'FX' },
  
  // Commodities
  { symbol: 'GOLD', name: 'Gold Spot', type: 'Commodity', exchange: 'MCX' },
  { symbol: 'SILVER', name: 'Silver Spot', type: 'Commodity', exchange: 'MCX' },
  { symbol: 'CRUDE', name: 'Crude Oil', type: 'Commodity', exchange: 'MCX' },
  { symbol: 'NATURALGAS', name: 'Natural Gas', type: 'Commodity', exchange: 'MCX' },
  
  // Indices
  { symbol: 'SPX', name: 'S&P 500', type: 'Index', exchange: 'NSE' },
  { symbol: 'NIFTY', name: 'Nifty 50', type: 'Index', exchange: 'NSE' },
  { symbol: 'BANKNIFTY', name: 'Bank Nifty', type: 'Index', exchange: 'NSE' },
  { symbol: 'DJI', name: 'Dow Jones Industrial Average', type: 'Index', exchange: 'NYSE' },
  
  // Stocks (sample)
  { symbol: 'AAPL', name: 'Apple Inc.', type: 'Equity', exchange: 'NASDAQ' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', type: 'Equity', exchange: 'NASDAQ' },
  { symbol: 'MSFT', name: 'Microsoft Corporation', type: 'Equity', exchange: 'NASDAQ' },
  { symbol: 'TSLA', name: 'Tesla, Inc.', type: 'Equity', exchange: 'NASDAQ' },
  { symbol: 'RELIANCE', name: 'Reliance Industries', type: 'Equity', exchange: 'NSE' },
  { symbol: 'TCS', name: 'Tata Consultancy Services', type: 'Equity', exchange: 'NSE' },
  { symbol: 'INFY', name: 'Infosys Limited', type: 'Equity', exchange: 'NSE' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', type: 'Equity', exchange: 'NSE' },
  
  // F&O
  { symbol: 'NIFTY25DEC24000CE', name: 'Nifty 24000 CE', type: 'F&O', exchange: 'NSE' },
  { symbol: 'NIFTY25DEC24000PE', name: 'Nifty 24000 PE', type: 'F&O', exchange: 'NSE' },
  { symbol: 'BANKNIFTY25DEC50000CE', name: 'Bank Nifty 50000 CE', type: 'F&O', exchange: 'NSE' },
];

export function UniversalSearch({ onClose }: UniversalSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(instruments.slice(0, 8));
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    // Close on Escape key
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  useEffect(() => {
    if (query.trim()) {
      const filtered = instruments.filter(
        inst =>
          inst.symbol.toLowerCase().includes(query.toLowerCase()) ||
          inst.name.toLowerCase().includes(query.toLowerCase()) ||
          inst.type.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filtered.slice(0, 10));
    } else {
      setResults(instruments.slice(0, 8));
    }
  }, [query]);

  const handleSelect = (instrument: any) => {
    setRecentSearches(prev => {
      const updated = [instrument.symbol, ...prev.filter(s => s !== instrument.symbol)].slice(0, 5);
      return updated;
    });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-20 px-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -20 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl"
      >
        <Card className="overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
              <Input
                autoFocus
                placeholder="Search 90,000+ instruments (stocks, F&O, forex, commodities)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10 pr-10 py-6 text-lg"
              />
              <button
                onClick={onClose}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
              >
                <X className="size-5 text-gray-400" />
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {recentSearches.length > 0 && !query && (
              <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                <div className="flex items-center space-x-2 mb-3">
                  <Clock className="size-4 text-gray-500 dark:text-gray-400" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Recent Searches</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => setQuery(search)}
                      className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-sm rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    >
                      {search}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="p-2">
              <AnimatePresence mode="popLayout">
                {results.map((instrument, index) => (
                  <motion.button
                    key={instrument.symbol}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => handleSelect(instrument)}
                    className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="bg-blue-100 dark:bg-blue-900 p-2 rounded">
                        <TrendingUp className="size-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="text-left">
                        <p className="text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {instrument.symbol}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {instrument.name}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                        {instrument.type}
                      </span>
                      <span className="text-xs px-2 py-1 rounded bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400">
                        {instrument.exchange}
                      </span>
                    </div>
                  </motion.button>
                ))}
              </AnimatePresence>

              {results.length === 0 && query && (
                <div className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-400">No instruments found</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    Try searching with different keywords
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="p-3 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-4">
                <span>↑↓ Navigate</span>
                <span>↵ Select</span>
                <span>Esc Close</span>
              </div>
              <span>{results.length} results</span>
            </div>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
