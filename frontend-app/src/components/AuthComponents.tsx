import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { FcGoogle } from "react-icons/fc";
import { FaGithub, FaArrowRight, FaEnvelope, FaLock, FaCheckCircle } from "react-icons/fa";
import { useNavigate, Link } from "react-router-dom";

const Login: React.FC = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isSignUp, setIsSignUp] = useState(false);
    const { login, loginWithGoogle, loginWithGithub, signup, loading, error } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (isSignUp) {
                await signup(email, password);
            } else {
                await login(email, password);
            }
            navigate('/');
        } catch (error) {
            console.error('Auth error:', error);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            await loginWithGoogle();
        } catch (error) {
            console.error('Google login error:', error);
        }
    };

    const handleGithubLogin = async () => {
        try {
            await loginWithGithub();
        } catch (error) {
            console.error('Github login error:', error);
        }
    };

    return (
        <div className="min-h-screen bg-blue-50/50 flex items-center justify-center p-4 lg:p-8 font-sans">

            {/* Main Card Container */}
            <div className="w-full max-w-5xl bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col lg:flex-row min-h-[600px]">

                {/* --- LEFT SIDE: Visual & Branding (The "Image" Area) --- */}
                <div className="lg:w-1/2 bg-blue-600 relative overflow-hidden flex flex-col justify-between p-12 text-white">
                    {/* Background Decoration */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full blur-3xl opacity-50 -mr-16 -mt-16"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-700 rounded-full blur-3xl opacity-50 -ml-16 -mb-16"></div>

                    {/* Pattern Overlay */}
                    <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-8">
                            <div className="w-8 h-8 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center">
                                <div className="w-4 h-4 bg-white rounded-full"></div>
                            </div>
                            <span className="font-bold text-xl tracking-tight">InterviewAI</span>
                        </div>

                        <h2 className="text-4xl font-bold leading-tight mb-6">
                            Master your interview skills with AI.
                        </h2>
                        <p className="text-blue-100 text-lg leading-relaxed max-w-md">
                            Join thousands of professionals who are landing their dream jobs by practicing with our realistic AI voice models.
                        </p>
                    </div>

                    {/* Floating Testimonial Card */}
                    <div className="relative z-10 bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-2xl mt-12 transform lg:translate-x-4 hover:scale-[1.02] transition-transform duration-300 cursor-default">
                        <div className="flex items-center gap-2 mb-3 text-yellow-300 text-sm">
                            ★★★★★
                        </div>
                        <p className="text-sm font-medium leading-relaxed mb-4">
                            "I used this for 3 days before my Google interview. The feedback on my speaking pace was a game changer. I got the offer!"
                        </p>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-cyan-300 rounded-full flex items-center justify-center text-xs font-bold shadow-md">
                                JD
                            </div>
                            <div>
                                <div className="text-xs font-bold">James D.</div>
                                <div className="text-[10px] text-blue-200 uppercase tracking-wider">Software Engineer</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- RIGHT SIDE: Login Form --- */}
                <div className="lg:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center bg-white relative">

                    <div className="max-w-sm mx-auto w-full">
                        <div className="mb-10">
                            <h3 className="text-3xl font-bold text-slate-900 mb-2">
                                {isSignUp ? 'Create an account' : 'Welcome back'}
                            </h3>
                            <p className="text-slate-500">
                                {isSignUp ? 'Start your 7-day free trial.' : 'Please enter your details.'}
                            </p>
                        </div>

                        {error && (
                            <div className="mb-6 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                                <span className="block w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider ml-1">Email</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                                        <FaEnvelope />
                                    </div>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-slate-400 font-medium"
                                        placeholder="name@company.com"
                                        required
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider ml-1">Password</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                                        <FaLock />
                                    </div>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-slate-400 font-medium"
                                        placeholder="••••••••"
                                        required
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            {!isSignUp && (
                                <div className="flex justify-end">
                                    <button type="button" className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                                        Forgot password?
                                    </button>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 active:scale-[0.98] flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        {isSignUp ? 'Get Started' : 'Sign in'}
                                        <FaArrowRight className="w-3.5 h-3.5" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="relative my-8">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200"></div>
                            </div>
                            <div className="relative flex justify-center text-xs uppercase tracking-wider">
                                <span className="bg-white px-4 text-slate-400 font-semibold">Or continue with</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={handleGoogleLogin}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors font-medium text-slate-700"
                            >
                                <FcGoogle className="w-5 h-5" />
                                <span>Google</span>
                            </button>
                            <button
                                onClick={handleGithubLogin}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors font-medium text-slate-700"
                            >
                                <FaGithub className="w-5 h-5" />
                                <span>GitHub</span>
                            </button>
                        </div>

                        <p className="mt-8 text-center text-sm text-slate-500">
                            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
                            <button
                                onClick={() => setIsSignUp(!isSignUp)}
                                className="font-bold text-blue-600 hover:text-blue-700 transition-colors"
                            >
                                {isSignUp ? "Log in" : "Sign up"}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;