import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { Bell, CheckCheck, TrendingUp, DollarSign, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';

interface NotificationCenterProps {
  notifications: any[];
  onClose: () => void;
}

export function NotificationCenter({ notifications, onClose }: NotificationCenterProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'order':
        return <TrendingUp className="size-4 text-blue-500" />;
      case 'fund':
        return <DollarSign className="size-4 text-green-500" />;
      case 'alert':
        return <AlertCircle className="size-4 text-amber-500" />;
      default:
        return <Bell className="size-4 text-gray-500" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="absolute right-0 top-12 w-96 z-50"
    >
      <Card className="max-h-96 overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <h3 className="text-gray-900 dark:text-white">Notifications</h3>
          <Button variant="ghost" size="sm">
            <CheckCheck className="size-4 mr-2" />
            Mark all read
          </Button>
        </div>

        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="size-12 text-gray-400 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No notifications</p>
            </div>
          ) : (
            <AnimatePresence>
              {notifications.map((notification) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850 transition-colors"
                >
                  <div className="flex items-start space-x-3">
                    <div className="mt-1">{getIcon(notification.type)}</div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900 dark:text-white mb-1">
                        {notification.title}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        {notification.timestamp}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
