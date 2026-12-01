import type { LucideIcon } from "lucide-react";

export function SectionPage({ title, description, icon: Icon }: { title: string; description: string; icon: LucideIcon }) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-navy">{title}</h1>
      <div className="flex flex-col items-center rounded-md border border-dashed border-border bg-secondary px-6 py-16 text-center">
        <Icon className="h-10 w-10 text-primary" />
        <p className="mt-4 max-w-md text-sm text-muted-foreground">{description}</p>
        <p className="mt-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Module in preparation</p>
      </div>
    </div>
  );
}
