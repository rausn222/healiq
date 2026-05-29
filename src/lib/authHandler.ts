import { toast } from "@/hooks/use-toast";
import { unauthToast } from "./constants";

let isLoggingOut = false;

export function handleUnauthorized() {
    if (isLoggingOut) return;

    isLoggingOut = true;
    toast(unauthToast);

    setTimeout(() => {
        localStorage.removeItem("id_token");
        globalThis.location.href = "/login";
    }, 1000);
}