import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Star, TrendingUp, TrendingDown, Plus } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

interface WatchlistProps {
  onPlaceOrder: (order: any) => void;
}

const watchlistPairs = [
  { pair: 'EUR/USD', name: 'Euro / US Dollar' },
  { pair: 'GBP/USD', name: 'British Pound / US Dollar' },
  { pair: 'USD/JPY', name: 'US Dollar / Japanese Yen' },
  { pair: 'AUD/USD', name: 'Australian Dollar / US Dollar' },
  { pair: 'USD/CAD', name: 'US Dollar / Canadian Dollar' },
  { pair: 'USD/CHF', name: 'US Dollar / Swiss Franc' },
  { pair: 'NZD/USD', name: 'New Zealand Dollar / US Dollar' },
  { pair: 'EUR/GBP', name: 'Euro / British Pound' },
];

export function Watchlist({ onPlaceOrder }: WatchlistProps) {
  const [pairData, setPairData] = useState<Record<string, any>>({});

  useEffect(() => {
    // Initialize data
    const initialData: Record<string, any> = {};
    watchlistPairs.forEach(({ pair }) => {
      const basePrice = 1 + Math.random() * 0.5;
      const sparklineData = [];
      
      for (let i = 0; i < 20; i++) {
        sparklineData.push({
          value: basePrice + (Math.random() - 0.5) * 0.02
        });
      }
      
      initialData[pair] = {
        price: basePrice,
        change: (Math.random() - 0.5) * 2,
        high24h: basePrice * 1.02,
        low24h: basePrice * 0.98,
        volume: Math.random() * 10000000,
        sparklineData
      };
    });
    setPairData(initialData);

    // Update prices
    const interval = setInterval(() => {
      setPairData(prev => {
        const updated = { ...prev };
        watchlistPairs.forEach(({ pair }) => {
          const changeAmount = (Math.random() - 0.5) * 0.002;
          const newPrice = prev[pair].price + changeAmount;
          
          // Update sparkline
          const newSparkline = [...prev[pair].sparklineData.slice(1), { value: newPrice }];
          
          updated[pair] = {
            ...prev[pair],
            price: newPrice,
            change: prev[pair].change + changeAmount * 100,
            sparklineData: newSparkline
          };
        });
        return updated;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-gray-900 dark:text-white">Watchlist</h2>
        <Button variant="outline" size="sm">
          <Plus className="size-4 mr-2" />
          Add Pair
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {watchlistPairs.map(({ pair, name }, index) => {
          const data = pairData[pair];
          if (!data) return null;

          const isPositive = data.change >= 0;

          return (
            <motion.div
              key={pair}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.02 }}
            >
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-gray-900 dark:text-white">{pair}</h3>
                      <Star className="size-4 text-amber-500 fill-amber-500" />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{name}</p>
                  </div>
                  
                  {isPositive ? (
                    <TrendingUp className="size-5 text-green-500" />
                  ) : (
                    <TrendingDown className="size-5 text-red-500" />
                  )}
                </div>

                <div className="mb-4">
                  <motion.div
                    key={data.price}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-end space-x-3"
                  >
                    <span className="text-2xl text-gray-900 dark:text-white">
                      {data.price.toFixed(5)}
                    </span>
                    <motion.span
                      key={data.change}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`text-sm px-2 py-1 rounded mb-1 ${
                        isPositive
                          ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                          : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                      }`}
                    >
                      {isPositive ? '+' : ''}{data.change.toFixed(2)}%
                    </motion.span>
                  </motion.div>
                </div>

                <div className="h-12 mb-4 min-h-12">
                  {data.sparklineData && data.sparklineData.length > 0 && (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.sparklineData}>
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke={isPositive ? '#10b981' : '#ef4444'}
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4 text-xs">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">24h High</p>
                    <p className="text-gray-900 dark:text-white">{data.high24h.toFixed(5)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">24h Low</p>
                    <p className="text-gray-900 dark:text-white">{data.low24h.toFixed(5)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Volume</p>
                    <p className="text-gray-900 dark:text-white">
                      {(data.volume / 1000000).toFixed(1)}M
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-green-500 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-950"
                  >
                    Buy
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-red-500 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950"
                  >
                    Sell
                  </Button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
