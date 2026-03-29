import { X, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastProps {
  toast: ToastMessage;
  onClose: (id: string) => void;
}

export const Toast = ({ toast, onClose }: ToastProps) => {
  const icons = {
    error: <AlertCircle className="w-5 h-5" />,
    success: <CheckCircle className="w-5 h-5" />,
    info: <Info className="w-5 h-5" />,
  };

  const colors = {
    error: 'from-red-500/20 to-red-600/20 border-red-500/30 text-red-400',
    success: 'from-green-500/20 to-green-600/20 border-green-500/30 text-green-400',
    info: 'from-blue-500/20 to-blue-600/20 border-blue-500/30 text-blue-400',
  };

  return (
    <div
      className={`backdrop-blur-xl bg-gradient-to-r ${colors[toast.type]} border rounded-2xl p-4 shadow-2xl animate-slide-in-right flex items-start gap-3 min-w-[320px] max-w-md`}
    >
      <div className="flex-shrink-0 mt-0.5">{icons[toast.type]}</div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-white">{toast.message}</p>
        {toast.details && (
          <p className="text-sm text-gray-400 mt-1 line-clamp-2">{toast.details}</p>
        )}
      </div>
      <button
        onClick={() => onClose(toast.id)}
        className="flex-shrink-0 text-gray-400 hover:text-white transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

interface ToastContainerProps {
  toasts: ToastMessage[];
  onClose: (id: string) => void;
}

export const ToastContainer = ({ toasts, onClose }: ToastContainerProps) => {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onClose={onClose} />
      ))}
    </div>
  );
};
