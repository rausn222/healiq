import { describe, expect, it } from "vitest";
import { getOptionsFromRemoteData } from "../CustomerMappingTab";

describe("getOptionsFromRemoteData", () => {
    it("uses customer chain code as the dropdown label", () => {
        const remoteData = [
            {
                cluster: "Andhra Pradesh",
                subchannels: [
                    {
                        subchannel: "CNC",
                        customer_chains: [
                            {
                                id: 133,
                                customer_chain_code: "BIPL",
                                customer_chain_description: "CnC",
                            },
                        ],
                    },
                ],
            },
        ];

        const options = getOptionsFromRemoteData(remoteData, "Andhra Pradesh", "CNC");

        expect(options).toEqual([{ label: "BIPL", value: "BIPL" }]);
    });
});
