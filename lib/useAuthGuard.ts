'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/layout/AuthProvider';

export function useAuthGuard() {
  const { user, loading } = useAuth();
  const router = useRouter();

  console.log('useAuthGuard: Called', { loading, user: user?.uid, userIsNull: user === null });

  useEffect(() => {
    console.log('useAuthGuard useEffect:', { loading, user: user?.uid, userIsNull: user === null });
    if (!loading && user === null) {
      console.log('useAuthGuard: User not authenticated, redirecting to login');
      router.replace('/auth/login');
    } else if (!loading && user) {
      console.log('useAuthGuard: User authenticated', user.uid);
    }
  }, [user, loading, router]);

  return user;
}
