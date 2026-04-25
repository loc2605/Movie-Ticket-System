import React from 'react';
import { cn } from '../../utils/cn';
import { Film } from 'lucide-react';

export const EmptyState = ({ 
  icon: Icon = Film, 
  title = "Không có dữ liệu", 
  description, 
  action,
  className 
}) => {
  return (
    <div className={cn("flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-xl border-slate-300 bg-slate-50", className)}>
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
        <Icon className="h-10 w-10" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      {description && (
        <p className="mt-2 text-sm text-slate-500 max-w-sm">{description}</p>
      )}
      {action && (
        <div className="mt-6">
          {action}
        </div>
      )}
    </div>
  );
};
