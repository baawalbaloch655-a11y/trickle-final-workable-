import React from 'react';
import { useToastStore } from '../../store/toastStore';
import { X } from 'lucide-react';

const typeColors = {
  success: 'border-l-green-500',
  info: 'border-l-blue-500',
  warning: 'border-l-amber-500',
  error: 'border-l-red-500',
};

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            flex items-start gap-3 bg-white rounded-lg border border-gray-100
            shadow-sm p-3 w-72 transition-all duration-300 animate-slide-in-right
            border-l-4 flex-shrink-0 ${typeColors[toast.type] || typeColors.info}
          `}
        >
          <span className="text-sm text-gray-800 flex-1">{toast.message}</span>
          <button 
            onClick={() => removeToast(toast.id)} 
            className="text-gray-400 hover:text-gray-600 text-xs shrink-0"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
