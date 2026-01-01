"use client";

import { useState, useEffect } from "react";
import { login } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/layout/AuthProvider";
import Button from "@/components/ui/Button";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import { useToast } from "@/components/ui/Toast";
import { 
  GoogleAuthProvider, 
  signInWithPopup, 
  sendPasswordResetEmail 
} from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // --- Forgot Password States ---
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetStatus, setResetStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const { user } = useAuth();
  const router = useRouter();
  const { addToast } = useToast();

  // --- Email/Password Login ---
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      addToast({
        message: "Successfully logged in! Welcome back! 🎉",
        type: "success",
        duration: 3000
      });
    } catch (err: any) {
      if (err.code === "USER_NOT_FOUND") {
        addToast({
          message: "No account found with this email. Please sign up first.",
          type: "error",
          duration: 4000
        });
      } else if (err.code === "WRONG_PASSWORD") {
        addToast({
          message: "Incorrect password. Please try again.",
          type: "error",
          duration: 3000
        });
      } else {
        addToast({
          message: "Login failed. Please try again.",
          type: "error",
          duration: 3000
        });
      }
    } finally {
        setLoading(false);
    }
  }

  // --- Google Login ---
  async function handleGoogleLogin() {
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      addToast({
        message: "Successfully logged in with Google! Welcome! 🎉",
        type: "success",
        duration: 3000
      });
      // AuthProvider will detect user and redirect via useEffect
    } catch (err: any) {
      console.error(err);
      // Ignore popup closed by user error
      if (err.code !== 'auth/popup-closed-by-user') {
        addToast({
          message: "Google login failed. Please try again.",
          type: "error",
          duration: 3000
        });
      }
    }
  }

  // --- Forgot Password Handler ---
  async function handlePasswordReset(e: React.FormEvent) {
    e.preventDefault();
    setResetStatus("loading");
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      setResetStatus("success");
      addToast({
        message: "Password reset email sent! Check your inbox. 📧",
        type: "success",
        duration: 4000
      });
    } catch (err: any) {
      console.error(err);
      setResetStatus("error");
      addToast({
        message: "Failed to send reset email. Please check the address.",
        type: "error",
        duration: 3000
      });
    }
  }

  useEffect(() => {
    if (user) {
      router.replace("/");
    }
  }, [user, router]);

  return (
    <main className="min-h-screen relative flex items-center justify-center overflow-hidden bg-[#02040a]">
      <Navbar />
      
      {/* --- Background Ambience --- */}
      <div className="fixed top-[-20%] left-[-10%] h-[600px] w-[600px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="fixed bottom-[-20%] right-[-10%] h-[600px] w-[600px] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none -z-10" />

      <div className="w-full max-w-md px-4 relative z-10 pt-10">
        
        {/* Logo Area */}
        <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 group">
                <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center">
   <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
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
                      {/* ✅ Forgot Password Trigger */}
                      <button 
                        type="button"
                        onClick={() => setShowResetModal(true)} 
                        className="text-[10px] text-blue-400 hover:text-blue-300 hover:underline"
                      >
                        Forgot Password?
                      </button>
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

            {/* ✅ Google Login Section */}
            <div className="mt-6">
              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-[#0A0A0A] px-2 text-gray-500">Or continue with</span>
                </div>
              </div>

              <button 
                type="button"
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl px-4 py-3 font-medium transition-all text-sm group"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Google
              </button>
            </div>
        </div>

        <p className="mt-8 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link href="/auth/signup" className="font-bold text-white hover:underline decoration-blue-500 decoration-2 underline-offset-4">
              Sign up for free
            </Link>
        </p>
      </div>

      {/* ✅ FORGOT PASSWORD MODAL */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0A0A0A] p-6 shadow-2xl">
            
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-lg font-bold text-white">Reset Password</h2>
              <button onClick={() => setShowResetModal(false)} className="text-gray-500 hover:text-white">✕</button>
            </div>

            {resetStatus === "success" ? (
              <div className="text-center py-4">
                <div className="h-12 w-12 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-3 text-xl">✓</div>
                <p className="text-gray-300 text-sm mb-4">Password reset email sent!</p>
                <p className="text-xs text-gray-500">Check your inbox (and spam) for instructions.</p>
                <Button className="w-full mt-4" onClick={() => setShowResetModal(false)}>Close</Button>
              </div>
            ) : (
              <form onSubmit={handlePasswordReset} className="space-y-4">
                <p className="text-xs text-gray-400">Enter your email address and we'll send you a link to reset your password.</p>
                
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500/50 text-sm"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  required
                />

                {resetStatus === "error" && (
                  <p className="text-xs text-red-400">Failed to send email. Is the address correct?</p>
                )}

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={resetStatus === "loading"}
                >
                  {resetStatus === "loading" ? "Sending..." : "Send Reset Link"}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}

    </main>
  );
}