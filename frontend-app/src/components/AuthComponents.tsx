import { useState } from "react";
import { supabase } from "../utils/SupabaseClient";
import {FcGoogle} from "react-icons/fc"
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) alert(error.message);
    else console.log("Logged in:", data);
  };
  const googlelogin = async() => {
    const { error } = await supabase.auth.signInWithOAuth({
        provider:"google",
    });
    if (error) console.error(error);
  }
  const githublogin = async() => {
    const {error} = await supabase.auth.signInWithOAuth({
        provider:"github",
    });
    if (error) console.error(error);
  }

  return (
<div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-gray-100 p-6">
  <div className="bg-white rounded-3xl shadow-lg p-10 w-full max-w-sm transition-transform transform">
    
    <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Login</h2>
    
    <input
      className="w-full p-3 mb-4 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
      placeholder="Email"
      value={email}
      onChange={e => setEmail(e.target.value)}
      type="email"
    />
    
    <input
      className="w-full p-3 mb-4 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
      placeholder="Password"
      type="password"
      value={password}
      onChange={e => setPassword(e.target.value)}
    />
    
    <button
      className="w-full py-3 mb-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 shadow-md hover:shadow-lg transition"
      onClick={handleLogin}
    >
      Login
    </button>
    
    <div className="flex flex-col space-y-3">
      <button
  className="w-full py-3 bg-white border border-gray-300 font-semibold rounded-lg hover:bg-gray-100 shadow-md hover:shadow-lg transition flex items-center justify-center space-x-2"
  onClick={googlelogin}
>
  <FcGoogle size={24} />
  <span>Login with Google</span>
</button>
      
      <button
        className="w-full py-3 bg-gray-800 text-white font-semibold rounded-lg hover:bg-gray-900 shadow-md hover:shadow-lg transition flex items-center justify-center"
        onClick={githublogin}
      >
        Login with Github
      </button>
    </div>

    <p className="text-sm text-gray-500 mt-4 text-center">
      Don't have an account? <a href="/signup" className="text-blue-600 hover:underline">Sign up</a>
    </p>
    
  </div>
</div>

  );
}
