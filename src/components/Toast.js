'use client';

import { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose, duration = 5000 }) {
  useEffect(() => {
    if (!message || !onClose) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [message, onClose, duration]);

  if (!message) return null;

  const bgColors = {
    success: 'bg-emerald-400 text-brutal-black border-brutal-black shadow-[4px_4px_0_0_#000]',
    error: 'bg-red-500 text-white border-brutal-black shadow-[4px_4px_0_0_#000]',
    info: 'bg-brutal-blue text-white border-brutal-black shadow-[4px_4px_0_0_#000]',
  };

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-brutal-black shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-white shrink-0" />,
    info: <Info className="w-5 h-5 text-white shrink-0" />,
  };

  return (
    <div className="fixed top-6 right-6 z-[100] animate-bounce">
      <div
        className={`flex items-center gap-3 px-5 py-3.5 border-3 md:border-4 font-[family-name:var(--font-archivo)] uppercase tracking-wider text-xs md:text-sm font-bold transition-all max-w-[400px] ${
          bgColors[type] || bgColors.success
        }`}
      >
        {icons[type] || icons.success}
        <span className="line-clamp-2">{message}</span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="ml-2 hover:opacity-75 transition-opacity cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
