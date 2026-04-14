import { useState } from "react";
import { formatDateDisplay } from "@/lib/date-utils";
import { Badge } from "@/components/ui/badge";
import {
  Globe,
  MapPin,
  ChevronDown,
  ChevronRight,
  Network,
  Radio,
} from "lucide-react";

/* =======================
   Types
======================= */

type RegionChannelPair = {
  state: string;
  channels: string[];
};

type ScopeDetails = {
  all_india: boolean;
  states: string[];
  channels: string[];
  region_channel: RegionChannelPair[];
};

type PriceLot = {
  price_lot_id: string;
  lot: string;
  mrp: number;
  currency: string;
  valid_from: string;
  valid_to: string;
  scopes: ("all_india" | "region" | "channel" | "region_channel")[];
  scope_details: ScopeDetails;
};

type PricingTabData = {
  cbu_code: string;
  total_lots: number;
  price_lots: PriceLot[];
};

/* =======================
   Mock API Response
======================= */

const pricingTabData: PricingTabData = {
  cbu_code: "50008901",
  total_lots: 4,
  price_lots: [
    {
      price_lot_id: "CBU-50008901-01",
      lot: "01",
      mrp: 199.0,
      currency: "INR",
      valid_from: "2024-01-01",
      valid_to: "2024-06-30",
      scopes: ["all_india"],
      scope_details: {
        all_india: true,
        states: [],
        channels: [],
        region_channel: [],
      },
    },
    {
      price_lot_id: "CBU-50008901-02",
      lot: "02",
      mrp: 215.0,
      currency: "INR",
      valid_from: "2024-07-01",
      valid_to: "2024-12-31",
      scopes: ["region"],
      scope_details: {
        all_india: false,
        states: [
          "Maharashtra B",
          "Delhi",
          "Tamil Nadu",
          "West Bengal",
          "Gujarat",
          "Chandigarh",
        ],
        channels: [],
        region_channel: [],
      },
    },
    {
      price_lot_id: "CBU-50008901-03",
      lot: "03",
      mrp: 229.0,
      currency: "INR",
      valid_from: "2025-01-01",
      valid_to: "2025-06-30",
      scopes: ["channel"],
      scope_details: {
        all_india: false,
        states: [],
        channels: ["GT", "Ecom"],
        region_channel: [],
      },
    },
    {
      price_lot_id: "CBU-50008901-04",
      lot: "04",
      mrp: 245.0,
      currency: "INR",
      valid_from: "2025-07-01",
      valid_to: "2025-12-31",
      scopes: ["region", "channel", "region_channel"],
      scope_details: {
        all_india: false,
        states: [
          "Maharashtra B",
          "Delhi",
          "Tamil Nadu",
          "West Bengal",
          "Gujarat",
          "Chandigarh",
        ],
        channels: ["GT", "Ecom"],
        region_channel: [
          { state: "Maharashtra B", channels: ["GT", "MT Retail"] },
          { state: "Delhi", channels: ["KA", "Ecom"] },
          { state: "Tamil Nadu", channels: ["GT", "CSD"] },
          { state: "West Bengal", channels: ["MT Retail"] },
          { state: "Gujarat", channels: ["GT", "KA", "Ecom"] },
        ],
      },
    },
  ],
};

/* =======================
   Helpers
======================= */

const getScopePills = (lot: PriceLot) =>
  lot.scopes.map(scope => {
    switch (scope) {
      case "all_india":
        return {
          key: scope,
          label: "All India",
          icon: <Globe className="h-3 w-3" />,
          bg: "bg-[#00b0d7]",
          text: "text-white",
          border: "",
        };
      case "region":
        return {
          key: scope,
          label: "Region",
          icon: <MapPin className="h-3 w-3" />,
          bg: "bg-[#1f36c7]/10",
          text: "text-[#1f36c7]",
          border: "border border-[#1f36c7]/30",
        };
      case "channel":
        return {
          key: scope,
          label: "Channel",
          icon: <Radio className="h-3 w-3" />,
          bg: "bg-amber-50",
          text: "text-amber-700",
          border: "border border-amber-300",
        };
      case "region_channel":
        return {
          key: scope,
          label: "Reg×Ch",
          icon: <Network className="h-3 w-3" />,
          bg: "bg-violet-50",
          text: "text-violet-700",
          border: "border border-violet-300",
        };
    }
  });

/* =======================
   Component
======================= */

export default function PricingData() {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (id: string) =>
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="grid grid-cols-[1fr_180px_100px_80px_120px_120px_36px] px-6 py-2 bg-muted/40 border-y text-[11px] font-medium uppercase text-muted-foreground">
        <span>Price Lot</span>
        <span>Scope</span>
        <span className="text-right">MRP</span>
        <span className="text-center">Currency</span>
        <span className="text-center">Valid From</span>
        <span className="text-center">Valid To</span>
        <span />
      </div>

      {pricingTabData.price_lots.map((lot, idx) => {
        const isOpen = expanded.has(lot.price_lot_id);
        const { states, channels, region_channel, all_india } =
          lot.scope_details;

        return (
          <div
            key={lot.price_lot_id}
            className={
              idx !== pricingTabData.price_lots.length - 1
                ? "border-b border-border/50"
                : ""
            }
          >
            {/* Summary Row */}
            <button
              type="button"
              onClick={() => toggle(lot.price_lot_id)}
              className="w-full grid grid-cols-[1fr_180px_100px_80px_120px_120px_36px] px-6 py-3.5 text-left hover:bg-muted/30"
            >
              <span className="font-mono text-xs font-semibold text-[#1f36c7]">
                {lot.price_lot_id}
              </span>

              <span className="flex flex-wrap gap-1">
                {getScopePills(lot).map(p => (
                  <span
                    key={p.key}
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium ${p.bg} ${p.text} ${p.border}`}
                  >
                    {p.icon}
                    {p.label}
                  </span>
                ))}
              </span>

              <span className="text-right font-semibold tabular-nums">
                {lot.mrp.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                })}
              </span>

              <span className="text-center text-xs">{lot.currency}</span>
              <span className="text-center text-xs">
                {formatDateDisplay(lot.valid_from)}
              </span>
              <span className="text-center text-xs">
                {formatDateDisplay(lot.valid_to)}
              </span>
              <span className="flex justify-center">
                {isOpen ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </span>
            </button>

            {/* Expanded */}
            {isOpen && (
              <div className="px-6 py-4 bg-[#00b0d7]/5 border-t">
                {all_india && (
                  <div className="flex items-center gap-2 mb-4">
                    <span className="px-3 py-1.5 rounded-full bg-[#00b0d7] text-white text-xs flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5" />
                      All India
                    </span>
                    <p className="text-xs italic text-muted-foreground">
                      Applicable across all states and channels.
                    </p>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-3">
                  {/* Regions */}
                  {states.length > 0 && (
                    <div>
                      <p className="text-[10px] uppercase mb-1">
                        States ({states.length})
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {states.map(s => (
                          <Badge
                            key={s}
                            variant="outline"
                            className="text-[10px]"
                          >
                            <MapPin className="h-2.5 w-2.5 mr-1" />
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Channels */}
                  {channels.length > 0 && (
                    <div>
                      <p className="text-[10px] uppercase mb-1">
                        Channels ({channels.length})
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {channels.map(c => (
                          <Badge
                            key={c}
                            variant="outline"
                            className="text-[10px]"
                          >
                            {c}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Region x Channel */}
                  {region_channel.length > 0 && (
                    <div>
                      <p className="text-[10px] uppercase mb-1">
                        Region × Channel
                      </p>
                      <div className="border rounded-md">
                        {region_channel.map((rc, i) => (
                          <div
                            key={rc.state + i}
                            className="flex justify-between px-2 py-2 border-b last:border-0"
                          >
                            <span className="text-xs">{rc.state}</span>
                            <div className="flex gap-1">
                              {rc.channels.map(ch => (
                                <Badge
                                  key={ch}
                                  variant="outline"
                                  className="text-[9px]"
                                >
                                  {ch}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}