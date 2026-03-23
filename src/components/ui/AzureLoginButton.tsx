import { useLocation } from "wouter";
// import { loginRequest } from "./authConfig";

const AzureLoginButton = () => {
   const [, setLocation] = useLocation();

  const handleLogin = () => {
    setLocation("/dashboard");
  };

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