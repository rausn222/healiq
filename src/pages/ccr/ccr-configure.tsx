import { useState, useMemo } from "react";
import { useParams, useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft, CheckCircle2, XCircle,
  Save, Download, Warehouse, Hash, Tag,
} from "lucide-react";
import {
  useCcrDetail,
  useCcrDepotMapping,
  useExportDepotMapping,
  useSaveCcrMapping,
} from "@/controllers/useCcrEntries";
import type { ICcrDepotMapping } from "@shared/types/ccr";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const BLOCKED_BP_STATUSES = new Set(["Inactive Pack", "Stock Base Delisted", "Delisted Packs"]);

function isBpBlocked(status: string | undefined): boolean {
  return !!status && BLOCKED_BP_STATUSES.has(status);
}

// ─── Badge components ─────────────────────────────────────────────────────────

function NetworkStatusBadge({ status }: Readonly<{ status: string | null | undefined }>) {
  const s = status ?? "Draft";
  const high = ["FTR Approved", "Stock Movement Initiated", "Network transition complete"];
  const mid = ["Pricing Updated", "Production Started"];
  if (high.includes(s))
    return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100 text-xs">{s}</Badge>;
  if (mid.includes(s))
    return <Badge className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100 text-xs">{s}</Badge>;
  if (s === "Active")
    return <Badge className="bg-violet-100 text-violet-700 border-violet-200 hover:bg-violet-100 text-xs">{s}</Badge>;
  return <Badge variant="outline" className="text-slate-500 text-xs">{s}</Badge>;
}

function StatusBadge({ isMapped }: Readonly<{ isMapped: boolean }>) {
  if (isMapped)
    return (
      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100 text-xs" data-testid="badge-status-mapped">
        <CheckCircle2 className="h-3 w-3 mr-1" />Mapped
      </Badge>
    );
  return (
    <Badge variant="outline" className="text-slate-500 border-slate-300 bg-slate-50 text-xs" data-testid="badge-status-non-mapped">
      <XCircle className="h-3 w-3 mr-1" />Non-Mapped
    </Badge>
  );
}

function PricingBadge({ active }: Readonly<{ active: boolean }>) {
  if (active)
    return <Badge className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100 text-xs">Available</Badge>;
  return <Badge variant="outline" className="text-red-600 border-red-300 bg-red-50 text-xs">Not Available</Badge>;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CcrConfigurePage() {
  const { cbuCode } = useParams<{ cbuCode: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const decodedCbu = decodeURIComponent(cbuCode ?? "");

  // ── Local state ──────────────────────────────────────────────────────────────
  const [selectedChain, setSelectedChain] = useState<string>("");
  const [selectedChainId, setSelectedChainId] = useState<string>("");
  const [cicInput, setCicInput] = useState<string>("");
  const [cicDescriptionInput, setCicDescriptionInput] = useState<string>("");
  // centralized mode: { [rowId]: sourcingDepotCode }
  const [sourcingDepotMap, setSourcingDepotMap] = useState<Record<string, string>>({});

  // ── v1 API queries ───────────────────────────────────────────────────────────
  const { data: detailResponse, isLoading: detailLoading } = useCcrDetail(decodedCbu);
  const detail = detailResponse?.data;
  const customerChains = detail?.customer_chains ?? [];

  const { data: depotMappingResponse, isLoading: mappingLoading } = useCcrDepotMapping(
    selectedChain ? { customerChainCode: selectedChain, cbuCode: decodedCbu } : null,
  );
  const depotMappings: ICcrDepotMapping[] = depotMappingResponse?.data ?? [];

  // ── Mutations ────────────────────────────────────────────────────────────────
  const exportMutation = useExportDepotMapping();
  const saveMutation = useSaveCcrMapping();

  // ── Derived values ───────────────────────────────────────────────────────────
  const sourcingType = detail?.sourcing_type ?? "Decentralized";
  const isCentralized = sourcingType.toLowerCase() === "centralized";
  const basepackStatus = detail?.basepack_status;
  const pbBlocked = isBpBlocked(basepackStatus);
  const pricingActive = detail?.pricing_active ?? false;

  // Sourcing depot options for centralized mode
  const allDepots = useMemo(
    () => Array.from(new Set(depotMappings.map(m => m.depot_code))).sort(),
    [depotMappings],
  );

  // Effective is_mapped per row (centralized lets user pick sourcing depot → always "Mapped")
  function getRowMapped(m: ICcrDepotMapping): boolean {
    if (!isCentralized) return m.is_mapped;
    // In centralized: row stays as the API says; user just selects sourcing depot for mapped rows
    return m.is_mapped;
  }

  function getRowSourcingDepot(m: ICcrDepotMapping): string {
    if (isCentralized) {
      return sourcingDepotMap[String(m.id)] || m.sourcing_depot_code || "";
    }
    return m.sourcing_depot_code || m.depot_code || "";
  }

  const mappedCount = depotMappings.filter(m => getRowMapped(m)).length;
  const nonMappedCount = depotMappings.length - mappedCount;

  // ── Validation ───────────────────────────────────────────────────────────────
  const validationErrors: string[] = useMemo(() => {
    const errs: string[] = [];
    if (!selectedChain) errs.push("Select a Customer Chain");
    if (!cicInput && !depotMappings.some(m => m.cic)) errs.push("Enter a CIC code");
    if (pbBlocked) errs.push(`Basepack status "${basepackStatus}" blocks mapping`);
    if (isCentralized && depotMappings.some(m => m.is_mapped && !getRowSourcingDepot(m))) {
      errs.push("Some Mapped rows are missing a Sourcing Depot");
    }
    return errs;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChain, cicInput, depotMappings, pbBlocked, basepackStatus, isCentralized, sourcingDepotMap]);

  // ── Handlers ─────────────────────────────────────────────────────────────────
  function handleChainChange(chain: string, chainId: string) {
    setSelectedChain(chain);
    setSelectedChainId(chainId);
    setSourcingDepotMap({});
  }

  function handleSourcingDepotChange(rowId: string, depot: string) {
    setSourcingDepotMap(prev => ({ ...prev, [rowId]: depot }));
  }

  function handleExport() {
    if (!depotMappings.length) return;
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    exportMutation.mutate({
      filename: `CCR_Mapping_${decodedCbu}_${selectedChain}_${today}.xlsx`,
      data: depotMappings.map(m => ({
        customer_chain_code: m.customer_chain_code,
        cic: cicInput || m.cic,
        cic_description: cicDescriptionInput || m.cic_description,
        channel: m.channel,
        subchannel: m.subchannel,
        customer_code: m.customer_code,
        address_code: m.address_code,
        depot_code: m.depot_code,
        region_name: m.region_name,
        cluster: m.cluster,
        is_mapped: getRowMapped(m),
        sourcing_depot_code: getRowSourcingDepot(m) || null,
      })),
    });
  }

  function handleSave() {
    if (validationErrors.length > 0) {
      toast({ title: "Cannot save", description: validationErrors[0], variant: "destructive" });
      return;
    }
    saveMutation.mutate({
      cbu_id: decodedCbu,
      customer_chain_id: selectedChainId,
      cic_code: cicInput || depotMappings[0]?.cic || "",
      cic_description: cicDescriptionInput || depotMappings[0]?.cic_description || "",
      sourcing_type: sourcingType,
      depot_mappings: depotMappings.map(m => ({
        channel: m.channel,
        mt_sub_channel: m.subchannel,
        customer_code: m.customer_code,
        customer_depot: m.address_code,
        sales_org: null,
        distribution_cluster: m.cluster,
        distribution_depot: m.depot_code,
        invoicing_depot: getRowSourcingDepot(m),
        pricing: null,
        mapping_status: getRowMapped(m) ? "mapped" : "non_mapped",
      })),
    });
  }

  const canSave = validationErrors.length === 0 && depotMappings.length > 0 && !saveMutation.isPending;

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <main className="flex-1 px-6 py-6 max-w-[1400px] mx-auto w-full space-y-5">

      {/* ── Breadcrumb / back ──────────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost" size="sm"
          className="h-8 gap-1.5 text-muted-foreground hover:text-foreground"
          onClick={() => navigate("/ccr/master-maintenance")}
          data-testid="btn-back"
        >
          <ArrowLeft className="h-4 w-4" />
          Master Maintenance
        </Button>
        <span className="text-muted-foreground text-sm">/</span>
        <span className="text-sm font-medium">Configure — <span className="font-mono">{decodedCbu}</span></span>
      </div>

      {/* ── CBU Summary strip ────────────────────────────────────────────────── */}
      <Card>
        <CardContent className="py-4">
          {detailLoading ? (
            <div className="flex gap-6">{[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-10 w-36" />)}</div>
          ) : detail ? (
            <div className="flex flex-wrap items-start gap-x-8 gap-y-3">
              <div>
                <p className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wide mb-0.5">CBU Code</p>
                <p className="font-mono text-sm font-bold">{detail.cbu_code}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wide mb-0.5">Description</p>
                <p className="text-sm font-medium max-w-[240px] line-clamp-1">{detail.description || "—"}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wide mb-0.5">Brand</p>
                <p className="text-sm font-semibold">{detail.brand || "—"}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wide mb-0.5">Business Group</p>
                <p className="text-sm text-muted-foreground">{detail.business_group || "—"}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wide mb-0.5">Basepack</p>
                <p className="font-mono text-sm">{detail.basepack || "—"}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wide mb-0.5">Network Status</p>
                <div className="mt-0.5"><NetworkStatusBadge status={detail.network_status} /></div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">CBU <span className="font-mono">{decodedCbu}</span> not found.</p>
          )}
        </CardContent>
      </Card>

      {/* ── Stats cards ─────────────────────────────────────────────────────── */}
      {!detailLoading && detail && (
        <div className="grid grid-cols-3 gap-3">
          <Card>
            <CardContent className="py-3 px-4">
              <p className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wide mb-1.5">Customer Chains</p>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-bold text-foreground">{customerChains.length}</span>
                <span className="text-sm text-muted-foreground">applicable</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-3 px-4">
              <p className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wide mb-1.5">Basepack Status</p>
              <span className={`text-sm font-semibold ${pbBlocked ? "text-red-500" : "text-emerald-600"}`}>
                {basepackStatus || "Active"}
              </span>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-3 px-4">
              <p className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wide mb-1.5">MSTN Cleared</p>
              <span className={`text-sm font-semibold ${detail.mstn_cleared ? "text-emerald-600" : "text-red-500"}`}>
                {detail.mstn_cleared ? "Yes" : "No"}
              </span>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── Mapping Configuration ────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Tag className="h-4 w-4 text-primary" />
            Mapping Configuration
            <span className="font-mono text-muted-foreground font-normal ml-1">— {decodedCbu}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

            {/* Customer Chain */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Customer Chain <span className="text-red-500">*</span>
              </Label>
              {detailLoading ? (
                <Skeleton className="h-9 w-full" />
              ) : customerChains.length === 0 ? (
                <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2" data-testid="text-no-applicable-chains">
                  <p className="text-xs text-amber-700 leading-snug">
                    No applicable chains found for this CBU.
                  </p>
                </div>
              ) : (
                <Select
                  value={selectedChain}
                  onValueChange={v => {
                    const chain = customerChains.find(c => c.customer_chain_code === v);
                    handleChainChange(v, String(chain?.customer_chain_id ?? ""));
                  }}
                >
                  <SelectTrigger data-testid="select-customer-chain" className="h-9">
                    <SelectValue placeholder="Select chain…" />
                  </SelectTrigger>
                  <SelectContent>
                    {customerChains.map(c => (
                      <SelectItem
                        key={c.customer_chain_id}
                        value={c.customer_chain_code}
                        data-testid={`option-chain-${c.customer_chain_code}`}
                      >
                        {c.customer_chain_description || c.customer_chain_code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* CIC Code */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide" htmlFor="cic-input">
                CIC Code <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Hash className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                <Input
                  id="cic-input"
                  data-testid="input-cic"
                  value={cicInput}
                  onChange={e => setCicInput(e.target.value.toUpperCase())}
                  placeholder={depotMappings[0]?.cic ?? "e.g. CIC001…"}
                  className="h-9 pl-7 font-mono text-sm"
                />
              </div>
              {!cicInput && depotMappings.some(m => m.cic) && (
                <p className="text-[10px] text-muted-foreground">Existing CIC values shown per row</p>
              )}
            </div>

            {/* CIC Description */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide" htmlFor="cic-desc-input">
                CIC Description
              </Label>
              <Input
                id="cic-desc-input"
                data-testid="input-cic-description"
                value={cicDescriptionInput}
                onChange={e => setCicDescriptionInput(e.target.value)}
                placeholder={depotMappings[0]?.cic_description ?? "e.g. Trade Desc…"}
                className="h-9 text-sm"
              />
            </div>

            {/* Sourcing Type */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Sourcing Type</Label>
              <div className="h-9 flex items-center">
                {detail ? (
                  <Badge
                    className={isCentralized
                      ? "bg-violet-100 text-violet-700 border-violet-200 hover:bg-violet-100"
                      : "bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100"}
                    data-testid="badge-sourcing-mode"
                  >
                    {sourcingType}
                  </Badge>
                ) : <span className="text-sm text-muted-foreground">—</span>}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Depot Mapping Grid ─────────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Warehouse className="h-4 w-4 text-primary" />
              Depot Mapping Grid
              {selectedChain && <span className="ml-1 text-muted-foreground font-normal">— {selectedChain}</span>}
            </CardTitle>
            {depotMappings.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{depotMappings.length} row{depotMappings.length !== 1 ? "s" : ""}</span>
                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100 text-xs" data-testid="badge-mapped-count">
                  {mappedCount} Mapped
                </Badge>
                <Badge variant="outline" className="text-slate-500 text-xs" data-testid="badge-non-mapped-count">
                  {nonMappedCount} Non-Mapped
                </Badge>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {/* Loading */}
          {mappingLoading && selectedChain && (
            <div className="px-4 pb-4 pt-2 space-y-2">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          )}

          {/* No chain selected */}
          {!selectedChain && (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground" data-testid="text-select-chain">
              Select a Customer Chain to load the depot mapping grid.
            </div>
          )}

          {/* Empty state */}
          {!mappingLoading && selectedChain && !depotMappings.length && (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground" data-testid="text-empty-grid">
              No depot mappings found for <strong>{selectedChain}</strong>.
            </div>
          )}

          {/* Mapping grid table */}
          {!mappingLoading && depotMappings.length > 0 && (
            <div className="overflow-x-auto">
              <Table data-testid="table-depot-grid">
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead className="text-xs font-semibold whitespace-nowrap pl-4">CBU Code</TableHead>
                    <TableHead className="text-xs font-semibold whitespace-nowrap">Customer Chain</TableHead>
                    <TableHead className="text-xs font-semibold whitespace-nowrap">Customer Code</TableHead>
                    <TableHead className="text-xs font-semibold whitespace-nowrap">CIC</TableHead>
                    <TableHead className="text-xs font-semibold whitespace-nowrap">Sales Org</TableHead>
                    <TableHead className="text-xs font-semibold whitespace-nowrap">Depot</TableHead>
                    <TableHead className="text-xs font-semibold whitespace-nowrap">Sub Channel</TableHead>
                    <TableHead className="text-xs font-semibold whitespace-nowrap">Status</TableHead>
                    <TableHead className="text-xs font-semibold whitespace-nowrap">Pricing</TableHead>
                    <TableHead className="text-xs font-semibold whitespace-nowrap">Sourcing Depot</TableHead>
                    <TableHead className="text-xs font-semibold whitespace-nowrap pr-4">Sourcing Type</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {depotMappings.map(m => {
                    const rowMapped = getRowMapped(m);
                    const sourcingDepot = getRowSourcingDepot(m);
                    const effectiveCic = cicInput || m.cic || "";
                    return (
                      <TableRow
                        key={m.id}
                        className={rowMapped ? "" : "bg-muted/20"}
                        data-testid={`row-grid-${m.customer_code}`}
                      >
                        <TableCell className="font-mono text-xs pl-4">{decodedCbu}</TableCell>
                        <TableCell className="text-xs">{m.customer_chain_code}</TableCell>
                        <TableCell className="font-mono text-xs font-medium" data-testid={`text-customer-code-${m.customer_code}`}>
                          {m.customer_code}
                        </TableCell>
                        <TableCell className="font-mono text-xs" data-testid={`text-cic-${m.customer_code}`}>
                          {effectiveCic || <span className="text-muted-foreground italic">—</span>}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">1000</TableCell>
                        <TableCell className="text-sm font-semibold" data-testid={`text-depot-${m.customer_code}`}>
                          {m.depot_code}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{m.subchannel}</TableCell>
                        <TableCell data-testid={`cell-status-${m.customer_code}`}>
                          <StatusBadge isMapped={rowMapped} />
                        </TableCell>
                        <TableCell data-testid={`cell-pricing-${m.customer_code}`}>
                          <PricingBadge active={pricingActive} />
                        </TableCell>
                        <TableCell data-testid={`cell-sourcing-depot-${m.customer_code}`}>
                          {!isCentralized ? (
                            <span className="text-sm font-medium">{sourcingDepot || "—"}</span>
                          ) : !rowMapped ? (
                            <span className="text-xs text-muted-foreground">—</span>
                          ) : (
                            <Select
                              value={sourcingDepotMap[String(m.id)] || m.sourcing_depot_code || ""}
                              onValueChange={v => handleSourcingDepotChange(String(m.id), v)}
                            >
                              <SelectTrigger className="h-7 text-xs w-36" data-testid={`select-sourcing-depot-${m.customer_code}`}>
                                <SelectValue placeholder="Select depot…" />
                              </SelectTrigger>
                              <SelectContent>
                                {allDepots.map(d => (
                                  <SelectItem key={d} value={d} className="text-xs">{d}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground pr-4">{sourcingType}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Action bar ──────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between pt-1 pb-6">
        <div className="text-xs text-muted-foreground">
          {depotMappings.length > 0 && (
            <>{depotMappings.length} total · {mappedCount} Mapped · {nonMappedCount} Non-Mapped</>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline" size="sm"
            onClick={handleExport}
            disabled={!depotMappings.length || exportMutation.isPending}
            data-testid="button-export-excel"
          >
            <Download className="h-4 w-4 mr-1.5" />
            {exportMutation.isPending ? "Exporting…" : "Export Excel"}
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={!canSave}
            data-testid="button-save-mapping"
          >
            {saveMutation.isPending ? <>Saving…</> : <><Save className="h-4 w-4 mr-1.5" />Save Mapping</>}
          </Button>
        </div>
      </div>

    </main>
  );
}
