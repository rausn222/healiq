import { getAccessToken, getRefreshToken, setTokens, clearTokens } from "./authServices";

export async function apiFetch(url, options = {}) {
    let accessToken = getAccessToken();
    options.headers = {
        ...(options.headers),
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
    };

    let response = await fetch(url, options);

    // Access token expired
    if (response.status === 401) {

        const refreshToken = getRefreshToken();

        const refreshResponse = await fetch("/api/refresh", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ refreshToken })
        });

        if (!refreshResponse.ok) {
            clearTokens();
            globalThis.location.href = "/login";
            return;
        }

        const data = await refreshResponse.json();
        setTokens(data.accessToken, data.refreshToken);
        // Retry original request
        options.headers.Authorization = `Bearer ${data.accessToken}`;
        response = await fetch(url, options);
    }
    return response;
}

export async function exportData(filters) {
    const queryParams = new URLSearchParams();

    // Add status filter if not "all"
    if (filters.status && filters.status !== "all") {
        queryParams.append("status", filters.status);
    }

    // Add business_group filter if not "all"
    if (filters.bg && filters.bg !== "all") {
        queryParams.append("business_group", filters.bg);
    }

    // Add assigned_person filter if not "all"
    if (filters.assignee && filters.assignee !== "all") {
        queryParams.append("assigned_person", filters.assignee);
    }

    // Add month filter if not "all"
    if (filters.month && filters.month !== "all") {
        queryParams.append("month", filters.month);
    }

    // Add year filter if not "all"
    if (filters.year && filters.year !== "all") {
        queryParams.append("year", filters.year);
    }

    const url = `/api/v1/cbu-listings/export-data?${queryParams.toString()}`;
    const response = await apiFetch(url);

    if (!response.ok) {
        throw new Error(`Export failed: ${response.statusText}`);
    }

    return response;
}
