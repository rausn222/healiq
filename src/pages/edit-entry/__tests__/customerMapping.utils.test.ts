import { describe, it, expect } from "vitest";
import { buildCustomerMappingSelectionsFromApi } from "../customerMapping.utils";

describe("buildCustomerMappingSelectionsFromApi", () => {
    it("builds selection state from API cluster_customer_chain_mappings", () => {
        const result = buildCustomerMappingSelectionsFromApi([
            {
                cluster: "Andhra Pradesh",
                subchannel: "CNC",
                customer_chains: [
                    { id: 20, customer_chain_code: "JBTL", customer_chain_description: "JBTL" },
                    { id: 19, customer_chain_code: "METRO", customer_chain_description: "CnC" },
                ],
            },
        ]);

        expect(result).toEqual({
            "Andhra Pradesh": {
                CNC: ["JBTL", "METRO"],
            },
        });
    });

    it("ignores invalid mappings and returns empty object when none exist", () => {
        expect(buildCustomerMappingSelectionsFromApi(undefined)).toEqual({});
        expect(buildCustomerMappingSelectionsFromApi([])).toEqual({});
    });
});
