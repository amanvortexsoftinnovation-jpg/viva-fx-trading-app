import { useState } from 'react';
import { motion } from 'motion/react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ArrowUpRight, ArrowDownRight, Info, Zap } from 'lucide-react';
import { toast } from 'sonner';

interface TradingPanelProps {
  selectedPair: string;
  onPlaceOrder: (order: any) => void;
}

export function TradingPanel({ selectedPair, onPlaceOrder }: TradingPanelProps) {
  const [orderType, setOrderType] = useState<'buy' | 'sell'>('buy');
  const [quantity, setQuantity] = useState('1000');
  const [price, setPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  const [productType, setProductType] = useState('CNC');
  const [orderVariety, setOrderVariety] = useState('MARKET');
  const [validity, setValidity] = useState('DAY');

  const currentPrice = (1 + Math.random() * 0.5).toFixed(5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const order = {
      pair: selectedPair,
      type: orderType,
      quantity: parseFloat(quantity),
      price: price ? parseFloat(price) : parseFloat(currentPrice),
      stopLoss: stopLoss ? parseFloat(stopLoss) : null,
      takeProfit: takeProfit ? parseFloat(takeProfit) : null,
      productType,
      orderVariety,
      validity
    };

    onPlaceOrder(order);
    
    toast.success(`${orderType.toUpperCase()} order placed successfully!`, {
      description: `${quantity} units of ${selectedPair} at ${order.price.toFixed(5)} (${productType} - ${orderVariety})`
    });

    // Reset form
    setQuantity('1000');
    setPrice('');
    setStopLoss('');
    setTakeProfit('');
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-900 dark:text-white">Place Order</h3>
        <Button variant="outline" size="sm">
          <Zap className="size-4 mr-1" />
          Quick Order
        </Button>
      </div>
      
      <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-600 dark:text-gray-400">Current Price</span>
          <span className="text-gray-900 dark:text-white">{currentPrice}</span>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{selectedPair}</p>
      </div>

      <Tabs value={orderType} onValueChange={(v) => setOrderType(v as 'buy' | 'sell')} className="mb-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="buy" className="data-[state=active]:bg-green-500 data-[state=active]:text-white">
            <ArrowUpRight className="size-4 mr-2" />
            Buy
          </TabsTrigger>
          <TabsTrigger value="sell" className="data-[state=active]:bg-red-500 data-[state=active]:text-white">
            <ArrowDownRight className="size-4 mr-2" />
            Sell
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="productType">Product Type</Label>
            <Select value={productType} onValueChange={setProductType}>
              <SelectTrigger id="productType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CNC">CNC (Delivery)</SelectItem>
                <SelectItem value="MIS">MIS (Intraday)</SelectItem>
                <SelectItem value="NRML">NRML (Normal)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="orderVariety">Order Type</Label>
            <Select value={orderVariety} onValueChange={setOrderVariety}>
              <SelectTrigger id="orderVariety">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MARKET">Market</SelectItem>
                <SelectItem value="LIMIT">Limit</SelectItem>
                <SelectItem value="SL">Stop Loss</SelectItem>
                <SelectItem value="SL-M">SL-Market</SelectItem>
                <SelectItem value="CO">Cover Order</SelectItem>
                <SelectItem value="AMO">AMO</SelectItem>
                <SelectItem value="GTT">GTT</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="quantity">Quantity (Units)</Label>
          <Input
            id="quantity"
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="1000"
            required
          />
        </div>

        {orderVariety !== 'MARKET' && (
          <div>
            <Label htmlFor="price">
              Limit Price
              {orderVariety === 'LIMIT' && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Input
              id="price"
              type="number"
              step="0.00001"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder={currentPrice}
              required={orderVariety === 'LIMIT'}
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="stopLoss">Stop Loss</Label>
            <Input
              id="stopLoss"
              type="number"
              step="0.00001"
              value={stopLoss}
              onChange={(e) => setStopLoss(e.target.value)}
              placeholder="Optional"
            />
          </div>
          <div>
            <Label htmlFor="takeProfit">Take Profit</Label>
            <Input
              id="takeProfit"
              type="number"
              step="0.00001"
              value={takeProfit}
              onChange={(e) => setTakeProfit(e.target.value)}
              placeholder="Optional"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="validity">Validity</Label>
          <Select value={validity} onValueChange={setValidity}>
            <SelectTrigger id="validity">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DAY">Day</SelectItem>
              <SelectItem value="IOC">IOC (Immediate or Cancel)</SelectItem>
              <SelectItem value="GTT">GTT (Good Till Triggered)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-600 dark:text-gray-400">Order Value:</span>
            <span className="text-gray-900 dark:text-white">
              ${(parseFloat(quantity || '0') * parseFloat(currentPrice)).toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-600 dark:text-gray-400">Commission:</span>
            <span className="text-gray-900 dark:text-white">$2.50</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-600 dark:text-gray-400">Margin Required:</span>
            <span className="text-gray-900 dark:text-white">
              ${productType === 'MIS' 
                ? ((parseFloat(quantity || '0') * parseFloat(currentPrice)) * 0.2).toFixed(2)
                : (parseFloat(quantity || '0') * parseFloat(currentPrice)).toFixed(2)
              }
            </span>
          </div>
        </div>

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            type="submit"
            className={`w-full ${
              orderType === 'buy'
                ? 'bg-green-500 hover:bg-green-600'
                : 'bg-red-500 hover:bg-red-600'
            }`}
          >
            {orderType === 'buy' ? 'Place Buy Order' : 'Place Sell Order'}
          </Button>
        </motion.div>
      </form>

      <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950 rounded-lg flex items-start space-x-2">
        <Info className="size-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-amber-800 dark:text-amber-200">
          {productType === 'MIS' && 'MIS positions will be auto-squared off at 3:20 PM. '}
          {productType === 'CO' && 'Cover orders require a mandatory stop-loss. '}
          {orderVariety === 'GTT' && 'GTT orders remain active for up to 1 year. '}
          Trading involves significant risk.
        </p>
      </div>
    </Card>
  );
}
