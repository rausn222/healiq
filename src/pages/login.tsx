import { useState } from "react";
import { useLocation } from "wouter";


export default function LoginPage() {
 const [, setLocation] = useLocation();
 const [username, setUsername] = useState("");
 const [password, setPassword] = useState("");
 const [error, setError] = useState("");


 const handleLogin = async (e) => {
   e.preventDefault();
   try {
     setLocation("/dashboard");
   } catch (err) {
     setError("Login failed. Check credentials.");
   }
 };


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
         <div className="mb-4">
           <label className="text-sm text-gray-600">
             Username
           </label>
           <input
             type="text"
             placeholder="Enter Username"
             value={username}
             onChange={(e) => setUsername(e.target.value)}
             className="w-full mt-1 p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
             required
           />
         </div>
         <div className="mb-6">
           <label className="text-sm text-gray-600">
             Password
           </label>
           <input
             type="password"
             placeholder="Enter Password"
             value={password}
             onChange={(e) => setPassword(e.target.value)}
             className="w-full mt-1 p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
             required
           />
         </div>
         <button
           type="submit"
           className="w-full bg-blue-700 hover:bg-blue-800 text-white p-3 rounded-md font-medium transition"
         >
           Sign In
         </button>
         <p className="text-xs text-gray-400 text-center mt-6">
           © {new Date().getFullYear()} Unilever. Internal Use Only.
         </p>
       </form>
     </div>
   </div>
 );
}