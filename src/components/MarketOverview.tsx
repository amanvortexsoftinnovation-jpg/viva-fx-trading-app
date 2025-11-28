import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from './ui/card';

interface MarketOverviewProps {
  onSelectPair: (pair: string) => void;
  selectedPair: string;
}

const currencyPairs = [
  { pair: 'EUR/USD', name: 'Euro / US Dollar' },
  { pair: 'GBP/USD', name: 'British Pound / US Dollar' },
  { pair: 'USD/JPY', name: 'US Dollar / Japanese Yen' },
  { pair: 'AUD/USD', name: 'Australian Dollar / US Dollar' },
  { pair: 'USD/CAD', name: 'US Dollar / Canadian Dollar' },
  { pair: 'USD/CHF', name: 'US Dollar / Swiss Franc' },
];

export function MarketOverview({ onSelectPair, selectedPair }: MarketOverviewProps) {
  const [prices, setPrices] = useState<Record<string, { price: number; change: number }>>({});

  useEffect(() => {
    // Initialize prices
    const initialPrices: Record<string, { price: number; change: number }> = {};
    currencyPairs.forEach(({ pair }) => {
      initialPrices[pair] = {
        price: 1 + Math.random() * 0.5,
        change: (Math.random() - 0.5) * 2
      };
    });
    setPrices(initialPrices);

    // Simulate real-time price updates
    const interval = setInterval(() => {
      setPrices(prev => {
        const updated = { ...prev };
        currencyPairs.forEach(({ pair }) => {
          const changeAmount = (Math.random() - 0.5) * 0.002;
          updated[pair] = {
            price: prev[pair].price + changeAmount,
            change: prev[pair].change + changeAmount * 100
          };
        });
        return updated;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <h2 className="text-gray-900 dark:text-white mb-4">Market Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {currencyPairs.map(({ pair, name }) => {
            const data = prices[pair];
            if (!data) return null;

            const isPositive = data.change >= 0;

            return (
              <motion.div
                key={pair}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card
                  className={`p-4 cursor-pointer transition-all ${
                    selectedPair === pair
                      ? 'ring-2 ring-blue-500 dark:ring-blue-400 bg-blue-50 dark:bg-blue-950'
                      : 'hover:shadow-lg'
                  }`}
                  onClick={() => onSelectPair(pair)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-gray-900 dark:text-white">{pair}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{name}</p>
                    </div>
                    {isPositive ? (
                      <TrendingUp className="size-5 text-green-500" />
                    ) : (
                      <TrendingDown className="size-5 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-end justify-between">
                    <motion.p
                      key={data.price}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-gray-900 dark:text-white"
                    >
                      {data.price.toFixed(5)}
                    </motion.p>
                    <motion.span
                      key={data.change}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`text-xs px-2 py-1 rounded ${
                        isPositive
                          ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                          : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                      }`}
                    >
                      {isPositive ? '+' : ''}{data.change.toFixed(2)}%
                    </motion.span>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
