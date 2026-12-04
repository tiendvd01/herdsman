// Reasoning composition adapted from shadcn/ui AI Elements (MIT).
import type { ReactNode } from 'react';
import type { Disclosure } from './ActivityTrace';
import { Brain, ChevronDown } from 'lucide-react';
import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace';

export function Reasoning({ title, children, disclosure, status, defaultOpen = false }: {
  title: string;
  children: ReactNode;
  disclosure?: Disclosure;
  status?: string;
  defaultOpen?: boolean;
}) {
  const open = disclosure?.open ?? defaultOpen;
  return (
    <Trace>
      <details className="group/reasoning" data-slot="trace-collapsible" open={open}>
        <summary className="w-fit cursor-pointer list-none rounded-md focus-visible:ring-2 focus-visible:ring-ring"
          onClick={disclosure && ((event) => {
            event.preventDefault();
            disclosure.onOpenChange(!open);
          })}>
          <TraceLine>
            <TraceIcon><Brain /></TraceIcon>
            <TraceTitle>{title}</TraceTitle>
            {status && <span>{status}</span>}
            <TraceIcon><ChevronDown className="group-open/reasoning:rotate-180" /></TraceIcon>
          </TraceLine>
        </summary>
        <div className="mt-2 break-words border-l border-border pl-3">{children}</div>
      </details>
    </Trace>
  );
}
