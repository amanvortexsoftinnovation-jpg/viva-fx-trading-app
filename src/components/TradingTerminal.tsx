import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp,
  TrendingDown,
  Search,
  Star,
  X,
  ChevronDown,
  Activity,
  Clock,
  BarChart3,
  Zap,
  AlertCircle,
} from 'lucide-react';
import { calculateCurrentPips, calculateSpreadPips, formatPips } from '../lib/pipEngine';
import { ProfessionalCandlestickChart } from './ProfessionalCandlestickChart';

interface TradingTerminalProps {
  onPlaceOrder: (order: any) => void;
  positions: any[];
  onClosePosition: (id: string) => void;
  accountBalance: number;
  isDarkMode?: boolean;
}

interface MarketInstrument {
  symbol: string;
  name: string;
  bid: number;
  ask: number;
  change: number;
  changePercent: number;
  category: 'forex' | 'metals' | 'crypto' | 'indices';
  isFavorite?: boolean;
}

export function TradingTerminal({
  onPlaceOrder,
  positions,
  onClosePosition,
  accountBalance,
  isDarkMode = true,
}: TradingTerminalProps) {
  const [selectedInstrument, setSelectedInstrument] = useState<MarketInstrument>({
    symbol: 'USDCAD',
    name: 'US Dollar / Canadian Dollar',
    bid: 1.41168,
    ask: 1.41186,
    change: 0.00012,
    changePercent: 0.85,
    category: 'forex',
    isFavorite: true,
  });

  const [instruments, setInstruments] = useState<MarketInstrument[]>([
    {
      symbol: 'USDO',
      name: 'US Dollar Index',
      bid: 46847.3,
      ask: 46853.2,
      change: -1654.7,
      changePercent: -3.41,
      category: 'indices',
    },
    {
      symbol: 'GBPUFY',
      name: 'GBP/JPY',
      bid: 205.581,
      ask: 205.586,
      change: 0.528,
      changePercent: 0.26,
      category: 'forex',
    },
    {
      symbol: 'XTIUSD',
      name: 'Crude Oil',
      bid: 58.45,
      ask: 58.53,
      change: -1.23,
      changePercent: -2.06,
      category: 'metals',
    },
    {
      symbol: 'AUDUSD',
      name: 'Australian Dollar',
      bid: 0.64558,
      ask: 0.64575,
      change: 0.00087,
      changePercent: 0.13,
      category: 'forex',
      isFavorite: true,
    },
    {
      symbol: 'TSA & Daily',
      name: 'TSA Daily Index',
      bid: 419.28,
      ask: 419.51,
      change: 2.45,
      changePercent: 0.59,
      category: 'indices',
    },
    {
      symbol: 'XAUUSD',
      name: 'Gold',
      bid: 51.158,
      ask: 51.218,
      change: 0.845,
      changePercent: 1.68,
      category: 'metals',
      isFavorite: true,
    },
    {
      symbol: 'USDCAD',
      name: 'US Dollar / Canadian Dollar',
      bid: 1.41168,
      ask: 1.41186,
      change: 0.00012,
      changePercent: 0.85,
      category: 'forex',
      isFavorite: true,
    },
    {
      symbol: 'USDCHF',
      name: 'US Dollar / Swiss Franc',
      bid: 0.90057,
      ask: 0.90071,
      change: -0.00023,
      changePercent: -0.25,
      category: 'forex',
    },
    {
      symbol: 'EURUFY',
      name: 'EUR/JPY',
      bid: 159.123,
      ask: 159.145,
      change: 0.234,
      changePercent: 0.15,
      category: 'forex',
    },
    {
      symbol: 'BTCUSD Daily',
      name: 'Bitcoin Daily',
      bid: 67426.50,
      ask: 67432.80,
      change: 1234.50,
      changePercent: 1.87,
      category: 'crypto',
    },
    {
      symbol: 'XRPUSD',
      name: 'Ripple',
      bid: 2.20483,
      ask: 2.20653,
      change: 0.01234,
      changePercent: 0.56,
      category: 'crypto',
    },
    {
      symbol: 'NZDUSD',
      name: 'New Zealand Dollar',
      bid: 0.59808,
      ask: 0.59815,
      change: -0.00042,
      changePercent: -0.07,
      category: 'forex',
    },
    {
      symbol: 'XBRUSD',
      name: 'Brent Oil',
      bid: 62.34,
      ask: 62.45,
      change: -0.89,
      changePercent: -1.41,
      category: 'metals',
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'forex' | 'metals' | 'crypto' | 'indices'>('all');
  const [showQuickOrder, setShowQuickOrder] = useState(false);
  const [quickOrderType, setQuickOrderType] = useState<'buy' | 'sell'>('buy');
  const [quickOrderLots, setQuickOrderLots] = useState(0.01);

  // Update instrument prices
  useEffect(() => {
    const interval = setInterval(() => {
      setInstruments((prev) =>
        prev.map((inst) => {
          const change = (Math.random() - 0.5) * 0.0002;
          const newBid = inst.bid + change;
          const newAsk = inst.ask + change;
          const priceChange = newBid - (inst.bid - inst.change);
          const changePercent = (priceChange / inst.bid) * 100;

          return {
            ...inst,
            bid: newBid,
            ask: newAsk,
            change: priceChange,
            changePercent,
          };
        })
      );

      // Update selected instrument
      setSelectedInstrument((prev) => {
        const change = (Math.random() - 0.5) * 0.0002;
        const newBid = prev.bid + change;
        const newAsk = prev.ask + change;
        const priceChange = newBid - (prev.bid - prev.change);
        const changePercent = (priceChange / prev.bid) * 100;

        return {
          ...prev,
          bid: newBid,
          ask: newAsk,
          change: priceChange,
          changePercent,
        };
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleQuickOrder = () => {
    const order = {
      pair: selectedInstrument.symbol,
      type: quickOrderType,
      price: quickOrderType === 'buy' ? selectedInstrument.ask : selectedInstrument.bid,
      quantity: quickOrderLots * 100000,
      lotSize: quickOrderLots,
      stopLoss: quickOrderType === 'buy' 
        ? selectedInstrument.ask - (20 * 0.0001)
        : selectedInstrument.bid + (20 * 0.0001),
      takeProfit: quickOrderType === 'buy'
        ? selectedInstrument.ask + (40 * 0.0001)
        : selectedInstrument.bid - (40 * 0.0001),
      stopLossPips: 20,
      takeProfitPips: 40,
      pipValue: (quickOrderLots * 100000 * selectedInstrument.ask) * 0.001,
      leverage: 100,
      timestamp: new Date().toISOString(),
    };

    onPlaceOrder(order);
    setShowQuickOrder(false);
  };

  const filteredInstruments = instruments.filter((inst) => {
    const matchesSearch = inst.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inst.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'all' || inst.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex h-[calc(100vh-180px)] gap-2 overflow-hidden">
      {/* Left Sidebar - Instruments */}
      <div className="w-80 flex-shrink-0 bg-white dark:bg-gray-900 rounded-lg overflow-hidden flex flex-col border border-gray-200 dark:border-gray-800">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-gray-900 dark:text-white mb-3">Instruments</h2>
          
          {/* Search */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search instruments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          {/* Categories */}
          <div className="flex gap-2 text-xs">
            {[
              { key: 'all', label: 'All', icon: Star },
              { key: 'forex', label: 'Forex', icon: Activity },
              { key: 'metals', label: 'Metals', icon: TrendingUp },
              { key: 'crypto', label: 'Crypto', icon: Zap },
              { key: 'indices', label: 'Indices', icon: BarChart3 },
            ].map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key as any)}
                className={`flex items-center gap-1 px-2 py-1 rounded ${
                  activeCategory === cat.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                <cat.icon className="size-3" />
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Instruments List */}
        <div className="flex-1 overflow-y-auto">
          {filteredInstruments.map((inst) => {
            const isSelected = inst.symbol === selectedInstrument.symbol;
            const isPositive = inst.changePercent >= 0;
            const spread = calculateSpreadPips(inst.bid, inst.ask);

            return (
              <button
                key={inst.symbol}
                onClick={() => setSelectedInstrument(inst)}
                className={`w-full p-3 border-b border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left ${
                  isSelected ? 'bg-gray-100 dark:bg-gray-800' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-1">
                  <div className="flex items-center gap-2">
                    {inst.isFavorite && <Star className="size-3 text-yellow-500 fill-yellow-500" />}
                    <span className="text-gray-900 dark:text-white text-sm font-medium">{inst.symbol}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-gray-900 dark:text-white text-sm">{inst.bid.toFixed(inst.bid < 10 ? 5 : 2)}</div>
                    <div
                      className={`text-xs ${
                        isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {isPositive ? '+' : ''}{inst.changePercent.toFixed(2)}%
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{inst.name}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Chart Area */}
      <div className="flex-1 flex flex-col gap-2 min-w-0 overflow-hidden">
        {/* Top Bar */}
        <div className="bg-gray-900 rounded-lg p-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-white text-xl">{selectedInstrument.symbol}</h2>
                  <span
                    className={`px-2 py-0.5 rounded text-xs ${
                      selectedInstrument.changePercent >= 0
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {selectedInstrument.changePercent >= 0 ? '+' : ''}
                    {selectedInstrument.changePercent.toFixed(2)}%
                  </span>
                </div>
                <div className="text-xs text-gray-400 mt-1">{selectedInstrument.name}</div>
              </div>

              <div className="flex gap-6">
                <div>
                  <div className="text-xs text-gray-400">Bid</div>
                  <div className="text-red-400 text-lg">
                    {selectedInstrument.bid.toFixed(selectedInstrument.bid < 10 ? 5 : 2)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Ask</div>
                  <div className="text-green-400 text-lg">
                    {selectedInstrument.ask.toFixed(selectedInstrument.ask < 10 ? 5 : 2)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Spread</div>
                  <div className="text-orange-400 text-lg">
                    {calculateSpreadPips(selectedInstrument.bid, selectedInstrument.ask).toFixed(1)} pips
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  setQuickOrderType('sell');
                  setShowQuickOrder(true);
                }}
                className="bg-red-600 hover:bg-red-700 h-12 px-6"
              >
                <div className="text-center">
                  <div className="text-xs">SELL</div>
                  <div className="font-semibold">{selectedInstrument.bid.toFixed(selectedInstrument.bid < 10 ? 5 : 2)}</div>
                </div>
              </Button>
              <Button
                onClick={() => {
                  setQuickOrderType('buy');
                  setShowQuickOrder(true);
                }}
                className="bg-green-600 hover:bg-green-700 h-12 px-6"
              >
                <div className="text-center">
                  <div className="text-xs">BUY</div>
                  <div className="font-semibold">{selectedInstrument.ask.toFixed(selectedInstrument.ask < 10 ? 5 : 2)}</div>
                </div>
              </Button>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="flex-1 rounded-lg overflow-hidden min-h-0">
          <ProfessionalCandlestickChart
            symbol={selectedInstrument.symbol}
            currentPrice={(selectedInstrument.bid + selectedInstrument.ask) / 2}
            bidPrice={selectedInstrument.bid}
            askPrice={selectedInstrument.ask}
            isDarkMode={isDarkMode}
          />
        </div>

        {/* Positions Table */}
        <div className="bg-gray-900 rounded-lg p-4 max-h-48 overflow-y-auto flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white">Open Positions</h3>
            <div className="text-xs text-gray-400">
              {positions.length} position{positions.length !== 1 ? 's' : ''}
            </div>
          </div>

          {positions.length === 0 ? (
            <div className="text-center py-6 text-gray-400 text-sm">
              No open positions
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-10 gap-2 text-xs text-gray-400 pb-2 border-b border-gray-800">
                <div>Instrument</div>
                <div>Direction</div>
                <div className="text-right">Volume (lots)</div>
                <div className="text-right">Open time</div>
                <div className="text-right">Price</div>
                <div className="text-right">Current</div>
                <div className="text-right">Pips</div>
                <div className="text-right">Stop loss</div>
                <div className="text-right">Take profit</div>
                <div className="text-right">P/L</div>
              </div>

              {positions.map((position) => {
                const currentPips = calculateCurrentPips(
                  position.entryPrice,
                  position.currentPrice,
                  position.type
                );
                const currentPL = currentPips * position.pipValue;
                const isProfitable = currentPL >= 0;

                return (
                  <div
                    key={position.id}
                    className="grid grid-cols-10 gap-2 text-xs text-white py-2 hover:bg-gray-800 rounded transition-colors"
                  >
                    <div className="flex items-center gap-1">
                      <span>{position.pair}</span>
                    </div>
                    <div>
                      <span
                        className={`px-2 py-0.5 rounded ${
                          position.type === 'buy'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {position.type === 'buy' ? '↑ Buy' : '↓ Sell'}
                      </span>
                    </div>
                    <div className="text-right">{position.lotSize.toFixed(2)}</div>
                    <div className="text-right text-gray-400">
                      {new Date(position.timestamp).toLocaleTimeString()}
                    </div>
                    <div className="text-right">{position.entryPrice.toFixed(5)}</div>
                    <div className="text-right">{position.currentPrice.toFixed(5)}</div>
                    <div className={`text-right ${isProfitable ? 'text-green-400' : 'text-red-400'}`}>
                      {formatPips(currentPips)}
                    </div>
                    <div className="text-right text-red-400">
                      {position.stopLoss?.toFixed(5) || '-'}
                    </div>
                    <div className="text-right text-green-400">
                      {position.takeProfit?.toFixed(5) || '-'}
                    </div>
                    <div className="text-right">
                      <div className={`flex items-center justify-end gap-2`}>
                        <span className={isProfitable ? 'text-green-400' : 'text-red-400'}>
                          ${currentPL.toFixed(2)}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onClosePosition(position.id)}
                          className="h-6 px-2 text-red-400 hover:text-red-300"
                        >
                          <X className="size-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Order Modal */}
      <AnimatePresence>
        {showQuickOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
            onClick={() => setShowQuickOrder(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gray-900 rounded-lg p-6 max-w-md w-full mx-4"
            >
              <h3 className="text-white text-xl mb-4">
                Quick {quickOrderType.toUpperCase()} Order
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="text-gray-400 text-sm">Instrument</label>
                  <div className="text-white text-lg">{selectedInstrument.symbol}</div>
                </div>

                <div>
                  <label className="text-gray-400 text-sm">Lot Size</label>
                  <Input
                    type="number"
                    value={quickOrderLots}
                    onChange={(e) => setQuickOrderLots(parseFloat(e.target.value) || 0.01)}
                    step="0.01"
                    min="0.01"
                    className="mt-1 bg-gray-800 border-gray-700 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-gray-400 text-sm">Price</label>
                    <div className="text-white text-lg">
                      {(quickOrderType === 'buy'
                        ? selectedInstrument.ask
                        : selectedInstrument.bid
                      ).toFixed(5)}
                    </div>
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm">Position Value</label>
                    <div className="text-white text-lg">
                      ${(quickOrderLots * 100000 * selectedInstrument.ask).toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <Button
                    onClick={() => setShowQuickOrder(false)}
                    variant="outline"
                    className="flex-1 border-gray-700 text-gray-300"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleQuickOrder}
                    className={`flex-1 ${
                      quickOrderType === 'buy'
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    Confirm {quickOrderType.toUpperCase()}
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
