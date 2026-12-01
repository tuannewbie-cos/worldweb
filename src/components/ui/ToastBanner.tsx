import { useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { useWorldStore } from '@/store/useWorldStore';

export function ToastBanner() {
  const toast = useWorldStore((s) => s.toast);
  const clearToast = useWorldStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      clearToast();
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-48 z-40 flex justify-center px-4 sm:bottom-44">
      <div className="paper-card flex max-w-md items-center gap-2.5 rounded-2xl px-4 py-2.5 text-xs">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFE3CC] text-[#C87544]">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
        <div className="leading-snug">
          <div className="font-semibold text-[#3E3125]">{toast.title}</div>
          {toast.detail && <div className="text-[11px] text-[#766655]">{toast.detail}</div>}
        </div>
      </div>
    </div>
  );
}
