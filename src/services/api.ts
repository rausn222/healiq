import { getAccessToken, getRefreshToken, setTokens, clearTokens } from "./authServices";

export async function apiFetch(url: string, options:any = {}) {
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
