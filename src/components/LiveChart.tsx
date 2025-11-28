// PipCoreTradingView.tsx

import { useEffect, useRef, useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";

declare global {
  interface Window {
    TradingView?: any;
  }
}

type ThemeMode = "dark" | "light";

interface TradingViewChartProps {
  symbol: string;          // e.g. "NSE:NIFTY1!", "FX:EURUSD"
  interval?: string;       // "1", "5", "60", "D" etc.
  theme?: ThemeMode;
  height?: number;
}

/* ──────────────────────────────────────────────────────────────
   LOW-LEVEL TRADINGVIEW ADVANCED CHART WRAPPER
   ────────────────────────────────────────────────────────────── */

export function TradingViewChart({
  symbol,
  interval = "D",
  theme = "dark",
  height = 440,
}: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetId = useRef(`tv-container-${Math.random().toString(36).slice(2)}`);

  useEffect(() => {
    const scriptId = "tradingview-widget-script";

    const loadWidget = () => {
      if (!window.TradingView || !containerRef.current) return;

      // clear previous instance if any
      containerRef.current.innerHTML = "";

      new window.TradingView.widget({
        autosize: true,
        symbol,
        interval,
        timezone: "Asia/Kolkata", // adjust if needed
        theme,
        style: "1", // candlestick
        locale: "en",
        toolbar_bg: "#000",
        container_id: widgetId.current,
        enable_publishing: false,
        allow_symbol_change: false,
        hide_top_toolbar: false,
        hide_legend: false,
        withdateranges: true,
        details: true,
        hotlist: false,
        calendar: false,
        overrides: {
          "paneProperties.background": theme === "dark" ? "#0f1419" : "#ffffff",
          "paneProperties.vertGridProperties.color": "#2a2d31",
          "paneProperties.horzGridProperties.color": "#2a2d31",
          "scalesProperties.textColor": "#9ca3af",
          "mainSeriesProperties.candleStyle.upColor": "#10b981",
          "mainSeriesProperties.candleStyle.downColor": "#ef4444",
          "mainSeriesProperties.candleStyle.borderUpColor": "#10b981",
          "mainSeriesProperties.candleStyle.borderDownColor": "#ef4444",
        },
      });
    };

    const existingScript = document.getElementById(scriptId);

    if (!existingScript) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://s3.tradingview.com/tv.js";
      script.async = true;
      script.onload = loadWidget;
      document.body.appendChild(script);
    } else {
      loadWidget();
    }

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, [symbol, interval, theme]);

  return (
    <div ref={containerRef} className="w-full" style={{ height }}>
      <div id={widgetId.current} style={{ width: "100%", height: "100%" }} />
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   HIGH-LEVEL PANEL: BUY/SELL + PIP + SL/TP
   ────────────────────────────────────────────────────────────── */

interface PipCoreTradingViewProps {
  symbol: string;          // TradingView symbol string
  theme?: ThemeMode;
}

type Side = "BUY" | "SELL" | null;

export function PipCoreTradingView({
  symbol,
  theme = "dark",
}: PipCoreTradingViewProps) {
  // UI state
  const [side, setSide] = useState<Side>(null);
  const [entryPrice, setEntryPrice] = useState<number>(0);
  const [positionValue, setPositionValue] = useState<number>(1000); // in account currency
  const [slPips, setSlPips] = useState<number>(20);
  const [tpPips, setTpPips] = useState<number>(40);

  // pipValue = 0.1% of position value (0.001 decimal)
  const pipValue = positionValue * 0.001;

  const riskAmount = slPips * pipValue;
  const rewardAmount = tpPips * pipValue;
  const rrRatio = riskAmount > 0 ? rewardAmount / riskAmount : 0;

  const handleSideClick = (newSide: Side) => {
    setSide(newSide);
    // In real app, you’d set entryPrice from live price feed.
    // For now we assume user typed the current price into entryPrice input.
  };

  return (
    <Card className="p-4 bg-white dark:bg-[#020617] border-gray-200 dark:border-gray-800 flex flex-col gap-3">
      {/* Top row: symbol + quick info */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Symbol
          </p>
          <p className="font-semibold text-gray-900 dark:text-white">
            {symbol}
          </p>
        </div>

        {/* Entry price */}
        <div className="flex flex-col">
          <label className="text-xs text-gray-500 dark:text-gray-400">
            Entry Price
          </label>
          <input
            type="number"
            step="0.0001"
            value={entryPrice || ""}
            onChange={(e) => setEntryPrice(parseFloat(e.target.value) || 0)}
            className="mt-1 w-32 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 py-1 text-sm text-gray-900 dark:text-gray-100"
            placeholder="Live price"
          />
        </div>

        {/* Position value & pip value */}
        <div className="flex flex-col">
          <label className="text-xs text-gray-500 dark:text-gray-400">
            Position Value
          </label>
          <input
            type="number"
            step="10"
            value={positionValue}
            onChange={(e) => setPositionValue(parseFloat(e.target.value) || 0)}
            className="mt-1 w-32 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 py-1 text-sm text-gray-900 dark:text-gray-100"
          />
          <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
            Pip Value (0.1%):{" "}
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {pipValue.toFixed(2)}
            </span>
          </p>
        </div>

        {/* Side selector & action */}
        <div className="flex items-center gap-2">
          <Button
            onClick={() => handleSideClick("SELL")}
            className={`px-4 py-2 text-xs font-semibold rounded ${
              side === "SELL"
                ? "bg-red-600 text-white"
                : "bg-red-500/10 text-red-500 hover:bg-red-500/20"
            }`}
          >
            SELL
          </Button>
          <Button
            onClick={() => handleSideClick("BUY")}
            className={`px-4 py-2 text-xs font-semibold rounded ${
              side === "BUY"
                ? "bg-green-600 text-white"
                : "bg-green-500/10 text-green-500 hover:bg-green-500/20"
            }`}
          >
            BUY
          </Button>
        </div>
      </div>

      {/* SL/TP & risk */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-gray-200 dark:border-gray-800 pt-3">
        <div className="flex gap-4">
          {/* SL */}
          <div className="flex flex-col">
            <label className="text-xs text-gray-500 dark:text-gray-400">
              Stop Loss (pips)
            </label>
            <input
              type="number"
              step="1"
              value={slPips}
              onChange={(e) => setSlPips(parseFloat(e.target.value) || 0)}
              className="mt-1 w-24 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 py-1 text-sm text-gray-900 dark:text-gray-100"
            />
            <p className="text-[11px] text-red-500 mt-1">
              Risk: -{riskAmount.toFixed(2)}
            </p>
          </div>

          {/* TP */}
          <div className="flex flex-col">
            <label className="text-xs text-gray-500 dark:text-gray-400">
              Take Profit (pips)
            </label>
            <input
              type="number"
              step="1"
              value={tpPips}
              onChange={(e) => setTpPips(parseFloat(e.target.value) || 0)}
              className="mt-1 w-24 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 py-1 text-sm text-gray-900 dark:text-gray-100"
            />
            <p className="text-[11px] text-green-500 mt-1">
              Reward: +{rewardAmount.toFixed(2)}
            </p>
          </div>
        </div>

        {/* RR + current position summary */}
        <div className="flex flex-col text-right">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Risk / Reward
          </p>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {riskAmount > 0 ? `1 : ${rrRatio.toFixed(2)}` : "--"}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
            Position:{" "}
            {side ? (
              <span
                className={`font-semibold ${
                  side === "BUY" ? "text-green-500" : "text-red-500"
                }`}
              >
                {side} @ {entryPrice || "—"}
              </span>
            ) : (
              "No active side selected"
            )}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="mt-3 border-t border-gray-200 dark:border-gray-800 pt-3">
        <TradingViewChart symbol={symbol} theme={theme} />
      </div>
    </Card>
  );
}
