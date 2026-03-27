import { formatDateDisplay } from "@/lib/date-utils";
import { Badge } from "@/components/ui/badge";
import { Globe, MapPin, ChevronDown, ChevronRight, Network, Radio } from "lucide-react";
import { useState } from "react";


export default function PricingData(form: any) {
  {/* ── Pricing Tab ───────────────────────────────────────── */ }

  type PriceLot = {
    id: string;
    priceLot: string;
    mrp: number;
    currency: string;
    validFrom: string;
    validTo: string;
    allIndia: boolean;
    regions: string[];
    channels: string[];
    regionChannelPairs: { region: string; channels: string[] }[];
  };

  const MOCK_PRICE_LOTS: PriceLot[] = [
    {
      id: "pl-001",
      priceLot: "01",
      mrp: 199.00,
      currency: "INR",
      validFrom: "2024-01-01",
      validTo: "2024-06-30",
      allIndia: true,
      regions: [],
      channels: [],
      regionChannelPairs: [],
    },
    {
      id: "pl-002",
      priceLot: "02",
      mrp: 215.00,
      currency: "INR",
      validFrom: "2024-07-01",
      validTo: "2024-12-31",
      allIndia: false,
      channels: [],
      regionChannelPairs: [],
      regions: [
        "Kerala", "Rajasthan", "Pondicherry C", "Tamil Nadu",
        "Punjab", "Gujarat", "Nagaland", "Meghalaya", "Goa",
        "Mizoram", "Uttar Pradesh B", "Arunachal Pradesh",
        "Daman and Diu", "Sikkim", "Orissa", "Lakshadweep",
        "Haryana B", "West Bengal", "Jammu and Kashmir",
      ],
    },
    {
      id: "pl-003",
      priceLot: "03",
      mrp: 229.00,
      currency: "INR",
      validFrom: "2025-01-01",
      validTo: "2025-06-30",
      allIndia: false,
      regions: [],
      regionChannelPairs: [],
      channels: ["GT", "CSD", "MT Retail", "KA"],
    },
    {
      id: "pl-004",
      priceLot: "04",
      mrp: 245.00,
      currency: "INR",
      validFrom: "2025-07-01",
      validTo: "2025-12-31",
      allIndia: false,
      regions: [
        "Maharashtra B", "Delhi", "Tamil Nadu",
        "West Bengal", "Gujarat", "Chandigarh",
      ],
      channels: ["GT", "Ecom"],
      regionChannelPairs: [
        { region: "Maharashtra B", channels: ["GT", "MT Retail"] },
        { region: "Delhi", channels: ["KA", "Ecom"] },
        { region: "Tamil Nadu", channels: ["GT", "CSD"] },
        { region: "West Bengal", channels: ["MT Retail"] },
        { region: "Gujarat", channels: ["GT", "KA", "Ecom"] },
      ],
    },
  ];

  /* derive summary badge(s) from data presence */
  const getScopePills = (lot: PriceLot) => {
    if (lot.allIndia) return [
      { label: "All India", icon: <Globe className="h-3 w-3" />, bg: "bg-[#00b0d7]", text: "text-white", border: "" },
    ];
    const pills = [];
    if (lot.regions.length > 0)
      pills.push({ label: "Region", icon: <MapPin className="h-3 w-3" />, bg: "bg-[#1f36c7]/10", text: "text-[#1f36c7]", border: "border border-[#1f36c7]/30" });
    if (lot.channels.length > 0)
      pills.push({ label: "Channel", icon: <Radio className="h-3 w-3" />, bg: "bg-amber-50", text: "text-amber-700", border: "border border-amber-300" });
    if (lot.regionChannelPairs.length > 0)
      pills.push({ label: "Reg×Ch", icon: <Network className="h-3 w-3" />, bg: "bg-violet-50", text: "text-violet-700", border: "border border-violet-300" });
    return pills;
  };


  const PricingTab = () => {
    const [expanded, setExpanded] = useState<Set<string>>(new Set());
    const toggle = (id: string) =>
      setExpanded(prev => {
        const next = new Set(prev);
        next.has(id) ? next.delete(id) : next.add(id);
        return next;
      });

    return (
      <div className="space-y-4">

        {/* Table header */}
        <div className="grid grid-cols-[1fr_180px_100px_80px_120px_120px_36px] gap-0 px-6 py-2 bg-muted/40 border-y border-border/60 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
          <span>Price Lot</span>
          <span>Scope</span>
          <span className="text-right">MRP</span>
          <span className="text-center">Currency</span>
          <span className="text-center">Valid From</span>
          <span className="text-center">Valid To</span>
          <span />
        </div>

        {/* Rows */}
        {MOCK_PRICE_LOTS.map((lot, idx) => {
          const isOpen = expanded.has(lot.id);
          const isLast = idx === MOCK_PRICE_LOTS.length - 1;
          const scopePills = getScopePills(lot);
          const hasRegions = lot.regions.length > 0;
          const hasChannels = lot.channels.length > 0;
          const hasRxC = lot.regionChannelPairs.length > 0;
          return (
            <div key={lot.id} className={!isLast ? "border-b border-border/50" : ""}>
              {/* Summary row */}
              <button
                type="button"
                onClick={() => toggle(lot.id)}
                data-testid={`price-lot-row-${lot.id}`}
                className="w-full grid grid-cols-[1fr_180px_100px_80px_120px_120px_36px] gap-0 px-6 py-3.5 text-left hover:bg-muted/30 transition-colors select-none"
              >
                <span className="font-mono text-xs font-semibold text-[#1f36c7]">
                  {form?.cbuCode ? `${form.cbuCode}-${lot.priceLot}` : lot.priceLot}
                </span>
                <span className="flex items-center gap-1 flex-wrap">
                  {scopePills.map(p => (
                    <span key={p.label} className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium ${p.bg} ${p.text} ${p.border}`}>
                      {p.icon}{p.label}
                    </span>
                  ))}
                </span>
                <span className="text-right font-semibold text-sm tabular-nums">
                  {lot.mrp.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
                <span className="text-center text-xs text-muted-foreground">{lot.currency}</span>
                <span className="text-center text-xs">{formatDateDisplay(lot.validFrom)}</span>
                <span className="text-center text-xs">{formatDateDisplay(lot.validTo)}</span>
                <span className="flex items-center justify-center text-muted-foreground">
                  {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </span>
              </button>

              {/* Expanded detail panel — all applicable sections rendered */}
              {isOpen && (
                <div className="px-6 pb-5 pt-3 bg-[#00b0d7]/[0.03] border-t border-border/40">

                  {/* All India */}
                  {lot.allIndia && (
                    <div className="flex items-center gap-2 mb-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#00b0d7] text-white text-xs font-medium">
                        <Globe className="h-3.5 w-3.5" />
                        All India
                      </span>
                      <p className="text-xs text-muted-foreground italic">Applicable across all states and all channels in India.</p>
                    </div>
                  )}

                  {/* Grid of the three optional sections — shown only when data present */}
                  {(hasRegions || hasChannels || hasRxC) && (
                    <div className={`grid gap-4 ${[hasRegions, hasChannels, hasRxC].filter(Boolean).length === 1 ? "grid-cols-1 max-w-sm" : [hasRegions, hasChannels, hasRxC].filter(Boolean).length === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-3"}`}>

                      {/* Region Specific */}
                      {hasRegions && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <MapPin className="h-3 w-3 text-[#1f36c7]" />
                            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
                              States <span className="normal-case text-muted-foreground/60">({lot.regions.length})</span>
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {lot.regions.map(r => (
                              <Badge key={r} variant="outline" className="text-[10px] px-2 py-0.5 font-normal border-[#1f36c7]/30 text-[#1f36c7] bg-[#1f36c7]/5">
                                <MapPin className="h-2.5 w-2.5 mr-1 shrink-0" />{r}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Channel Specific */}
                      {hasChannels && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <Radio className="h-3 w-3 text-amber-600" />
                            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
                              Channels <span className="normal-case text-muted-foreground/60">({lot.channels.length})</span>
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {lot.channels.map(ch => (
                              <Badge key={ch} variant="outline" className="text-[10px] px-2 py-0.5 font-normal border-amber-300 text-amber-700 bg-amber-50">{ch}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Region × Channel */}
                      {hasRxC && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <Network className="h-3 w-3 text-violet-600" />
                            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
                              Region x Channel <span className="normal-case text-muted-foreground/60">({lot.regionChannelPairs.length})</span>
                            </p>
                          </div>
                          <div className="border border-border/60 rounded-md overflow-hidden max-h-52 overflow-y-auto">
                            <div className="grid grid-cols-[1fr_1fr] px-3 py-1.5 bg-muted/50 border-b border-border/60 text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
                              <span>State</span>
                              <span>Channels</span>
                            </div>
                            {lot.regionChannelPairs.map((pair, i) => (
                              <div key={pair.region + i} className="grid grid-cols-[1fr_1fr] px-3 py-2 border-b border-border/40 last:border-0 hover:bg-muted/20 transition-colors">
                                <div className="flex items-center gap-1.5 text-xs">
                                  <MapPin className="h-3 w-3 text-[#00b0d7] shrink-0" />
                                  {pair.region}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {pair.channels.map(ch => (
                                    <Badge key={ch} variant="outline" className="text-[9px] px-1.5 py-0 h-4 font-normal">{ch}</Badge>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };
  return <PricingTab />;
}