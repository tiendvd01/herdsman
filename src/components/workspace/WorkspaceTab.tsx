import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { interfaceTransition } from '@/lib/interfaceMotion';
import { cn } from '@/lib/utils';

type WorkspaceTabProps = ComponentPropsWithoutRef<'div'> & {
  selected: boolean;
  animateSelection?: boolean;
};

const selectedStyle = 'border-border bg-muted';

export function WorkspaceTab({ selected, animateSelection, className, children, ...props }: WorkspaceTabProps) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center rounded-workspace-tab border border-transparent pr-0.5 transition-colors motion-reduce:transition-none hover:bg-muted',
        className,
        animateSelection && '[&>button]:relative',
        selected && !animateSelection && selectedStyle,
      )}
      {...props}
    >
      {selected && animateSelection && (
        <motion.span
          aria-hidden="true"
          layoutId="selected-session"
          initial={false}
          transition={interfaceTransition(false)}
          className={cn('pointer-events-none absolute -inset-px rounded-workspace-tab border', selectedStyle)}
        />
      )}
      {children}
    </div>
  );
}

export const WorkspaceTabTrigger = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, ...props }, ref) => (
    <Button
      ref={ref}
      variant={props['aria-selected'] ? 'ghost' : 'muted'}
      size="xs"
      role="tab"
      className={cn('max-w-[240px] justify-start gap-1.5 px-2 hover:bg-transparent focus-visible:ring-inset focus-visible:ring-offset-0 touch-none select-none', className)}
      {...props}
    />
  ),
);
WorkspaceTabTrigger.displayName = 'WorkspaceTabTrigger';

export function WorkspaceTabClose({ className, ...props }: ButtonProps) {
  return (
    <Button
      variant="muted"
      size="icon-sm"
      data-close-tab
      className={cn('size-6 hover:bg-transparent focus-visible:ring-inset focus-visible:ring-offset-0', className)}
      {...props}
    >
      <X />
    </Button>
  );
}
