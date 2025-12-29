"use client";

import { useState, useEffect } from "react";
import { login } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/layout/AuthProvider";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const user = useAuth();
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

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
    }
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
            <a
              href="/"
              className="text-sm font-semibold tracking-tight text-foreground"
            >
              Babua LMS
            </a>
          </div>

          <Card className="p-6 sm:p-8">
            <h1 className="text-lg font-semibold tracking-tight text-card-foreground">
              Welcome back
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Login to continue learning.
            </p>

            {/* Error / popup messages */}
            <div className="mt-4 min-h-[20px]" aria-live="polite">
              {error === "WRONG_PASSWORD" && (
                <p className="text-sm text-red-600">
                  Incorrect password. Please try again.
                </p>
              )}

              {error === "NO_ACCOUNT" && (
                <div className="rounded-md border border-yellow-300 bg-yellow-50 p-3 text-sm">
                  <p className="font-medium text-yellow-800">
                    This email is not registered.
                  </p>
                  <a
                    href="/auth/signup"
                    className="mt-2 inline-block font-semibold text-foreground hover:underline"
                  >
                    Create an account →
                  </a>
                </div>
              )}

              {error === "GENERIC" && (
                <p className="text-sm text-red-600">
                  Something went wrong. Please try again.
                </p>
              )}
            </div>

            <form onSubmit={handleLogin} className="mt-4 space-y-4">
              <Input
                name="email"
                type="email"
                label="Email"
                placeholder="you@domain.com"
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <Input
                name="password"
                type="password"
                label="Password"
                placeholder="Your password"
                autoComplete="current-password"
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <div className="pt-2">
                <Button type="submit">Login</Button>
              </div>
            </form>
          </Card>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New here?{" "}
            <a
              href="/auth/signup"
              className="font-medium text-foreground hover:underline"
            >
              Create an account
            </a>
          </p>
        </div>
      </Container>
    </main>
  );
}
