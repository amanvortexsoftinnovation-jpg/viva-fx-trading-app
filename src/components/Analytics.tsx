import { Card } from './ui/card';
import { motion } from 'motion/react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { TrendingUp, TrendingDown, Activity, Target, Award, Calendar } from 'lucide-react';

interface AnalyticsProps {
  orders: any[];
  positions: any[];
  balance: number;
}

export function Analytics({ orders, positions, balance }: AnalyticsProps) {
  const profitLoss = positions.reduce((acc, pos) => {
    return acc + ((pos.currentPrice - pos.averagePrice) * pos.quantity);
  }, 0);

  const totalTrades = orders.length;
  const winningTrades = orders.filter((_, i) => i % 3 !== 0).length; // Simulated
  const losingTrades = totalTrades - winningTrades;
  const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

  const tradingActivityData = [
    { day: 'Mon', trades: 12, pnl: 450 },
    { day: 'Tue', trades: 18, pnl: -200 },
    { day: 'Wed', trades: 15, pnl: 800 },
    { day: 'Thu', trades: 22, pnl: 1200 },
    { day: 'Fri', trades: 19, pnl: -300 },
    { day: 'Sat', trades: 8, pnl: 600 },
    { day: 'Sun', trades: 5, pnl: 200 },
  ];

  const performanceData = [
    { month: 'Jul', profit: 2500, loss: -800 },
    { month: 'Aug', profit: 3200, loss: -1200 },
    { month: 'Sep', profit: 1800, loss: -2100 },
    { month: 'Oct', profit: 4100, loss: -900 },
    { month: 'Nov', profit: 3600, loss: -1500 },
    { month: 'Dec', profit: profitLoss > 0 ? profitLoss : 0, loss: profitLoss < 0 ? profitLoss : 0 },
  ];

  const tradeDistribution = [
    { name: 'Winning Trades', value: winningTrades, color: '#10b981' },
    { name: 'Losing Trades', value: losingTrades, color: '#ef4444' },
  ];

  const assetAllocation = positions.map((pos, index) => ({
    name: pos.pair,
    value: pos.currentPrice * pos.quantity,
    color: ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'][index % 6]
  }));

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Activity className="size-8 text-blue-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Total Trades</span>
            </div>
            <p className="text-2xl text-gray-900 dark:text-white">{totalTrades}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">All time</p>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Target className="size-8 text-green-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Win Rate</span>
            </div>
            <p className="text-2xl text-green-600 dark:text-green-400">{winRate.toFixed(1)}%</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{winningTrades}/{totalTrades} trades</p>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              {profitLoss >= 0 ? (
                <TrendingUp className="size-8 text-green-500" />
              ) : (
                <TrendingDown className="size-8 text-red-500" />
              )}
              <span className="text-xs text-gray-500 dark:text-gray-400">Total P&L</span>
            </div>
            <p className={`text-2xl ${profitLoss >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {profitLoss >= 0 ? '+' : ''}${profitLoss.toFixed(2)}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Current month</p>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Award className="size-8 text-purple-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Best Trade</span>
            </div>
            <p className="text-2xl text-purple-600 dark:text-purple-400">+$1,240</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">EUR/USD</p>
          </Card>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trading Activity */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
          <Card className="p-6">
            <h3 className="text-gray-900 dark:text-white mb-4">Weekly Trading Activity</h3>
            <div className="h-64 min-h-64">
              {tradingActivityData.length > 0 && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={tradingActivityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                    <XAxis dataKey="day" stroke="#6b7280" tick={{ fontSize: 12 }} />
                    <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    <Bar dataKey="trades" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </motion.div>

        {/* P&L Trend */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
          <Card className="p-6">
            <h3 className="text-gray-900 dark:text-white mb-4">Daily P&L</h3>
            <div className="h-64 min-h-64">
              {tradingActivityData.length > 0 && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={tradingActivityData}>
                    <defs>
                      <linearGradient id="colorPnl" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                    <XAxis dataKey="day" stroke="#6b7280" tick={{ fontSize: 12 }} />
                    <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                      formatter={(value: any) => [`$${value}`, 'P&L']}
                    />
                    <Area
                      type="monotone"
                      dataKey="pnl"
                      stroke="#10b981"
                      strokeWidth={2}
                      fill="url(#colorPnl)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Monthly Performance */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}>
          <Card className="p-6">
            <h3 className="text-gray-900 dark:text-white mb-4">Monthly Performance</h3>
            <div className="h-64 min-h-64">
              {performanceData.length > 0 && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                    <XAxis dataKey="month" stroke="#6b7280" tick={{ fontSize: 12 }} />
                    <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    <Bar dataKey="profit" fill="#10b981" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="loss" fill="#ef4444" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Trade Distribution */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 }}>
          <Card className="p-6">
            <h3 className="text-gray-900 dark:text-white mb-4">Win/Loss Distribution</h3>
            <div className="h-64 min-h-64">
              {tradeDistribution.length > 0 && tradeDistribution.some(d => d.value > 0) && (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={tradeDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {tradeDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Detailed Stats */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
        <Card className="p-6">
          <h3 className="text-gray-900 dark:text-white mb-4">Detailed Statistics</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Average Win</p>
              <p className="text-xl text-green-600 dark:text-green-400">+$425.50</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Average Loss</p>
              <p className="text-xl text-red-600 dark:text-red-400">-$180.25</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Profit Factor</p>
              <p className="text-xl text-gray-900 dark:text-white">2.36</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Largest Win</p>
              <p className="text-xl text-green-600 dark:text-green-400">+$1,240.00</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Largest Loss</p>
              <p className="text-xl text-red-600 dark:text-red-400">-$450.00</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Sharpe Ratio</p>
              <p className="text-xl text-gray-900 dark:text-white">1.85</p>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
