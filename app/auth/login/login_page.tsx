"use client";

import { useState, useEffect } from "react";
import { login } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/layout/AuthProvider";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input"; // Ensure this component accepts className
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      if (err.code === "USER_NOT_FOUND") {
        setError("NO_ACCOUNT");
      } else if (err.code === "WRONG_PASSWORD") {
        setError("WRONG_PASSWORD");
      } else {
        setError("GENERIC");
      }
    } finally {
        setLoading(false);
    }
  }

  useEffect(() => {
    if (user) {
      router.replace("/protected/dashboard");
    }
  }, [user, router]);

  return (
    <main className="min-h-screen relative flex items-center justify-center overflow-hidden bg-[#02040a]">
      {/* --- Background Ambience --- */}
      <div className="fixed top-[-20%] left-[-10%] h-[600px] w-[600px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="fixed bottom-[-20%] right-[-10%] h-[600px] w-[600px] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none -z-10" />

      <div className="w-full max-w-md px-4 relative z-10">
        
        {/* Logo Area */}
        <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 group">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-900/20 group-hover:scale-105 transition-transform">
                    ⚡
                </div>
                <span className="text-2xl font-bold text-white tracking-tight">Babua LMS</span>
            </Link>
        </div>

        {/* Glass Card */}
        <div className="rounded-2xl border border-white/10 bg-[#0A0A0A]/80 backdrop-blur-xl p-8 shadow-2xl">
            <div className="mb-6">
                <h1 className="text-xl font-bold text-white">Welcome back</h1>
                <p className="text-sm text-gray-400 mt-1">Enter your credentials to access your account.</p>
            </div>

            {/* Error States */}
            <div className="min-h-[20px] mb-4">
              {error === "WRONG_PASSWORD" && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium flex items-center gap-2">
                   <span>🚫</span> Incorrect password. Please try again.
                </div>
              )}

              {error === "NO_ACCOUNT" && (
                <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-xs font-medium">
                  <p>Account not found.</p>
                  <Link href="/auth/signup" className="underline hover:text-yellow-400 mt-1 block">
                    Create a free account →
                  </Link>
                </div>
              )}

              {error === "GENERIC" && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
                  Something went wrong. Please try again.
                </div>
              )}
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Email</label>
                  <input
                    name="email"
                    type="email"
                    placeholder="babua@example.com"
                    autoComplete="email"
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500/50 focus:bg-blue-500/5 transition-all text-sm"
                  />
              </div>

              <div className="space-y-1.5">
                  <div className="flex justify-between items-center ml-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Password</label>
                      <Link href="#" className="text-[10px] text-blue-400 hover:text-blue-300">Forgot Password?</Link>
                  </div>
                  <input
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    autoComplete="current-password"
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500/50 focus:bg-blue-500/5 transition-all text-sm"
                  />
              </div>

              <Button 
                type="submit" 
                className="w-full bg-white text-black hover:bg-gray-200 font-bold h-11"
                disabled={loading}
              >
                {loading ? "Signing In..." : "Sign In →"}
              </Button>
            </form>
        </div>

        <p className="mt-8 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link href="/auth/signup" className="font-bold text-white hover:underline decoration-blue-500 decoration-2 underline-offset-4">
              Sign up for free
            </Link>
        </p>
      </div>
    </main>
  );
}