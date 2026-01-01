"use client";

import { useState, useEffect } from "react";
import { signup } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/layout/AuthProvider";
import Button from "@/components/ui/Button";
import Link from "next/link";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { user } = useAuth();
  const router = useRouter();

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
        await signup(email, password);
        setSuccess(true);
    } catch (e) {
        console.error(e);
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
       <div className="fixed top-[-20%] right-[-10%] h-[600px] w-[600px] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none -z-10" />
       <div className="fixed bottom-[-20%] left-[-10%] h-[600px] w-[600px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none -z-10" />

      <div className="w-full max-w-md px-4 relative z-10">
        
        {/* Logo Area */}
        <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 group">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-900/20 group-hover:scale-105 transition-transform">
                    🚀
                </div>
                <span className="text-2xl font-bold text-white tracking-tight">Babua LMS</span>
            </Link>
        </div>

        {/* Glass Card */}
        <div className="rounded-2xl border border-white/10 bg-[#0A0A0A]/80 backdrop-blur-xl p-8 shadow-2xl">
            <div className="mb-6">
                <h1 className="text-xl font-bold text-white">Create an account</h1>
                <p className="text-sm text-gray-400 mt-1">Join the community and start learning today.</p>
            </div>

            <div className="min-h-[20px] mb-4">
              {success && (
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-medium flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                  <span>🎉</span> Account created! Redirecting...
                </div>
              )}
            </div>

            <form onSubmit={handleSignup} className="space-y-5">
              <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Email</label>
                  <input
                    name="email"
                    type="email"
                    placeholder="babua@example.com"
                    autoComplete="email"
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-indigo-500/50 focus:bg-indigo-500/5 transition-all text-sm"
                  />
              </div>

              <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Password</label>
                  <input
                    name="password"
                    type="password"
                    placeholder="Create a strong password"
                    autoComplete="new-password"
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-indigo-500/50 focus:bg-indigo-500/5 transition-all text-sm"
                  />
                  <p className="text-[10px] text-gray-500 ml-1">Must be at least 8 characters long.</p>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold h-11 border-0 shadow-lg shadow-indigo-900/20"
                disabled={loading}
              >
                 {loading ? "Creating..." : "Get Started →"}
              </Button>
            </form>
            
            <div className="mt-6 pt-6 border-t border-white/5">
                <p className="text-xs text-center text-gray-500 leading-relaxed">
                    By clicking continue, you agree to our <a href="#" className="underline hover:text-white">Terms of Service</a> and <a href="#" className="underline hover:text-white">Privacy Policy</a>.
                </p>
            </div>
        </div>

        <p className="mt-8 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/auth/login" className="font-bold text-white hover:underline decoration-indigo-500 decoration-2 underline-offset-4">
              Log in
            </Link>
        </p>
      </div>
    </main>
  );
}