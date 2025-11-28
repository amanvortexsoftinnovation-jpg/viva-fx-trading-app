import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Info,
  Shield,
  Target,
  DollarSign,
  Percent,
} from 'lucide-react';
import {
  calculateTradePips,
  calculateSuggestedLotSize,
  formatPips,
  type TradeParams,
} from '../lib/pipEngine';

interface PipTradingPanelProps {
  pair: string;
  currentPrice: number;
  spread: number;
  onPlaceOrder: (order: any) => void;
  accountBalance: number;
  maxRiskPerTrade: number;
  riskEngine: any;
  openPositionsCount: number;
}

export function PipTradingPanel({
  pair,
  currentPrice,
  spread,
  onPlaceOrder,
  accountBalance,
  maxRiskPerTrade,
  riskEngine,
  openPositionsCount,
}: PipTradingPanelProps) {
  const [orderType, setOrderType] = useState<'buy' | 'sell'>('buy');
  const [lotSize, setLotSize] = useState(0.01);
  const [leverage, setLeverage] = useState(100);
  const [stopLossPips, setStopLossPips] = useState(20);
  const [takeProfitPips, setTakeProfitPips] = useState(40);
  const [useRiskPercent, setUseRiskPercent] = useState(false);
  const [riskPercent, setRiskPercent] = useState(1);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [calculation, setCalculation] = useState<any>(null);

  // Recalculate whenever parameters change
  useEffect(() => {
    let finalLotSize = lotSize;

    // If using risk percentage, calculate suggested lot size
    if (useRiskPercent && stopLossPips > 0) {
      finalLotSize = calculateSuggestedLotSize(
        accountBalance,
        riskPercent,
        stopLossPips,
        currentPrice,
        leverage
      );
      setLotSize(finalLotSize);
    }

    const params: TradeParams = {
      pair,
      currentPrice,
      lotSize: finalLotSize,
      leverage,
      accountBalance,
      stopLossPips,
      takeProfitPips,
      orderType,
    };

    const calc = calculateTradePips(params);
    setCalculation(calc);
  }, [
    lotSize,
    leverage,
    stopLossPips,
    takeProfitPips,
    currentPrice,
    orderType,
    useRiskPercent,
    riskPercent,
    accountBalance,
    pair,
  ]);

  const handlePreview = () => {
    setShowConfirmation(true);
  };

  const handleConfirmTrade = () => {
    if (!calculation) return;

    // Validate with risk engine
    const validation = riskEngine.validateNewTrade(
      calculation.riskPercent,
      accountBalance,
      openPositionsCount
    );

    if (!validation.allowed) {
      alert(validation.reason);
      return;
    }

    if (validation.warning) {
      if (!confirm(validation.warning + '\n\nContinue anyway?')) {
        return;
      }
    }

    const order = {
      pair,
      type: orderType,
      price: currentPrice,
      quantity: lotSize * 100000, // Convert to units
      lotSize,
      stopLoss: orderType === 'buy' 
        ? currentPrice - (stopLossPips * 0.0001) 
        : currentPrice + (stopLossPips * 0.0001),
      takeProfit: orderType === 'buy'
        ? currentPrice + (takeProfitPips * 0.0001)
        : currentPrice - (takeProfitPips * 0.0001),
      stopLossPips,
      takeProfitPips,
      pipValue: calculation.pipValue,
      leverage,
      timestamp: new Date().toISOString(),
    };

    onPlaceOrder(order);
    setShowConfirmation(false);
    
    // Reset form
    setLotSize(0.01);
    setStopLossPips(20);
    setTakeProfitPips(40);
  };

  const getRiskColor = (riskPercent: number) => {
    if (riskPercent <= 1) return 'text-green-600 dark:text-green-400';
    if (riskPercent <= 1.5) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getRiskBarColor = (riskPercent: number) => {
    if (riskPercent <= 1) return 'bg-green-500';
    if (riskPercent <= 1.5) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <Card className="p-6 bg-white dark:bg-gray-900">
      <div className="space-y-6">
        {/* Order Type Selection */}
        <div className="flex gap-3">
          <Button
            onClick={() => setOrderType('buy')}
            className={`flex-1 h-16 text-lg ${
              orderType === 'buy'
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
            <TrendingUp className="mr-2 size-5" />
            BUY
          </Button>
          <Button
            onClick={() => setOrderType('sell')}
            className={`flex-1 h-16 text-lg ${
              orderType === 'sell'
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
            <TrendingDown className="mr-2 size-5" />
            SELL
          </Button>
        </div>

        {/* Position Sizing Mode Toggle */}
        <div className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <button
            onClick={() => setUseRiskPercent(false)}
            className={`flex-1 px-3 py-2 rounded ${
              !useRiskPercent
                ? 'bg-blue-600 text-white'
                : 'bg-transparent text-gray-600 dark:text-gray-400'
            }`}
          >
            Manual Lot Size
          </button>
          <button
            onClick={() => setUseRiskPercent(true)}
            className={`flex-1 px-3 py-2 rounded ${
              useRiskPercent
                ? 'bg-blue-600 text-white'
                : 'bg-transparent text-gray-600 dark:text-gray-400'
            }`}
          >
            Risk % Mode
          </button>
        </div>

        {/* Lot Size or Risk % */}
        {!useRiskPercent ? (
          <div>
            <Label htmlFor="lotSize" className="flex items-center gap-2">
              <DollarSign className="size-4" />
              Lot Size
            </Label>
            <Input
              id="lotSize"
              type="number"
              value={lotSize}
              onChange={(e) => setLotSize(parseFloat(e.target.value) || 0.01)}
              step="0.01"
              min="0.01"
              className="mt-2"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Position Value: ${calculation?.positionValue.toLocaleString() || 0}
            </p>
          </div>
        ) : (
          <div>
            <Label htmlFor="riskPercent" className="flex items-center gap-2">
              <Percent className="size-4" />
              Risk Percentage
            </Label>
            <div className="mt-2 space-y-2">
              <Slider
                value={[riskPercent]}
                onValueChange={(value) => setRiskPercent(value[0])}
                min={0.5}
                max={maxRiskPerTrade}
                step={0.1}
              />
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">{riskPercent.toFixed(1)}%</span>
                <span className="text-gray-600 dark:text-gray-400">
                  Suggested: {lotSize.toFixed(2)} lots
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Leverage */}
        <div>
          <Label htmlFor="leverage" className="flex items-center gap-2">
            Leverage
          </Label>
          <div className="mt-2 space-y-2">
            <Slider
              value={[leverage]}
              onValueChange={(value) => setLeverage(value[0])}
              min={1}
              max={500}
              step={1}
            />
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">1:{leverage}</span>
              <span className="text-gray-600 dark:text-gray-400">
                Margin: ${calculation?.requiredMargin.toLocaleString() || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Stop Loss in Pips */}
        <div>
          <Label htmlFor="stopLoss" className="flex items-center gap-2">
            <Shield className="size-4 text-red-500" />
            Stop Loss (Pips)
          </Label>
          <Input
            id="stopLoss"
            type="number"
            value={stopLossPips}
            onChange={(e) => setStopLossPips(parseFloat(e.target.value) || 0)}
            step="1"
            min="1"
            className="mt-2"
          />
          <p className="text-xs text-red-600 dark:text-red-400 mt-1">
            Risk: ${calculation?.riskAmount.toFixed(2) || 0} ({calculation?.riskPercent.toFixed(2) || 0}%)
          </p>
        </div>

        {/* Take Profit in Pips */}
        <div>
          <Label htmlFor="takeProfit" className="flex items-center gap-2">
            <Target className="size-4 text-green-500" />
            Take Profit (Pips)
          </Label>
          <Input
            id="takeProfit"
            type="number"
            value={takeProfitPips}
            onChange={(e) => setTakeProfitPips(parseFloat(e.target.value) || 0)}
            step="1"
            min="1"
            className="mt-2"
          />
          <p className="text-xs text-green-600 dark:text-green-400 mt-1">
            Reward: ${calculation?.rewardAmount.toFixed(2) || 0} ({calculation?.rewardPercent.toFixed(2) || 0}%)
          </p>
        </div>

        {/* Risk Bar */}
        {calculation && (
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Account Risk</span>
              <span className={`text-sm font-semibold ${getRiskColor(calculation.riskPercent)}`}>
                {calculation.riskPercent.toFixed(2)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${getRiskBarColor(calculation.riskPercent)}`}
                style={{ width: `${Math.min((calculation.riskPercent / maxRiskPerTrade) * 100, 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Key Metrics */}
        {calculation && (
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-xs text-gray-600 dark:text-gray-400">Pip Value</p>
              <p className="text-lg text-gray-900 dark:text-white">
                ${calculation.pipValue.toFixed(2)}
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-400">0.1% of position</p>
            </div>
            <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <p className="text-xs text-gray-600 dark:text-gray-400">Risk:Reward</p>
              <p className="text-lg text-gray-900 dark:text-white">
                1:{calculation.riskToReward.toFixed(2)}
              </p>
              <p className="text-xs text-purple-600 dark:text-purple-400">
                {takeProfitPips} / {stopLossPips} pips
              </p>
            </div>
          </div>
        )}

        {/* Action Button */}
        <Button
          onClick={handlePreview}
          className={`w-full h-14 text-lg ${
            orderType === 'buy'
              ? 'bg-green-600 hover:bg-green-700'
              : 'bg-red-600 hover:bg-red-700'
          }`}
          disabled={!calculation || calculation.requiredMargin > accountBalance}
        >
          {calculation?.requiredMargin > accountBalance
            ? 'Insufficient Margin'
            : `Preview ${orderType.toUpperCase()} Order`}
        </Button>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmation && calculation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowConfirmation(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-900 rounded-lg p-6 max-w-md w-full space-y-4"
            >
              <div className="flex items-center gap-2 text-yellow-600 dark:text-yellow-400">
                <AlertTriangle className="size-6" />
                <h3 className="text-xl">Confirm Trade</h3>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Pair</span>
                  <span className="text-gray-900 dark:text-white font-semibold">{pair}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Type</span>
                  <span className={`font-semibold ${
                    orderType === 'buy' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {orderType.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Lot Size</span>
                  <span className="text-gray-900 dark:text-white">{lotSize.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Position Value</span>
                  <span className="text-gray-900 dark:text-white">
                    ${calculation.positionValue.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Pip Value</span>
                  <span className="text-blue-600 dark:text-blue-400 font-semibold">
                    ${calculation.pipValue.toFixed(2)}
                  </span>
                </div>
                <div className="h-px bg-gray-200 dark:bg-gray-700"></div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Stop Loss</span>
                  <span className="text-red-600 dark:text-red-400 font-semibold">
                    {formatPips(-stopLossPips)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Risk Amount</span>
                  <span className="text-red-600 dark:text-red-400">
                    ${calculation.riskAmount.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Risk %</span>
                  <span className={`font-semibold ${getRiskColor(calculation.riskPercent)}`}>
                    {calculation.riskPercent.toFixed(2)}%
                  </span>
                </div>
                <div className="h-px bg-gray-200 dark:bg-gray-700"></div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Take Profit</span>
                  <span className="text-green-600 dark:text-green-400 font-semibold">
                    {formatPips(takeProfitPips)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Reward Amount</span>
                  <span className="text-green-600 dark:text-green-400">
                    ${calculation.rewardAmount.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Risk:Reward</span>
                  <span className="text-gray-900 dark:text-white font-semibold">
                    1:{calculation.riskToReward.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded flex items-start gap-2">
                <Info className="size-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-900 dark:text-blue-100">
                  All calculations use pip-based precision. Pip value is locked at 0.1% of position value.
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => setShowConfirmation(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmTrade}
                  className={`flex-1 ${
                    orderType === 'buy'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  Confirm Trade
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
