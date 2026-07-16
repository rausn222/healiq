import { Redirect } from "wouter";
import { isAuthenticated } from "@/lib/auth";

export default function ProtectedRoute({
    component: Component,
    ...rest
}: any) {
    if (!isAuthenticated()) {
        return <Redirect to="/login" />;
    }

    return <Component {...rest} />;
}