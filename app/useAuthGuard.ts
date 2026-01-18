"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/layout/AuthProvider";

export function useAuthGuard() {
  const { user, loading } = useAuth(); // Assuming AuthProvider exposes a loading state
  const router = useRouter();

  useEffect(() => {
    // If auth has finished loading and no user is found, redirect
    if (!loading && user === null) {
      router.replace("/auth/login");
    }
  }, [user, loading, router]);

  return user;
}
