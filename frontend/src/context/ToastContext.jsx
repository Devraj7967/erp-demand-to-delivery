import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { FiAlertCircle, FiCheckCircle, FiInfo, FiX } from 'react-icons/fi';

const ToastContext = createContext(null);

const toneMap = {
  success: {
    icon: FiCheckCircle,
    classes: 'border-emerald-200/80 bg-emerald-50/95 text-emerald-900'
  },
  error: {
    icon: FiAlertCircle,
    classes: 'border-rose-200/80 bg-rose-50/95 text-rose-900'
  },
  warning: {
    icon: FiAlertCircle,
    classes: 'border-amber-200/80 bg-amber-50/95 text-amber-900'
  },
  info: {
    icon: FiInfo,
    classes: 'border-sky-200/80 bg-sky-50/95 text-sky-900'
  }
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    ({ title = 'ERP Update', message, tone = 'info', duration = 4200 }) => {
      if (!message) {
        return;
      }

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const nextToast = { id, title, message, tone };

      setToasts((current) => [...current, nextToast]);

      window.setTimeout(() => {
        dismissToast(id);
      }, duration);
    },
    [dismissToast]
  );

  const value = useMemo(
    () => ({
      notify,
      dismissToast
    }),
    [dismissToast, notify]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex flex-col gap-3 md:left-auto md:right-6 md:top-6 md:bottom-auto md:w-full md:max-w-sm">
        {toasts.map((toast) => {
          const tone = toneMap[toast.tone] || toneMap.info;
          const Icon = tone.icon;

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto animate-[toast-in_220ms_ease-out] rounded-[24px] border px-4 py-4 shadow-[0_28px_60px_-28px_rgba(15,23,42,0.42)] backdrop-blur-xl ${tone.classes}`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-2xl bg-white/70 p-2">
                  <Icon className="text-lg" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{toast.title}</p>
                  <p className="mt-1 text-sm leading-6 opacity-90">{toast.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="inline-flex rounded-xl p-2 text-current/70 transition hover:bg-white/60 hover:text-current"
                >
                  <FiX />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
