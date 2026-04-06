import AzureLoginButton from "@/components/ui/AzureLoginButton";
import { API_BASE } from "@/lib/queryClient";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";


export default function LoginPage() {
  const [, setLocation] = useLocation();
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = `${API_BASE}/api/v1/auth/login`;
  };

  useEffect(() => {
    const url = window.location.href;
    const match = url.match(/[?&]token=([^&]+)/);

    if (match) {
      const token = decodeURIComponent(match[1]);
      localStorage.setItem("id_token", token);
      setLocation("/dashboard");
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("id_token");
    if (token) {
      setLocation("/dashboard");
    }
  });


  return (
    <div className="flex h-screen">
      {/* LEFT BRAND PANEL */}
      <div className="hidden lg:flex flex-col justify-center items-center w-1/2 bg-blue-700 text-white p-16">
        <img
          src="/logo.png"
          alt="Unilever"
          className="w-56 mb-8"
        />
        <h1 className="text-4xl font-bold mb-4">
          Network Insight
        </h1>
        <p className="text-lg text-blue-100 text-center max-w-md">
          Welcome to the Unilever internal digital platform.
          Please sign in using your Active Directory credentials.
        </p>
      </div>
      {/* RIGHT LOGIN PANEL */}
      <div className="flex flex-1 items-center justify-center bg-gray-50">
        <form
          onSubmit={handleLogin}
          className="bg-white w-[420px] p-10 rounded-xl shadow-lg"
        >
          <h2 className="text-2xl font-semibold mb-2 text-gray-800">
            Sign in
          </h2>
          <p className="text-gray-500 mb-6 text-sm">
            Use your Active Directory account
          </p>
          {error && (
            <div className="text-red-500 text-sm mb-4">
              {error}
            </div>
          )}
          <AzureLoginButton />
          <p className="text-xs text-gray-400 text-center mt-6">
            © {new Date().getFullYear()} Unilever. Internal Use Only.
          </p>
        </form>
      </div>
    </div>
  );
}