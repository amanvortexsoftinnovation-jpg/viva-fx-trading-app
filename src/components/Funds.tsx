import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { motion } from 'motion/react';
import { ArrowDownToLine, ArrowUpFromLine, CreditCard, Building2, Smartphone, History } from 'lucide-react';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface FundsProps {
  balance: number;
  onFundTransfer: (amount: number, type: 'add' | 'withdraw') => void;
}

export function Funds({ balance, onFundTransfer }: FundsProps) {
  const [addAmount, setAddAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [transactions] = useState([
    { id: 1, type: 'credit', amount: 50000, method: 'UPI', date: '2024-11-20 10:30 AM', status: 'completed' },
    { id: 2, type: 'debit', amount: 5000, method: 'Net Banking', date: '2024-11-19 02:15 PM', status: 'completed' },
    { id: 3, type: 'credit', amount: 10000, method: 'UPI', date: '2024-11-18 09:45 AM', status: 'completed' },
  ]);

  const handleAddFunds = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(addAmount);
    if (amount > 0) {
      onFundTransfer(amount, 'add');
      toast.success('Funds added successfully!', {
        description: `$${amount.toLocaleString()} has been credited to your account`
      });
      setAddAmount('');
    }
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);
    if (amount > 0 && amount <= balance) {
      onFundTransfer(amount, 'withdraw');
      toast.success('Withdrawal initiated!', {
        description: `$${amount.toLocaleString()} will be credited to your bank account in 1-2 business days`
      });
      setWithdrawAmount('');
    } else if (amount > balance) {
      toast.error('Insufficient balance', {
        description: 'You do not have enough funds to withdraw this amount'
      });
    }
  };

  const quickAmounts = [1000, 5000, 10000, 25000, 50000];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="p-6 bg-gradient-to-br from-blue-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 mb-2">Available Balance</p>
              <h2 className="text-4xl">${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h2>
            </div>
            <div className="bg-white/20 p-4 rounded-full">
              <CreditCard className="size-12" />
            </div>
          </div>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add Funds */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <div className="bg-green-100 dark:bg-green-900 p-2 rounded-lg">
                <ArrowDownToLine className="size-5 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-gray-900 dark:text-white">Add Funds</h3>
            </div>

            <form onSubmit={handleAddFunds} className="space-y-4">
              <div>
                <Label htmlFor="addAmount">Enter Amount</Label>
                <Input
                  id="addAmount"
                  type="number"
                  placeholder="Enter amount"
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                  required
                  className="text-lg"
                />
              </div>

              <div>
                <Label>Quick Add</Label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {quickAmounts.map(amount => (
                    <Button
                      key={amount}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setAddAmount(amount.toString())}
                    >
                      ${amount.toLocaleString()}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Payment Method</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('upi')}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selectedMethod === 'upi'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                        : 'border-gray-200 dark:border-gray-800'
                    }`}
                  >
                    <Smartphone className="size-6 mx-auto mb-2 text-gray-600 dark:text-gray-400" />
                    <p className="text-sm text-gray-900 dark:text-white">UPI</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('netbanking')}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selectedMethod === 'netbanking'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                        : 'border-gray-200 dark:border-gray-800'
                    }`}
                  >
                    <Building2 className="size-6 mx-auto mb-2 text-gray-600 dark:text-gray-400" />
                    <p className="text-sm text-gray-900 dark:text-white">Net Banking</p>
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full bg-green-500 hover:bg-green-600">
                Add Funds
              </Button>
            </form>
          </Card>
        </motion.div>

        {/* Withdraw Funds */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <div className="bg-red-100 dark:bg-red-900 p-2 rounded-lg">
                <ArrowUpFromLine className="size-5 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-gray-900 dark:text-white">Withdraw Funds</h3>
            </div>

            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <Label htmlFor="withdrawAmount">Enter Amount</Label>
                <Input
                  id="withdrawAmount"
                  type="number"
                  placeholder="Enter amount"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  required
                  className="text-lg"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Available: ${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>

              <div className="p-4 bg-amber-50 dark:bg-amber-950 rounded-lg">
                <p className="text-xs text-amber-800 dark:text-amber-200">
                  <strong>Note:</strong> Withdrawals are processed within 1-2 business days. 
                  Funds will be credited to your linked bank account.
                </p>
              </div>

              <Button type="submit" className="w-full bg-red-500 hover:bg-red-600">
                Withdraw Funds
              </Button>
            </form>
          </Card>
        </motion.div>
      </div>

      {/* Transaction History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="p-6">
          <div className="flex items-center space-x-2 mb-4">
            <History className="size-5 text-gray-600 dark:text-gray-400" />
            <h3 className="text-gray-900 dark:text-white">Transaction History</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="text-left py-3 text-sm text-gray-600 dark:text-gray-400">Date</th>
                  <th className="text-left py-3 text-sm text-gray-600 dark:text-gray-400">Type</th>
                  <th className="text-left py-3 text-sm text-gray-600 dark:text-gray-400">Method</th>
                  <th className="text-right py-3 text-sm text-gray-600 dark:text-gray-400">Amount</th>
                  <th className="text-center py-3 text-sm text-gray-600 dark:text-gray-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((txn) => (
                  <tr key={txn.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-3 text-sm text-gray-600 dark:text-gray-400">{txn.date}</td>
                    <td className="py-3">
                      <span className={`text-sm px-2 py-1 rounded ${
                        txn.type === 'credit'
                          ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                          : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                      }`}>
                        {txn.type === 'credit' ? 'Credit' : 'Debit'}
                      </span>
                    </td>
                    <td className="py-3 text-sm text-gray-900 dark:text-white">{txn.method}</td>
                    <td className={`py-3 text-sm text-right ${
                      txn.type === 'credit'
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      {txn.type === 'credit' ? '+' : '-'}${txn.amount.toLocaleString()}
                    </td>
                    <td className="py-3 text-center">
                      <span className="text-xs px-2 py-1 rounded bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300">
                        {txn.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
