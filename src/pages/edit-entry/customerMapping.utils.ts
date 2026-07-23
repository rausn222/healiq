export interface CustomerChainMapping {
    cluster?: string;
    subchannel?: string;
    customer_chains?: Array<{
        id?: number | string;
        customer_chain_code?: string;
        customer_chain_description?: string;
    }>;
}

const normalizeCustomerMappingSubchannel = (subchannel?: string) => {
    if (!subchannel) return "";

    const normalized = String(subchannel).trim().toUpperCase();
    if (normalized === "RETAIL" || normalized === "MT RETAIL") {
        return "MT RETAIL";
    }

    return normalized;
};

export const buildCustomerMappingSelectionsFromApi = (
    mappings?: CustomerChainMapping[]
): Record<string, Record<string, string[]>> => {
    if (!Array.isArray(mappings)) return {};

    return mappings.reduce<Record<string, Record<string, string[]>>>((acc, mapping) => {
        const clusterName = mapping.cluster;
        const subchannel = normalizeCustomerMappingSubchannel(mapping.subchannel);
        const chains = mapping.customer_chains;

        if (!clusterName || !subchannel || !Array.isArray(chains)) return acc;

        const selectedValues = chains
            .map((chain) => {
                if (chain?.customer_chain_code != null && String(chain.customer_chain_code).trim() !== "") {
                    return String(chain.customer_chain_code);
                }
                if (chain?.id != null && String(chain.id).trim() !== "") {
                    return String(chain.id);
                }
                return null;
            })
            .filter((value): value is string => Boolean(value));

        if (selectedValues.length === 0) return acc;

        acc[clusterName] = {
            ...(acc[clusterName]),
            [subchannel]: selectedValues,
        };

        return acc;
    }, {});
};
