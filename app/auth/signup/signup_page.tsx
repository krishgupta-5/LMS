"use client";

import { useState, useEffect } from "react";
import { signup } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/layout/AuthProvider";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import Link from "next/link";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    await signup(email, password);
    setSuccess(true);
  }

  useEffect(() => {
    if (user) {
      router.replace("/protected/dashboard");
    }
  }, [user, router]);

  return (
    <main className="min-h-screen bg-background">
      <Container className="flex min-h-screen items-center justify-center py-12">
        <div className="w-full max-w-md">
          <div className="mb-6">
            <Link href="/" className="text-sm font-semibold tracking-tight text-foreground">
              Babua LMS
            </Link>
          </div>

          <Card className="p-6 sm:p-8">
            <h1 className="text-lg font-semibold tracking-tight text-card-foreground">
              Create your account
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Free access to all learning content.
            </p>

            <div className="mt-4 min-h-[20px]" aria-live="polite">
              {success && (
                <div className="rounded-md border border-green-300 bg-green-50 p-3 text-sm text-green-800">
                  Account created successfully 🎉
                </div>
              )}
            </div>

            <form onSubmit={handleSignup} className="mt-4 space-y-4">
              <Input
                name="email"
                type="email"
                label="Email"
                placeholder="you@domain.com"
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                name="password"
                type="password"
                label="Password"
                placeholder="Create a password"
                autoComplete="new-password"
                hint="Use at least 8 characters."
                onChange={(e) => setPassword(e.target.value)}
              />

              <div className="pt-2">
                <Button type="submit">Sign up</Button>
              </div>
            </form>
          </Card>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/auth/login" className="font-medium text-foreground hover:underline">
              Login
            </Link>
          </p>
        </div>
      </Container>
      <Footer />
    </main>
  );
}
