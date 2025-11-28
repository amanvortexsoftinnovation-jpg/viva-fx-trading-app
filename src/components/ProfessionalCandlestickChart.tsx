import { useEffect, useState, useRef } from 'react';
import { motion } from 'motion/react';

interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  timestamp: number;
}

interface ProfessionalCandlestickChartProps {
  symbol?: string;
  currentPrice?: number;
  bidPrice?: number;
  askPrice?: number;
  isDarkMode?: boolean;
}

export function ProfessionalCandlestickChart({
  symbol = 'EURUSD',
  currentPrice = 1.21285,
  bidPrice = 1.21278,
  askPrice = 1.21292,
  isDarkMode = true,
}: ProfessionalCandlestickChartProps) {
  const [candles, setCandles] = useState<CandleData[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Calculate pip lines - use proper percentage of current price
  const pipValue = currentPrice * 0.001; // 0.1% of price (1 pip)
  const actualValue = currentPrice; // Green line - actual price
  
  // Thin dotted pip lines very close to actual value
  const pipBuyValue = currentPrice + pipValue; // Orange - just above actual (1 pip up)
  const pipSellValue = currentPrice - pipValue; // Red - just below actual (1 pip down)

  // Generate initial candle data
  useEffect(() => {
    const generateCandles = () => {
      const data: CandleData[] = [];
      const basePrice = currentPrice;
      const now = Date.now();

      // Adjust volatility based on price range - make it more visible
      const volatilityPercent = 0.0015; // Increased to 0.15% for better visibility

      for (let i = 50; i >= 0; i--) {
        const time = new Date(now - i * 5 * 60000); // 5-minute candles
        const volatility = basePrice * volatilityPercent;
        const trend = Math.sin(i / 8) * (basePrice * 0.002);
        const random = (Math.random() - 0.5) * volatility;

        const open = basePrice + trend + random;
        const close = open + (Math.random() - 0.5) * volatility * 1.5;
        const high = Math.max(open, close) + Math.random() * volatility * 0.8;
        const low = Math.min(open, close) - Math.random() * volatility * 0.8;

        data.push({
          time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          open,
          high,
          low,
          close,
          timestamp: time.getTime(),
        });
      }

      return data;
    };

    setCandles(generateCandles());

    // Update candles periodically
    const interval = setInterval(() => {
      setCandles((prev) => {
        if (prev.length === 0) return prev;
        
        const newCandles = [...prev.slice(1)];
        const lastCandle = prev[prev.length - 1];
        const now = new Date();
        const volatility = currentPrice * 0.0015;

        const open = lastCandle.close;
        const close = open + (Math.random() - 0.5) * volatility * 1.5;
        const high = Math.max(open, close) + Math.random() * volatility * 0.8;
        const low = Math.min(open, close) - Math.random() * volatility * 0.8;

        newCandles.push({
          time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          open,
          high,
          low,
          close,
          timestamp: now.getTime(),
        });

        return newCandles;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [currentPrice]);

  // Draw the chart
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current || candles.length === 0) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const dpr = window.devicePixelRatio || 1;
    const rect = container.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    ctx.scale(dpr, dpr);

    const chartWidth = rect.width;
    const chartHeight = rect.height;
    const padding = { top: 20, right: 100, bottom: 40, left: 20 };
    const plotWidth = chartWidth - padding.left - padding.right;
    const plotHeight = chartHeight - padding.top - padding.bottom;

    // Clear canvas with theme-appropriate background
    ctx.fillStyle = isDarkMode ? '#0a0e14' : '#ffffff';
    ctx.fillRect(0, 0, chartWidth, chartHeight);

    // Calculate price range with extra padding for better visibility
    const allPrices = candles.flatMap((c) => [c.high, c.low]);
    const candleMin = Math.min(...allPrices);
    const candleMax = Math.max(...allPrices);
    const candleRange = candleMax - candleMin;
    
    // Add 20% padding to top and bottom
    const minPrice = candleMin - candleRange * 0.2;
    const maxPrice = candleMax + candleRange * 0.2;
    const priceRange = maxPrice - minPrice;

    const priceToY = (price: number) => {
      return padding.top + plotHeight * (1 - (price - minPrice) / priceRange);
    };

    // Draw grid lines
    ctx.strokeStyle = isDarkMode ? '#1a1f2e' : '#e5e7eb';
    ctx.lineWidth = 1;

    // Horizontal grid lines
    for (let i = 0; i <= 10; i++) {
      const y = padding.top + (plotHeight / 10) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(chartWidth - padding.right, y);
      ctx.stroke();
    }

    // Vertical grid lines
    const numVerticalLines = 8;
    for (let i = 0; i <= numVerticalLines; i++) {
      const x = padding.left + (plotWidth / numVerticalLines) * i;
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, chartHeight - padding.bottom);
      ctx.stroke();
    }

    // Calculate candle width with proper spacing
    const totalCandleSpace = plotWidth / candles.length;
    const candleWidth = Math.max(3, totalCandleSpace * 0.7); // At least 3px wide, 70% of available space
    const candleSpacing = totalCandleSpace - candleWidth;

    // Draw candles
    candles.forEach((candle, index) => {
      const x = padding.left + index * totalCandleSpace + candleSpacing / 2;
      const centerX = x + candleWidth / 2;

      const isUp = candle.close >= candle.open;
      const bodyColor = isUp ? '#16a34a' : '#dc2626';
      const wickColor = isUp ? '#16a34a' : '#dc2626';

      const openY = priceToY(candle.open);
      const closeY = priceToY(candle.close);
      const highY = priceToY(candle.high);
      const lowY = priceToY(candle.low);

      // Draw wick (thin line)
      ctx.strokeStyle = wickColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(centerX, highY);
      ctx.lineTo(centerX, lowY);
      ctx.stroke();

      // Draw candle body
      const bodyY = Math.min(openY, closeY);
      const bodyHeight = Math.max(Math.abs(closeY - openY), 1); // At least 1px tall

      // Fill the body
      ctx.fillStyle = bodyColor;
      ctx.fillRect(x, bodyY, candleWidth, bodyHeight);

      // Add border for better definition
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(x, bodyY, candleWidth, bodyHeight);
    });

    // Draw thin dotted pip lines with labels
    const drawThinDottedLine = (price: number, color: string, label: string) => {
      const y = priceToY(price);

      // Draw thin dotted line
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]); // Short dots
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(chartWidth - padding.right, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // Draw label background
      const labelText = label;
      const priceText = price.toFixed(5); // Always show 5 decimal places
      ctx.font = '10px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      const labelWidth = Math.max(ctx.measureText(labelText).width, ctx.measureText(priceText).width) + 8;
      
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(chartWidth - padding.right + 5, y - 20, labelWidth, 34);
      ctx.globalAlpha = 1;

      // Draw text
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.fillText(labelText, chartWidth - padding.right + 9, y - 7);
      ctx.font = 'bold 10px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText(priceText, chartWidth - padding.right + 9, y + 7);
    };

    // Draw actual value line (green, main line)
    const drawActualLine = (price: number) => {
      const y = priceToY(price);

      // Draw green dotted line
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(chartWidth - padding.right, y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw label background
      const labelText = 'Actual Value';
      const priceText = price.toFixed(5); // Always show 5 decimal places
      ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      const labelWidth = Math.max(ctx.measureText(labelText).width, ctx.measureText(priceText).width) + 8;
      
      ctx.fillStyle = '#10b981';
      ctx.fillRect(chartWidth - padding.right + 5, y - 22, labelWidth, 38);

      // Draw text
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.fillText(labelText, chartWidth - padding.right + 9, y - 8);
      ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText(priceText, chartWidth - padding.right + 9, y + 8);
    };

    // Draw pip lines (thin and dotted, very close to actual value)
    drawThinDottedLine(pipBuyValue, '#f97316', 'Pip Buy'); // Orange pip buy line (1 pip above)
    drawThinDottedLine(pipSellValue, '#ef4444', 'Pip Sell'); // Red pip sell line (1 pip below)
    
    // Draw actual value line (main green line)
    drawActualLine(actualValue);

    // Draw price scale on the right
    ctx.fillStyle = isDarkMode ? '#9ca3af' : '#6b7280';
    ctx.font = '10px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'left';

    for (let i = 0; i <= 10; i++) {
      const price = minPrice + (priceRange / 10) * i;
      const y = padding.top + plotHeight * (1 - i / 10);
      const displayPrice = currentPrice < 1 ? price.toFixed(5) : price.toFixed(2);
      
      // Check if overlapping with pip lines
      const overlaps = Math.abs(y - priceToY(actualValue)) < 35 ||
                      Math.abs(y - priceToY(pipBuyValue)) < 20 || 
                      Math.abs(y - priceToY(pipSellValue)) < 20;
      
      if (!overlaps) {
        ctx.fillText(displayPrice, chartWidth - padding.right + 5, y + 4);
      }
    }

    // Draw time scale at the bottom
    ctx.fillStyle = isDarkMode ? '#9ca3af' : '#6b7280';
    ctx.font = '10px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';

    const timeStep = Math.max(1, Math.floor(candles.length / 6));
    for (let i = 0; i < candles.length; i += timeStep) {
      const x = padding.left + i * totalCandleSpace + totalCandleSpace / 2;
      ctx.fillText(candles[i].time, x, chartHeight - padding.bottom + 20);
    }

    // Draw last time
    const lastX = padding.left + (candles.length - 1) * totalCandleSpace + totalCandleSpace / 2;
    ctx.fillText(candles[candles.length - 1].time, lastX, chartHeight - padding.bottom + 20);
  }, [candles, isDarkMode, currentPrice, pipBuyValue, actualValue, pipSellValue]);

  return (
    <div ref={containerRef} className={`relative w-full h-full ${isDarkMode ? 'bg-[#0a0e14]' : 'bg-white'} rounded-lg border ${isDarkMode ? 'border-gray-800' : 'border-gray-200'}`}>
      {/* Symbol Header */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
        <span className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-semibold text-sm`}>{symbol}</span>
        <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>5m</span>
      </div>

      {/* Bid/Ask Badges */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-red-500 text-white px-3 py-1.5 rounded-md shadow-lg text-xs font-semibold"
        >
          Ask {askPrice.toFixed(currentPrice < 1 ? 5 : 2)}
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-green-500 text-white px-3 py-1.5 rounded-md shadow-lg text-xs font-semibold"
        >
          Bid {bidPrice.toFixed(currentPrice < 1 ? 5 : 2)}
        </motion.div>
      </div>

      {/* Canvas */}
      <canvas ref={canvasRef} className="w-full h-full" />

      {/* Legend */}
      <div className="absolute bottom-12 left-3 z-10 flex gap-4 text-xs">
        <div className={`flex items-center gap-1.5 ${isDarkMode ? 'bg-gray-800/90' : 'bg-white/90'} backdrop-blur-sm px-2 py-1 rounded shadow-sm`}>
          <div className="w-3 h-0.5 bg-green-500"></div>
          <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>Actual Value</span>
        </div>
        <div className={`flex items-center gap-1.5 ${isDarkMode ? 'bg-gray-800/90' : 'bg-white/90'} backdrop-blur-sm px-2 py-1 rounded shadow-sm`}>
          <div className="w-3 h-px bg-orange-500"></div>
          <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>Pip Buy</span>
        </div>
        <div className={`flex items-center gap-1.5 ${isDarkMode ? 'bg-gray-800/90' : 'bg-white/90'} backdrop-blur-sm px-2 py-1 rounded shadow-sm`}>
          <div className="w-3 h-px bg-red-500"></div>
          <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>Pip Sell</span>
        </div>
      </div>
    </div>
  );
}
