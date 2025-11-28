import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';
import { Shield, AlertTriangle, TrendingDown, Clock } from 'lucide-react';
import { RISK_PRESETS, type RiskSettings as RiskSettingsType } from '../lib/riskEngine';

interface RiskSettingsProps {
  settings: RiskSettingsType;
  onUpdateSettings: (settings: Partial<RiskSettingsType>) => void;
  dailyStats: any;
  userMode: 'beginner' | 'intermediate' | 'advanced';
  onChangeMode: (mode: 'beginner' | 'intermediate' | 'advanced') => void;
}

export function RiskSettings({
  settings,
  onUpdateSettings,
  dailyStats,
  userMode,
  onChangeMode,
}: RiskSettingsProps) {
  const handlePresetChange = (mode: 'beginner' | 'intermediate' | 'advanced') => {
    onChangeMode(mode);
    onUpdateSettings(RISK_PRESETS[mode]);
  };

  return (
    <div className="space-y-6">
      {/* User Mode Selection */}
      <Card className="p-6">
        <h3 className="text-lg text-gray-900 dark:text-white mb-4">Trading Mode</h3>
        <div className="grid grid-cols-3 gap-4">
          {(['beginner', 'intermediate', 'advanced'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => handlePresetChange(mode)}
              className={`p-4 rounded-lg border-2 transition-all ${
                userMode === mode
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
              }`}
            >
              <p className="font-semibold text-gray-900 dark:text-white capitalize">
                {mode}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {mode === 'beginner' && 'Max safety, templates'}
                {mode === 'intermediate' && 'Balanced control'}
                {mode === 'advanced' && 'Full manual control'}
              </p>
            </button>
          ))}
        </div>
      </Card>

      {/* Risk Limits */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="size-5 text-blue-500" />
          <h3 className="text-lg text-gray-900 dark:text-white">Risk Limits</h3>
        </div>

        <div className="space-y-6">
          {/* Max Risk Per Trade */}
          <div>
            <Label htmlFor="maxRiskPerTrade">Max Risk Per Trade</Label>
            <div className="mt-2 space-y-2">
              <Slider
                value={[settings.maxRiskPerTrade]}
                onValueChange={(value) =>
                  onUpdateSettings({ maxRiskPerTrade: value[0] })
                }
                min={0.5}
                max={2}
                step={0.1}
              />
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">
                  {settings.maxRiskPerTrade.toFixed(1)}%
                </span>
                <span className="text-gray-600 dark:text-gray-400">
                  0.5% - 2.0%
                </span>
              </div>
            </div>
          </div>

          {/* Max Daily Loss */}
          <div>
            <Label htmlFor="maxDailyLoss">Max Daily Loss</Label>
            <div className="mt-2 space-y-2">
              <Slider
                value={[settings.maxDailyLoss]}
                onValueChange={(value) => onUpdateSettings({ maxDailyLoss: value[0] })}
                min={3}
                max={6}
                step={0.5}
              />
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">
                  {settings.maxDailyLoss.toFixed(1)}%
                </span>
                <span className="text-gray-600 dark:text-gray-400">
                  3.0% - 6.0%
                </span>
              </div>
            </div>
          </div>

          {/* Max Open Trades */}
          <div>
            <Label htmlFor="maxOpenTrades">Max Open Trades</Label>
            <Input
              id="maxOpenTrades"
              type="number"
              value={settings.maxOpenTrades}
              onChange={(e) =>
                onUpdateSettings({
                  maxOpenTrades: parseInt(e.target.value) || 1,
                })
              }
              min="1"
              max="20"
              className="mt-2"
            />
          </div>

          {/* Equity Protection */}
          <div>
            <Label htmlFor="equityProtection">Equity Protection Threshold</Label>
            <div className="mt-2 space-y-2">
              <Slider
                value={[settings.equityProtectionPercent]}
                onValueChange={(value) =>
                  onUpdateSettings({ equityProtectionPercent: value[0] })
                }
                min={2}
                max={20}
                step={1}
              />
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">
                  {settings.equityProtectionPercent.toFixed(0)}%
                </span>
                <span className="text-gray-600 dark:text-gray-400">
                  Auto-shutdown trigger
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Protection Features */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="size-5 text-yellow-500" />
          <h3 className="text-lg text-gray-900 dark:text-white">Protection Features</h3>
        </div>

        <div className="space-y-4">
          {/* Cooldown After SL */}
          <div className="flex items-center justify-between">
            <div>
              <Label>Cooldown After Stop Loss</Label>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Mandatory wait period after hitting SL
              </p>
            </div>
            <Switch
              checked={settings.enableCooldown}
              onCheckedChange={(checked) =>
                onUpdateSettings({ enableCooldown: checked })
              }
            />
          </div>

          {settings.enableCooldown && (
            <div className="ml-6">
              <Label htmlFor="cooldownMinutes">Cooldown Duration (minutes)</Label>
              <Input
                id="cooldownMinutes"
                type="number"
                value={settings.cooldownMinutes}
                onChange={(e) =>
                  onUpdateSettings({
                    cooldownMinutes: parseInt(e.target.value) || 5,
                  })
                }
                min="5"
                max="60"
                className="mt-2"
              />
            </div>
          )}

          {/* Revenge Trading Protection */}
          <div className="flex items-center justify-between">
            <div>
              <Label>Revenge Trading Protection</Label>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Warn on consecutive losses
              </p>
            </div>
            <Switch
              checked={settings.enableRevengeProtection}
              onCheckedChange={(checked) =>
                onUpdateSettings({ enableRevengeProtection: checked })
              }
            />
          </div>
        </div>
      </Card>

      {/* Daily Stats */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingDown className="size-5 text-red-500" />
          <h3 className="text-lg text-gray-900 dark:text-white">Today's Stats</h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded">
            <p className="text-xs text-gray-500 dark:text-gray-400">Trades</p>
            <p className="text-xl text-gray-900 dark:text-white">
              {dailyStats.tradesExecuted}
            </p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded">
            <p className="text-xs text-gray-500 dark:text-gray-400">Daily P/L</p>
            <p
              className={`text-xl ${
                dailyStats.profitLossPercent >= 0
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {dailyStats.profitLossPercent >= 0 ? '+' : ''}
              {dailyStats.profitLossPercent.toFixed(2)}%
            </p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded">
            <p className="text-xs text-gray-500 dark:text-gray-400">Pips Won</p>
            <p className="text-xl text-green-600 dark:text-green-400">
              +{dailyStats.pipsWon.toFixed(1)}
            </p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded">
            <p className="text-xs text-gray-500 dark:text-gray-400">Pips Lost</p>
            <p className="text-xl text-red-600 dark:text-red-400">
              -{dailyStats.pipsLost.toFixed(1)}
            </p>
          </div>
        </div>

        {/* Risk Usage Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600 dark:text-gray-400">Daily Loss Used</span>
            <span
              className={`${
                Math.abs(dailyStats.profitLossPercent) >= settings.maxDailyLoss * 0.8
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-gray-900 dark:text-white'
              }`}
            >
              {Math.abs(dailyStats.profitLossPercent).toFixed(2)}% /{' '}
              {settings.maxDailyLoss}%
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                Math.abs(dailyStats.profitLossPercent) >= settings.maxDailyLoss
                  ? 'bg-red-500'
                  : Math.abs(dailyStats.profitLossPercent) >=
                    settings.maxDailyLoss * 0.8
                  ? 'bg-yellow-500'
                  : 'bg-green-500'
              }`}
              style={{
                width: `${Math.min(
                  (Math.abs(dailyStats.profitLossPercent) / settings.maxDailyLoss) *
                    100,
                  100
                )}%`,
              }}
            />
          </div>
        </div>

        {dailyStats.lastStopLossTime && settings.enableCooldown && (
          <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded flex items-start gap-2">
            <Clock className="size-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-yellow-900 dark:text-yellow-100">
                Cooldown active after stop loss
              </p>
              <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                Last SL: {new Date(dailyStats.lastStopLossTime).toLocaleTimeString()}
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
