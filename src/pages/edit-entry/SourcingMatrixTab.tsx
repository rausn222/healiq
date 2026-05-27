import React from "react";
import { SourcingMatrix } from "@/components/SourcingMatrix";

interface SourcingMatrixTabProps {
    sourcingMode: "decentralized" | "centralized";
    selectedGeo: string[];
    centralizedGeo: string[];
    selectedDepots: string[];
    centralizedDepots: string[];
    handleSourcingModeChange: (mode: "decentralized" | "centralized") => void;
    toggleCentralizedDepot: (depotKey: string) => void;
    toggleAllDepotsInGeo: (depotKeys: string[]) => void;
    toggleCentralizedGeo: (geoName: string) => void;
    clusters: any[];
    isReadOnly: boolean;
}

export const SourcingMatrixTab: React.FC<SourcingMatrixTabProps> = ({
    sourcingMode,
    selectedGeo,
    centralizedGeo,
    selectedDepots,
    centralizedDepots,
    handleSourcingModeChange,
    toggleCentralizedDepot,
    toggleAllDepotsInGeo,
    toggleCentralizedGeo,
    clusters,
    isReadOnly,
}) => {
    return (
        <SourcingMatrix
            sourcingMode={sourcingMode}
            selectedGeo={selectedGeo}
            centralizedGeo={centralizedGeo}
            selectedDepots={selectedDepots}
            centralizedDepots={centralizedDepots}
            handleSourcingModeChange={handleSourcingModeChange}
            toggleCentralizedDepot={toggleCentralizedDepot}
            toggleAllDepotsInGeo={toggleAllDepotsInGeo}
            toggleCentralizedGeo={toggleCentralizedGeo}
            clusters={clusters}
            isReadOnly={isReadOnly}
        />
    );
};
