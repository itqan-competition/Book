import type { LucideIcon } from "lucide-react";

export function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
}) {
  return (
    <div className="ticket-card p-6">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-teal/10 text-teal dark:bg-teal-light/10 dark:text-teal-light">
        <Icon size={19} />
      </div>
      <p className="font-display text-2xl font-bold text-teal">{value}</p>
      <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{label}</p>
    </div>
  );
}
