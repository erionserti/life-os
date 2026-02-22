'use client';

import { useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { WidgetMeta } from '@/types/widget';

interface WidgetCardProps {
  meta: WidgetMeta;
  children: ReactNode;
}

export function WidgetCard({ meta, children }: WidgetCardProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="glass-card flex h-full flex-col overflow-hidden rounded-2xl">
      {/* Header — drag handle */}
      <div className="widget-drag-handle flex cursor-grab items-center justify-between border-b border-border-subtle px-4 py-2 active:cursor-grabbing">
        <div className="flex items-center gap-2">
          <span className="text-base">{meta.icon}</span>
          <span className="text-sm font-medium text-text-secondary">{meta.name}</span>
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded p-0.5 text-text-muted hover:bg-surface-hover hover:text-text-primary"
          aria-label={collapsed ? 'Expand widget' : 'Collapse widget'}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className={clsx('transition-transform', collapsed && 'rotate-180')}
          >
            <path d="M3 5.5l4 4 4-4" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className={clsx('flex-1 overflow-auto p-4', collapsed && 'hidden')}>
        {children}
      </div>
    </div>
  );
}
