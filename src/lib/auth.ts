import { toast } from "@/hooks/use-toast";
import { unauthToast } from "./constants";

export function isAuthenticated() {
    return !!localStorage.getItem("id_token");
}

export function logout() {
    localStorage.removeItem("id_token");
    toast(unauthToast);
    setTimeout(() => {
        globalThis.location.href = "/login";
    }, 1000);
}
