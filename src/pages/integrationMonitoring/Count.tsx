import { cn } from "@/lib/utils";

export default function Count({
  label,
  value,
  success,
  error,
}: Readonly<{
  label: string;
  value: number;
  success?: boolean;
  error?: boolean;
}>) {
  return (
    <div
      className={cn(
        "rounded-lg border px-4 py-3 text-center",
        success && "bg-emerald-50",
        error && value > 0 && "bg-red-50"
      )}
    >
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}