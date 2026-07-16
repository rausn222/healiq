import { useState } from "react";
import { useParams, useLocation } from "wouter";
import {
  ArrowLeft, ListChecks, CheckCircle2, XCircle, LayoutDashboard, GitBranch,
  AlertTriangle, ArrowRight, FileEdit,
  TrendingUp,
  IndianRupee,
  Network,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table, TableHeader, TableRow, TableHead, TableBody, TableCell,
} from "@/components/ui/table";
import clsx from "clsx";
import useServiceRequestDetail from "@/controllers/useServiceRequestDetail";
import { ISourcingMatrixEntry, TServiceRequestStatus } from "@/../shared/types/service-requests";
import { typeBadgeClasses, statusBadgeClasses } from "@/constants/service-requests";
import { ServiceRequestTypeName } from "@/../shared/types/service-requests";
import { StatusIcon } from "@/components/Badges";
import { formatDateTime } from "@/utils/paidbible_utils";
import { SrStatusBadge, ApproverChain } from "@/components/sr-detail-components";
import { useSrStore } from "@/helpers/sr-store";

// ── Small helpers ─────────────────────────────────────────────────────────────

function FieldCell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-3 min-w-0 border-b last:border-b-0">
      <span className="w-44 flex-shrink-0 text-sm text-muted-foreground pt-0.5">{label}</span>
      <span className="flex-1 text-sm font-medium text-foreground">{children}</span>
    </div>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
      {children}
    </h2>
  );
}

function _checkTone(status?: string): "pass" | "fail" | "neutral" {
  const s = (status || "").toLowerCase();
  if (["available", "complete", "pass"].includes(s)) return "pass";
  if (["not available", "incomplete", "fail"].includes(s)) return "fail";
  return "neutral";
}

const TONE_STYLES: Record<string, string> = {
  pass: "border-emerald-200 bg-emerald-50/60",
  fail: "border-red-200 bg-red-50/50",
  neutral: "border-amber-200 bg-amber-50/50",
};

const TONE_BADGE: Record<string, string> = {
  pass: "bg-emerald-100 text-emerald-700 border-emerald-300",
  fail: "bg-red-100 text-red-700 border-red-300",
  neutral: "bg-amber-100 text-amber-700 border-amber-300",
};

function ValidationCheckCard({
  icon: Icon, title, subtitle, status, detail, testId, onClick, linkLabel,
}: { icon: any; title: string; subtitle?: string; status?: string; detail?: string; testId: string; onClick?: () => void; linkLabel?: string }) {
  const tone = _checkTone(status);
  const ToneIcon = tone === "pass" ? CheckCircle2 : tone === "fail" ? XCircle : AlertTriangle;
  const clickable = !!onClick;
  return (
    <div
      className={`rounded-xl border shadow-sm px-4 py-3.5 ${TONE_STYLES[tone]} ${clickable ? "cursor-pointer hover:shadow-md hover:brightness-[0.98] transition-all" : ""}`}
      data-testid={testId}
      onClick={onClick}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground min-w-0">
          <Icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <span className="truncate">
            {title}
            {subtitle && <span className="ml-1.5 text-xs font-normal text-muted-foreground">{subtitle}</span>}
          </span>
        </div>
        <ToneIcon className={`h-4 w-4 flex-shrink-0 ${tone === "pass" ? "text-emerald-600" : tone === "fail" ? "text-red-600" : "text-amber-600"}`} />
      </div>
      <Badge variant="secondary" className={`text-xs border ${TONE_BADGE[tone]}`} data-testid={`badge-${testId}`}>
        {status || "—"}
      </Badge>
      {detail && <p className="text-xs text-muted-foreground mt-2 leading-snug">{detail}</p>}
      {clickable && (
        <p className="text-xs text-blue-600 font-medium mt-2 hover:underline" data-testid={`link-${testId}`}>
          {linkLabel || "View details →"}
        </p>
      )}
    </div>
  );
}

// ── Loading skeleton ──────────────────────────────────────────────────────────

function DetailSkeleton() {
  return (
    <div className="max-w-[1100px] mx-auto px-6 py-6 space-y-6">
      <div className="flex items-start gap-4">
        <Skeleton className="w-9 h-9 rounded-md flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-6 w-80" />
        </div>
      </div>
      <Skeleton className="h-10 rounded-xl" />
      <div className="grid grid-cols-2 gap-5">
        <Skeleton className="h-52 rounded-xl" />
        <Skeleton className="h-52 rounded-xl" />
      </div>
      <Skeleton className="h-48 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}

// ── MSTN depot cards ──────────────────────────────────────────────────────────

function MstnDepotSection({ depots }: { depots: { depot_code: string; mstn_percentage: number }[] }) {
  return (
    <div>
      <SectionHeading>MSTN by Depot</SectionHeading>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {depots.map(d => {
          const pass = d.mstn_percentage >= 80;
          return (
            <div
              key={d.depot_code}
              className={clsx(
                "rounded-xl border px-4 py-3 flex flex-col gap-1 shadow-sm",
                pass ? "border-emerald-200 bg-emerald-50/60" : "border-red-200 bg-red-50/50"
              )}
            >
              <span className="text-xs font-mono font-semibold text-foreground">{d.depot_code}</span>
              <span className={clsx("text-xl font-bold tabular-nums", pass ? "text-emerald-600" : "text-red-600")}>
                {d.mstn_percentage}%
              </span>
              <span className={clsx("text-[10px] font-medium flex items-center gap-1", pass ? "text-emerald-600" : "text-red-600")}>
                {pass
                  ? <><CheckCircle2 className="h-3 w-3" /> Met (≥80%)</>
                  : <><XCircle className="h-3 w-3" /> Below threshold</>
                }
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Sourcing matrix comparison ────────────────────────────────────────────────

function SourcingMatrixSection({
  existing, requested, modified, added, removed,
}: {
  existing: ISourcingMatrixEntry[];
  requested: ISourcingMatrixEntry[];
  modified: ISourcingMatrixEntry[];
  added: ISourcingMatrixEntry[];
  removed: ISourcingMatrixEntry[];
}) {
  const modifiedDepotIds = new Set(modified.map(m => m.depot_id));

  const rows = existing.map(ex => ({
    ex,
    req: requested.find(r => r.depot_id === ex.depot_id) ?? ex,
    changed: modifiedDepotIds.has(ex.depot_id),
  }));

  return (
    <div className="space-y-5">
      <SectionHeading>Change Details — Sourcing Matrix</SectionHeading>

      {/* Existing vs Requested comparison */}
      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="py-3 text-xs">Cluster</TableHead>
              <TableHead className="py-3 text-xs">Depot</TableHead>
              <TableHead className="py-3 text-xs">Current Sourcing</TableHead>
              <TableHead className="py-3 text-xs w-6" />
              <TableHead className="py-3 text-xs">Requested Sourcing</TableHead>
              <TableHead className="py-3 text-xs text-center">Mode</TableHead>
              <TableHead className="py-3 text-xs text-center w-24">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ ex, req, changed }) => (
              <TableRow
                key={ex.depot_id}
                className={clsx(changed && "bg-amber-50/60")}
                data-testid={`sourcing-row-${ex.depot_id}`}
              >
                <TableCell className="py-3 text-sm">{ex.cluster_name}</TableCell>
                <TableCell className="py-3 text-sm font-medium">{ex.depot_name}</TableCell>
                <TableCell className="py-3 text-sm text-muted-foreground">{ex.sourcing_depot_name}</TableCell>
                <TableCell className="py-3 text-center">
                  {changed && <ArrowRight className="h-3.5 w-3.5 text-amber-500" />}
                </TableCell>
                <TableCell className={clsx("py-3 text-sm font-medium", changed ? "text-amber-700" : "text-foreground")}>
                  {req.sourcing_depot_name}
                </TableCell>
                <TableCell className="py-3 text-center">
                  {req.is_centralized ? (
                    <Badge className="text-[10px] bg-amber-100 text-amber-700 border border-amber-300">Centralized</Badge>
                  ) : (
                    <Badge className="text-[10px] bg-blue-100 text-blue-700 border border-blue-300">Decentralized</Badge>
                  )}
                </TableCell>
                <TableCell className="py-3 text-center">
                  {changed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600">
                      <AlertTriangle className="h-3.5 w-3.5" /> Modified
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">No change</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {modified.length > 0 && (
        <p className="text-xs text-muted-foreground -mt-2">
          {modified.length} depot{modified.length > 1 ? "s" : ""} will have sourcing changed.
        </p>
      )}

      {/* Added depots */}
      {added.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-emerald-700 uppercase tracking-widest mb-2">Added Depots</p>
          <div className="rounded-xl border border-emerald-200 bg-white shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-emerald-50">
                  <TableHead className="py-2 text-xs text-emerald-700">Cluster</TableHead>
                  <TableHead className="py-2 text-xs text-emerald-700">Depot</TableHead>
                  <TableHead className="py-2 text-xs text-emerald-700">Sourcing Depot</TableHead>
                  <TableHead className="py-2 text-xs text-emerald-700 text-center">Mode</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {added.map(row => (
                  <TableRow key={row.depot_id} className="bg-emerald-50/30">
                    <TableCell className="py-2.5 text-sm">{row.cluster_name}</TableCell>
                    <TableCell className="py-2.5 text-sm font-medium">{row.depot_name}</TableCell>
                    <TableCell className="py-2.5 text-sm text-emerald-700 font-medium">{row.sourcing_depot_name}</TableCell>
                    <TableCell className="py-2.5 text-center">
                      <Badge className="text-[10px] bg-emerald-100 text-emerald-700 border border-emerald-300">
                        {row.is_centralized ? "Centralized" : "Decentralized"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Removed depots */}
      {removed.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-red-700 uppercase tracking-widest mb-2">Removed Depots</p>
          <div className="rounded-xl border border-red-200 bg-white shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-red-50">
                  <TableHead className="py-2 text-xs text-red-700">Cluster</TableHead>
                  <TableHead className="py-2 text-xs text-red-700">Depot</TableHead>
                  <TableHead className="py-2 text-xs text-red-700">Sourcing Depot</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {removed.map(row => (
                  <TableRow key={row.depot_id}>
                    <TableCell className="py-2.5 text-sm line-through text-red-600">{row.cluster_name}</TableCell>
                    <TableCell className="py-2.5 text-sm font-medium line-through text-red-600">{row.depot_name}</TableCell>
                    <TableCell className="py-2.5 text-sm line-through text-red-600">{row.sourcing_depot_name}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function ServiceRequestDetailPage() {
  const { srNumber } = useParams<{ srNumber: string }>();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");
  const { srDetail, isLoading, isError } = useServiceRequestDetail(srNumber ?? "");
  const { requests } = useSrStore();
  const request = requests.find(r => r.id === srNumber);

  // ── Loading ───────────────────────────────────────────────────────────────
  if (isLoading) {
    return <DetailSkeleton />;
  }

  // ── Not found / error ─────────────────────────────────────────────────────
  if (isError || !srDetail) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-4">
        <ListChecks className="h-12 w-12 text-muted-foreground/30" />
        <p className="text-muted-foreground">Service request not found.</p>
        <Button variant="outline" onClick={() => navigate("/service-requests")}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Service Requests
        </Button>
      </div>
    );
  }

  const typeClass =
    typeBadgeClasses[srDetail.request_type as ServiceRequestTypeName] ??
    "bg-muted text-muted-foreground border-border";

  const statusClass =
    statusBadgeClasses[srDetail.sr_status as TServiceRequestStatus] ??
    "bg-muted text-muted-foreground border-border";

  const hasSourcingMatrix =
    srDetail.sourcing_matrix !== null &&
    (srDetail.sourcing_matrix?.existing?.length ?? 0) > 0;

  const approvers = (srDetail.approvers ?? []) as ApproverStepType[];
  const pendingApprovals = approvers.filter(a => a.status === "pending").length;

  // Derive overallStatus: prefer API field, fall back to sr_status mapping
  const overallStatus: "pending" | "approved" | "rejected" =
    srDetail.overall_status ??
    (srDetail.sr_status === "Approved" || srDetail.sr_status === "Completed"
      ? "approved"
      : srDetail.sr_status === "Rejected"
        ? "rejected"
        : "pending");

  return (
    <div className="max-w-[1100px] mx-auto px-6 py-6">

      {/* ── Page header ───────────────────────────────────────────────────── */}
      <div className="flex items-start gap-4 mb-6">
        <Button
          variant="ghost" size="icon"
          onClick={() => navigate("/service-requests")}
          data-testid="button-back-to-requests"
          className="mt-0.5 flex-shrink-0"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-xs font-mono font-semibold text-slate-400">{srDetail.sr_number}</span>
            {srDetail.request_type && (
              <span className={clsx(
                "inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border",
                typeClass
              )}>
                <FileEdit className="h-3 w-3" />
                {srDetail.request_type}
              </span>
            )}
          </div>
          <h1 className="text-xl font-bold">
            {srDetail.basepack_name || srDetail.basepack_code || "—"}
            {srDetail.cbu_code && (
              <span className="ml-2 text-sm font-mono text-muted-foreground font-normal">
                {srDetail.cbu_code}
              </span>
            )}
          </h1>
        </div>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────── */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between mb-6">
          <TabsList className="justify-start bg-muted/50 p-1">
            <TabsTrigger value="overview" className="gap-2" data-testid="tab-overview">
              <LayoutDashboard className="h-4 w-4" /> Overview
            </TabsTrigger>
            <TabsTrigger value="approval" className="gap-2" data-testid="tab-approval">
              <GitBranch className="h-4 w-4" /> Approval Chain
              {pendingApprovals > 0 && (
                <span className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full bg-amber-500 text-white text-[10px] font-bold">
                  {pendingApprovals}
                </span>
              )}
            </TabsTrigger>
          </TabsList>
          <SrStatusBadge status={overallStatus} />
        </div>

        {/* ── Overview tab ──────────────────────────────────────────────── */}
        <TabsContent value="overview" className="space-y-6">
          {/* Approval progress summary */}
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              Request Summary
            </h2>
            <span className="flex items-center gap-2.5">
              <span className="text-sm text-muted-foreground" data-testid="text-approval-progress">
                {0}/{4} approved
              </span>
              <div className="w-28 h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] rounded-full transition-all"
                  style={{ width: `${0}%` }}
                />
              </div>
            </span>
          </div>


          {/* Validation checks (snapshotted from Network Visibility at raise time) */}
          {request?.validationSummary && (() => {
            const demandByCbu = request.validationSummary.demandVisibility.byCbu;
            const hasMultiCbuDemand = Array.isArray(demandByCbu) && demandByCbu.length > 0;
            return (
              <div className="space-y-4">
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                  Validation Checks
                </h2>

                {/* Demand Visibility — condensed monthly table, one row per CBU sharing this basepack */}
                <div>
                  <h3 className="text-[11px] font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5" />
                    Demand Visibility{hasMultiCbuDemand && demandByCbu!.length > 1 ? ` (${demandByCbu!.length} CBUs)` : ""}
                  </h3>
                  {hasMultiCbuDemand ? (
                    <DemandVisibilityTable rows={demandByCbu!} />
                  ) : (
                    <div className="grid grid-cols-4 gap-4">
                      <ValidationCheckCard
                        icon={TrendingUp}
                        title="Demand Visibility"
                        status={request.validationSummary.demandVisibility.status}
                        detail={
                          request.validationSummary.demandVisibility.totalUnits
                            ? `${request.validationSummary.demandVisibility.totalUnits.toLocaleString("en-IN")} units · ${request.validationSummary.demandVisibility.mocMonths ?? 0} mo MOC`
                            : undefined
                        }
                        testId="check-demand-visibility"
                      />
                    </div>
                  )}
                </div>

                {/* Sourcing / Price / MSTN — CBU-level checks tied to this SR's own CBU */}
                <div className="grid grid-cols-4 gap-4">
                  <ValidationCheckCard
                    icon={Network}
                    title="Sourcing Matrix Check"
                    status={request.validationSummary.sourcingMatrixCheck.status}
                    detail={request.validationSummary.sourcingMatrixCheck.details}
                    testId="check-sourcing-matrix"
                    onClick={primaryCbuEntry ? () => navigate(`/edit/${primaryCbuEntry.id}?tab=sourcing`) : undefined}
                    linkLabel="View sourcing matrix →"
                  />
                  <ValidationCheckCard
                    icon={IndianRupee}
                    title="Price Check"
                    status={request.validationSummary.priceCheck.status}
                    detail={request.validationSummary.priceCheck.details}
                    testId="check-price"
                    onClick={primaryCbuEntry ? () => navigate(`/edit/${primaryCbuEntry.id}?tab=pricing`) : undefined}
                    linkLabel="View pricing →"
                  />
                  <ValidationCheckCard
                    icon={ShieldCheck}
                    title="MSTN Check"
                    status={request.validationSummary.mstnCheck.status}
                    detail={`${request.validationSummary.mstnCheck.coverage ?? 0}% coverage (≥ ${request.validationSummary.mstnCheck.threshold ?? 80}% required)`}
                    testId="check-mstn"
                    onClick={bpCode ? () => navigate(`/paid-bible/basepacks/${bpCode}`) : undefined}
                    linkLabel="View basepack details →"
                  />
                </div>
              </div>
            );
          })()}

          {/* Two info cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Left — request meta */}
            <div className="rounded-xl border bg-white shadow-sm px-5 py-4 divide-y divide-border/60">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest pb-3">
                Request Info
              </h3>
              <FieldCell label="SR Number">
                <span className="font-mono text-xs">{srDetail.sr_number}</span>
              </FieldCell>
              <FieldCell label="Request Type">
                <span className={clsx("inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-medium", typeClass)}>
                  {srDetail.request_type}
                </span>
              </FieldCell>
              <FieldCell label="Status">
                <span className={clsx(
                  "inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-semibold",
                  statusClass
                )}>
                  <StatusIcon status={srDetail.sr_status} />
                  {srDetail.sr_status}
                </span>
              </FieldCell>
              <FieldCell label="Raised By">{srDetail.raised_by || "—"}</FieldCell>
              <FieldCell label="Created On">
                {srDetail.created_on ? formatDateTime(srDetail.created_on) : "—"}
              </FieldCell>
              <FieldCell label="Pending With">{srDetail.pending_with || "—"}</FieldCell>
              {srDetail.sourcing_mode && (
                <FieldCell label="Sourcing Mode">
                  <Badge className={clsx(
                    "text-xs border",
                    srDetail.sourcing_mode === "centralized"
                      ? "bg-amber-100 text-amber-700 border-amber-300"
                      : "bg-blue-100 text-blue-700 border-blue-300"
                  )}>
                    {srDetail.sourcing_mode === "centralized" ? "Centralized" : "Decentralized"}
                  </Badge>
                </FieldCell>
              )}
            </div>

            {/* Right — item info */}
            <div className="rounded-xl border bg-white shadow-sm px-5 py-4 divide-y divide-border/60">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest pb-3">
                Item Info
              </h3>
              <FieldCell label="Basepack Code">
                <span className="font-mono">{srDetail.basepack_code || "—"}</span>
              </FieldCell>
              <FieldCell label="Basepack Name">{srDetail.basepack_name || "—"}</FieldCell>
              {srDetail.cbu_code && (
                <FieldCell label="CBU Code">
                  <span className="font-mono">{srDetail.cbu_code}</span>
                </FieldCell>
              )}
              <FieldCell label="Brand">{srDetail.brand || "—"}</FieldCell>
              <FieldCell label="Business Group">
                {srDetail.bg_short_description || srDetail.business_group || "—"}
              </FieldCell>
            </div>
          </div>

          {/* Business Justification */}
          {srDetail.business_justification && (
            <div className="rounded-xl border bg-white shadow-sm px-5 py-4">
              <SectionHeading>Business Justification</SectionHeading>
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                {srDetail.business_justification}
              </p>
            </div>
          )}

          {/* MSTN by Depot */}
          {(srDetail.mstn_by_depot?.length ?? 0) > 0 && (
            <MstnDepotSection depots={srDetail.mstn_by_depot} />
          )}

          {/* Change Details — Sourcing Matrix */}
          {hasSourcingMatrix && (
            <SourcingMatrixSection
              existing={srDetail.sourcing_matrix!.existing}
              requested={srDetail.sourcing_matrix!.requested}
              modified={srDetail.sourcing_matrix!.modified}
              added={srDetail.sourcing_matrix!.added}
              removed={srDetail.sourcing_matrix!.removed}
            />
          )}

        </TabsContent>

        {/* ── Approval Chain tab ────────────────────────────────────────── */}
        <TabsContent value="approval">
          <div className="rounded-xl border bg-white shadow-sm p-6">
            {approvers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <ListChecks className="h-10 w-10 text-muted-foreground/30" />
                <p className="text-sm text-muted-foreground">No approval chain available for this request.</p>
              </div>
            ) : (
              <ApproverChain
                approvers={approvers}
                requestId={srDetail.sr_number}
                onApprove={(reqId, idx, comment) => approveStep(reqId, idx, comment)}
                onReject={(reqId, idx, reason) => rejectStep(reqId, idx, reason)}
              />
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
