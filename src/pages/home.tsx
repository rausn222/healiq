import { useLocation } from "wouter";
import { Network, BookOpen, BarChart3, Layers, Settings, User } from "lucide-react";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@radix-ui/react-dropdown-menu";
import { Button } from "@/components/ui/button";

const MODULES = [
  {
    id: "network",
    title: "Network Planning",
    subtitle: "Network Visibility Central",
    description:
      "Manage new launches and relaunches end-to-end. Track CBU lifecycle from creation through network transition with real-time visibility across all stakeholders.",
    icon: Network,
    path: "/dashboard",
    accent: "from-[#1f36c7] to-[#0d8ecf]",
    features: ["CBU Listing Master", "Status Flow Tracking", "Distribution & Sourcing Matrix", "Lifecycle Flags"],
    badge: "Active",
  },
  {
    id: "paid-bible",
    title: "Paid Bible",
    subtitle: "Assortment & Listing Automation",
    description:
      "Centralized system for tracking, validating, and reporting all assortment across channels. Answers what to sell, where, to whom, how, and when.",
    icon: BookOpen,
    path: "/paid-bible",
    accent: "from-[#0d8ecf] to-[#00b0d7]",
    features: ["Basepack & Material Matrix", "Geo Applicability", "Network Updates Feed", "Amendment Requests"],
    badge: "New",
  },
  {
    id: "admin",
    title: "Admin Center",
    subtitle: "Configuration & Management",
    description:
      "Manage reference data, users, roles, and system configuration. Control channels, clusters, depots, and access permissions across the portal.",
    icon: Settings,
    path: "/admin",
    accent: "from-[#6366f1] to-[#8b5cf6]",
    features: ["Reference Data Management", "User & Role Management", "System Settings", "Security & Audit Logs"],
    badge: "Admin",
  },
];

export default function HomePage() {
  const [, navigate] = useLocation();
  const { userData } = useNetworkEntries();

  const isAdmin = userData?.data.roles?.some(
    (r: any) => r.role_name === "Admin"
  );

  const visibleModules = MODULES.filter((mod) => {
    if (mod.id === "admin") {
      return isAdmin;
    }
    return true;
  });
  const roleNames = userData?.data.roles.map((role: any) => role.role_name).join(", ");
  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.removeItem("id_token");
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1f36c7] via-[#0d8ecf] to-[#00b0d7] flex flex-col">
      {/* Header */}
      <header className="px-4 sm:px-6 lg:px-10 py-4 sm:py-6 flex items-center justify-between flex-wrap gap-2">
        <h1
          className="text-xl sm:text-2xl lg:text-3xl font-bold italic text-white tracking-wide"
          style={{ fontFamily: "'Playfair Display', serif" }}
          data-testid="text-logo"
        >
          Unilever
        </h1>
        <div className="flex flex-row gap-1">
          <div className="flex items-center gap-2 text-white/70 text-xs sm:text-sm">
            <BarChart3 className="h-4 w-4" />
            <span className="whitespace-nowrap">Self-Healing Master</span>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="text-white flex items-center gap-2 px-2 no-default-hover-elevate no-default-active-elevate"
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
                className="mx-1 my-1 px-3 py-2 rounded-md text-sm font-medium text-red-600 
                  bg-red-50 hover:bg-red-100 focus:bg-red-100 cursor-pointer"
              >
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pb-10 sm:pb-16">
        <div className="text-center mb-10 sm:mb-16 max-w-full">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/25 rounded-full px-3 sm:px-4 py-1.5 mb-4 sm:mb-6">
            <Layers className="h-3.5 w-3.5 text-white/80" />
            <span className="text-white/90 text-[10px] sm:text-xs font-medium tracking-wide uppercase">
              Network Visibility Portal
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-white mb-3 sm:mb-4 leading-tight">
            Choose Your Module
          </h2>
          <p className="text-white/70 text-sm sm:text-base lg:text-lg max-w-xl mx-auto px-2">
            An integrated platform for end-to-end network launch automation, assortment management, and supply chain visibility.
          </p>
        </div>

        {/* Module Cards */}
        <div className={`grid gap-4 sm:gap-6 w-full max-w-6xl ${visibleModules.length === 2 ? "grid-cols-1 sm:grid-cols-2 place-items-center" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"}`}>
          {visibleModules.map((mod) => {
            const Icon = mod.icon;
            let badgeClassName: string;
            if (mod.badge === "New") {
              badgeClassName = "bg-emerald-400/20 text-emerald-200 border border-emerald-400/30";
            } else if (mod.badge === "Admin") {
              badgeClassName = "bg-violet-400/20 text-violet-200 border border-violet-400/30";
            } else {
              badgeClassName = "bg-white/20 text-white/80 border border-white/25";
            }

            return (
              <button
                key={mod.id}
                data-testid={`module-card-${mod.id}`}
                onClick={() => navigate(mod.path)}
                className="group relative w-full max-w-md sm:max-w-none bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 sm:p-6 lg:p-8 text-left hover:bg-white/20 hover:border-white/40 hover:scale-[1.02] transition-all duration-200 shadow-xl hover:shadow-2xl"
              >
                {/* Badge */}
                <div className="absolute top-4 right-4 sm:top-5 sm:right-5">
                  <span
                    className={`text-[10px] sm:text-xs font-semibold px-2 py-1 rounded-full ${badgeClassName}`}
                  >
                    {mod.badge}
                  </span>
                </div>

                {/* Icon */}
                <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${mod.accent} flex items-center justify-center mb-4 sm:mb-5 shadow-lg`}>
                  <Icon className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
                </div>

                {/* Title */}
                <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-white mb-1">{mod.title}</h3>
                <p className="text-white/50 text-[10px] sm:text-xs font-medium uppercase tracking-wider mb-2 sm:mb-3">{mod.subtitle}</p>
                <p className="text-white/75 text-xs sm:text-sm leading-relaxed mb-4 sm:mb-6">{mod.description}</p>

                {/* Features */}
                <ul className="space-y-1 sm:space-y-1.5 mb-4 sm:mb-7">
                  {mod.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-white/70 text-xs sm:text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/50 flex-shrink-0" />
                      <span className="truncate">{f}</span>
                    </li>
                  ))}
                </ul>

              </button>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center px-4 pb-6 sm:pb-8 text-white/40 text-[10px] sm:text-xs">
        Unilever Supply Chain · Network Visibility Portal · Part of Self-Healing Master
      </footer>
    </div>
  );
}