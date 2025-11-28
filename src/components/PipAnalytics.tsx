import { Card } from './ui/card';
import { motion } from 'motion/react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { TrendingUp, TrendingDown, Target, Activity, Award, AlertCircle } from 'lucide-react';
import { formatPips } from '../lib/pipEngine';

interface PipAnalyticsProps {
  trades: any[];
  positions: any[];
}

export function PipAnalytics({ trades, positions }: PipAnalyticsProps) {
  // Calculate pip-based statistics
  const calculateStats = () => {
    const closedTrades = trades.filter((t) => t.closedAt);
    
    const totalPipsWon = closedTrades
      .filter((t) => (t.closePips || 0) > 0)
      .reduce((sum, t) => sum + (t.closePips || 0), 0);
    
    const totalPipsLost = Math.abs(
      closedTrades
        .filter((t) => (t.closePips || 0) < 0)
        .reduce((sum, t) => sum + (t.closePips || 0), 0)
    );
    
    const winningTrades = closedTrades.filter((t) => (t.closePips || 0) > 0);
    const losingTrades = closedTrades.filter((t) => (t.closePips || 0) < 0);
    
    const winRate = closedTrades.length > 0
      ? (winningTrades.length / closedTrades.length) * 100
      : 0;
    
    const avgWinPips = winningTrades.length > 0
      ? totalPipsWon / winningTrades.length
      : 0;
    
    const avgLossPips = losingTrades.length > 0
      ? totalPipsLost / losingTrades.length
      : 0;
    
    const profitFactor = totalPipsLost > 0 ? totalPipsWon / totalPipsLost : totalPipsWon;
    
    return {
      totalPipsWon,
      totalPipsLost,
      netPips: totalPipsWon - totalPipsLost,
      winRate,
      avgWinPips,
      avgLossPips,
      profitFactor,
      totalTrades: closedTrades.length,
      winningTrades: winningTrades.length,
      losingTrades: losingTrades.length,
    };
  };

  const stats = calculateStats();

  // Group trades by strategy (based on pip targets)
  const strategyBreakdown = [
    {
      name: 'Scalping',
      range: '3-15 pips',
      trades: trades.filter((t) => t.takeProfitPips >= 3 && t.takeProfitPips <= 15).length,
      pips: trades
        .filter((t) => t.takeProfitPips >= 3 && t.takeProfitPips <= 15 && t.closePips)
        .reduce((sum, t) => sum + t.closePips, 0),
      color: '#3b82f6',
    },
    {
      name: 'Day Trading',
      range: '20-50 pips',
      trades: trades.filter((t) => t.takeProfitPips >= 20 && t.takeProfitPips <= 50).length,
      pips: trades
        .filter((t) => t.takeProfitPips >= 20 && t.takeProfitPips <= 50 && t.closePips)
        .reduce((sum, t) => sum + t.closePips, 0),
      color: '#10b981',
    },
    {
      name: 'Swing Trading',
      range: '60-200 pips',
      trades: trades.filter((t) => t.takeProfitPips >= 60 && t.takeProfitPips <= 200).length,
      pips: trades
        .filter((t) => t.takeProfitPips >= 60 && t.takeProfitPips <= 200 && t.closePips)
        .reduce((sum, t) => sum + t.closePips, 0),
      color: '#8b5cf6',
    },
  ];

  // Weekly pip performance
  const weeklyData = [
    { day: 'Mon', pips: 45 },
    { day: 'Tue', pips: -15 },
    { day: 'Wed', pips: 62 },
    { day: 'Thu', pips: 28 },
    { day: 'Fri', pips: -8 },
    { day: 'Sat', pips: 0 },
    { day: 'Sun', pips: 0 },
  ];

  // Win/Loss distribution
  const distributionData = [
    { name: 'Winning Trades', value: stats.winningTrades, color: '#10b981' },
    { name: 'Losing Trades', value: stats.losingTrades, color: '#ef4444' },
  ];

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Activity className="size-8 text-blue-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Net Pips</span>
            </div>
            <p
              className={`text-2xl ${
                stats.netPips >= 0
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {formatPips(stats.netPips)}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Won: {formatPips(stats.totalPipsWon)} • Lost: {formatPips(-stats.totalPipsLost)}
            </p>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Target className="size-8 text-green-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Win Rate</span>
            </div>
            <p className="text-2xl text-gray-900 dark:text-white">
              {stats.winRate.toFixed(1)}%
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {stats.winningTrades}W / {stats.losingTrades}L
            </p>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="size-8 text-purple-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Avg Win</span>
            </div>
            <p className="text-2xl text-green-600 dark:text-green-400">
              {formatPips(stats.avgWinPips)}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Per winning trade</p>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <TrendingDown className="size-8 text-red-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Avg Loss</span>
            </div>
            <p className="text-2xl text-red-600 dark:text-red-400">
              {formatPips(-stats.avgLossPips)}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Per losing trade</p>
          </Card>
        </motion.div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Pip Performance */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-6">
            <h3 className="text-gray-900 dark:text-white mb-4">Weekly Pip Performance</h3>
            <div className="h-64 min-h-64">
              {weeklyData.length > 0 && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                    <XAxis dataKey="day" stroke="#6b7280" tick={{ fontSize: 12 }} />
                    <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff',
                      }}
                      formatter={(value: any) => [formatPips(value), 'Pips']}
                    />
                    <Bar dataKey="pips" radius={[8, 8, 0, 0]}>
                      {weeklyData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.pips >= 0 ? '#10b981' : '#ef4444'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Win/Loss Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-6">
            <h3 className="text-gray-900 dark:text-white mb-4">Trade Distribution</h3>
            <div className="h-64 min-h-64">
              {distributionData.length > 0 && distributionData.some((d) => d.value > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <Activity className="size-12 mb-3 opacity-50" />
                  <p className="text-sm">No trade data available yet</p>
                  <p className="text-xs mt-1">Start trading to see distribution</p>
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Strategy Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card className="p-6">
          <h3 className="text-gray-900 dark:text-white mb-4">Strategy Breakdown</h3>
          <div className="space-y-4">
            {strategyBreakdown.map((strategy, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-900 dark:text-white">
                      {strategy.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {strategy.range}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-900 dark:text-white">
                      {strategy.trades} trades
                    </p>
                    <p
                      className={`text-xs ${
                        strategy.pips >= 0
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {formatPips(strategy.pips)}
                    </p>
                  </div>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{
                      width: `${(strategy.trades / Math.max(stats.totalTrades, 1)) * 100}%`,
                      backgroundColor: strategy.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Performance Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Card className="p-6">
          <h3 className="text-gray-900 dark:text-white mb-4">Advanced Metrics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-xs text-gray-600 dark:text-gray-400">Profit Factor</p>
              <p className="text-2xl text-blue-600 dark:text-blue-400">
                {stats.profitFactor.toFixed(2)}
              </p>
            </div>
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-xs text-gray-600 dark:text-gray-400">Best Streak</p>
              <p className="text-2xl text-green-600 dark:text-green-400">5 wins</p>
            </div>
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <p className="text-xs text-gray-600 dark:text-gray-400">Worst Streak</p>
              <p className="text-2xl text-red-600 dark:text-red-400">3 losses</p>
            </div>
            <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <p className="text-xs text-gray-600 dark:text-gray-400">Avg R:R</p>
              <p className="text-2xl text-purple-600 dark:text-purple-400">1:2.1</p>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
