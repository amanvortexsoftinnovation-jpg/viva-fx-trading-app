import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MarketOverview } from './MarketOverview';
import { TradingPanel } from './TradingPanel';
import { LiveChart } from './LiveChart';
import { PositionsSummary } from './PositionsSummary';
import { MarketNews } from './MarketNews';
import { MarketDepth } from './MarketDepth';

interface DashboardProps {
  onPlaceOrder: (order: any) => void;
  positions: any[];
  addNotification: (notification: any) => void;
}

export function Dashboard({ onPlaceOrder, positions, addNotification }: DashboardProps) {
  const [selectedPair, setSelectedPair] = useState('EUR/USD');

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <motion.div variants={item}>
        <MarketOverview onSelectPair={setSelectedPair} selectedPair={selectedPair} />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={item} className="lg:col-span-2 space-y-6">
          <LiveChart pair={selectedPair} />
          <MarketDepth pair={selectedPair} />
          <PositionsSummary positions={positions} />
        </motion.div>

        <motion.div variants={item} className="space-y-6">
          <TradingPanel 
            selectedPair={selectedPair} 
            onPlaceOrder={onPlaceOrder}
          />
          <MarketNews />
        </motion.div>
      </div>
    </motion.div>
  );
}
