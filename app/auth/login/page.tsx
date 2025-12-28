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
  const user = useAuth();
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    await login(email, password);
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
            <a href="/" className="text-sm font-semibold tracking-tight text-foreground">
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

            <div className="mt-4 min-h-[20px]" aria-live="polite" />

            <form onSubmit={handleLogin} className="mt-4 space-y-4">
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
                placeholder="Your password"
                autoComplete="current-password"
                onChange={(e) => setPassword(e.target.value)}
              />

              <div className="pt-2">
                <Button type="submit">Login</Button>
              </div>
            </form>
          </Card>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New here?{" "}
            <a href="/auth/signup" className="font-medium text-foreground hover:underline">
              Create an account
            </a>
          </p>
        </div>
      </Container>
    </main>
  );
}
