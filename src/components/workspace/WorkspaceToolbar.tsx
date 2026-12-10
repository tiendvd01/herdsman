import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/utils';

export function WorkspaceToolbar({ className, ...props }: ComponentPropsWithoutRef<'header'>) {
  return (
    <header
      className={cn('flex h-shell-bar shrink-0 items-center border-b border-border bg-surface px-4', className)}
      {...props}
    />
  );
}
