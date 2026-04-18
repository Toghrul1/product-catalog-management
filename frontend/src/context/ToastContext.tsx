import React, { createContext, useContext, useState, ReactNode } from 'react';
import { X, CheckCircle2, AlertCircle, Info, Loader2 } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info' | 'warning' | 'loading';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    if (type !== 'loading') {
      setTimeout(() => removeToast(id), 5000);
    }
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}
      <div style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        zIndex: 9999
      }}>
        {toasts.map((toast) => (
          <div key={toast.id} className="glass animate-fade" style={{
            minWidth: '320px',
            padding: '16px',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
            borderLeft: `4px solid ${
              toast.type === 'success' ? '#10b981' :
              toast.type === 'error' ? '#f43f5e' :
              toast.type === 'warning' ? '#f59e0b' :
              '#38bdf8'
            }`
          }}>
            <div style={{ flexShrink: 0 }}>
              {toast.type === 'success' && <CheckCircle2 color="#10b981" size={20} />}
              {toast.type === 'error' && <AlertCircle color="#f43f5e" size={20} />}
              {toast.type === 'warning' && <AlertCircle color="#f59e0b" size={20} />}
              {toast.type === 'info' && <Info color="#38bdf8" size={20} />}
              {toast.type === 'loading' && <Loader2 className="animate-spin" color="#38bdf8" size={20} />}
            </div>
            <p style={{ flex: 1, color: '#fff', fontSize: '0.9rem', fontWeight: '500' }}>{toast.message}</p>
            <button onClick={() => removeToast(toast.id)} style={{ color: '#64748b' }}>
              <X size={18} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
