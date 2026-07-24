import { Redirect } from "wouter";
import { isAuthenticated } from "@/lib/auth";

export default function PublicRoute({ component: Component }: any) {
    if (isAuthenticated()) {
        return <Redirect to="/home" />;
    }
    return <Component />;
}