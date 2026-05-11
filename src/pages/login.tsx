import AzureLoginButton from "@/components/ui/AzureLoginButton";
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
    <div className="flex h-screen w-screen">
      {/* LEFT BRAND PANEL */}
      <div className="hidden lg:flex w-1/2 bg-[#060b1a] text-white relative overflow-hidden">
        {/* Subtle glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-transparent to-transparent" />

        <div className="relative z-10 flex flex-col items-center justify-center h-full px-16 text-center">
          <img
            src="/logo.png"
            alt="HEALIQ"
            className="w-128 mb-8 drop-shadow-[0_0_20px_rgba(0,176,215,0.6)]"
          />
        </div>
      </div>

      {/* RIGHT LOGIN PANEL */}
      <div className="flex flex-1 flex-col bg-gray-50 relative">
        {/* Top-right logo */}
        <div className="absolute top-6 right-8">
          <img
            src="/unilever_logo.png"
            alt="Unilever"
            className="w-28 opacity-80"
          />
        </div>

        <div className="flex flex-1 items-center justify-center">
          <form
            onSubmit={handleLogin}
            className="bg-white w-[380px] p-10 rounded-xl shadow-md"
          >
            <h2 className="text-2xl font-semibold text-gray-800 mb-1">
              Sign in
            </h2>

            <p className="text-sm text-gray-500 mb-6">
              Use your Active Directory account
            </p>

            <AzureLoginButton />

            <p className="text-xs text-gray-400 text-center mt-6">
              © {new Date().getFullYear()} Unilever. Internal Use Only.
            </p>
          </form>
        </div>
      </div>
    </div>
  );

}