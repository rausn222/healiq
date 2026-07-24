import AzureLoginButton from "@/components/ui/AzureLoginButton";
import { login } from "@/lib/constants";
import { API_BASE } from "@/lib/queryClient";
import { useEffect } from "react";
import { useLocation } from "wouter";


export default function LoginPage() {
  const [, setLocation] = useLocation();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    globalThis.location.href = `${API_BASE}/api/v1/auth/login`;
  };

  useEffect(() => {
    const url = globalThis.location.href;
    const match = new RegExp(/[?&]token=([^&]+)/).exec(url);

    if (match) {
      const token = decodeURIComponent(match[1]);
      localStorage.setItem("id_token", token);
      setLocation("/home");
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("id_token");
    if (token) {
      setLocation("/home");
    }
  });


  return (
    <div className="flex h-screen w-screen flex-col lg:flex-row">
      {/* LEFT BRAND PANEL (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#060b1a] text-white relative overflow-hidden">
        {/* Subtle glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-transparent to-transparent" />

        <div className="relative z-10 flex flex-col items-center justify-center w-full h-full px-10 xl:px-16 text-center">
          <img
            src="/logo.png"
            alt="HEALIQ"
            className="w-40 xl:w-64 2xl:w-80 mb-6 drop-shadow-[0_0_20px_rgba(0,176,215,0.6)]"
          />
        </div>
      </div>

      {/* RIGHT LOGIN PANEL */}
      <div className="flex flex-1 flex-col bg-gray-50 relative">
        {/* Top-right logo */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-8">
          <img
            src="/unilever_logo.png"
            alt="Unilever"
            className="w-20 sm:w-24 md:w-28 opacity-80"
          />
        </div>

        <div className="flex flex-1 items-center justify-center px-4 sm:px-6">
          <form
            onSubmit={handleLogin}
            className="bg-white w-full max-w-sm sm:max-w-md p-6 sm:p-8 md:p-10 rounded-lg sm:rounded-xl shadow-md"
          >
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-1">
              {login?.signInHeader}
            </h2>

            <p className="text-xs sm:text-sm text-gray-500 mb-5 sm:mb-6">
              {login?.signInDescription}
            </p>

            <AzureLoginButton />

            <p className="text-[10px] sm:text-xs text-gray-400 text-center mt-5 sm:mt-6">
              {login?.copyRightMessage}
            </p>
          </form>
        </div>
      </div>
    </div>
  );

}