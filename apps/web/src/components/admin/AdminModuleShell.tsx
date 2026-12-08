"use client";

import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import { EmptyMessage } from "@openai/apps-sdk-ui/components/EmptyMessage";

export function AdminModuleShell({
  title,
  phase,
  description,
}: {
  title: string;
  phase: string;
  description: string;
}) {
  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        <Badge color="secondary">{phase}</Badge>
      </header>
      <EmptyMessage>
        <EmptyMessage.Title>Modul {title} siap diintegrasikan</EmptyMessage.Title>
        <EmptyMessage.Description>{description}</EmptyMessage.Description>
      </EmptyMessage>
    </div>
  );
}
