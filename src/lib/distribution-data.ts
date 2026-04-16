export interface ChannelDef {
  code: string;
  type: "Core" | "Traditional" | "Modern Trade";
  parent?: string;
}

export const TOP_CHANNELS: ChannelDef[] = [
  { code: "GT", type: "Core" },
  { code: "RD", type: "Core" },
  { code: "KA", type: "Traditional" },
  { code: "CSD", type: "Traditional" },
];

export const MT_SUB_CHANNELS: ChannelDef[] = [
  { code: "Ecom", type: "Modern Trade", parent: "MT" },
  { code: "Qcom", type: "Modern Trade", parent: "MT" },
  { code: "MT Retail", type: "Modern Trade", parent: "MT" },
  { code: "CNC", type: "Modern Trade", parent: "MT" },
];

export const CHANNELS: ChannelDef[] = [
  ...TOP_CHANNELS,
  { code: "MT", type: "Modern Trade" },
  ...MT_SUB_CHANNELS,
];

export interface ClusterDef {
  name: string;
  region: "South" | "West" | "North" | "East";
  depotCount: number;
  stateIds: string[];
  pinX: number;
  pinY: number;
}

// CLUSTERS with depotCount - will be populated dynamically
export const CLUSTERS: ClusterDef[] = [];

// All unique depot codes - will be populated dynamically
export const DEPOTS: string[] = [];

// Returns depots available for the selected geographies
export function getAvailableDepots(selectedGeographies: string[], geographyDepotMap?: Record<string, string[]>): string[] {
  if (!geographyDepotMap || selectedGeographies.length === 0) return [];
  const depotSet = new Set<string>();
  selectedGeographies.forEach(geo => {
    const depots = geographyDepotMap[geo] || [];
    depots.forEach(d => depotSet.add(d));
  });
  return Array.from(depotSet).sort();
}

export function getSelectedRegions(selectedClusters: string[]): string[] {
  const stateIds = new Set<string>();
  for (const cluster of selectedClusters) {
    const def = CLUSTERS.find(c => c.name === cluster);
    if (def) {
      def.stateIds.forEach(s => stateIds.add(s));
    }
  }
  return Array.from(stateIds);
}
