import { Card, CardContent } from "@/components/ui/card";

export function MetricCard({ label, value, delta }: Readonly<{ label: string; value: string; delta: string }>) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-sm font-medium text-[#646e69]">{label}</p>
        <div className="mt-3 flex items-end justify-between gap-3">
          <p className="font-heading text-3xl font-semibold text-[#1c2321]">{value}</p>
          <span className="rounded-full border border-[#0d5c4d]/15 bg-[#e6f2ef] px-3 py-1 text-xs font-semibold text-[#0d5c4d]">{delta}</span>
        </div>
      </CardContent>
    </Card>
  );
}
