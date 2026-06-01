/**
 * Helper functions for edit-entry component
 * Contains utility functions for sourcing matrix, permissions, and UI logic
 */

export function getClusterById(clusterId: number, clusters: any[]) {
    return clusters.find(c => c.cluster_id === clusterId);
}

export function collectGeosAndDepots(
    sourcingMatrix: any[],
    selectedGeo: string[],
    clusters: any[]
) {
    const DEPOT_KEY_SEPARATOR = "::";
    const geos = new Set<string>();
    const depots = new Set<string>();

    sourcingMatrix.forEach(item => {
        const cluster = getClusterById(item.cluster_id, clusters);
        if (!cluster || !selectedGeo.includes(cluster.cluster_name)) return;

        geos.add(cluster.cluster_name);

        item.depots?.forEach((depot: any) => {
            const depotObj = cluster.depots?.find(
                (d: { depot_id: any; }) => d.depot_id === depot.depot_id
            );
            if (depotObj) {
                const prefixedKey = `${cluster.cluster_name}${DEPOT_KEY_SEPARATOR}${depotObj.depot_code}`;
                depots.add(prefixedKey);
            }
        });
    });

    return { geos, depots };
}

export function getAllAvailableDepots(selectedGeo: string[], clusters: any[]) {
    const DEPOT_KEY_SEPARATOR = "::";
    const allDepots = new Set<string>();

    selectedGeo.forEach(geoName => {
        const cluster = clusters.find(c => c.cluster_name === geoName);
        cluster?.depots?.forEach((d: any) => {
            const prefixedKey = `${geoName}${DEPOT_KEY_SEPARATOR}${d.depot_code}`;
            allDepots.add(prefixedKey);
        });
    });

    return allDepots;
}

export function areAllDepotsSelected(
    selected: Set<string>,
    available: Set<string>
) {
    if (selected.size !== available.size) return false;
    return Array.from(selected).every(d => available.has(d));
}

export const getEditRestrictionMessage = (isViewer: boolean) =>
    isViewer ? "Viewers cannot edit entries"
        : "You don't have permission to edit this entry";

export const getTooltip = (canEditEntry: boolean) =>
    canEditEntry ? false : undefined;

export const conditionString = (condition: boolean, string1: string, string2: string) =>
    condition ? string1 : string2;

export function chooseResponse(length: any, data1: any, data2: any) {
    if (length > 0) {
        return data1;
    }
    return data2;
}
