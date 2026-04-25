import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

export const Loading = ({ className, fullScreen = false, text = "Đang tải..." }) => {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        {text && <p className="mt-4 text-sm font-medium text-slate-600">{text}</p>}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col items-center justify-center p-8", className)}>
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      {text && <p className="mt-4 text-sm font-medium text-slate-600">{text}</p>}
    </div>
  );
};
