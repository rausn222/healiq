import {
  CbuDetailSection,
  type PendingSrRef,
} from "@/components/basepack-cbu-sections";
import { IBasepakProfileOverview } from "@/../shared/types/basepack-details";
import { Package, TrendingUp, AlertTriangle, Zap, Tag, AlertCircle  } from "lucide-react";

interface KpiItem {
  icon: JSX.Element;
  label: string;
  value: string;
  sub: string;
  accent: string; // border-left color class
  valueColor: string;
}

function KpiCard({ item }: Readonly<{ item: KpiItem }>) {
  return (
    <div
      className={`flex items-center gap-3.5 bg-white rounded-xl border border-slate-200 px-4 py-3.5 shadow-sm border-l-4 ${item.accent}`}
    >
      <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-slate-50 flex items-center justify-center text-slate-500 border border-slate-100">
        {item.icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide leading-none mb-1">
          {item.label}
        </p>
        <p className={`text-xl font-bold leading-none ${item.valueColor}`}>
          {item.value}
        </p>
        <p className="text-[11px] text-muted-foreground mt-1 leading-none">
          {item.sub}
        </p>
      </div>
    </div>
  );
}

export const OverviewTab = ({
  profile,
  pendingSrs,
}: {
  profile: IBasepakProfileOverview;
  pendingSrs: PendingSrRef[];
}) => {
  const mstnPct = profile.mstnCoverage ?? 0;

  const kpis: KpiItem[] = [
    {
      icon: <Package className="h-4 w-4" />,
      label: "CBU Count",
      value: String(profile.cbuCount),
      sub: "consumer units",
      accent: "border-l-[#1f36c7]",
      valueColor: "text-[#1f36c7]",
    },
    {
      icon: <TrendingUp className="h-4 w-4" />,
      label: "MSTN Coverage",
      value: `${mstnPct}%`,
      sub: mstnPct >= 80 ? "Cleared" : "Not Cleared",
      accent: mstnPct >= 80 ? "border-l-emerald-500" : "border-l-amber-400",
      valueColor: mstnPct >= 80 ? "text-emerald-600" : "text-amber-600",
    },
    {
      icon: <AlertTriangle className="h-4 w-4" />,
      label: "SLOB Risk",
      value: profile.slobRisk ? "Detected" : "None",
      sub: profile.slobRisk ? "requires action" : "no risk detected",
      accent: profile.slobRisk ? "border-l-red-500" : "border-l-emerald-500",
      valueColor: profile.slobRisk ? "text-red-600" : "text-emerald-600",
    },
    {
      icon: <Zap className="h-4 w-4" />,
      label: "Price Trigger",
      value: profile.priceInactiveTrigger ? "Active" : "Clear",
      sub: profile.priceInactiveTrigger ? "price inactive" : "no trigger",
      accent: profile.priceInactiveTrigger
        ? "border-l-amber-400"
        : "border-l-emerald-500",
      valueColor: profile.priceInactiveTrigger
        ? "text-amber-600"
        : "text-emerald-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => (
          <KpiCard key={k.label} item={k} />
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
          <Tag className="h-3.5 w-3.5 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-slate-700">
            Basepack Metadata
          </h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3">
          {[
            { label: "Brand", value: profile.brand },
            { label: "Business Group", value: profile.bg },
            { label: "Sales Category", value: profile.salesCategory },
            { label: "Format", value: profile.format },
            { label: "Network Planner", value: profile.networkPlanner },
            { label: "Derived Status", value: profile.derivedStatus },
          ].map((item, i) => (
            <div
              key={item.label}
              className={`px-5 py-4 ${i % 3 === 2 ? "" : "border-r border-slate-100"} ${i < 3 ? "border-b border-slate-100" : ""}`}
            >
              <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide mb-1">
                {item.label}
              </p>
              <p className="text-sm font-semibold text-slate-800">
                {item.value || "—"}
              </p>
            </div>
          ))}
        </div>
      </div>

      {(profile.slobRisk || profile.priceInactiveTrigger) && (
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Active Triggers</p>
          {profile.priceInactiveTrigger && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3.5">
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center mt-0.5">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-amber-800">Price Inactive Trigger</p>
                <p className="text-xs text-amber-700 mt-0.5 leading-relaxed">
                  MSTN coverage ≥ 80% but price not activated for one or more CBUs. Action: <span className="font-semibold">Network Planner</span>.
                </p>
              </div>
            </div>
          )}
          {profile.slobRisk && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3.5">
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-red-100 flex items-center justify-center mt-0.5">
                <AlertCircle className="h-3.5 w-3.5 text-red-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-red-800">SLOB Risk Detected</p>
                <p className="text-xs text-red-700 mt-0.5 leading-relaxed">
                  Network Transition Complete with predecessor DOH exceeding successor DOH by more than 5 days. Action: <span className="font-semibold">Availability Planner</span>.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CBU Detail — MSTN by Depot + Price Lots */}
      <CbuDetailSection cbus={profile.cbus ?? []} pendingSrs={pendingSrs} />
    </div>
  );
};
