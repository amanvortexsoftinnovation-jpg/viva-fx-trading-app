import { Card } from './ui/card';
import { motion } from 'motion/react';
import { Badge } from './ui/badge';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';

interface OrdersProps {
  orders: any[];
}

export function Orders({ orders }: OrdersProps) {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="p-6">
          <h2 className="text-gray-900 dark:text-white mb-4">Order History</h2>
          
          {orders.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="size-12 text-gray-400 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No orders yet</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                Your order history will appear here
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800">
                    <th className="text-left py-3 text-sm text-gray-600 dark:text-gray-400">Time</th>
                    <th className="text-left py-3 text-sm text-gray-600 dark:text-gray-400">Pair</th>
                    <th className="text-left py-3 text-sm text-gray-600 dark:text-gray-400">Type</th>
                    <th className="text-right py-3 text-sm text-gray-600 dark:text-gray-400">Quantity</th>
                    <th className="text-right py-3 text-sm text-gray-600 dark:text-gray-400">Price</th>
                    <th className="text-right py-3 text-sm text-gray-600 dark:text-gray-400">Value</th>
                    <th className="text-center py-3 text-sm text-gray-600 dark:text-gray-400">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order, index) => {
                    const value = order.price * order.quantity;
                    
                    return (
                      <motion.tr
                        key={order.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850"
                      >
                        <td className="py-3 text-sm text-gray-600 dark:text-gray-400">
                          {order.timestamp}
                        </td>
                        <td className="py-3 text-gray-900 dark:text-white">
                          {order.pair}
                        </td>
                        <td className="py-3">
                          <Badge variant={order.type === 'buy' ? 'default' : 'destructive'}>
                            {order.type.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="py-3 text-right text-gray-900 dark:text-white">
                          {order.quantity.toLocaleString()}
                        </td>
                        <td className="py-3 text-right text-gray-900 dark:text-white">
                          {order.price.toFixed(5)}
                        </td>
                        <td className="py-3 text-right text-gray-900 dark:text-white">
                          ${value.toFixed(2)}
                        </td>
                        <td className="py-3 text-center">
                          <div className="flex items-center justify-center">
                            {order.status === 'executed' ? (
                              <div className="flex items-center space-x-1 text-green-600 dark:text-green-400">
                                <CheckCircle2 className="size-4" />
                                <span className="text-xs">Executed</span>
                              </div>
                            ) : order.status === 'pending' ? (
                              <div className="flex items-center space-x-1 text-amber-600 dark:text-amber-400">
                                <Clock className="size-4" />
                                <span className="text-xs">Pending</span>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-1 text-red-600 dark:text-red-400">
                                <XCircle className="size-4" />
                                <span className="text-xs">Cancelled</span>
                              </div>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </motion.div>

      {orders.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <Card className="p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Orders</p>
            <p className="text-2xl text-gray-900 dark:text-white">{orders.length}</p>
          </Card>
          
          <Card className="p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Buy Orders</p>
            <p className="text-2xl text-green-600 dark:text-green-400">
              {orders.filter(o => o.type === 'buy').length}
            </p>
          </Card>
          
          <Card className="p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Sell Orders</p>
            <p className="text-2xl text-red-600 dark:text-red-400">
              {orders.filter(o => o.type === 'sell').length}
            </p>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
