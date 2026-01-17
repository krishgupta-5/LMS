'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/layout/AuthProvider';
import Link from 'next/link';
import { useToast } from '@/components/ui/Toast';
import {
  GoogleAuthProvider,
  GithubAuthProvider,
  signInWithPopup,
  UserCredential,
  fetchSignInMethodsForEmail,
  linkWithCredential,
  OAuthProvider,
} from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { Chrome, Github, GraduationCap } from 'lucide-react';

export default function SignupPage() {
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();
  const router = useRouter();
  const { addToast } = useToast();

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

  // --- Handle Account Linking Logic ---
  async function handleAccountLinking(err: any) {
    if (err.code === 'auth/account-exists-with-different-credential') {
      const pendingCred = OAuthProvider.credentialFromError(err);
      const email = err.customData?.email as string;

      if (!email || !pendingCred) return;

      const methods = await fetchSignInMethodsForEmail(auth, email);

      if (methods.includes('google.com')) {
        addToast({ message: 'Email already used with Google. Verifying...', type: 'success' });
        try {
          const googleProvider = new GoogleAuthProvider();
          const result = await signInWithPopup(auth, googleProvider);
          await linkWithCredential(result.user, pendingCred);
          await saveUserToFirestore(result.user, 'google.com');
          addToast({ message: 'Accounts linked! You can now use both.', type: 'success' });
        } catch (linkErr) {
          addToast({ message: 'Failed to link accounts.', type: 'error' });
        }
      } else {
        addToast({
          message: 'Account exists. Please use your original login method.',
          type: 'error',
        });
      }
    } else if (err.code !== 'auth/popup-closed-by-user') {
      addToast({ message: 'Signup failed.', type: 'error' });
    }
  }

  // --- Google Signup ---
  async function handleGoogleSignup() {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      await saveUserToFirestore(result.user, 'google.com');
      addToast({ message: 'Account created with Google! 🎉', type: 'success' });
    } catch (err: any) {
      await handleAccountLinking(err);
    } finally {
      setLoading(false);
    }
  }

  // --- GitHub Signup ---
  async function handleGithubSignup() {
    setLoading(true);
    try {
      const provider = new GithubAuthProvider();
      provider.addScope('user:email');
      const result = await signInWithPopup(auth, provider);
      await saveUserToFirestore(result.user, 'github.com');
      addToast({ message: 'Account created with GitHub! 🎉', type: 'success' });
    } catch (err: any) {
      await handleAccountLinking(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) router.replace('/protected/dashboard');
  }, [user, router]);

  return (
    <div className="min-h-screen lg:h-screen w-full flex bg-black text-white overflow-x-hidden selection:bg-red-500/30">
      {/* --- LEFT SIDE: Visuals (Hidden on Mobile) --- */}
      <div className="hidden lg:flex w-1/2 bg-[#09090b] flex-col justify-center items-center p-6 lg:p-8 relative border-r border-white/5">
        {/* Card Container */}
        <div className="bg-[#121214] border border-white/5 p-3 lg:p-4 rounded-xl shadow-2xl w-full max-w-sm lg:max-w-md">
          <div className="flex items-center gap-2 mb-6">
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

          {/* Java Code Snippet */}
          <div className="h-40 w-full bg-[#0a0a0a] relative overflow-hidden rounded-lg font-mono text-xs">
            <div className="absolute top-2 left-3 flex gap-2">
              <span className="text-[#ef4444]">public</span>
              <span className="text-[#569cd6]">class</span>
              <span className="text-[#4ec9b0]">BabuaLMS</span>
              <span className="text-zinc-500">{'{'}</span>
            </div>
            <div className="absolute top-8 left-3">
              <span className="text-[#569cd6]">public static</span>
              <span className="text-[#569cd6]">void</span>
              <span className="text-[#dcdcaa]">main</span>
              <span className="text-zinc-500">(String[] args){'{'}</span>
            </div>
            <div className="absolute top-14 left-6">
              <span className="text-[#569cd6]">System.out.println</span>
              <span className="text-zinc-500">(</span>
              <span className="text-[#ce9178]">"WELCOME TO BABUA LMS"</span>
              <span className="text-zinc-500">);</span>
            </div>
            <div className="absolute top-20 left-3 text-zinc-500">{'}'}</div>
            <div className="absolute top-24 left-2 text-zinc-500">{'}'}</div>
            <div className="absolute bottom-2 right-2 text-[#ef4444] text-[8px] animate-pulse">
              ●
            </div>
          </div>
        </div>

        {/* Marketing Text */}
        <div className="mt-12 text-center max-w-md">
          <h2 className="text-2xl font-bold mb-3 tracking-tight text-white">Unlock Pro Learning</h2>
          <p className="text-zinc-500 text-sm leading-relaxed font-medium">
            Join thousands of students improving their skills with the Babua Learning Management
            System.
          </p>
        </div>
      </div>

      {/* --- RIGHT SIDE: Signup Form --- */}
      <div className="w-full lg:w-1/2 bg-black flex flex-col justify-center items-center p-4 lg:p-6 min-h-screen">
        <div className="w-full max-w-[320px] sm:max-w-[380px] px-2">
          {/* Header */}
          <div className="flex flex-col items-center mb-10">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-zinc-900/50 backdrop-blur-sm border border-zinc-700/50 rounded-xl flex items-center justify-center mb-4 lg:mb-6 shadow-inner overflow-hidden">
              <img
                src="/main-logo.png"
                alt="Babua LMS"
                className="h-7 w-7 lg:h-9 lg:w-9 object-contain opacity-90"
              />
            </div>
            <h1 className="text-2xl lg:text-3xl font-black italic tracking-wide uppercase text-white text-center">
              WELCOME TO <span className="text-[#ef4444]">BABUA LMS</span>
            </h1>
            <p className="text-zinc-500 text-[10px] lg:text-xs font-medium mt-2 lg:mt-3 tracking-wide text-center">
              Sign up to create your account
            </p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 lg:mb-8 p-1 bg-zinc-900/30 rounded-lg border border-zinc-800/50">
            <div className="flex-1 bg-[#ef4444] text-white text-[10px] lg:text-[11px] font-bold py-2.5 lg:py-3 rounded text-center uppercase tracking-widest shadow-[0_4px_20px_-5px_rgba(239,68,68,0.4)] cursor-default">
              Sign Up
            </div>
            <Link
              href="/auth/login"
              className="flex-1 text-zinc-400 hover:text-white text-[10px] lg:text-[11px] font-bold py-2.5 lg:py-3 rounded text-center uppercase tracking-widest transition-all"
            >
              Sign In
            </Link>
          </div>

          {/* Social Buttons ONLY */}
          <div className="space-y-4">
            <button
              onClick={handleGoogleSignup}
              disabled={loading}
              className="w-full bg-black hover:bg-zinc-900 border border-zinc-800 text-white py-3 lg:py-3.5 rounded-lg flex items-center justify-center gap-3 transition-all text-[10px] lg:text-xs font-bold uppercase tracking-wide group disabled:opacity-50"
            >
              <Chrome className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors" />
              Sign up with Google
            </button>
            <button
              onClick={handleGithubSignup}
              disabled={loading}
              className="w-full bg-black hover:bg-zinc-900 border border-zinc-800 text-white py-3 lg:py-3.5 rounded-lg flex items-center justify-center gap-3 transition-all text-[10px] lg:text-xs font-bold uppercase tracking-wide group disabled:opacity-50"
            >
              <Github className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors" />
              Sign up with GitHub
            </button>
          </div>

          {/* Footer */}
          <p className="text-center mt-8 lg:mt-12 text-[9px] lg:text-[10px] text-zinc-600 leading-normal font-medium px-2">
            By clicking continue, you agree to our{' '}
            <a href="/terms" className="underline hover:text-zinc-500">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="/privacy" className="underline hover:text-zinc-500">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
