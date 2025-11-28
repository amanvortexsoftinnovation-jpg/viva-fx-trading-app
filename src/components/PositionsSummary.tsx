import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, TrendingDown, X } from 'lucide-react';
import { Button } from './ui/button';

interface PositionsSummaryProps {
  positions: any[];
}

export function PositionsSummary({ positions }: PositionsSummaryProps) {
  const [livePositions, setLivePositions] = useState(positions);

  useEffect(() => {
    setLivePositions(positions);
    
    // Simulate live price updates for positions
    const interval = setInterval(() => {
      setLivePositions(prev => 
        prev.map(pos => ({
          ...pos,
          currentPrice: pos.currentPrice + (Math.random() - 0.5) * 0.002
        }))
      );
    }, 2000);

    return () => clearInterval(interval);
  }, [positions]);

  if (livePositions.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="text-gray-900 dark:text-white mb-4">Open Positions</h3>
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-gray-400">No open positions</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            Place your first trade to see positions here
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="text-gray-900 dark:text-white mb-4">Open Positions</h3>
      <div className="space-y-3">
        <AnimatePresence>
          {livePositions.map((position, index) => {
            const profitLoss = (position.currentPrice - position.averagePrice) * position.quantity;
            const profitLossPercent = ((position.currentPrice - position.averagePrice) / position.averagePrice) * 100;
            const isProfit = profitLoss >= 0;

            return (
              <motion.div
                key={`${position.pair}-${index}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-gray-900 dark:text-white">{position.pair}</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {position.quantity.toLocaleString()} units @ {position.averagePrice.toFixed(5)}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`flex items-center space-x-1 px-2 py-1 rounded ${
                      isProfit 
                        ? 'bg-green-100 dark:bg-green-900' 
                        : 'bg-red-100 dark:bg-red-900'
                    }`}>
                      {isProfit ? (
                        <TrendingUp className="size-3 text-green-600 dark:text-green-400" />
                      ) : (
                        <TrendingDown className="size-3 text-red-600 dark:text-red-400" />
                      )}
                      <motion.span
                        key={profitLoss}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`text-xs ${
                          isProfit 
                            ? 'text-green-700 dark:text-green-300' 
                            : 'text-red-700 dark:text-red-300'
                        }`}
                      >
                        {isProfit ? '+' : ''}${profitLoss.toFixed(2)}
                      </motion.span>
                    </div>
                    <Button variant="ghost" size="sm" className="size-8 p-0">
                      <X className="size-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600 dark:text-gray-400">Current Price:</span>
                  <motion.span
                    key={position.currentPrice}
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-gray-900 dark:text-white"
                  >
                    {position.currentPrice.toFixed(5)}
                  </motion.span>
                </div>
                
                <div className="mt-2">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-600 dark:text-gray-400">P&L</span>
                    <span className={isProfit ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                      {profitLossPercent > 0 ? '+' : ''}{profitLossPercent.toFixed(2)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(Math.abs(profitLossPercent) * 10, 100)}%` }}
                      className={`h-1.5 rounded-full ${
                        isProfit ? 'bg-green-500' : 'bg-red-500'
                      }`}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </Card>
  );
}
