/**
 * PipCore Trading System - Pip & Margin Calculation Engine
 * Core Rule: Pip value MUST always equal 0.1% of position value
 */

export interface PipCalculation {
  pipValue: number;
  positionValue: number;
  requiredMargin: number;
  riskAmount: number;
  rewardAmount: number;
  riskToReward: number;
  riskPercent: number;
  rewardPercent: number;
}

export interface TradeParams {
  pair: string;
  currentPrice: number;
  lotSize: number;
  leverage: number;
  accountBalance: number;
  stopLossPips: number;
  takeProfitPips: number;
  orderType: 'buy' | 'sell';
}

/**
 * Calculate position value based on lot size and current price
 * Standard lot = 100,000 units
 */
export function calculatePositionValue(lotSize: number, price: number): number {
  const UNITS_PER_LOT = 100000;
  return lotSize * UNITS_PER_LOT * price;
}

/**
 * Core Rule: Calculate pip value as 0.1% of position value
 * This is enforced regardless of pair, order type, or market conditions
 */
export function calculatePipValue(positionValue: number): number {
  return positionValue * 0.001; // 0.1% of position value
}

/**
 * Calculate required margin based on leverage
 */
export function calculateRequiredMargin(positionValue: number, leverage: number): number {
  return positionValue / leverage;
}

/**
 * Calculate pip movement in currency for a given number of pips
 */
export function calculatePipImpact(pipValue: number, pips: number): number {
  return pipValue * pips;
}

/**
 * Complete pip calculation for a trade
 */
export function calculateTradePips(params: TradeParams): PipCalculation {
  const positionValue = calculatePositionValue(params.lotSize, params.currentPrice);
  const pipValue = calculatePipValue(positionValue);
  const requiredMargin = calculateRequiredMargin(positionValue, params.leverage);
  
  // Calculate risk (stop loss)
  const riskAmount = calculatePipImpact(pipValue, params.stopLossPips);
  const riskPercent = (riskAmount / params.accountBalance) * 100;
  
  // Calculate reward (take profit)
  const rewardAmount = calculatePipImpact(pipValue, params.takeProfitPips);
  const rewardPercent = (rewardAmount / params.accountBalance) * 100;
  
  // Risk to reward ratio
  const riskToReward = params.takeProfitPips / params.stopLossPips;
  
  return {
    pipValue,
    positionValue,
    requiredMargin,
    riskAmount,
    rewardAmount,
    riskToReward,
    riskPercent,
    rewardPercent,
  };
}

/**
 * Calculate current P/L in pips for an open position
 */
export function calculateCurrentPips(
  entryPrice: number,
  currentPrice: number,
  orderType: 'buy' | 'sell'
): number {
  const pipSize = 0.0001; // For most forex pairs
  
  if (orderType === 'buy') {
    return (currentPrice - entryPrice) / pipSize;
  } else {
    return (entryPrice - currentPrice) / pipSize;
  }
}

/**
 * Calculate spread in pips
 */
export function calculateSpreadPips(bid: number, ask: number): number {
  const pipSize = 0.0001;
  return (ask - bid) / pipSize;
}

/**
 * Validate if trade meets risk requirements
 */
export function validateTradeRisk(
  riskPercent: number,
  maxRiskPerTrade: number,
  accountBalance: number,
  dailyLossPercent: number,
  maxDailyLoss: number
): { valid: boolean; reason?: string } {
  if (riskPercent > maxRiskPerTrade) {
    return {
      valid: false,
      reason: `Risk ${riskPercent.toFixed(2)}% exceeds max risk per trade ${maxRiskPerTrade}%`,
    };
  }
  
  if (dailyLossPercent >= maxDailyLoss) {
    return {
      valid: false,
      reason: `Daily loss limit ${maxDailyLoss}% reached. Trading blocked.`,
    };
  }
  
  return { valid: true };
}

/**
 * Calculate suggested lot size based on risk percentage
 */
export function calculateSuggestedLotSize(
  accountBalance: number,
  riskPercent: number,
  stopLossPips: number,
  currentPrice: number,
  leverage: number
): number {
  // Risk amount in currency
  const riskAmount = accountBalance * (riskPercent / 100);
  
  // Calculate pip value needed
  const requiredPipValue = riskAmount / stopLossPips;
  
  // Since pip value = 0.1% of position value
  // requiredPipValue = positionValue * 0.001
  // positionValue = requiredPipValue / 0.001
  const positionValue = requiredPipValue / 0.001;
  
  // Calculate lot size
  const UNITS_PER_LOT = 100000;
  const lotSize = positionValue / (UNITS_PER_LOT * currentPrice);
  
  return Math.max(0.01, Math.round(lotSize * 100) / 100); // Minimum 0.01 lots
}

/**
 * Get pip precision for different pairs
 */
export function getPipPrecision(pair: string): number {
  // JPY pairs use 0.01 as pip
  if (pair.includes('JPY')) {
    return 0.01;
  }
  // Most other pairs use 0.0001
  return 0.0001;
}

/**
 * Format pips for display
 */
export function formatPips(pips: number): string {
  const sign = pips >= 0 ? '+' : '';
  return `${sign}${pips.toFixed(1)} pips`;
}

/**
 * Calculate partial close impact
 */
export function calculatePartialClose(
  currentPips: number,
  pipValue: number,
  closePercent: number,
  lotSize: number
): {
  closedPips: number;
  closedProfit: number;
  remainingLotSize: number;
  remainingPipValue: number;
} {
  const closedLotSize = lotSize * (closePercent / 100);
  const remainingLotSize = lotSize - closedLotSize;
  
  const closedProfit = currentPips * pipValue * (closePercent / 100);
  const remainingPipValue = pipValue * (1 - closePercent / 100);
  
  return {
    closedPips: currentPips,
    closedProfit,
    remainingLotSize,
    remainingPipValue,
  };
}
