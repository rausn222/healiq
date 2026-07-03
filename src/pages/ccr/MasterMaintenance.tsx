import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MASTER_MAINTENANCE_TITLE, MASTER_MAINTENANCE_DESCRIPTION, MAPPING_TABLE_HEADERS } from "@/constants/ccr";
import { MappingRecord, SourcingType } from "@shared/types/ccr";
import { MappingStatusBadge, PricingStatusBadge } from "./CcrStatusBadge";
import { CheckCircle2, Download, PlusCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const MOCK_DEPOTS = ["XYZ1", "XYZ2", "XYZ3", "CHKH", "DLGH", "BNDH"];
const MOCK_CUSTOMER_CHAINS = ["Blinkit", "Zepto", "DMart", "Reliance Smart", "BigBasket", "Spencer's", "Flipkart"];
const MOCK_SOURCING_TYPES: SourcingType[] = ["Centralized", "Decentralized"];

interface MasterMaintenanceForm {
  customerChain: string;
  cbu: string;
  cic: string;
  sourcingType: SourcingType | "";
}

const EMPTY_FORM: MasterMaintenanceForm = {
  customerChain: "",
  cbu: "",
  cic: "",
  sourcingType: "",
};

export function MasterMaintenance() {
  const [form, setForm] = useState<MasterMaintenanceForm>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [mappings, setMappings] = useState<MappingRecord[]>([]);

  const isValid = form.customerChain && form.cbu && form.cic && form.sourcingType;

  const handleGenerate = () => {
    if (!isValid) return;
    // Generate mock mapping records
    const generated: MappingRecord[] = MOCK_DEPOTS.map((depot, i) => ({
      cbu: form.cbu,
      basepack: "35131",
      customerChain: form.customerChain,
      customerCode: `CC${1000 + i}`,
      cic: form.cic,
      salesOrg: "HL",
      channel: "MT",
      depot,
      status: form.sourcingType === "Decentralized" ? "Mapped" : i % 3 === 1 ? "Non-Mapped" : "Mapped",
      sourcingDepot: form.sourcingType === "Decentralized" ? depot : i % 3 !== 1 ? MOCK_DEPOTS[0] : null,
      sourcingType: form.sourcingType as SourcingType,
      pricingStatus: i % 3 === 0 ? "Available" : i % 3 === 1 ? "Not Available" : "Partially Available",
    }));
    setMappings(generated);
    setSubmitted(true);
  };

  const handleReset = () => {
    setForm(EMPTY_FORM);
    setMappings([]);
    setSubmitted(false);
  };

  return (
    <div className="space-y-6">
      {/* ── Page header ─────────────────────────────────────────────── */}
      <div>
        <h1 className="text-xl font-bold">{MASTER_MAINTENANCE_TITLE}</h1>
        <p className="text-sm text-muted-foreground mt-1">{MASTER_MAINTENANCE_DESCRIPTION}</p>
      </div>

      {/* ── Input form ──────────────────────────────────────────────── */}
      <div className="rounded-xl border p-5 space-y-5">
        <h2 className="text-sm font-bold">Step 1 — Enter CIC Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Customer Chain */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Customer Chain <span className="text-destructive">*</span></Label>
            <Select
              value={form.customerChain}
              onValueChange={(v) => setForm((f) => ({ ...f, customerChain: v }))}
            >
              <SelectTrigger className="h-9 text-sm" data-testid="select-customer-chain">
                <SelectValue placeholder="Select chain…" />
              </SelectTrigger>
              <SelectContent>
                {MOCK_CUSTOMER_CHAINS.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* CBU */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Successor CBU <span className="text-destructive">*</span></Label>
            <Input
              value={form.cbu}
              onChange={(e) => setForm((f) => ({ ...f, cbu: e.target.value }))}
              placeholder="e.g. SEMH1R0"
              className="h-9 text-sm font-mono"
              data-testid="input-cbu"
            />
          </div>

          {/* CIC */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">CIC Code <span className="text-destructive">*</span></Label>
            <Input
              value={form.cic}
              onChange={(e) => setForm((f) => ({ ...f, cic: e.target.value }))}
              placeholder="e.g. CIC1234"
              className="h-9 text-sm font-mono"
              data-testid="input-cic"
            />
          </div>

          {/* Sourcing Type */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Sourcing Type <span className="text-destructive">*</span></Label>
            <Select
              value={form.sourcingType}
              onValueChange={(v) => setForm((f) => ({ ...f, sourcingType: v as SourcingType }))}
            >
              <SelectTrigger className="h-9 text-sm" data-testid="select-sourcing-type">
                <SelectValue placeholder="Select…" />
              </SelectTrigger>
              <SelectContent>
                {MOCK_SOURCING_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Sourcing type hint */}
        {form.sourcingType && (
          <div className="rounded-lg border bg-blue-50 border-blue-200 px-4 py-2.5 text-xs text-blue-800">
            {form.sourcingType === "Decentralized"
              ? "Decentralized sourcing: all eligible depots will be auto-marked as Mapped. No further CSE input required."
              : "Centralized sourcing: CSE must select the sourcing depot(s). Non-selected depots will be marked Non-Mapped."}
          </div>
        )}

        <div className="flex gap-2">
          <Button
            onClick={handleGenerate}
            disabled={!isValid}
            className="bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] text-white hover:opacity-90"
            data-testid="button-generate-mapping"
          >
            <PlusCircle className="h-4 w-4 mr-1.5" />
            Generate Mapping
          </Button>
          {submitted && (
            <Button variant="outline" onClick={handleReset}>
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* ── Mapping result table ─────────────────────────────────────── */}
      {submitted && mappings.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-emerald-700 font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              {mappings.length} depot mappings generated
            </div>
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <Download className="h-3.5 w-3.5" />
              Export
            </Button>
          </div>

          <div className="rounded-xl border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  {[
                    MAPPING_TABLE_HEADERS.customerCode,
                    MAPPING_TABLE_HEADERS.cic,
                    MAPPING_TABLE_HEADERS.depot,
                    MAPPING_TABLE_HEADERS.sourcingDepot,
                    MAPPING_TABLE_HEADERS.sourcingType,
                    MAPPING_TABLE_HEADERS.status,
                    MAPPING_TABLE_HEADERS.pricingStatus,
                  ].map((h) => (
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

          <div className="flex justify-end">
            <Button className="bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] text-white hover:opacity-90">
              Submit for Activation
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
