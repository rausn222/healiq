import { useState } from "react";
import { useLocation } from "wouter";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { UnileverHeader } from "@/components/unilever-header";
import { StatsCards } from "@/components/stats-cards";
import { NetworkTable } from "@/components/network-table";
import { EntryDetailDialog } from "@/components/entry-detail-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, Filter, Search, X, BarChart3, LayoutList, PieChart, LoaderCircle } from "lucide-react";
import { STATUS_FLOW, BG_FLOW, type NetworkEntry, pipelineKeyMap } from "@shared/schema";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

type BgApiInput = {
  business_group: string;
  draft: number;
  active: number;
  price_circular_updated: number;
  production_started: number;
  ftr_approved: number;
  stock_movement_initiated: number;
  nw_complete: number;
  total: number;
};

type StatusMeta = {
  bar: string;
  dot: string;
  card: string;
  label: string;
  text: string;
};


export default function Dashboard() {
  const [, navigate] = useLocation();
  const {
    entries,
    page,
    setPage,
    loadingData,
    stats,
    summary,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    bgFilter,
    setBgFilter,
    showFilters,
    setShowFilters,
    setCbuId,
    cbuIdData,
    dashboardMeta,
  } = useNetworkEntries();

  // const { lifecycleMap } = useLifecycleData();
  const [detailOpen, setDetailOpen] = useState(false);
  const [viewEntry, setViewEntry] = useState<NetworkEntry | null>(null);
  const [activeTab, setActiveTab] = useState<"summary" | "entries">("summary");

  const handleEdit = (entry: NetworkEntry) => {
    navigate(`/edit/${entry.id}`);
  };

  const handleView = (entry: NetworkEntry) => {
    setCbuId(entry.id);
    setViewEntry({
      ...entry,
      cbuCode: cbuIdData.data.cbu_code,
      annexureNumber: cbuIdData.data.annexure_number,
      networkChangeDate: cbuIdData.data.updated_at,
      startDate: cbuIdData.data.created_at,
      endDate: cbuIdData.data.deleted_at,
      copyCbu: cbuIdData.data.copy_from_resource_code,
      basepack: cbuIdData.data.basepack,
      basepackDescription: cbuIdData.data.basepack_description,
      profitCentre: cbuIdData.data.profit_centre,
      salesCategory: cbuIdData.data.sales_category,
      smallC: cbuIdData.data.small_c,
      format: cbuIdData.data.format,
      predecessorCode: cbuIdData.data.predecessor_code,
      successorCode: cbuIdData.data.successor_code,
      headerCode: cbuIdData.data.header_code,
      csdIndexNo: cbuIdData.data.csd_index_no,
      pcAtChannelState: cbuIdData.data.pc_At_Channel,
      ftrImagesLink: cbuIdData.data.ftr_Image,
      caseConfig: cbuIdData.data.case_config,
      ean: cbuIdData.data.ean,
      itf: cbuIdData.data.itf,
      netWeight: cbuIdData.data.net_weight_g,
      grossWeight: cbuIdData.data.gross_weight_g,
      length: cbuIdData.data.length_mm,
      width: cbuIdData.data.width_mm,
      height: cbuIdData.data.height_mm,
      geography: cbuIdData.data.geography,
      depot: cbuIdData.data.depot,
      channel: cbuIdData.data.channel,
      networkStatus: cbuIdData.data.status,
    });
    setDetailOpen(true);
  };

  if (loadingData) {
    return (
      <div className="min-h-screen bg-background">
        <UnileverHeader />
        <main className="max-w-[1200px] mx-auto px-6 py-8">
          <div className="flex items-center justify-center h-screen">
            <LoaderCircle className="animate-spin w-10 h-10 text-blue-500" />
          </div>
        </main>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-background">
      <UnileverHeader />

      <main className="max-w-[1400px] mx-auto px-6 py-6 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap" data-testid="page-header">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-[#1f36c7] to-[#00b0d7] p-2.5 rounded-md">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold" data-testid="text-page-title">Network Visibility</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Central portal for managing network visibility across all categories
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="outline" size="sm" data-testid="button-export">
              <Download className="h-4 w-4 mr-1.5" />
              Export
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "summary" | "entries")}>
          <TabsList className="mb-4">
            <TabsTrigger value="summary" data-testid="tab-summary" className="gap-1.5">
              <PieChart className="h-3.5 w-3.5" />
              Summary
            </TabsTrigger>

            <TabsTrigger value="entries" data-testid="tab-entries" className="gap-1.5">
              <LayoutList className="h-3.5 w-3.5" />
              Network
            </TabsTrigger>
          </TabsList>

          <TabsContent value="entries" className="mt-0 space-y-6">
            {loadingData ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <Card key={i}>
                    <CardContent className="p-5">
                      <Skeleton className="h-4 w-24 mb-2" />
                      <Skeleton className="h-8 w-16" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <StatsCards stats={stats} />
            )}

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                  <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-md">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by CBU code, description, or brand..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="pl-9"
                        data-testid="input-table-search"
                      />
                      {searchQuery && (
                        <button
                          className="absolute right-3 top-1/2 -translate-y-1/2"
                          onClick={() => setSearchQuery("")}
                          data-testid="button-clear-search"
                        >
                          <X className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={showFilters ? "secondary" : "outline"}
                      size="sm"
                      onClick={() => setShowFilters(!showFilters)}
                      data-testid="button-toggle-filters"
                    >
                      <Filter className="h-4 w-4 mr-1.5" />
                      Filters
                    </Button>
                  </div>
                </div>

                {showFilters && (
                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border flex-wrap" data-testid="filters-panel">
                    <div className="flex gap-4">
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Status</label>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                          <SelectTrigger className="w-[160px]" data-testid="select-status-filter">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            {STATUS_FLOW.map(s => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">BG</label>
                        <Select value={bgFilter} onValueChange={setBgFilter}>
                          <SelectTrigger className="w-[160px]" data-testid="select-bg-filter">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All BGs</SelectItem>
                            {BG_FLOW.map(s => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    {statusFilter !== "all" || bgFilter !== "all" ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-5"
                        onClick={() => {
                          setPage(0);
                          setStatusFilter("all");
                          setBgFilter("all");
                        }}
                        data-testid="button-clear-filters"
                      >
                        Clear filters
                      </Button>
                    ) : null}
                  </div>
                )}

                {loadingData ? (
                  <div className="space-y-2">
                    {[1, 2, 3, 4, 5].map(i => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : (
                  <NetworkTable
                    page={page}
                    setPage={setPage}
                    filteredEntries={entries}
                    onView={handleView}
                    onEdit={handleEdit}
                    dashboardMeta={dashboardMeta}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="summary" className="mt-0">
            {(() => {
              const total = summary?.summaryData?.status_pipeline.total_entries;

              /* status metadata */
              type StatusMeta = { bar: string; dot: string; card: string; label: string; text: string };
              const STATUS_META: Record<string, StatusMeta> = {
                "Draft": { bar: "bg-slate-400", dot: "bg-slate-400", card: "border-l-slate-400   bg-slate-50/60", label: "Draft", text: "text-slate-700" },
                "Active": { bar: "bg-green-500", dot: "bg-green-500", card: "border-l-green-500   bg-green-50/60", label: "Active", text: "text-green-700" },
                "Pricing Updated": { bar: "bg-blue-500", dot: "bg-blue-500", card: "border-l-blue-500    bg-blue-50/60", label: "Pricing Updated", text: "text-blue-700" },
                "Production Started": { bar: "bg-amber-500", dot: "bg-amber-500", card: "border-l-amber-500   bg-amber-50/60", label: "Prod. Started", text: "text-amber-700" },
                "FTR Approved": { bar: "bg-cyan-500", dot: "bg-cyan-500", card: "border-l-cyan-500    bg-cyan-50/60", label: "FTR Approved", text: "text-cyan-700" },
                "Stock Movement Initiated": { bar: "bg-violet-500", dot: "bg-violet-500", card: "border-l-violet-500  bg-violet-50/60", label: "Stock Mvmt.", text: "text-violet-700" },
                "Network transition complete": { bar: "bg-emerald-500", dot: "bg-emerald-500", card: "border-l-emerald-500 bg-emerald-50/60", label: "NW Complete", text: "text-emerald-700" },
              };
              const DEFAULT_META: StatusMeta = { bar: "bg-muted", dot: "bg-muted", card: "border-l-border bg-muted/20", label: "—", text: "text-muted-foreground" };

              const byStatus = STATUS_FLOW.map((label) => ({
                status: label,
                meta: STATUS_META[label] ?? DEFAULT_META,
                count: summary?.summaryData?.status_pipeline?.[
                  pipelineKeyMap[label]
                ] ?? 0,
              }));

              const active = summary.summaryData?.status_pipeline.active;
              const complete = summary.summaryData?.status_pipeline.nw_complete;
              const inPipeline = summary.summaryData?.status_pipeline.total_entries - complete; /* everything between Draft and Complete */

              /* pending by assignee — all statuses except "Network transition complete" */

              const pendingAssigneeData = summary.summaryData?.pending_by_assignee ?? [];
              const pendingEntries = entries.filter(e => e.networkStatus !== "Network transition complete");
              const assigneeKeys = Array.from(new Set(summary.summaryData?.pending_by_assignee?.map(e => e.assigned_person_name ?? "Unassigned"))).sort();
              const byAssignee = assigneeKeys
                .map(person => {
                  const rows = summary.summaryData?.pending_by_assignee?.filter(e => (e.assigned_person_name ?? "Unassigned") === person);
                  return {
                    person,
                    pending: rows.length,
                    statusCounts: STATUS_FLOW.filter(s => s !== "Network transition complete").map(s => ({
                      status: s,
                      count: rows.filter(e => e.networkStatus === s).length,
                      meta: STATUS_META[s] ?? DEFAULT_META,
                    })),
                  };
                })
                .sort((a, b) => b.pending - a.pending);
              const maxPending = pendingAssigneeData[0]?.pending ?? 1;
              /* ageing helpers */
              const todayMs = Date.now();
              const ageInDays = (d: string | null | undefined) =>
                d ? Math.floor((todayMs - new Date(d + "T00:00:00").getTime()) / 86_400_000) : 0;

              const pendingByStatus = STATUS_FLOW.filter(s => s !== "Network transition complete").map(s => {
                const rows = pendingEntries.filter(e => e.networkStatus === s);
                const ages = rows.map(e => ageInDays(e.cbuCreatedDate));
                const avgAge = ages.length ? Math.round(ages.reduce((a, b) => a + b, 0) / ages.length) : 0;
                const pipelineValue = summary.summaryData?.status_pipeline?.[pipelineKeyMap[s]] ?? 0;
                return {
                  status: s,
                  meta: STATUS_META[s] ?? DEFAULT_META,
                  count: pipelineValue,
                  avgAge,
                  gt7: ages.filter(a => a > 7 && a <= 30).length,
                  gt30: ages.filter(a => a > 30 && a <= 90).length,
                  gt90: ages.filter(a => a > 90).length,
                };
              });


              function getTotalPendingCount(
                pendingByStatus: { count: number }[]
              ): number {
                return pendingByStatus.reduce(
                  (total, item) => total + item.count,
                  0
                )
              };

              const totalPendingCount = getTotalPendingCount(pendingByStatus);

              const bgKeys = Array.from(new Set(entries.map(e => e.bg ?? "—"))).sort();

              function mapBgApiArrayToUi(
                input: BgApiInput[],
                STATUS_FLOW: string[],
                STATUS_META: Record<string, StatusMeta>
              ) {
                return input.map(row => ({
                  bg: row.business_group,
                  total: row.total,
                  statusCounts: STATUS_FLOW.map(status => ({
                    status,
                    count: row[pipelineKeyMap[status]] ?? 0,
                    meta: STATUS_META[status],
                  })),
                }));
              }
              const byBG = mapBgApiArrayToUi(
                summary.summaryData?.by_business_group ?? [],
                STATUS_FLOW,
                STATUS_META
              );

              return (
                <div className="space-y-5">

                  {/* ── Metric strip ── */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: "Total Entries", value: summary.summaryData?.status_pipeline.total_entries, accent: "from-[#1f36c7] to-[#0d8ecf]", testId: "summary-total" },
                      { label: "Draft", value: summary.summaryData?.status_pipeline.draft, accent: "from-slate-500 to-slate-400", testId: "summary-draft" },
                      { label: "Active", value: summary.summaryData?.status_pipeline.active, accent: "from-green-600 to-green-400", testId: "summary-active" },
                      { label: "NW Complete", value: summary.summaryData?.status_pipeline.nw_complete, accent: "from-emerald-600 to-emerald-400", testId: "summary-complete" },
                    ].map(m => (
                      <div key={m.label} className={`bg-gradient-to-br ${m.accent} rounded-xl p-4 text-white shadow-sm`} data-testid={m.testId}>
                        <p className="text-xs font-medium opacity-75 mb-1">{m.label}</p>
                        <p className="text-3xl font-bold tabular-nums">{m.value}</p>
                        {total > 0 && <p className="text-[10px] opacity-60 mt-1">{Math.round((m.value / total) * 100)}% of total</p>}
                      </div>
                    ))}
                  </div>

                  {/* ── Pipeline bar ── */}
                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Status Pipeline</p>
                      {/* segmented bar */}
                      <div className="flex h-3 rounded-full overflow-hidden gap-px mb-4">
                        {byStatus.map(({ status, count, meta }) =>
                          count > 0 ? (
                            <div
                              key={status}
                              title={`${status}: ${count}`}
                              className={`${meta.bar} transition-all`}
                              style={{ width: `${(count / total) * 100}%` }}
                            />
                          ) : null
                        )}
                      </div>
                      {/* legend */}
                      <div className="flex flex-wrap gap-x-4 gap-y-2">
                        {byStatus.map(({ status, count, meta }) => (
                          <div key={status} className="flex items-center gap-1.5" data-testid={`summary-status-${status}`}>
                            <span className={`h-2 w-2 rounded-full shrink-0 ${meta.dot}`} />
                            <span className="text-xs text-muted-foreground">{status}</span>
                            <span className={`text-xs font-semibold tabular-nums ${meta.text}`}>{count}</span>
                            <span className="text-[10px] text-muted-foreground/50">
                              {total > 0 ? `(${Math.round((count / total) * 100)}%)` : ""}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* ── Pending by Status + Assignee (side by side) ── */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">

                    {/* Pending by Status (ageing table) */}
                    <Card>
                      <CardContent className="p-0 min-h-[400px]">
                        <div className="flex items-center justify-between px-5 pt-4 pb-3">
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pending by Status</p>
                          <Badge variant="secondary" className="text-[10px]">{totalPendingCount} pending</Badge>
                        </div>
                        {pendingByStatus.length === 0 ? (
                          <p className="text-xs text-muted-foreground italic px-5 pb-4">No pending entries</p>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="border-y border-border/60 bg-muted/40">
                                  <th className="text-left font-semibold text-muted-foreground px-5 py-2 w-40">Status</th>
                                  <th className="text-right font-semibold text-muted-foreground px-3 py-2">Items</th>
                                  <th className="text-right font-semibold text-muted-foreground px-3 py-2">Avg Age</th>
                                  <th className="text-right font-semibold text-muted-foreground px-3 py-2 text-amber-600">7–30 days</th>
                                  <th className="text-right font-semibold text-muted-foreground px-3 py-2 text-orange-600">1–3 months</th>
                                  <th className="text-right font-semibold text-muted-foreground px-5 py-2 text-red-600">&gt; 3 months</th>
                                </tr>
                              </thead>
                              <tbody>
                                {pendingByStatus.map((r, i) => (
                                  <tr key={r.status}
                                    data-testid={`summary-pending-status-${r.status}`}
                                    className={`border-b border-border/40 last:border-0 ${i % 2 === 1 ? "bg-muted/20" : ""}`}>
                                    <td className="px-5 py-2.5">
                                      <div className="flex items-center gap-2">
                                        <span className={`h-2 w-2 rounded-full shrink-0 ${r.meta.dot}`} />
                                        <span className={`font-medium ${r.meta.text}`} title={r.status}>{r.meta.label}</span>
                                      </div>
                                    </td>
                                    <td className="px-3 py-2.5 text-right font-bold tabular-nums">{r.count}</td>
                                    <td className="px-3 py-2.5 text-right tabular-nums text-muted-foreground">
                                      {r.avgAge}d
                                    </td>
                                    <td className="px-3 py-2.5 text-right tabular-nums">
                                      {r.gt7 > 0
                                        ? <span className="font-semibold text-amber-600">{r.gt7}</span>
                                        : <span className="text-muted-foreground/40">—</span>}
                                    </td>
                                    <td className="px-3 py-2.5 text-right tabular-nums">
                                      {r.gt30 > 0
                                        ? <span className="font-semibold text-orange-600">{r.gt30}</span>
                                        : <span className="text-muted-foreground/40">—</span>}
                                    </td>
                                    <td className="px-5 py-2.5 text-right tabular-nums">
                                      {r.gt90 > 0
                                        ? <span className="font-bold text-red-600">{r.gt90}</span>
                                        : <span className="text-muted-foreground/40">—</span>}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Pending by Assignee */}
                    <Card>
                      <CardContent className="p-4 min-h-[400px]">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pending by Assignee</p>
                          <Badge variant="secondary" className="text-[10px]">{pendingAssigneeData.length} people</Badge>
                        </div>
                        {pendingAssigneeData.length === 0 ? (
                          <p className="text-xs text-muted-foreground italic">No pending entries</p>
                        ) : (
                          <div className="max-h-80 overflow-y-auto space-y-2">
                            {pendingAssigneeData.map((row, i) => (
                              <div key={row.assigned_person_name} data-testid={`summary-assignee-${i}`} className="flex items-center gap-2">
                                <div className="h-6 w-6 rounded-full bg-[#1f36c7]/10 border border-[#1f36c7]/20 flex items-center justify-center shrink-0">
                                  <span className="text-[9px] font-bold text-[#1f36c7]">
                                    {row.assigned_person_name === "Unassigned" ? "?" : row.assigned_person_name.split(" ").map((p: string) => p[0]).join("").slice(0, 2).toUpperCase()}
                                  </span>
                                </div>
                                <span className="text-xs flex-1 truncate">{row.assigned_person_name}</span>
                                <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                                  <div className="h-full rounded-full bg-[#1f36c7]/60 transition-all"
                                    style={{ width: `${(row.count / maxPending) * 100}%` }} />
                                </div>
                                <span className="text-xs font-bold tabular-nums text-[#1f36c7] w-5 text-right">{row.count}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>

                  </div>{/* end side-by-side grid */}

                  {/* ── BG summary ── */}
                  <Card>
                    <CardHeader className="pb-0 px-5 pt-4">
                      <p className="text-sm font-semibold">By Business Group</p>
                    </CardHeader>
                    <CardContent className="p-0 mt-3">
                      {/* sticky header */}
                      <div className="grid grid-cols-[180px_56px_repeat(7,minmax(0,1fr))] gap-0 px-5 py-2 bg-muted/50 border-y border-border/60 text-[10px] font-semibold text-muted-foreground uppercase tracking-wide sticky top-0">
                        <span>Business Group</span>
                        <span className="text-center">Total</span>
                        {byStatus.map(({ status, meta }) => (
                          <span key={status} className={`text-center ${meta.text}`} title={status}>{meta.label}</span>
                        ))}
                      </div>
                      <div className="max-h-80 overflow-y-auto">
                        {summary.summaryData?.by_business_group.length === 0 ? (
                          <p className="text-sm text-muted-foreground italic px-5 py-4">No data</p>
                        ) : byBG.map((row, i) => (
                          <div key={row.bg} data-testid={`summary-bg-${i}`}
                            className="grid grid-cols-[180px_56px_repeat(7,minmax(0,1fr))] gap-0 px-5 border-b border-border/40 last:border-0 hover:bg-muted/20 transition-colors">
                            {/* BG name + mini bar */}
                            <div className="py-3 pr-3">
                              <p className="text-xs font-semibold text-[#1f36c7] truncate" title={row.bg}>{row.bg}</p>
                              <div className="mt-1 h-1 rounded-full bg-border/40 overflow-hidden">
                                <div className="h-full rounded-full bg-[#1f36c7]/50"
                                  style={{ width: total > 0 ? `${(row.total / total) * 100}%` : "0%" }} />
                              </div>
                            </div>
                            {/* total */}
                            <div className="flex items-center justify-center">
                              <span className="text-sm font-bold tabular-nums">{row.total}</span>
                            </div>
                            {/* per-status */}
                            {row.statusCounts.map(({ status, count, meta }) => (
                              <div key={status} className="flex items-center justify-center py-3">
                                {count > 0 ? (
                                  <span className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${meta.text}`}>
                                    <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                                    {count}
                                  </span>
                                ) : (
                                  <span className="text-muted-foreground/30 text-xs">—</span>
                                )}
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              );
            })()}
          </TabsContent>
        </Tabs>
      </main>

      <EntryDetailDialog
        open={detailOpen}
        onOpenChange={setDetailOpen}
        entry={viewEntry}
      />
    </div>
  );
}
