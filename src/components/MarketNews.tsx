import { Card } from './ui/card';
import { motion } from 'motion/react';
import { Newspaper, Clock } from 'lucide-react';

const newsItems = [
  {
    title: 'Fed Signals Potential Rate Cut',
    time: '2 hours ago',
    impact: 'high'
  },
  {
    title: 'EUR/USD Reaches Monthly High',
    time: '4 hours ago',
    impact: 'medium'
  },
  {
    title: 'BOJ Maintains Current Policy',
    time: '6 hours ago',
    impact: 'low'
  },
  {
    title: 'GBP Strengthens on Trade Data',
    time: '8 hours ago',
    impact: 'medium'
  }
];

export function MarketNews() {
  return (
    <Card className="p-6">
      <div className="flex items-center space-x-2 mb-4">
        <Newspaper className="size-5 text-gray-600 dark:text-gray-400" />
        <h3 className="text-gray-900 dark:text-white">Market News</h3>
      </div>
      
      <div className="space-y-3">
        {newsItems.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
            className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors"
          >
            <div className="flex items-start justify-between mb-1">
              <p className="text-sm text-gray-900 dark:text-white pr-2">{item.title}</p>
              <span className={`text-xs px-2 py-0.5 rounded flex-shrink-0 ${
                item.impact === 'high'
                  ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                  : item.impact === 'medium'
                  ? 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300'
                  : 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
              }`}>
                {item.impact}
              </span>
            </div>
            <div className="flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400">
              <Clock className="size-3" />
              <span>{item.time}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}
