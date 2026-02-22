'use client';

import { clsx } from 'clsx';
import { type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className, id, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-text-secondary">
          {label}
        </label>
      )}
      <input
        id={id}
        className={clsx(
          'rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-text-primary',
          'placeholder:text-text-muted',
          'focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent',
          className
        )}
        {...props}
      />
    </div>
  );
}
