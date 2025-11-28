/**
 * PipCore Trading System - Risk Control Engine
 * Enforces all risk management rules
 */

export interface RiskSettings {
  maxRiskPerTrade: number; // Percentage (0.5% - 2%)
  maxDailyLoss: number; // Percentage (3% - 6%)
  maxOpenTrades: number; // Number of concurrent positions
  enableCooldown: boolean; // Mandatory cooldown after SL hit
  cooldownMinutes: number; // Cooldown duration
  enableRevengeProtection: boolean; // Block revenge trading
  equityProtectionPercent: number; // Auto shutdown threshold
}

export interface DailyStats {
  tradesExecuted: number;
  pipsWon: number;
  pipsLost: number;
  profitLoss: number;
  profitLossPercent: number;
  lastStopLossTime?: Date;
  consecutiveLosses: number;
}

export class RiskEngine {
  private settings: RiskSettings;
  private dailyStats: DailyStats;
  private lastTradeTime?: Date;

  constructor(settings: RiskSettings) {
    this.settings = settings;
    this.dailyStats = this.initDailyStats();
  }

  private initDailyStats(): DailyStats {
    return {
      tradesExecuted: 0,
      pipsWon: 0,
      pipsLost: 0,
      profitLoss: 0,
      profitLossPercent: 0,
      consecutiveLosses: 0,
    };
  }

  /**
   * Validate if a new trade can be placed
   */
  validateNewTrade(
    riskPercent: number,
    accountBalance: number,
    openPositions: number
  ): { allowed: boolean; reason?: string; warning?: string } {
    // Check daily loss limit
    if (Math.abs(this.dailyStats.profitLossPercent) >= this.settings.maxDailyLoss) {
      return {
        allowed: false,
        reason: `Daily loss limit reached (${this.settings.maxDailyLoss}%). Trading blocked until tomorrow.`,
      };
    }

    // Check max open trades
    if (openPositions >= this.settings.maxOpenTrades) {
      return {
        allowed: false,
        reason: `Maximum ${this.settings.maxOpenTrades} open trades allowed. Close a position first.`,
      };
    }

    // Check risk per trade
    if (riskPercent > this.settings.maxRiskPerTrade) {
      return {
        allowed: false,
        reason: `Risk ${riskPercent.toFixed(2)}% exceeds maximum ${this.settings.maxRiskPerTrade}% per trade.`,
      };
    }

    // Check cooldown after stop loss
    if (this.settings.enableCooldown && this.dailyStats.lastStopLossTime) {
      const cooldownEndTime = new Date(
        this.dailyStats.lastStopLossTime.getTime() +
          this.settings.cooldownMinutes * 60000
      );
      
      if (new Date() < cooldownEndTime) {
        const remainingMinutes = Math.ceil(
          (cooldownEndTime.getTime() - Date.now()) / 60000
        );
        return {
          allowed: false,
          reason: `Cooldown active. Wait ${remainingMinutes} more minute(s) after stop loss hit.`,
        };
      }
    }

    // Revenge trading protection
    if (this.settings.enableRevengeProtection && this.dailyStats.consecutiveLosses >= 2) {
      const timeSinceLastTrade = this.lastTradeTime
        ? Date.now() - this.lastTradeTime.getTime()
        : Infinity;
      
      if (timeSinceLastTrade < 300000) { // 5 minutes
        return {
          allowed: true,
          warning: `⚠️ Warning: ${this.dailyStats.consecutiveLosses} consecutive losses detected. Consider taking a break.`,
        };
      }
    }

    // Equity protection warning
    const remainingEquity = 100 + this.dailyStats.profitLossPercent;
    if (remainingEquity <= this.settings.equityProtectionPercent) {
      return {
        allowed: false,
        reason: `Equity protection triggered at ${this.settings.equityProtectionPercent}%. Account protected.`,
      };
    }

    return { allowed: true };
  }

  /**
   * Record a trade outcome
   */
  recordTrade(pipsPL: number, profitLoss: number, accountBalance: number, hitStopLoss: boolean) {
    this.dailyStats.tradesExecuted++;
    this.dailyStats.profitLoss += profitLoss;
    this.dailyStats.profitLossPercent = (this.dailyStats.profitLoss / accountBalance) * 100;
    
    if (pipsPL > 0) {
      this.dailyStats.pipsWon += pipsPL;
      this.dailyStats.consecutiveLosses = 0;
    } else {
      this.dailyStats.pipsLost += Math.abs(pipsPL);
      this.dailyStats.consecutiveLosses++;
      
      if (hitStopLoss) {
        this.dailyStats.lastStopLossTime = new Date();
      }
    }
    
    this.lastTradeTime = new Date();
  }

  /**
   * Get current daily stats
   */
  getDailyStats(): DailyStats {
    return { ...this.dailyStats };
  }

  /**
   * Reset daily stats (should be called at day start)
   */
  resetDailyStats() {
    this.dailyStats = this.initDailyStats();
  }

  /**
   * Update risk settings
   */
  updateSettings(newSettings: Partial<RiskSettings>) {
    this.settings = { ...this.settings, ...newSettings };
  }

  /**
   * Get current settings
   */
  getSettings(): RiskSettings {
    return { ...this.settings };
  }

  /**
   * Calculate if position sizing is too aggressive
   */
  checkPositionSizing(
    newPositionRisk: number,
    totalOpenRisk: number,
    maxTotalRisk: number = 5
  ): { safe: boolean; warning?: string } {
    const totalRisk = totalOpenRisk + newPositionRisk;
    
    if (totalRisk > maxTotalRisk) {
      return {
        safe: false,
        warning: `Total account risk ${totalRisk.toFixed(1)}% exceeds safe limit of ${maxTotalRisk}%`,
      };
    }
    
    if (totalRisk > maxTotalRisk * 0.8) {
      return {
        safe: true,
        warning: `Total account risk ${totalRisk.toFixed(1)}% is approaching limit`,
      };
    }
    
    return { safe: true };
  }
}

/**
 * Default risk settings for different user modes
 */
export const RISK_PRESETS = {
  beginner: {
    maxRiskPerTrade: 0.5,
    maxDailyLoss: 3,
    maxOpenTrades: 2,
    enableCooldown: true,
    cooldownMinutes: 15,
    enableRevengeProtection: true,
    equityProtectionPercent: 10,
  },
  intermediate: {
    maxRiskPerTrade: 1,
    maxDailyLoss: 5,
    maxOpenTrades: 5,
    enableCooldown: true,
    cooldownMinutes: 10,
    enableRevengeProtection: true,
    equityProtectionPercent: 5,
  },
  advanced: {
    maxRiskPerTrade: 2,
    maxDailyLoss: 6,
    maxOpenTrades: 10,
    enableCooldown: false,
    cooldownMinutes: 5,
    enableRevengeProtection: false,
    equityProtectionPercent: 2,
  },
};
