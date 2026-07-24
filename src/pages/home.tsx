import { useEffect } from "react";
import { useLocation } from "wouter";
import { Layers, LoaderCircle } from "lucide-react";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { UnileverHeader } from "@/components/unilever-header";
import { home, MODULES } from "@/lib/constants";


export default function HomePage() {
  const [, navigate] = useLocation();
  const { userData } = useNetworkEntries();

  const hasUserData = Boolean(userData?.data);

  const isAdmin = userData?.data?.roles?.some(
    (r: any) => r.role_name === "Admin"
  );

  const visibleModules = MODULES.filter((mod) => {
    if (mod.id === "admin") {
      return isAdmin;
    }
    return true;
  });

  const moduleRedirect = (path: string, title: string) => {
    sessionStorage.setItem("moduleName", title);
    navigate(path);
  };

  useEffect(() => {
    sessionStorage.removeItem("moduleName");
  }, [])

  if (!hasUserData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1f36c7] via-[#0d8ecf] to-[#00b0d7] flex flex-col">
        <UnileverHeader />
        <div className="flex-1 flex items-center justify-center px-4 py-10">
          <div
            data-testid="home-loader"
            className="flex min-h-[220px] w-full max-w-md flex-col items-center justify-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-6 py-8 text-center shadow-xl backdrop-blur-md"
          >
            <LoaderCircle className="h-10 w-10 animate-spin text-white" />
            <p className="text-sm font-medium text-white/90">Loading your workspace...</p>
            <p className="text-xs text-white/70">We’re fetching your access details before showing the modules.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1f36c7] via-[#0d8ecf] to-[#00b0d7] flex flex-col">
      <UnileverHeader />

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pb-10 sm:pb-16">
        <div className="text-center mb-10 sm:mb-16 max-w-full">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/25 rounded-full px-3 sm:px-4 py-1.5 mb-4 sm:mb-6">
            <Layers className="h-3.5 w-3.5 text-white/80" />
            <span className="text-white/90 text-[10px] sm:text-xs font-medium tracking-wide uppercase">
              {home?.title}
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-white mb-3 sm:mb-4 leading-tight">
            {home?.subTitle}
          </h2>
          <p className="text-white/70 text-sm sm:text-base lg:text-lg max-w-xl mx-auto px-2">
            {home?.description}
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
                onClick={() => moduleRedirect(mod.path, mod.title)}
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
        {home?.footerContent}
      </footer>
    </div>
  );
}