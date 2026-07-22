import { useLocation } from "wouter";
import { CcrLineItem, MappingRecord } from "@shared/types/ccr";
import { Button } from "@/components/ui/button";
import { ChevronLeft, CheckCircle2, XCircle, AlertTriangle, Network, BookOpen, PlusCircle } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TriggerBadge } from "./TriggerBadge";
import { CustomerTypeBadge, ExecutionTypeBadge, MappingStatusBadge, PricingStatusBadge, SlaBadge } from "./CcrStatusBadge";
import { TRIGGER_LABELS } from "@/constants/ccr";

// Placeholder mock — will be replaced when detail-view APIs are provided
const MOCK_MAPPING_RECORDS: MappingRecord[] = [
  {
    cbu: "", basepack: "35131", customerChain: "",
    customerCode: "CC1001", cic: "CIC-MOCK-01", salesOrg: "HL",
    channel: "MT", depot: "DLGH",
    status: "Mapped", sourcingDepot: "DLGH",
    sourcingType: "Decentralized", pricingStatus: "Available",
  },
  {
    cbu: "", basepack: "35131", customerChain: "",
    customerCode: "CC1002", cic: "CIC-MOCK-01", salesOrg: "HL",
    channel: "MT", depot: "CHKH",
    status: "Non-Mapped", sourcingDepot: null,
    sourcingType: "Decentralized", pricingStatus: "Partially Available",
  },
  {
    cbu: "", basepack: "35131", customerChain: "",
    customerCode: "CC1003", cic: "CIC-MOCK-01", salesOrg: "HL",
    channel: "MT", depot: "BNDH",
    status: "Mapped", sourcingDepot: "BNDH",
    sourcingType: "Decentralized", pricingStatus: "Not Available",
  },
];

interface CcrDetailViewProps {
  item: CcrLineItem;
  onBack: () => void;
}

function RulesetFlag({ label, value }: { label: string; value: boolean }) {
  return (
    <div className="flex items-center justify-between py-2 border-b last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={`inline-flex items-center gap-1 text-sm font-semibold ${value ? "text-amber-600" : "text-emerald-600"}`}>
        {value
          ? <><AlertTriangle className="h-3.5 w-3.5" /> Yes</>
          : <><CheckCircle2 className="h-3.5 w-3.5" /> No</>
        }
      </span>
    </div>
  );
}

function TriggerTimeline({ current }: { current: string }) {
  const steps = [
    { key: "first", label: "Production Started" },
    { key: "second", label: "Post FTR Clearance" },
    { key: "third", label: "Stock Movement" },
    { key: "fourth", label: "Inventory Threshold" },
  ];
  const currentIdx = steps.findIndex((s) => s.key === current);

  return (
    <div className="flex items-start w-full">
      {steps.map((step, i) => {
        const done = i <= currentIdx;
        return (
          <div key={step.key} className="flex-1 flex flex-col items-center relative">
            {i > 0 && (
              <div className={`absolute top-[13px] right-1/2 left-0 h-0.5 ${
                i <= currentIdx ? "bg-[#1f36c7]" : "bg-border"
              }`} />
            )}
            {i < steps.length - 1 && (
              <div className={`absolute top-[13px] left-1/2 right-0 h-0.5 ${
                i < currentIdx ? "bg-[#1f36c7]" : "bg-border"
              }`} />
            )}
            <div className={`relative z-10 h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
              done
                ? "bg-[#1f36c7] border-[#1f36c7] text-white"
                : "bg-background border-border text-muted-foreground"
            }`}>
              {i + 1}
            </div>
            <p className={`text-[10px] text-center leading-tight mt-2 px-1 ${
              done ? "text-[#1f36c7] font-semibold" : "text-muted-foreground"
            }`}>
              {step.label}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export function CcrDetailView({ item, onBack }: Readonly<CcrDetailViewProps>) {
  const [, navigate] = useLocation();

  const mappings: MappingRecord[] = MOCK_MAPPING_RECORDS.map((r) => ({
    ...r,
    cbu: item.cbu,
    customerChain: item.customerChain,
  }));

  const approvalReady =
    item.successorDoh !== null &&
    item.predecessorDoh !== null &&
    item.successorDoh > 5 &&
    item.predecessorDoh < 3;

  return (
    <div className="space-y-6">
      {/* ── Breadcrumb ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="gap-1.5 text-muted-foreground hover:text-foreground -ml-2"
        >
          <ChevronLeft className="h-4 w-4" />
          CCR Workspace
        </Button>
      </div>

      {/* ── Header card ────────────────────────────────────────────── */}
      <div className="rounded-xl border overflow-hidden">
        <div className="bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-blue-100 text-xs font-semibold uppercase tracking-wide mb-1">
                CCR — {item.id}
              </p>
              <h2 className="text-white text-xl font-bold">{item.basepakDescription}</h2>
              <p className="text-blue-200 text-sm mt-1 font-mono">
                {item.predecessorCbu} → {item.cbu}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <ExecutionTypeBadge type={item.executionType} />
              <SlaBadge breached={item.slaBreached} agingDays={item.slaAgingDays} />
              <div className="flex items-center gap-1.5 pt-1">
                <button
                  onClick={() => navigate(`/view/${item.cbu}`)}
                  className="flex items-center gap-1 text-blue-200 hover:text-white text-[10px] font-medium transition-colors"
                  data-testid="detail-link-np"
                >
                  <Network className="h-3 w-3" />
                  Network Planner
                </button>
                <span className="text-blue-300/50 text-[10px]">·</span>
                <button
                  onClick={() => navigate(`/basepack-details/${item.basepack}`)}
                  className="flex items-center gap-1 text-blue-200 hover:text-white text-[10px] font-medium transition-colors"
                  data-testid="detail-link-pb"
                >
                  <BookOpen className="h-3 w-3" />
                  Paid Bible
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y border-t bg-muted/20">
          {[
            { label: "Customer Chain", value: item.customerChain },
            { label: "Customer Code", value: item.customerCode },
            { label: "Basepack", value: item.basepack },
            { label: "Change Type", value: item.changeType },
          ].map(({ label, value }) => (
            <div key={label} className="px-4 py-3">
              <p className="text-[10px] uppercase text-muted-foreground font-semibold tracking-wide">{label}</p>
              <p className="text-sm font-medium mt-0.5 truncate">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {/* ── Trigger timeline ───────────────────────────────────────── */}
        <div className="md:col-span-2 rounded-xl border p-5 space-y-4">
          <h3 className="text-sm font-bold">Trigger Timeline</h3>
          <TriggerTimeline current={item.triggerState} />
          {item.triggerState !== "none" && (
            <div className="flex items-center gap-2 pt-2">
              <TriggerBadge state={item.triggerState} color={item.triggerColor} />
              <span className="text-xs text-muted-foreground">
                {TRIGGER_LABELS[item.triggerState]}
              </span>
            </div>
          )}
        </div>

        {/* ── Customer classification ───────────────────────────────── */}
        <div className="rounded-xl border p-5 space-y-3">
          <h3 className="text-sm font-bold">Customer Classification</h3>
          <CustomerTypeBadge coverage={item.customerCoverage} behavior={item.customerBehavior} />
          <div className="space-y-1 pt-2 border-t">
            <p className="text-[10px] uppercase text-muted-foreground font-semibold">DOH Status</p>
            {item.successorDoh !== null && item.predecessorDoh !== null ? (
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Successor DOH</span>
                  <span className={item.successorDoh > 5 ? "text-emerald-700 font-semibold" : "text-muted-foreground"}>
                    {item.successorDoh} days
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Predecessor DOH</span>
                  <span className={item.predecessorDoh < 3 ? "text-red-600 font-semibold" : "text-muted-foreground"}>
                    {item.predecessorDoh} days
                  </span>
                </div>
                <div className={`flex items-center gap-1.5 text-xs font-semibold mt-2 ${approvalReady ? "text-emerald-700" : "text-amber-700"}`}>
                  {approvalReady
                    ? <><CheckCircle2 className="h-3.5 w-3.5" /> Approval threshold met</>
                    : <><XCircle className="h-3.5 w-3.5" /> Approval not yet enabled</>
                  }
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Not yet available</p>
            )}
          </div>
        </div>
      </div>

      {/* ── CCR Ruleset result ──────────────────────────────────────── */}
      <div className="rounded-xl border p-5">
        <h3 className="text-sm font-bold mb-3">CCR Ruleset Evaluation</h3>
        <div className="grid md:grid-cols-2 gap-x-8">
          <div>
            <RulesetFlag label="New CIC Required" value={item.newCicRequired} />
            <RulesetFlag label="Content Update Required" value={item.contentUpdateRequired} />
            <RulesetFlag label="Rundown Required" value={item.rundownRequired} />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-[10px] uppercase text-muted-foreground font-semibold">Execution Type</p>
            <ExecutionTypeBadge type={item.executionType} />
            <p className="text-xs text-muted-foreground">
              {item.executionType === "Auto"
                ? "No CS/CD action required. System will auto-update mapping on SISO."
                : item.executionType === "Semi-Auto"
                ? "CS/CD confirmation required before mapping shift proceeds."
                : "Manual review required. Escalation applies on SLA breach."}
            </p>
          </div>
        </div>
      </div>

      {/* ── Mapping table ───────────────────────────────────────────── */}
      <div className="rounded-xl border overflow-hidden">
        <div className="px-5 py-3.5 border-b bg-muted/30">
          <h3 className="text-sm font-bold">Customer Mapping</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            CBU × CIC × Depot mappings for {item.customerChain}
          </p>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/20">
              {["Customer Code", "CIC", "Depot", "Sourcing Depot", "Sourcing Type", "Status", "Pricing"].map((h) => (
                <TableHead key={h} className="text-xs font-semibold">{h}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {mappings.map((m, i) => (
              <TableRow key={`${m.customerCode}-${m.depot}`} className={i % 2 === 0 ? "bg-background" : "bg-muted/20"}>
                <TableCell className="text-xs font-mono">{m.customerCode}</TableCell>
                <TableCell className="text-xs font-mono">{m.cic}</TableCell>
                <TableCell className="text-xs font-mono">{m.depot}</TableCell>
                <TableCell className="text-xs font-mono">{m.sourcingDepot ?? "—"}</TableCell>
                <TableCell className="text-xs">{m.sourcingType}</TableCell>
                <TableCell><MappingStatusBadge status={m.status} /></TableCell>
                <TableCell><PricingStatusBadge status={m.pricingStatus} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* ── Action footer ───────────────────────────────────────────── */}
      {item.group === "action-required" && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-amber-800">Action Pending</p>
            <p className="text-xs text-amber-700 mt-0.5">
              {item.executionType === "Auto"
                ? "This CCR is eligible for Auto execution. Review and confirm to proceed."
                : "Provide CIC decision and confirm customer alignment to proceed."}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/dashboard?raiseNwChange=${item.cbu}`)}
              className="border-amber-300 text-amber-800 hover:bg-amber-100 gap-1.5"
              data-testid="detail-raise-nw-change"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Raise NW Change
            </Button>
            <Button variant="outline" size="sm" className="border-amber-300 text-amber-800 hover:bg-amber-100">
              Override
            </Button>
            <Button
              size="sm"
              disabled={item.customerCoverage === "National" && !approvalReady}
              className="bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] text-white hover:opacity-90"
            >
              {item.executionType === "Auto" ? "Approve Auto-CCR" : "Submit Decision"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
