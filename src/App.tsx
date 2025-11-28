import { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { Dashboard } from "./components/Dashboard";
import { Portfolio } from "./components/Portfolio";
import { Orders } from "./components/Orders";
import { Watchlist } from "./components/Watchlist";
import { Analytics } from "./components/Analytics";
import { Funds } from "./components/Funds";
import { Settings } from "./components/Settings";
import { PipTradingPanel } from "./components/PipTradingPanel";
import { PositionManager } from "./components/PositionManager";
import { PipAnalytics } from "./components/PipAnalytics";
import { PipMarketWatch } from "./components/PipMarketWatch";
import { RiskSettings } from "./components/RiskSettings";
import { TradingTerminal } from "./components/TradingTerminal";
import { Footer } from "./components/Footer";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";
import { RiskEngine, RISK_PRESETS } from "./lib/riskEngine";
import { calculateCurrentPips } from "./lib/pipEngine";

export default function App() {
  const [activeTab, setActiveTab] = useState("trading");
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [language, setLanguage] = useState("en");
  const [positions, setPositions] = useState<any[]>([]);
  const [trades, setTrades] = useState<any[]>([]);
  const [balance, setBalance] = useState(50000);
  const [notifications, setNotifications] = useState<any[]>([]);

  // PipCore specific states
  const [userMode, setUserMode] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [riskEngine, setRiskEngine] = useState<RiskEngine>(() => new RiskEngine(RISK_PRESETS.intermediate));
  const [selectedMarketPair, setSelectedMarketPair] = useState<any>({
    pair: 'EUR/USD',
    bid: 1.08545,
    ask: 1.08565,
    change24h: 0.45,
    volume: 15234000,
    volatility: 'medium',
    session: 'London',
    sentiment: 65,
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  // Update positions with live prices
  useEffect(() => {
    const interval = setInterval(() => {
      setPositions((prev) =>
        prev.map((pos) => ({
          ...pos,
          currentPrice: pos.currentPrice + (Math.random() - 0.5) * 0.0002,
        }))
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const addNotification = (notification: any) => {
    const newNotification = {
      id: Date.now(),
      timestamp: new Date().toLocaleString(),
      ...notification,
    };
    setNotifications((prev) => [newNotification, ...prev]);

    // Show toast notification
    if (notification.type === 'order') {
      toast.success(notification.title, { description: notification.message });
    } else if (notification.type === 'warning') {
      toast.warning(notification.title, { description: notification.message });
    } else if (notification.type === 'error') {
      toast.error(notification.title, { description: notification.message });
    } else {
      toast.info(notification.title, { description: notification.message });
    }
  };

  const handlePlaceOrder = (order: any) => {
    // Validate with risk engine
    const validation = riskEngine.validateNewTrade(
      ((order.stopLossPips * order.pipValue) / balance) * 100,
      balance,
      positions.length
    );

    if (!validation.allowed) {
      addNotification({
        type: 'error',
        title: 'Trade Rejected',
        message: validation.reason,
      });
      return;
    }

    if (validation.warning) {
      addNotification({
        type: 'warning',
        title: 'Risk Warning',
        message: validation.warning,
      });
    }

    const newPosition = {
      ...order,
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString(),
      entryPrice: order.price,
      currentPrice: order.price,
      status: 'open',
    };

    setPositions((prev) => [...prev, newPosition]);

    const newTrade = {
      ...newPosition,
      openedAt: new Date().toISOString(),
    };
    setTrades((prev) => [...prev, newTrade]);

    // Add notification
    addNotification({
      type: 'order',
      title: 'Position Opened',
      message: `${order.type.toUpperCase()} ${order.lotSize} lots of ${order.pair} • SL: ${order.stopLossPips} pips • TP: ${order.takeProfitPips} pips`,
    });

    // Update balance for margin
    const marginRequired = (order.quantity * order.price) / order.leverage;
    setBalance((prev) => prev - marginRequired);
  };

  const handleUpdatePosition = (id: string, updates: any) => {
    setPositions((prev) =>
      prev.map((pos) => (pos.id === id ? { ...pos, ...updates } : pos))
    );

    addNotification({
      type: 'order',
      title: 'Position Updated',
      message: 'Stop loss or take profit modified',
    });
  };

  const handleClosePosition = (id: string, closePercent: number = 100) => {
    const position = positions.find((p) => p.id === id);
    if (!position) return;

    const currentPips = calculateCurrentPips(
      position.entryPrice,
      position.currentPrice,
      position.type
    );
    const profitLoss = currentPips * position.pipValue * (closePercent / 100);

    // Record with risk engine
    riskEngine.recordTrade(
      currentPips,
      profitLoss,
      balance,
      currentPips < 0 && Math.abs(currentPips) >= position.stopLossPips * 0.9
    );

    // Update balance
    const marginReturned = ((position.quantity * position.entryPrice) / position.leverage) * (closePercent / 100);
    setBalance((prev) => prev + marginReturned + profitLoss);

    // Update trades history
    setTrades((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
            ...t,
            closedAt: new Date().toISOString(),
            closePrice: position.currentPrice,
            closePips: currentPips,
            profitLoss,
          }
          : t
      )
    );

    if (closePercent === 100) {
      // Full close
      setPositions((prev) => prev.filter((p) => p.id !== id));

      addNotification({
        type: 'order',
        title: 'Position Closed',
        message: `${position.pair} closed at ${currentPips >= 0 ? '+' : ''}${currentPips.toFixed(1)} pips • P/L: $${profitLoss.toFixed(2)}`,
      });
    } else {
      // Partial close
      const newLotSize = position.lotSize * (1 - closePercent / 100);
      setPositions((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, lotSize: newLotSize }
            : p
        )
      );

      addNotification({
        type: 'order',
        title: 'Partial Close',
        message: `${closePercent}% of ${position.pair} closed • Profit: $${profitLoss.toFixed(2)}`,
      });
    }
  };

  const handleFundTransfer = (
    amount: number,
    type: "add" | "withdraw",
  ) => {
    if (type === "add") {
      setBalance((prev) => prev + amount);
      addNotification({
        type: "fund",
        title: "Funds Added",
        message: `$${amount.toLocaleString()} added to your account`,
      });
    } else {
      setBalance((prev) => prev - amount);
      addNotification({
        type: "fund",
        title: "Funds Withdrawn",
        message: `$${amount.toLocaleString()} withdrawn from your account`,
      });
    }
  };

  const handleUpdateRiskSettings = (newSettings: any) => {
    riskEngine.updateSettings(newSettings);
  };

  const handleChangeUserMode = (mode: 'beginner' | 'intermediate' | 'advanced') => {
    setUserMode(mode);
    setRiskEngine(new RiskEngine(RISK_PRESETS[mode]));
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <Header
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        balance={balance}
        notifications={notifications}
      />

      <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-[72px] z-40">
        <div className="w-full mx-auto px-4">
          <div className="flex space-x-8">
            {[
              "trading",
              "positions",
              "pip-analytics",
              "portfolio",
              "risk-control",
              "funds",
              "settings",
            ].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 border-b-2 transition-colors capitalize ${activeTab === tab
                    ? "border-blue-500 text-blue-600 dark:text-blue-400"
                    : "border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                  }`}
              >
                {tab.replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="w-full mx-auto px-4 py-6">
        {activeTab === "trading" && (
          <TradingTerminal
            onPlaceOrder={handlePlaceOrder}
            positions={positions}
            onClosePosition={handleClosePosition}
            accountBalance={balance}
            isDarkMode={isDarkMode}
          />
        )}
        {activeTab === "positions" && (
          <PositionManager
            positions={positions}
            onUpdatePosition={handleUpdatePosition}
            onClosePosition={handleClosePosition}
          />
        )}
        {activeTab === "pip-analytics" && (
          <PipAnalytics trades={trades} positions={positions} />
        )}
        {activeTab === "portfolio" && (
          <Portfolio positions={positions} balance={balance} />
        )}
        {activeTab === "risk-control" && (
          <RiskSettings
            settings={riskEngine.getSettings()}
            onUpdateSettings={handleUpdateRiskSettings}
            dailyStats={riskEngine.getDailyStats()}
            userMode={userMode}
            onChangeMode={handleChangeUserMode}
          />
        )}
        {activeTab === "funds" && (
          <Funds
            balance={balance}
            onFundTransfer={handleFundTransfer}
          />
        )}
        {activeTab === "settings" && (
          <Settings
            isDarkMode={isDarkMode}
            setIsDarkMode={setIsDarkMode}
            language={language}
            setLanguage={setLanguage}
          />
        )}
      </main>

      <Toaster richColors position="top-right" />
      <Footer />
    </div>
  );
}
