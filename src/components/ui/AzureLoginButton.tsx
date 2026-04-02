import { API_BASE } from "@/lib/queryClient";
import { useLocation } from "wouter";
// import { loginRequest } from "./authConfig";

const extractTokenFromUrl = (url): string | null => {
  const match = url.match(/token=([^&]+)/);
  return match ? match[1] : null;
};

const AzureLoginButton = () => {
  const [, setLocation] = useLocation();

  const handleLogin = () => {
    window.location.href = `http://localhost:8002/api/v1/auth/login`;
    // window.location.href = `${API_BASE}/api/v1/auth/login`;
    setLocation("/dashboard");
  };

  const token = extractTokenFromUrl(window.location.href);
  if (token) {
    localStorage.setItem("id_token", token);
  }

  return (
    <button
      onClick={handleLogin}
      className="w-full p-3 rounded-md font-medium transition"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "12px 20px",
        borderRadius: "8px",
        border: "1px solid #d1d5db",
        backgroundColor: "#ffffff",
        cursor: "pointer",
        fontSize: "16px",
        fontWeight: 500,
      }}
    >
      <img
        src="https://www.freepnglogos.com/uploads/microsoft-window-logo-emblem-0.png"
        alt="Azure AD"
        style={{ width: "24px", height: "24px" }}
      />
      <span>Sign in with Azure AD</span>
    </button>
  );
};

export default AzureLoginButton;