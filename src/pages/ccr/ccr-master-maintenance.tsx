import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Tag } from "lucide-react";
import { ICcrListingItem } from "@shared/types/ccr";
import { useCcrListings } from "@/controllers/useCcrEntries";
import Pagination from "@/components/ui/pagination";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return dateStr;
  }
}

function TriggerCell({ trigger }: Readonly<{ trigger: string | null }>) {
  if (!trigger) return <span className="text-xs text-muted-foreground">—</span>;
  const colorMap: Record<string, string> = {
    first: "bg-amber-100 text-amber-700 border-amber-200",
    second: "bg-amber-100 text-amber-700 border-amber-200",
    third: "bg-red-100 text-red-700 border-red-200",
    fourth: "bg-red-200 text-red-800 border-red-300 animate-pulse",
  };
  return (
    <Badge variant="outline" className={`text-xs ${colorMap[trigger.toLowerCase()] ?? "bg-muted text-muted-foreground"}`}>
      {trigger}
    </Badge>
  );
}

function PostingStatusBadge({ status }: Readonly<{ status: string | null }>) {
  if (status === "Posted") return (
    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100 text-xs">Posted</Badge>
  );
  if (status === "Saved") return (
    <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50 text-xs">Saved</Badge>
  );
  return (
    <Badge variant="outline" className="text-slate-500 border-slate-300 bg-slate-50 text-xs">Pending</Badge>
  );
}

// ─── CBU Table ────────────────────────────────────────────────────────────────

type CbuTableProps = {
  items: ICcrListingItem[];
  isLoading: boolean;
  emptyMessage: string;
  onConfigure: (cbuCode: string) => void;
};

function CbuTable({ items, isLoading, emptyMessage, onConfigure }: Readonly<CbuTableProps>) {
  if (isLoading) {
    return (
      <div className="p-4 space-y-2">
        {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
      </div>
    );
  }
  if (!items.length) {
    return <div className="py-10 text-center text-sm text-muted-foreground">{emptyMessage}</div>;
  }
  return (
    <div className="overflow-x-auto">
      <Table className="w-full table-fixed">
        <TableHeader>
          <TableRow className="bg-muted/30 hover:bg-muted/30">
            <TableHead className="text-xs font-semibold pl-4 w-[9%]">CBU Code</TableHead>
            <TableHead className="text-xs font-semibold w-[18%]">Material Description</TableHead>
            <TableHead className="text-xs font-semibold w-[8%]">Brand</TableHead>
            <TableHead className="text-xs font-semibold w-[8%]">Business Group</TableHead>
            <TableHead className="text-xs font-semibold w-[9%]">Network Type</TableHead>
            <TableHead className="text-xs font-semibold w-[9%]">Change Date</TableHead>
            <TableHead className="text-xs font-semibold w-[13%]">Network Status</TableHead>
            <TableHead className="text-xs font-semibold w-[7%]">Trigger</TableHead>
            <TableHead className="text-xs font-semibold w-[8%]">Posting Status</TableHead>
            <TableHead className="text-xs font-semibold pr-4 text-right w-[7%]">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map(item => (
            <TableRow
              key={item.cbu_code}
              className="hover:bg-muted/40"
              data-testid={`row-cbu-${item.cbu_code}`}
            >
              <TableCell className="font-mono text-xs font-medium pl-4">{item.cbu_code}</TableCell>
              <TableCell className="text-sm truncate">{item.material_description || "—"}</TableCell>
              <TableCell className="text-sm font-semibold truncate">{item.brand || "—"}</TableCell>
              <TableCell className="text-xs text-muted-foreground truncate">{item.business_group || "—"}</TableCell>
              <TableCell className="text-xs font-mono truncate">{item.network_type ?? "—"}</TableCell>
              <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(item.network_change_date)}</TableCell>
              <TableCell className="text-sm">{item.network_status || "—"}</TableCell>
              <TableCell><TriggerCell trigger={item.trigger} /></TableCell>
              <TableCell><PostingStatusBadge status={item.posting_status} /></TableCell>
              <TableCell className="pr-4 text-right">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs px-2.5"
                  data-testid={`btn-configure-${item.cbu_code}`}
                  onClick={() => onConfigure(item.cbu_code)}
                >
                  Configure
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CcrMasterMaintenancePage() {
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [page, setPage] = useState(1);

  const { data: listingsResponse, isLoading: listingsLoading } = useCcrListings(page, 20);
  const allItems: ICcrListingItem[] = listingsResponse?.data ?? [];
  const meta = listingsResponse?.meta;

  const overviewItems = useMemo(
    () => allItems.filter(e => e.posting_status !== "Posted" && e.posting_status !== "Completed"),
    [allItems],
  );
  const completedItems = useMemo(
    () => allItems.filter(e => e.posting_status === "Posted" || e.posting_status === "Completed"),
    [allItems],
  );

  function handleConfigure(cbuCode: string) {
    navigate(`/ccr/configure/${encodeURIComponent(cbuCode)}`);
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[1400px] mx-auto px-6 py-6 space-y-5">

        <div>
          <h2 className="text-xl font-bold text-foreground">CCR Master Maintenance</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Configure Customer Code-to-CIC depot mappings for new launch CBUs
          </p>
        </div>

        <Card>
          <Tabs value={activeTab} onValueChange={v => { setActiveTab(v); setPage(1); }}>
            <CardHeader className="pb-0 border-b">
              <div className="flex items-center justify-between mb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Tag className="h-4 w-4 text-primary" />
                  CBU Overview
                </CardTitle>
              </div>
              <TabsList className="h-9 bg-transparent border-0 p-0 gap-0 w-full justify-start rounded-none">
                <TabsTrigger
                  value="overview"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 h-9 text-xs font-medium"
                >
                  CBU Overview
                  {overviewItems.length > 0 && (
                    <span className="ml-1.5 inline-flex items-center justify-center h-4 min-w-4 px-1 rounded-full bg-muted text-muted-foreground text-[10px] font-semibold">
                      {overviewItems.length}
                    </span>
                  )}
                </TabsTrigger>
                <TabsTrigger
                  value="completed"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 h-9 text-xs font-medium"
                >
                  Completed
                  {completedItems.length > 0 && (
                    <span className="ml-1.5 inline-flex items-center justify-center h-4 min-w-4 px-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-semibold">
                      {completedItems.length}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>
            </CardHeader>

            <TabsContent value="overview" className="mt-0">
              <CbuTable
                items={overviewItems}
                isLoading={listingsLoading}
                emptyMessage="No CCR entries pending configuration."
                onConfigure={handleConfigure}
              />
              {meta && meta.total > 0 && (
                <div className="border-t px-4 py-3">
                  <Pagination
                    page={page}
                    pageSize={meta.size}
                    totalPages={meta.pages}
                    totalRecords={meta.total}
                    handlePageChange={setPage}
                  />
                </div>
              )}
            </TabsContent>
            <TabsContent value="completed" className="mt-0">
              <CbuTable
                items={completedItems}
                isLoading={listingsLoading}
                emptyMessage="No completed CCR entries."
                onConfigure={handleConfigure}
              />
              {meta && meta.total > 0 && (
                <div className="border-t px-4 py-3">
                  <Pagination
                    page={page}
                    pageSize={meta.size}
                    totalPages={meta.pages}
                    totalRecords={meta.total}
                    handlePageChange={setPage}
                  />
                </div>
              )}
            </TabsContent>
          </Tabs>
        </Card>

      </div>
    </div>
  );
}
