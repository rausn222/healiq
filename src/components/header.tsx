import { BarChart3, User } from "lucide-react";
import { useLocation } from "wouter";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,} from "@radix-ui/react-dropdown-menu";
import { Button } from "@/components/ui/button";

export function Header() {
    const [, navigate] = useLocation();
    const { userData } = useNetworkEntries();

    const roleNames = userData?.data?.roles
        ?.map((role: any) => role.role_name)
        .join(", ");

    const handleLogout = () => {
        localStorage.clear();
        sessionStorage.clear();
        localStorage.removeItem("id_token");
        navigate("/", { replace: true });
    };

    return (
        <header className="px-4 sm:px-6 lg:px-10 py-4 sm:py-6 flex items-center justify-between flex-wrap gap-2">
            {/* Logo */}
            <h1
                className="text-xl sm:text-2xl lg:text-3xl font-bold italic text-white tracking-wide"
                style={{ fontFamily: "'Playfair Display', serif" }}
                data-testid="text-logo"
            >
                Unilever
            </h1>

            {/* Right side */}
            <div className="flex flex-row gap-1 items-center">
                <div className="flex items-center gap-2 text-white/70 text-xs sm:text-sm">
                    <BarChart3 className="h-4 w-4" />
                    <span className="whitespace-nowrap">Self-Healing Master</span>
                </div>

                {/* User Menu */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            className="text-white flex items-center gap-2 px-2"
                            data-testid="button-user-menu"
                        >
                            <User className="h-4 w-4 shrink-0 cursor-pointer" />
                        </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        align="end"
                        sideOffset={8}
                        className="w-64 bg-white rounded-xl shadow-lg border p-2"
                    >
                        {/* User Info */}
                        <DropdownMenuLabel className="px-3 py-2">
                            <div className="flex flex-col gap-0.5">
                                <span className="text-sm font-semibold text-gray-900">
                                    {userData?.data?.full_name}
                                </span>
                                <span className="text-xs text-gray-500">
                                    {userData?.data?.email}
                                </span>
                                <span className="text-xs text-gray-500">
                                    Role: {roleNames}
                                </span>
                            </div>
                        </DropdownMenuLabel>

                        <DropdownMenuSeparator className="my-2" />

                        {/* Logout */}
                        <DropdownMenuItem
                            onClick={handleLogout}
                            data-testid="menu-logout"
                            className="mx-1 my-1 px-3 py-2 rounded-md text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 cursor-pointer"
                        >
                            Logout
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}