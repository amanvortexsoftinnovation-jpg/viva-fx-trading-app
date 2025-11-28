import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Slider } from './ui/slider';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp,
  TrendingDown,
  X,
  Settings,
  Target,
  Shield,
  Scissors,
  Move,
} from 'lucide-react';
import {
  calculateCurrentPips,
  calculatePipImpact,
  calculatePartialClose,
  formatPips,
} from '../lib/pipEngine';

interface Position {
  id: string;
  pair: string;
  type: 'buy' | 'sell';
  lotSize: number;
  entryPrice: number;
  currentPrice: number;
  stopLoss: number;
  takeProfit: number;
  stopLossPips: number;
  takeProfitPips: number;
  pipValue: number;
  leverage: number;
  timestamp: string;
}

interface PositionManagerProps {
  positions: Position[];
  onUpdatePosition: (id: string, updates: any) => void;
  onClosePosition: (id: string, closePercent?: number) => void;
}

export function PositionManager({
  positions,
  onUpdatePosition,
  onClosePosition,
}: PositionManagerProps) {
  const [selectedPosition, setSelectedPosition] = useState<string | null>(null);
  const [modifyMode, setModifyMode] = useState<'sl' | 'tp' | 'partial' | 'trailing' | null>(null);
  const [newSLPips, setNewSLPips] = useState(0);
  const [newTPPips, setNewTPPips] = useState(0);
  const [partialClosePercent, setPartialClosePercent] = useState(50);
  const [trailingStopPips, setTrailingStopPips] = useState(20);

  const getPosition = (id: string) => positions.find((p) => p.id === id);

  const handleModifyStopLoss = (position: Position) => {
    const newSL =
      position.type === 'buy'
        ? position.currentPrice - newSLPips * 0.0001
        : position.currentPrice + newSLPips * 0.0001;

    onUpdatePosition(position.id, {
      stopLoss: newSL,
      stopLossPips: newSLPips,
    });

    setModifyMode(null);
    setSelectedPosition(null);
  };

  const handleModifyTakeProfit = (position: Position) => {
    const newTP =
      position.type === 'buy'
        ? position.currentPrice + newTPPips * 0.0001
        : position.currentPrice - newTPPips * 0.0001;

    onUpdatePosition(position.id, {
      takeProfit: newTP,
      takeProfitPips: newTPPips,
    });

    setModifyMode(null);
    setSelectedPosition(null);
  };

  const handlePartialClose = (position: Position) => {
    const currentPips = calculateCurrentPips(
      position.entryPrice,
      position.currentPrice,
      position.type
    );

    const partial = calculatePartialClose(
      currentPips,
      position.pipValue,
      partialClosePercent,
      position.lotSize
    );

    onClosePosition(position.id, partialClosePercent);
    setModifyMode(null);
    setSelectedPosition(null);
  };

  const handleEnableTrailingStop = (position: Position) => {
    onUpdatePosition(position.id, {
      trailingStop: true,
      trailingStopPips: trailingStopPips,
    });

    setModifyMode(null);
    setSelectedPosition(null);
  };

  return (
    <div className="space-y-4">
      {positions.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-gray-500 dark:text-gray-400">No open positions</p>
        </Card>
      ) : (
        positions.map((position) => {
          const currentPips = calculateCurrentPips(
            position.entryPrice,
            position.currentPrice,
            position.type
          );
          const currentPL = calculatePipImpact(position.pipValue, currentPips);
          const isProfitable = currentPips > 0;

          return (
            <motion.div
              key={position.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card
                className={`p-4 border-l-4 ${
                  position.type === 'buy'
                    ? 'border-l-green-500'
                    : 'border-l-red-500'
                }`}
              >
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg text-gray-900 dark:text-white">
                          {position.pair}
                        </h3>
                        <span
                          className={`px-2 py-1 rounded text-xs ${
                            position.type === 'buy'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                              : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                          }`}
                        >
                          {position.type.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {position.lotSize.toFixed(2)} lots
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Entry: {position.entryPrice.toFixed(5)} • Pip Value: $
                        {position.pipValue.toFixed(2)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onClosePosition(position.id)}
                      className="text-red-600 hover:text-red-700 dark:text-red-400"
                    >
                      <X className="size-4" />
                    </Button>
                  </div>

                  {/* P/L Display */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded">
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Current Price
                      </p>
                      <p className="text-lg text-gray-900 dark:text-white">
                        {position.currentPrice.toFixed(5)}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded">
                      <p className="text-xs text-gray-600 dark:text-gray-400">Pips</p>
                      <p
                        className={`text-lg font-semibold ${
                          isProfitable
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {formatPips(currentPips)}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded">
                      <p className="text-xs text-gray-600 dark:text-gray-400">P/L</p>
                      <p
                        className={`text-lg font-semibold ${
                          isProfitable
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {isProfitable ? '+' : ''}${currentPL.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* SL/TP Display */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded">
                      <div className="flex items-center gap-2 mb-1">
                        <Shield className="size-4 text-red-600 dark:text-red-400" />
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          Stop Loss
                        </p>
                      </div>
                      <p className="text-sm text-gray-900 dark:text-white">
                        {position.stopLoss.toFixed(5)}
                      </p>
                      <p className="text-xs text-red-600 dark:text-red-400">
                        {formatPips(-position.stopLossPips)}
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded">
                      <div className="flex items-center gap-2 mb-1">
                        <Target className="size-4 text-green-600 dark:text-green-400" />
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          Take Profit
                        </p>
                      </div>
                      <p className="text-sm text-gray-900 dark:text-white">
                        {position.takeProfit.toFixed(5)}
                      </p>
                      <p className="text-xs text-green-600 dark:text-green-400">
                        {formatPips(position.takeProfitPips)}
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-4 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedPosition(position.id);
                        setModifyMode('sl');
                        setNewSLPips(position.stopLossPips);
                      }}
                    >
                      <Shield className="size-3 mr-1" />
                      SL
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedPosition(position.id);
                        setModifyMode('tp');
                        setNewTPPips(position.takeProfitPips);
                      }}
                    >
                      <Target className="size-3 mr-1" />
                      TP
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedPosition(position.id);
                        setModifyMode('partial');
                      }}
                    >
                      <Scissors className="size-3 mr-1" />
                      Partial
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedPosition(position.id);
                        setModifyMode('trailing');
                      }}
                    >
                      <Move className="size-3 mr-1" />
                      Trail
                    </Button>
                  </div>

                  {/* Modify Panels */}
                  <AnimatePresence>
                    {selectedPosition === position.id && modifyMode && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                          {modifyMode === 'sl' && (
                            <div className="space-y-3">
                              <h4 className="text-sm text-gray-900 dark:text-white">
                                Modify Stop Loss
                              </h4>
                              <Input
                                type="number"
                                value={newSLPips}
                                onChange={(e) =>
                                  setNewSLPips(parseFloat(e.target.value) || 0)
                                }
                                placeholder="Stop Loss Pips"
                              />
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setModifyMode(null);
                                    setSelectedPosition(null);
                                  }}
                                  className="flex-1"
                                >
                                  Cancel
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleModifyStopLoss(position)}
                                  className="flex-1"
                                >
                                  Update
                                </Button>
                              </div>
                            </div>
                          )}

                          {modifyMode === 'tp' && (
                            <div className="space-y-3">
                              <h4 className="text-sm text-gray-900 dark:text-white">
                                Modify Take Profit
                              </h4>
                              <Input
                                type="number"
                                value={newTPPips}
                                onChange={(e) =>
                                  setNewTPPips(parseFloat(e.target.value) || 0)
                                }
                                placeholder="Take Profit Pips"
                              />
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setModifyMode(null);
                                    setSelectedPosition(null);
                                  }}
                                  className="flex-1"
                                >
                                  Cancel
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleModifyTakeProfit(position)}
                                  className="flex-1"
                                >
                                  Update
                                </Button>
                              </div>
                            </div>
                          )}

                          {modifyMode === 'partial' && (
                            <div className="space-y-3">
                              <h4 className="text-sm text-gray-900 dark:text-white">
                                Partial Close
                              </h4>
                              <div className="space-y-2">
                                <Slider
                                  value={[partialClosePercent]}
                                  onValueChange={(value) =>
                                    setPartialClosePercent(value[0])
                                  }
                                  min={25}
                                  max={75}
                                  step={25}
                                />
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600 dark:text-gray-400">
                                    Close {partialClosePercent}%
                                  </span>
                                  <span className="text-gray-600 dark:text-gray-400">
                                    {((position.lotSize * partialClosePercent) / 100).toFixed(
                                      2
                                    )}{' '}
                                    lots
                                  </span>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setModifyMode(null);
                                    setSelectedPosition(null);
                                  }}
                                  className="flex-1"
                                >
                                  Cancel
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handlePartialClose(position)}
                                  className="flex-1"
                                >
                                  Close {partialClosePercent}%
                                </Button>
                              </div>
                            </div>
                          )}

                          {modifyMode === 'trailing' && (
                            <div className="space-y-3">
                              <h4 className="text-sm text-gray-900 dark:text-white">
                                Enable Trailing Stop
                              </h4>
                              <Input
                                type="number"
                                value={trailingStopPips}
                                onChange={(e) =>
                                  setTrailingStopPips(parseFloat(e.target.value) || 20)
                                }
                                placeholder="Trailing Distance (Pips)"
                              />
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Stop loss will follow price at {trailingStopPips} pips
                                distance
                              </p>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setModifyMode(null);
                                    setSelectedPosition(null);
                                  }}
                                  className="flex-1"
                                >
                                  Cancel
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleEnableTrailingStop(position)}
                                  className="flex-1"
                                >
                                  Enable
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Card>
            </motion.div>
          );
        })
      )}
    </div>
  );
}
