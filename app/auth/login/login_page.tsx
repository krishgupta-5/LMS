'use client';

import { useState, useEffect } from "react";
import { login } from "@/lib/auth"; // Ensure this path matches your project
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/layout/AuthProvider";
import Link from "next/link";
import { useToast } from "@/components/ui/Toast";
import {
  GoogleAuthProvider,
  GithubAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  fetchSignInMethodsForEmail,
  linkWithCredential,
  UserCredential,
  OAuthProvider,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Chrome, Github, GraduationCap, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  // --- Forgot Password States ---
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetStatus, setResetStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const { user } = useAuth();
  const router = useRouter();
  const { addToast } = useToast();

  // --- Login Logic ---
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      await login(email, password);
      addToast({
        message: "Successfully logged in! Welcome back! 🎉",
        type: "success",
        duration: 3000,
      });
    } catch (err: any) {
      if (err.code === "USER_NOT_FOUND") {
        addToast({
          message: "No account found. Please sign up first.",
          type: "error",
        });
      } else if (err.code === "WRONG_PASSWORD") {
        addToast({ message: "Incorrect password.", type: "error" });
      } else {
        addToast({ message: 'Login failed. Please try again.', type: 'error' });
      }
    } finally {
      setLoading(false);
    }
  }

  // --- Helper to save user to Firestore ---
  async function saveUserToFirestore(user: any, providerId: string) {
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        name: user.displayName || 'Anonymous',
        email: user.email,
        photoURL: user.photoURL,
        provider: providerId,
        createdAt: serverTimestamp(),
      });
    }
  }

  // --- Social Logins ---
  async function handleSocialLogin(providerName: 'google' | 'github') {
    try {
      const provider =
        providerName === "google"
          ? new GoogleAuthProvider()
          : new GithubAuthProvider();

      if (providerName === "github") {
        provider.addScope("user:email");
      }

      const result: UserCredential = await signInWithPopup(auth, provider);
      await saveUserToFirestore(result.user, result.providerId || providerName);

      addToast({
        message: `Logged in with ${providerName}! 🎉`,
        type: "success",
      });
    } catch (err: any) {
      // ✅ HANDLE ACCOUNT LINKING (Same Email, Different Provider)
      if (err.code === "auth/account-exists-with-different-credential") {
        const pendingCred = OAuthProvider.credentialFromError(err);
        const email = err.customData?.email as string;

        if (!email || !pendingCred) {
          addToast({
            message: "Error linking accounts. Please try again.",
            type: "error",
          });
          return;
        }

        // Get the method they SHOULD have used (e.g., Google)
        const methods = await fetchSignInMethodsForEmail(auth, email);

        if (methods.includes("google.com")) {
          addToast({
            message: "Account exists with Google. Verifying...",
            type: "success",
          });
          try {
            // Sign in with Google to verify identity
            const googleProvider = new GoogleAuthProvider();
            const result = await signInWithPopup(auth, googleProvider);

            // Link the pending GitHub credential to the Google account
            await linkWithCredential(result.user, pendingCred);
            await saveUserToFirestore(result.user, "google.com"); // Persist if missing

            addToast({
              message: "Accounts linked! Logged in successfully.",
              type: "success",
            });
          } catch (linkErr) {
            addToast({ message: "Failed to link accounts.", type: "error" });
          }
        } else {
          addToast({
            message: "Account exists. Please use the original login method.",
            type: "error",
          });
        }
        return;
      }

      if (err.code !== "auth/popup-closed-by-user") {
        addToast({ message: "Login failed.", type: "error" });
      }
    }
  }

  // --- Forgot Password Logic ---
  async function handlePasswordReset(e: React.FormEvent) {
    e.preventDefault();
    setResetStatus('loading');
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      setResetStatus('success');
      addToast({ message: 'Reset email sent! 📧', type: 'success' });
    } catch (err: any) {
      setResetStatus('error');
      addToast({ message: 'Failed to send email.', type: 'error' });
    }
  }

  useEffect(() => {
    if (user) router.replace('/');
  }, [user, router]);

  return (
    <div className="min-h-screen w-full flex bg-black text-white overflow-hidden selection:bg-red-500/30">
      {/* --- LEFT SIDE: Visuals --- */}
      <div className="hidden lg:flex w-1/2 bg-[#09090b] flex-col justify-center items-center p-12 relative border-r border-white/5">
        {/* Card Container */}
        <div className="bg-[#121214] border border-white/5 p-6 rounded-xl shadow-2xl w-full max-w-md transform rotate-[-2deg] hover:rotate-0 transition-transform duration-700 ease-out">
          {/* Window Controls & Label */}
          <div className="flex items-center gap-2 mb-8">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#ef4444]"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
            </div>
            <div className="ml-auto text-[10px] text-zinc-500 font-mono flex items-center gap-1.5 tracking-widest uppercase">
              <div className="w-1.5 h-1.5 rounded-full bg-[#ef4444] animate-pulse"></div>
              Live Learning
            </div>
          </div>

          {/* Graph Illustration */}
          <div className="h-40 w-full bg-gradient-to-b from-transparent to-red-900/10 relative overflow-hidden rounded-lg">
            <svg
              viewBox="0 0 100 50"
              className="w-full h-full absolute bottom-0"
            >
              <path
                d="M0 50 L0 35 Q15 10 25 35 T50 35 T75 20 T100 30 L100 50 Z"
                fill="url(#gradient)"
                opacity="0.2"
              />
              <path
                d="M0 35 Q15 10 25 35 T50 35 T75 20 T100 30"
                fill="none"
                stroke="#ef4444"
                strokeWidth="1"
              />
              <defs>
                <linearGradient id="gradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Marketing Text */}
        <div className="mt-14 text-center max-w-md">
          <h2 className="text-2xl font-bold mb-3 tracking-tight text-white">
            Unlock Pro Learning
          </h2>
          <p className="text-zinc-500 text-sm leading-relaxed font-medium">
            Join thousands of students improving their skills with the Babua
            Learning Management System.
          </p>
        </div>
      </div>

      {/* --- RIGHT SIDE: Login Form --- */}
      <div className="w-full lg:w-1/2 bg-black flex flex-col justify-center items-center p-8">
        <div className="w-full max-w-[380px]">
          {/* Header */}
          <div className="flex flex-col items-center mb-10">
            <div className="w-12 h-12 bg-zinc-900/80 rounded-xl flex items-center justify-center mb-6 border border-zinc-800 shadow-inner">
              <GraduationCap className="text-[#ef4444] w-6 h-6" />
            </div>
            <h1 className="text-3xl font-black italic tracking-wide uppercase text-white">
              WELCOME TO <span className="text-[#ef4444]">BABUA LMS</span>
            </h1>
            <p className="text-zinc-500 text-xs font-medium mt-3 tracking-wide">
              Sign in to access your dashboard
            </p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 p-1 bg-zinc-900/30 rounded-lg border border-zinc-800/50">
            <Link
              href="/auth/signup"
              className="flex-1 text-zinc-400 hover:text-white text-[11px] font-bold py-3 rounded text-center uppercase tracking-widest transition-all"
            >
              Sign Up
            </Link>
            <div className="flex-1 bg-[#ef4444] text-white text-[11px] font-bold py-3 rounded text-center uppercase tracking-widest shadow-[0_4px_20px_-5px_rgba(239,68,68,0.4)] cursor-default">
              Sign In
            </div>
          </div>

          {/* Social Buttons */}
          <div className="space-y-3">
            <button
              onClick={() => handleSocialLogin("google")}
              className="w-full bg-black hover:bg-zinc-900 border border-zinc-800 text-white py-3 rounded-lg flex items-center justify-center gap-3 transition-all text-xs font-bold uppercase tracking-wide group"
            >
              <Chrome className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors" />
              Sign in with Google
            </button>
            <button
              onClick={() => handleSocialLogin("github")}
              className="w-full bg-black hover:bg-zinc-900 border border-zinc-800 text-white py-3 rounded-lg flex items-center justify-center gap-3 transition-all text-xs font-bold uppercase tracking-wide group"
            >
              <Github className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors" />
              Sign in with GitHub
            </button>
          </div>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
              <span className="bg-black px-3 text-zinc-600">
                Or continue with
              </span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-zinc-500 ml-1 tracking-wider">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-zinc-900/30 border border-zinc-800 focus:border-[#ef4444]/50 focus:ring-1 focus:ring-[#ef4444]/50 rounded-lg px-4 py-3 text-sm text-white placeholder-zinc-700 outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowResetModal(true)}
                  className="text-[10px] text-[#ef4444] hover:text-red-400 hover:underline font-medium"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative group">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  placeholder="••••••••"
                  className="w-full bg-zinc-900/30 border border-zinc-800 focus:border-[#ef4444]/50 focus:ring-1 focus:ring-[#ef4444]/50 rounded-lg px-4 py-3 text-sm text-white placeholder-zinc-700 outline-none transition-all"
                />
                {(password.length > 0 || passwordFocused) && (
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-zinc-700 hover:text-zinc-500 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            <button
              disabled={loading}
              className="w-full bg-[#ef4444] hover:bg-red-600 text-white font-bold py-3.5 rounded-lg mt-2 transition-all shadow-[0_0_20px_-5px_rgba(239,68,68,0.4)] hover:shadow-[0_0_25px_-5px_rgba(239,68,68,0.6)] disabled:opacity-50 text-xs uppercase tracking-widest"
            >
              {loading ? "SIGNING IN..." : "SIGN IN"}
            </button>
          </form>

          <p className="text-center mt-8 text-[10px] text-zinc-600 leading-normal font-medium">
            By clicking continue, you agree to our{" "}
            <a href="#" className="underline hover:text-zinc-500">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="underline hover:text-zinc-500">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-sm rounded-xl border border-zinc-800 bg-[#09090b] p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Reset Password
              </h2>
              <button
                onClick={() => setShowResetModal(false)}
                className="text-zinc-500 hover:text-white"
              >
                ✕
              </button>
            </div>
            {resetStatus === 'success' ? (
              <div className="text-center py-4">
                <div className="h-10 w-10 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  ✓
                </div>
                <p className="text-zinc-300 text-sm mb-4">
                  Password reset email sent!
                </p>
                <button
                  onClick={() => setShowResetModal(false)}
                  className="bg-zinc-800 px-4 py-2 rounded text-white text-xs font-bold uppercase hover:bg-zinc-700"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handlePasswordReset} className="space-y-4">
                <p className="text-xs text-zinc-400">
                  Enter your email address and we'll send you a link to reset
                  your password.
                </p>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-sm text-white focus:border-[#ef4444] outline-none"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  disabled={resetStatus === "loading"}
                  className="w-full bg-white text-black font-bold py-2 rounded-lg hover:bg-zinc-200 text-xs uppercase"
                >
                  {resetStatus === "loading" ? "Sending..." : "Send Link"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
