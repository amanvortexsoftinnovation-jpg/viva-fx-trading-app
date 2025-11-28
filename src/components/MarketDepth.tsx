import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { motion } from 'motion/react';

interface MarketDepthProps {
  pair: string;
}

interface DepthLevel {
  price: number;
  quantity: number;
  orders: number;
}

export function MarketDepth({ pair }: MarketDepthProps) {
  const [bids, setBids] = useState<DepthLevel[]>([]);
  const [asks, setAsks] = useState<DepthLevel[]>([]);

  useEffect(() => {
    // Generate initial market depth
    const basePrice = 1 + Math.random() * 0.5;
    
    const generateBids = () => {
      const bidLevels: DepthLevel[] = [];
      for (let i = 0; i < 20; i++) {
        bidLevels.push({
          price: basePrice - (i * 0.00001),
          quantity: Math.floor(Math.random() * 10000) + 1000,
          orders: Math.floor(Math.random() * 50) + 5
        });
      }
      return bidLevels;
    };

    const generateAsks = () => {
      const askLevels: DepthLevel[] = [];
      for (let i = 0; i < 20; i++) {
        askLevels.push({
          price: basePrice + (i * 0.00001),
          quantity: Math.floor(Math.random() * 10000) + 1000,
          orders: Math.floor(Math.random() * 50) + 5
        });
      }
      return askLevels;
    };

    setBids(generateBids());
    setAsks(generateAsks());

    // Update market depth periodically
    const interval = setInterval(() => {
      setBids(generateBids());
      setAsks(generateAsks());
    }, 5000);

    return () => clearInterval(interval);
  }, [pair]);

  const maxBidQty = Math.max(...bids.map(b => b.quantity));
  const maxAskQty = Math.max(...asks.map(a => a.quantity));

  return (
    <Card className="p-6">
      <h3 className="text-gray-900 dark:text-white mb-4">Market Depth - {pair}</h3>
      
      <div className="grid grid-cols-2 gap-4">
        {/* Bids */}
        <div>
          <div className="flex items-center justify-between mb-2 text-xs text-gray-600 dark:text-gray-400 pb-2 border-b border-gray-200 dark:border-gray-800">
            <span>Bid Price</span>
            <span>Quantity</span>
            <span>Orders</span>
          </div>
          <div className="space-y-1 max-h-96 overflow-y-auto">
            {bids.map((bid, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.02 }}
                className="relative"
              >
                <div
                  className="absolute inset-0 bg-green-500/10"
                  style={{ width: `${(bid.quantity / maxBidQty) * 100}%` }}
                />
                <div className="relative flex items-center justify-between text-xs py-1 px-2">
                  <span className="text-green-600 dark:text-green-400">
                    {bid.price.toFixed(5)}
                  </span>
                  <span className="text-gray-900 dark:text-white">
                    {bid.quantity.toLocaleString()}
                  </span>
                  <span className="text-gray-600 dark:text-gray-400">
                    {bid.orders}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Asks */}
        <div>
          <div className="flex items-center justify-between mb-2 text-xs text-gray-600 dark:text-gray-400 pb-2 border-b border-gray-200 dark:border-gray-800">
            <span>Ask Price</span>
            <span>Quantity</span>
            <span>Orders</span>
          </div>
          <div className="space-y-1 max-h-96 overflow-y-auto">
            {asks.map((ask, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.02 }}
                className="relative"
              >
                <div
                  className="absolute inset-0 bg-red-500/10"
                  style={{ width: `${(ask.quantity / maxAskQty) * 100}%` }}
                />
                <div className="relative flex items-center justify-between text-xs py-1 px-2">
                  <span className="text-red-600 dark:text-red-400">
                    {ask.price.toFixed(5)}
                  </span>
                  <span className="text-gray-900 dark:text-white">
                    {ask.quantity.toLocaleString()}
                  </span>
                  <span className="text-gray-600 dark:text-gray-400">
                    {ask.orders}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Total Bid Qty:</span>
              <span className="text-green-600 dark:text-green-400">
                {bids.reduce((acc, b) => acc + b.quantity, 0).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Total Bid Orders:</span>
              <span className="text-gray-900 dark:text-white">
                {bids.reduce((acc, b) => acc + b.orders, 0)}
              </span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Total Ask Qty:</span>
              <span className="text-red-600 dark:text-red-400">
                {asks.reduce((acc, a) => acc + a.quantity, 0).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Total Ask Orders:</span>
              <span className="text-gray-900 dark:text-white">
                {asks.reduce((acc, a) => acc + a.orders, 0)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
