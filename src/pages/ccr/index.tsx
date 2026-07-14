import React, { useState, isValidElement, cloneElement } from "react";
import { useCcrEntries } from "@/controllers/useCcrEntries";
import { CCR_ALL, CCR_CHANGE_TYPES, CCR_GROUPS, CCR_PAGE_DESCRIPTION, CCR_PAGE_TITLE, DOH_THRESHOLDS } from "@/constants/ccr";
import { CcrGroup, CcrLineItem } from "@shared/types/ccr";
import { WorkspaceTable } from "./WorkspaceTable";
import { CcrDetailView } from "./CcrDetailView";
import { MasterMaintenance } from "./MasterMaintenance";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Activity, AlertTriangle, CheckCircle2, Clock, Download, PlusCircle, Search } from "lucide-react";

/* ── KPI card ─────────────────────────────────────────────────────── */
function KpiCard({
  label, value, icon, variant = "default",
}: Readonly<{
  label: string;
  value: number;
  icon: React.ReactNode;
  variant?: "default" | "danger" | "warning" | "success";
}>) {
  const variantMap: Record<string, { gradient: string; textColor: string }> = {
    default: { gradient: "from-[#1f36c7] to-[#0d8ecf]", textColor: "text-white" },
    danger: { gradient: "from-rose-400 to-rose-600", textColor: "text-white" },
    warning: { gradient: "from-amber-400 to-orange-500", textColor: "text-white" },
    success: { gradient: "from-emerald-500 to-teal-500", textColor: "text-white" },
  };

  const cfg = variantMap[variant] || variantMap.default;

  return (
    <Card className={`bg-gradient-to-br ${cfg.gradient} border-0 hover-elevate`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className={`text-sm ${cfg.textColor} opacity-85`}>{label}</p>
            <p className={`text-2xl font-bold mt-1 ${cfg.textColor}`}>{value}</p>
          </div>
          <div className="bg-white/10 p-3 rounded-md flex items-center justify-center">
            {isValidElement(icon)
              ? cloneElement(icon as React.ReactElement, { className: `h-6 w-6 ${cfg.textColor} opacity-95` })
              : icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Group tab ────────────────────────────────────────────────────── */
function GroupTab({
  group, label, count, active, onClick,
}: Readonly<{
  group: CcrGroup;
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}>) {
  const dotCls: Record<CcrGroup, string> = {
    "action-required": "bg-red-500",
    upcoming: "bg-amber-400",
    completed: "bg-emerald-500",
  };

  return (
    <button
      onClick={onClick}
      data-testid={`tab-ccr-${group}`}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
        active
          ? "bg-background text-foreground shadow-sm border border-border/50"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      <span className={cn("h-2 w-2 rounded-full shrink-0", dotCls[group])} />
      {label}
      <span className={cn(
        "ml-1 text-[11px] font-bold rounded-full px-1.5 py-0.5",
        active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
      )}>
        {count}
      </span>
    </button>
  );
}

/* ── Main workspace ───────────────────────────────────────────────── */
export function CcrWorkspace() {
  const {
    filteredItems, stats, isLoading,
    activeGroup, setActiveGroup,
    changeTypeFilter, setChangeTypeFilter,
    triggerFilter, setTriggerFilter,
    customerTypeFilter, setCustomerTypeFilter,
    slaFilter, setSlaFilter,
    searchQuery, setSearchQuery,
  } = useCcrEntries();

  const [selectedItem, setSelectedItem] = useState<CcrLineItem | null>(null);
  const [view, setView] = useState<"workspace" | "master-maintenance">("workspace");

  // Detail view
  if (selectedItem) {
    return (
      <div className="p-6">
        <CcrDetailView item={selectedItem} onBack={() => setSelectedItem(null)} />
      </div>
    );
  }

  // Master maintenance view
  if (view === "master-maintenance") {
    return (
      <div className="p-6 space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setView("workspace")}
          className="gap-1.5 text-muted-foreground hover:text-foreground -ml-2"
        >
          ← CCR Workspace
        </Button>
        <MasterMaintenance />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* ── Page header ─────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">{CCR_PAGE_TITLE}</h1>
          <p className="text-sm text-muted-foreground mt-1">{CCR_PAGE_DESCRIPTION}</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
        </div>
      </div>

      {/* ── KPI row ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KpiCard label="Total Items" value={stats.total} icon={<Activity className="h-4 w-4 text-muted-foreground" />} />
        <KpiCard label="Action Required" value={stats.actionRequired} icon={<AlertTriangle className="h-4 w-4 text-red-500" />} variant="danger" />
        <KpiCard label="Upcoming" value={stats.upcoming} icon={<Clock className="h-4 w-4 text-amber-500" />} variant="warning" />
        <KpiCard label="Completed" value={stats.completed} icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />} variant="success" />
        {/* <KpiCard label="SLA Breached" value={stats.slaBreached} icon={<ShieldAlert className="h-4 w-4 text-red-600" />} variant="danger" /> */}
      </div>

      {/* ── Group tabs ───────────────────────────────────────────────── */}
      <div className="flex items-center gap-1 bg-muted rounded-lg p-1 w-fit border">
        {CCR_GROUPS.map(({ value, label }) => {
          let count = stats.completed;

          if (value === "action-required") {
            count = stats.actionRequired;
          } else if (value === "upcoming") {
            count = stats.upcoming;
          }

          return (
            <GroupTab
              key={value}
              group={value}
              label={label}
              count={count}
              active={activeGroup === value}
              onClick={() => setActiveGroup(value)}
            />
          );
        })}
      </div>

      {/* ── Filters ──────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search CBU, basepack, customer…"
            className="pl-8 h-8 text-xs w-56"
            data-testid="input-ccr-search"
          />
        </div>

        {/* Change type */}
        <Select value={changeTypeFilter} onValueChange={setChangeTypeFilter}>
          <SelectTrigger className="h-8 text-xs w-44" data-testid="select-change-type">
            <SelectValue placeholder="Change Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={CCR_ALL}>All Change Types</SelectItem>
            {CCR_CHANGE_TYPES.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Trigger stage */}
        <Select value={triggerFilter} onValueChange={setTriggerFilter}>
          <SelectTrigger className="h-8 text-xs w-44" data-testid="select-trigger">
            <SelectValue placeholder="Trigger Stage" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={CCR_ALL}>All Triggers</SelectItem>
            <SelectItem value="none">No Trigger</SelectItem>
            <SelectItem value="first">1st — Production Started</SelectItem>
            <SelectItem value="second">2nd — Post FTR</SelectItem>
            <SelectItem value="third">3rd — Stock Movement</SelectItem>
            <SelectItem value="fourth">4th — Inventory Threshold</SelectItem>
          </SelectContent>
        </Select>

        {/* Customer type */}
        <Select value={customerTypeFilter} onValueChange={setCustomerTypeFilter}>
          <SelectTrigger className="h-8 text-xs w-36" data-testid="select-customer-type">
            <SelectValue placeholder="Customer Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={CCR_ALL}>All Types</SelectItem>
            <SelectItem value="National">National</SelectItem>
            <SelectItem value="Regional">Regional</SelectItem>
          </SelectContent>
        </Select>

        {/* SLA */}
        <Select value={slaFilter} onValueChange={setSlaFilter}>
          <SelectTrigger className="h-8 text-xs w-32" data-testid="select-sla">
            <SelectValue placeholder="SLA Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={CCR_ALL}>All SLA</SelectItem>
            <SelectItem value="Breached">Breached</SelectItem>
            <SelectItem value="On Track">On Track</SelectItem>
          </SelectContent>
        </Select>

        {/* Reset filters */}
        {(changeTypeFilter !== CCR_ALL || triggerFilter !== CCR_ALL || customerTypeFilter !== CCR_ALL || slaFilter !== CCR_ALL || searchQuery) && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-xs text-muted-foreground"
            onClick={() => {
              setChangeTypeFilter(CCR_ALL);
              setTriggerFilter(CCR_ALL);
              setCustomerTypeFilter(CCR_ALL);
              setSlaFilter(CCR_ALL);
              setSearchQuery("");
            }}
          >
            Clear filters
          </Button>
        )}
      </div>

      {/* ── Table ────────────────────────────────────────────────────── */}
      <WorkspaceTable
        data={filteredItems}
        isLoading={isLoading}
        onViewDetails={setSelectedItem}
      />

      {/* DOH threshold note */}
      <p className="text-[11px] text-muted-foreground">
        DOH approval threshold: Successor &gt; {DOH_THRESHOLDS.successorMin} days AND Predecessor &lt; {DOH_THRESHOLDS.predecessorMax} days.
        National customers evaluated on top {DOH_THRESHOLDS.nationalContributionPct}% contributing depots (CLOT).
        Escalation triggered after {DOH_THRESHOLDS.escalationDays} calendar days of inaction.
      </p>
    </div>
  );
}

export default CcrWorkspace;
