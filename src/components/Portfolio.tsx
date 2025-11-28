import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, DollarSign, PieChart, Activity } from 'lucide-react';
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface PortfolioProps {
  positions: any[];
  balance: number;
}

const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

export function Portfolio({ positions, balance }: PortfolioProps) {
  const [portfolioValue, setPortfolioValue] = useState(0);
  const [totalPL, setTotalPL] = useState(0);

  useEffect(() => {
    const value = positions.reduce((acc, pos) => {
      return acc + (pos.currentPrice * pos.quantity);
    }, 0);
    
    const pl = positions.reduce((acc, pos) => {
      return acc + ((pos.currentPrice - pos.averagePrice) * pos.quantity);
    }, 0);
    
    setPortfolioValue(value);
    setTotalPL(pl);
  }, [positions]);

  const totalValue = balance + portfolioValue;
  const pieData = positions.map(pos => ({
    name: pos.pair,
    value: pos.currentPrice * pos.quantity
  }));

  const performanceData = [
    { month: 'Jul', profit: 2500 },
    { month: 'Aug', profit: 3200 },
    { month: 'Sep', profit: -800 },
    { month: 'Oct', profit: 4100 },
    { month: 'Nov', profit: 3600 },
    { month: 'Dec', profit: totalPL }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="size-8 text-blue-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Total Value</span>
            </div>
            <p className="text-2xl text-gray-900 dark:text-white">
              ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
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
              <Activity className="size-8 text-green-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Available Cash</span>
            </div>
            <p className="text-2xl text-gray-900 dark:text-white">
              ${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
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
              <PieChart className="size-8 text-purple-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Invested</span>
            </div>
            <p className="text-2xl text-gray-900 dark:text-white">
              ${portfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              {totalPL >= 0 ? (
                <TrendingUp className="size-8 text-green-500" />
              ) : (
                <TrendingDown className="size-8 text-red-500" />
              )}
              <span className="text-xs text-gray-500 dark:text-gray-400">Total P&L</span>
            </div>
            <p className={`text-2xl ${totalPL >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {totalPL >= 0 ? '+' : ''}${totalPL.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-6">
            <h3 className="text-gray-900 dark:text-white mb-4">Portfolio Distribution</h3>
            {positions.length === 0 ? (
              <div className="h-64 flex items-center justify-center">
                <p className="text-gray-500 dark:text-gray-400">No positions yet</p>
              </div>
            ) : (
              <div className="h-64 min-h-64">
                {pieData.length > 0 && pieData.some(d => d.value > 0) && (
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPie>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(17, 24, 39, 0.95)',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff'
                        }}
                        formatter={(value: any) => `$${value.toFixed(2)}`}
                      />
                    </RechartsPie>
                  </ResponsiveContainer>
                )}
              </div>
            )}
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-6">
            <h3 className="text-gray-900 dark:text-white mb-4">Performance History</h3>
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
                      formatter={(value: any) => `$${value.toFixed(2)}`}
                    />
                    <Bar dataKey="profit" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card className="p-6">
          <h3 className="text-gray-900 dark:text-white mb-4">Holdings</h3>
          {positions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">No holdings yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800">
                    <th className="text-left py-3 text-sm text-gray-600 dark:text-gray-400">Pair</th>
                    <th className="text-right py-3 text-sm text-gray-600 dark:text-gray-400">Quantity</th>
                    <th className="text-right py-3 text-sm text-gray-600 dark:text-gray-400">Avg. Price</th>
                    <th className="text-right py-3 text-sm text-gray-600 dark:text-gray-400">Current Price</th>
                    <th className="text-right py-3 text-sm text-gray-600 dark:text-gray-400">P&L</th>
                    <th className="text-right py-3 text-sm text-gray-600 dark:text-gray-400">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {positions.map((position, index) => {
                    const pl = (position.currentPrice - position.averagePrice) * position.quantity;
                    const value = position.currentPrice * position.quantity;
                    
                    return (
                      <tr key={index} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-3 text-gray-900 dark:text-white">{position.pair}</td>
                        <td className="py-3 text-right text-gray-900 dark:text-white">
                          {position.quantity.toLocaleString()}
                        </td>
                        <td className="py-3 text-right text-gray-900 dark:text-white">
                          {position.averagePrice.toFixed(5)}
                        </td>
                        <td className="py-3 text-right text-gray-900 dark:text-white">
                          {position.currentPrice.toFixed(5)}
                        </td>
                        <td className={`py-3 text-right ${pl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                          {pl >= 0 ? '+' : ''}${pl.toFixed(2)}
                        </td>
                        <td className="py-3 text-right text-gray-900 dark:text-white">
                          ${value.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
