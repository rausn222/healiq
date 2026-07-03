import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CcrGroup, CcrLineItem, CcrStats, MappingRecord } from "@shared/types/ccr";
import { CCR_ALL } from "@/constants/ccr";

/* ── Mock data ────────────────────────────────────────────────────── */

const MOCK_CCR_ITEMS: CcrLineItem[] = [
  {
    id: "CCR-001",
    cbu: "SEMH1R0",
    predecessorCbu: "SEMH100",
    basepack: "35131",
    basepakDescription: "SURF EXCEL MATIC Liq TL 5L",
    customerChain: "Blinkit",
    customerCode: "10C195",
    changeType: "Artwork + Packaging Change",
    customerCoverage: "National",
    customerBehavior: "Non-Listing",
    triggerState: "fourth",
    triggerColor: "blinking-red",
    group: "action-required",
    executionType: "Semi-Auto",
    newCicRequired: false,
    contentUpdateRequired: false,
    rundownRequired: false,
    successorDoh: 10,
    predecessorDoh: 2,
    assignedCse: "Priya Sharma",
    slaBreached: true,
    slaAgingDays: 5,
    createdAt: "2026-06-01",
    lastActionDate: "2026-06-28",
  },
  {
    id: "CCR-002",
    cbu: "DNTH2R0",
    predecessorCbu: "DNTH200",
    basepack: "41220",
    basepakDescription: "DOVE Nourishing Body Wash 500ml",
    customerChain: "Zepto",
    customerCode: "20Z310",
    changeType: "Formulation Change",
    customerCoverage: "Regional",
    customerBehavior: "Listing",
    triggerState: "third",
    triggerColor: "red",
    group: "action-required",
    executionType: "Semi-Auto",
    newCicRequired: true,
    contentUpdateRequired: true,
    rundownRequired: false,
    successorDoh: 8,
    predecessorDoh: 4,
    assignedCse: "Arjun Mehra",
    slaBreached: false,
    slaAgingDays: 1,
    createdAt: "2026-06-05",
    lastActionDate: "2026-07-01",
  },
  {
    id: "CCR-003",
    cbu: "LXBR3R0",
    predecessorCbu: "LXBR300",
    basepack: "28901",
    basepakDescription: "LUX Bar Soap Rose 4x100g",
    customerChain: "DMart",
    customerCode: "30D422",
    changeType: "Grammage Change",
    customerCoverage: "Regional",
    customerBehavior: "Non-Listing",
    triggerState: "second",
    triggerColor: "amber",
    group: "action-required",
    executionType: "Auto",
    newCicRequired: false,
    contentUpdateRequired: false,
    rundownRequired: false,
    successorDoh: 12,
    predecessorDoh: 5,
    assignedCse: "Sneha Kapoor",
    slaBreached: false,
    slaAgingDays: 0,
    createdAt: "2026-06-10",
    lastActionDate: null,
  },
  {
    id: "CCR-004",
    cbu: "PNDD4R0",
    predecessorCbu: "PNDD400",
    basepack: "52340",
    basepakDescription: "POND'S Super Light Gel 50g",
    customerChain: "Flipkart",
    customerCode: "40F190",
    changeType: "Pricing Change >10%",
    customerCoverage: "National",
    customerBehavior: "Non-Listing",
    triggerState: "first",
    triggerColor: "amber",
    group: "upcoming",
    executionType: "Manual",
    newCicRequired: true,
    contentUpdateRequired: true,
    rundownRequired: true,
    successorDoh: null,
    predecessorDoh: null,
    assignedCse: "Ravi Kumar",
    slaBreached: false,
    slaAgingDays: 0,
    createdAt: "2026-06-15",
    lastActionDate: null,
  },
  {
    id: "CCR-005",
    cbu: "CLRH5R0",
    predecessorCbu: "CLRH500",
    basepack: "63100",
    basepakDescription: "CLEAR Shampoo Anti-Dandruff 340ml",
    customerChain: "Reliance Smart",
    customerCode: "50R800",
    changeType: "Artwork Change",
    customerCoverage: "Regional",
    customerBehavior: "Listing",
    triggerState: "none",
    triggerColor: "none",
    group: "upcoming",
    executionType: "Auto",
    newCicRequired: false,
    contentUpdateRequired: false,
    rundownRequired: false,
    successorDoh: null,
    predecessorDoh: null,
    assignedCse: "Priya Sharma",
    slaBreached: false,
    slaAgingDays: 0,
    createdAt: "2026-06-20",
    lastActionDate: null,
  },
  {
    id: "CCR-006",
    cbu: "KNRC6R0",
    predecessorCbu: "KNRC600",
    basepack: "71250",
    basepakDescription: "KNORR Soup Mix Tomato 15g",
    customerChain: "Spencer's",
    customerCode: "60S210",
    changeType: "Case Config Change",
    customerCoverage: "Regional",
    customerBehavior: "Non-Listing",
    triggerState: "none",
    triggerColor: "none",
    group: "upcoming",
    executionType: "Auto",
    newCicRequired: false,
    contentUpdateRequired: false,
    rundownRequired: false,
    successorDoh: null,
    predecessorDoh: null,
    assignedCse: "Arjun Mehra",
    slaBreached: false,
    slaAgingDays: 0,
    createdAt: "2026-06-22",
    lastActionDate: null,
  },
  {
    id: "CCR-007",
    cbu: "BRLT7R0",
    predecessorCbu: "BRLT700",
    basepack: "80630",
    basepakDescription: "BROOKE BOND Taaza Tea 500g",
    customerChain: "BigBasket",
    customerCode: "70B550",
    changeType: "Formulation + Artwork Change",
    customerCoverage: "National",
    customerBehavior: "Non-Listing",
    triggerState: "fourth",
    triggerColor: "blinking-red",
    group: "completed",
    executionType: "Auto",
    newCicRequired: false,
    contentUpdateRequired: false,
    rundownRequired: false,
    successorDoh: 15,
    predecessorDoh: 1,
    assignedCse: "Sneha Kapoor",
    slaBreached: false,
    slaAgingDays: 0,
    createdAt: "2026-05-10",
    lastActionDate: "2026-06-25",
  },
  {
    id: "CCR-008",
    cbu: "HDRM8R0",
    predecessorCbu: "HDRM800",
    basepack: "92100",
    basepakDescription: "HORLICKS Dairy Milk Refill 500g",
    customerChain: "Swiggy Instamart",
    customerCode: "80S990",
    changeType: "Grammage Change",
    customerCoverage: "Regional",
    customerBehavior: "Listing",
    triggerState: "third",
    triggerColor: "red",
    group: "completed",
    executionType: "Semi-Auto",
    newCicRequired: false,
    contentUpdateRequired: true,
    rundownRequired: false,
    successorDoh: 20,
    predecessorDoh: 0,
    assignedCse: "Ravi Kumar",
    slaBreached: false,
    slaAgingDays: 0,
    createdAt: "2026-05-15",
    lastActionDate: "2026-06-30",
  },
];

export const MOCK_MAPPING_RECORDS: MappingRecord[] = [
  {
    cbu: "SEMH1R0", basepack: "35131", customerChain: "Blinkit",
    customerCode: "1111", cic: "CIC1234", salesOrg: "HL", channel: "MT",
    depot: "XYZ1", status: "Mapped", sourcingDepot: "XYZ1", sourcingType: "Centralized",
    pricingStatus: "Available",
  },
  {
    cbu: "SEMH1R0", basepack: "35131", customerChain: "Blinkit",
    customerCode: "1112", cic: "CIC1234", salesOrg: "HL", channel: "MT",
    depot: "XYZ2", status: "Non-Mapped", sourcingDepot: null, sourcingType: "Centralized",
    pricingStatus: "Not Available",
  },
  {
    cbu: "SEMH1R0", basepack: "35131", customerChain: "Blinkit",
    customerCode: "1113", cic: "CIC1234", salesOrg: "HL", channel: "MT",
    depot: "XYZ3", status: "Mapped", sourcingDepot: "XYZ1", sourcingType: "Centralized",
    pricingStatus: "Partially Available",
  },
];

/* ── Hook ─────────────────────────────────────────────────────────── */

export const useCcrEntries = () => {
  const [activeGroup, setActiveGroup] = useState<CcrGroup>("action-required");
  const [changeTypeFilter, setChangeTypeFilter] = useState(CCR_ALL);
  const [triggerFilter, setTriggerFilter] = useState(CCR_ALL);
  const [customerTypeFilter, setCustomerTypeFilter] = useState(CCR_ALL);
  const [slaFilter, setSlaFilter] = useState(CCR_ALL);
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading } = useQuery<{ data: CcrLineItem[] }>({
    queryKey: ["api", "v1", "ccr", "items"],
    queryFn: async () => {
      // Replace with real API call when backend is ready
      await new Promise((r) => setTimeout(r, 400));
      return { data: MOCK_CCR_ITEMS };
    },
  });

  const allItems: CcrLineItem[] = data?.data ?? [];

  const stats: CcrStats = useMemo(() => ({
    total: allItems.length,
    actionRequired: allItems.filter((i) => i.group === "action-required").length,
    upcoming: allItems.filter((i) => i.group === "upcoming").length,
    completed: allItems.filter((i) => i.group === "completed").length,
    slaBreached: allItems.filter((i) => i.slaBreached).length,
  }), [allItems]);

  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      if (item.group !== activeGroup) return false;

      if (changeTypeFilter !== CCR_ALL && item.changeType !== changeTypeFilter) return false;
      if (triggerFilter !== CCR_ALL && item.triggerState !== triggerFilter) return false;
      if (customerTypeFilter !== CCR_ALL && item.customerCoverage !== customerTypeFilter) return false;
      if (slaFilter === "Breached" && !item.slaBreached) return false;
      if (slaFilter === "On Track" && item.slaBreached) return false;

      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          item.cbu.toLowerCase().includes(q) ||
          item.predecessorCbu.toLowerCase().includes(q) ||
          item.basepakDescription.toLowerCase().includes(q) ||
          item.customerChain.toLowerCase().includes(q) ||
          item.basepack.includes(q)
        );
      }
      return true;
    });
  }, [allItems, activeGroup, changeTypeFilter, triggerFilter, customerTypeFilter, slaFilter, searchQuery]);

  return {
    allItems,
    filteredItems,
    stats,
    isLoading,
    activeGroup,
    setActiveGroup,
    changeTypeFilter,
    setChangeTypeFilter,
    triggerFilter,
    setTriggerFilter,
    customerTypeFilter,
    setCustomerTypeFilter,
    slaFilter,
    setSlaFilter,
    searchQuery,
    setSearchQuery,
  };
};
