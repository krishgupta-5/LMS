'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import Button from './Button';

export interface Alert {
  id: string;
  title?: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error' | 'prompt';
  confirmText?: string;
  onConfirm?: () => void;
  defaultValue?: string;
  placeholder?: string;
  actions?: Array<{
    text: string;
    variant?: 'primary' | 'secondary';
    onClick: (value?: string) => void;
  }>;
  large?: boolean;
}

interface AlertContextType {
  alerts: Alert[];
  showAlert: (alert: Omit<Alert, 'id'>) => Promise<string | void>;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const showAlert = useCallback((alert: Omit<Alert, 'id'>) => {
    return new Promise<string | void>(resolve => {
      const id = Math.random().toString(36).substr(2, 9);

      const handleActionClick = (action: (value?: string) => void, value?: string) => {
        try {
          const result = action(value);
          // If the action returns a value, use that for the promise resolution
          resolve(result !== undefined ? result : value);
        } catch (error) {
          console.error('Action execution error:', error);
          resolve(value);
        } finally {
          removeAlert(id);
        }
      };

      const newAlert = {
        ...alert,
        id,
        confirmText: alert.confirmText || 'OK',
        onConfirm: () => {
          alert.onConfirm?.();
          removeAlert(id);
          resolve();
        },
        actions: alert.actions?.map(action => ({
          ...action,
          onClick: (value?: string) => handleActionClick(action.onClick, value),
        })),
      };

      setAlerts(prev => [...prev, newAlert]);
    });
  }, []);

  const removeAlert = useCallback((id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  }, []);

  return (
    <AlertContext.Provider value={{ alerts, showAlert }}>
      {children}
      <AlertContainer />
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
}

export function AlertContainer() {
  const { alerts } = useAlert();

  if (alerts.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      {alerts.map(alert => (
        <AlertItem key={alert.id} alert={alert} />
      ))}
    </div>
  );
}

function AlertItem({ alert }: { alert: Alert }) {
  const [inputValue, setInputValue] = useState(alert.defaultValue || '');

  const handleActionClick = (action: (value?: string) => void) => {
    const value = alert.type === 'prompt' ? inputValue : undefined;
    action(value);
  };

  return (
    <div
      className={`relative bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl p-6 mx-4 animate-in fade-in zoom-in duration-200 ${
        alert.large ? 'max-w-lg' : 'max-w-md'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`text-2xl ${alert.large ? 'text-3xl' : ''}`}>
          {alert.type === 'success' && '✅'}
          {alert.type === 'error' && '❌'}
          {alert.type === 'warning' && '⚠️'}
          {alert.type === 'info' && 'ℹ️'}
          {alert.type === 'prompt' && '📝'}
          {!alert.type && 'ℹ️'}
        </div>
        <div className="flex-1">
          {alert.title && (
            <h3 className={`font-semibold text-white mb-2 ${alert.large ? 'text-xl' : 'text-lg'}`}>
              {alert.title}
            </h3>
          )}
          <p className={`text-zinc-300 ${alert.large ? 'text-base' : 'text-sm'}`}>
            {alert.message}
          </p>
          {alert.type === 'prompt' && (
            <input
              type="text"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              placeholder={alert.placeholder || 'Enter value...'}
              className={`mt-4 w-full px-3 py-2 bg-zinc-800 border border-zinc-600 rounded-md text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${alert.large ? 'text-base' : 'text-sm'}`}
              autoFocus
            />
          )}
        </div>
      </div>
      <div
        className={`flex ${alert.actions ? 'justify-between' : 'justify-end'} ${alert.large ? 'mt-8' : 'mt-6'} gap-3`}
      >
        {alert.actions?.map((action, index) => (
          <Button
            key={index}
            onClick={() => handleActionClick(action.onClick)}
            variant={action.variant || 'primary'}
            size={alert.large ? 'md' : 'sm'}
            className={action.variant === 'secondary' ? 'min-w-[100px]' : 'min-w-[120px]'}
          >
            {action.text}
          </Button>
        ))}
        {!alert.actions && (
          <Button
            onClick={() => alert.onConfirm?.()}
            variant="primary"
            size={alert.large ? 'md' : 'sm'}
            className="min-w-[80px]"
          >
            {alert.confirmText}
          </Button>
        )}
      </div>
    </div>
  );
}
