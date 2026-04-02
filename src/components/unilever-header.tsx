import { Search, Bell, User, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useLocation } from "wouter";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuItem } from "@radix-ui/react-dropdown-menu";

export function UnileverHeader() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [location, navigate] = useLocation();
  const { userData } = useNetworkEntries();

  const navItems: { label: string; path: string }[] = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "My Queue", path: "/my-queue" },
    { label: "Reports", path: "/reports" },
    { label: "Admin Center", path: "/admin" },
  ];


  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.removeItem("id_token");
    navigate("/", { replace: true });
  };


  return (
    <header className="sticky top-0 z-50" data-testid="header">
      <div className="bg-gradient-to-r from-[#1f36c7] via-[#0d8ecf] to-[#00b0d7] text-white">
        <div className="flex items-center justify-between px-6 py-3 min-w-0">
          <div className="flex items-center gap-8 min-w-0 flex-1">
            <h1
              className="text-2xl font-bold italic tracking-wide"
              style={{ fontFamily: "'Playfair Display', serif" }}
              data-testid="text-logo"
            >
              Unilever
            </h1>
            <nav className="hidden lg:flex items-center">
              <div className="bg-white/20 backdrop-blur-sm rounded-full px-2 py-1.5 flex items-center gap-0.5 shadow-inner shadow-black/10">
                {navItems.map((item) => (
                  <NavItem
                    key={item.path}
                    label={item.label}
                    active={location === item.path}
                    onClick={() => navigate(item.path)}
                  />
                ))}
              </div>
            </nav>
          </div>
          <div className="flex items-center gap-3 min-w-0">
            {searchOpen ? (
              <div className="flex items-center gap-2">
                <Input
                  type="search"
                  placeholder="Search entries..."
                  className="h-8 w-48 bg-white/20 border-white/30 text-white placeholder:text-white/60 text-sm"
                  data-testid="input-search"
                  autoFocus
                  onBlur={() => setSearchOpen(false)}
                />
              </div>
            ) : (
              <Button
                size="icon"
                variant="ghost"
                className="text-white no-default-hover-elevate no-default-active-elevate"
                onClick={() => setSearchOpen(true)}
                data-testid="button-search"
              >
                <Search className="h-4 w-4" />
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              className="text-white no-default-hover-elevate no-default-active-elevate relative"
              data-testid="button-notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1 right-1 h-2 w-2 bg-orange-400 rounded-full" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="text-white flex items-center gap-2 px-2 no-default-hover-elevate no-default-active-elevate"
                  data-testid="button-user-menu"
                >
                  <div className="flex flex-col text-left leading-tight">
                    <span className="text-xs font-medium text-white" data-testid="text-username">
                      {userData?.data?.full_name}
                    </span>
                    <span className="text-[10px] text-white/80" data-testid="text-useremail">
                      {userData?.data?.email}
                    </span>
                  </div>
                  <User className="h-4 w-4 shrink-0" />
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
                      Raushan Kumar
                    </span>
                    <span className="text-xs text-gray-500">
                      raushan.kumar2@unilever.com
                    </span>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator className="my-2" />

                {/* Logout */}
                <DropdownMenuItem
                  onClick={handleLogout}
                  data-testid="menu-logout"
                  className="mx-1 my-1 px-3 py-2 rounded-md text-sm font-medium text-red-600 
                  bg-red-50 hover:bg-red-100 focus:bg-red-100 cursor-pointer"
                >
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      <div className="bg-white from-[#1f36c7]/5 via-[#0d8ecf]/5 to-[#00b0d7]/5 border-b border-border">
        <div className="px-6 py-2 flex items-center gap-2">
          <span className="text-xs text-muted-foreground" data-testid="text-breadcrumb">
            Central Portal
          </span>
          <span className="text-xs text-muted-foreground">/</span>
          <span className="text-xs font-medium" data-testid="text-breadcrumb-current">
            Network Visibility
          </span>
        </div>
      </div>
    </header>
  );
}

function NavItem({ label, active = false, onClick }: { label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-150 ${active
        ? "bg-white text-[#0d8ecf] shadow-sm"
        : "text-white hover:text-white hover:bg-white/15"
        }`}
      data-testid={`nav-${label.toLowerCase().replace(/\s/g, "-")}`}
    >
      {label}
    </button>
  );
}
