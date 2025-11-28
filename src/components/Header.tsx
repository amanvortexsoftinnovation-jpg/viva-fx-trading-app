import { Moon, Sun, TrendingUp, Wallet, Search, Bell } from 'lucide-react';
import { motion } from 'motion/react';
import { Switch } from './ui/switch';
import { UniversalSearch } from './UniversalSearch';
import { useState } from 'react';
import { Badge } from './ui/badge';
import { NotificationCenter } from './NotificationCenter';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface HeaderProps {
  isDarkMode: boolean;
  setIsDarkMode: (value: boolean) => void;
  balance: number;
  notifications: any[];
}

export function Header({ isDarkMode, setIsDarkMode, balance, notifications }: HeaderProps) {
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <motion.header 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800"
    >
      <div className="w-full mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-transparent p-1 rounded-lg">
              <ImageWithFallback 
                src="https://vortexsoftinnovations.in/wp-content/uploads/2025/04/376adad4-7c14-4a35-8b29-590ff3c1e979.png"
                alt="Vortexsoft Innovations"
                className="h-10 w-auto object-contain dark:brightness-0 dark:invert"
              />
            </div>
            <div>
              <h1 className="text-gray-900 dark:text-white font-semibold">VIVA fx trading</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Powered by Vortexsoft Innovations</p>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <button
              onClick={() => setShowSearch(true)}
              className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <Search className="size-4 text-gray-600 dark:text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Search instruments...</span>
              <kbd className="hidden md:inline-flex px-2 py-1 text-xs bg-white dark:bg-gray-900 rounded border border-gray-300 dark:border-gray-700">
                Ctrl K
              </kbd>
            </button>

            <div className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-lg">
              <Wallet className="size-4 text-gray-600 dark:text-gray-400" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Available Balance</p>
                <p className="text-green-600 dark:text-green-400">
                  ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                <Bell className="size-5 text-gray-600 dark:text-gray-400" />
                {unreadCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 size-5 p-0 flex items-center justify-center bg-red-500 text-white text-xs">
                    {unreadCount}
                  </Badge>
                )}
              </button>
              {showNotifications && (
                <NotificationCenter 
                  notifications={notifications}
                  onClose={() => setShowNotifications(false)}
                />
              )}
            </div>

            <div className="flex items-center space-x-2">
              <Sun className="size-4 text-gray-600 dark:text-gray-400" />
              <Switch
                checked={isDarkMode}
                onCheckedChange={setIsDarkMode}
              />
              <Moon className="size-4 text-gray-600 dark:text-gray-400" />
            </div>
          </div>
        </div>
      </div>

      {showSearch && <UniversalSearch onClose={() => setShowSearch(false)} />}
    </motion.header>
  );
}
