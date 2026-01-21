'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/components/layout/AuthProvider';
import { useAlert } from './Alert';

type BookNowButtonProps = {
  href: string;
  variant?: 'primary' | 'featured';
  size?: 'sm' | 'md' | 'lg';
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
};

export default function BookNowButton({
  href,
  variant = 'primary',
  size = 'md',
  children = 'Book Now',
  className = '',
  disabled = false,
}: BookNowButtonProps) {
  const { user, loading } = useAuth();
  const { showAlert } = useAlert();

  const handleButtonClick = async () => {
    if (loading) return;

    if (!user) {
      await showAlert({
        title: 'Login Required',
        message: 'You need to be logged in to track your progress and mark problems as solved.',
        type: 'warning',
        large: true,
        actions: [
          {
            text: 'Go to Login',
            variant: 'primary',
            onClick: () => {
              window.location.href = '/auth/login';
            },
          },
          {
            text: 'Maybe Later',
            variant: 'secondary',
            onClick: () => {},
          },
        ],
      });
      return;
    }

    // If user is logged in, proceed to the href
    window.location.href = href;
  };

  const baseClasses =
    'font-bold uppercase tracking-wide rounded transition-all duration-200 inline-flex items-center gap-2';

  const sizes = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  } as const;

  const variants = {
    primary: 'bg-white text-black hover:bg-zinc-200',
    featured:
      'bg-yellow-500 text-black hover:bg-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.3)] transform hover:-translate-y-1',
  } as const;

  const buttonClasses = `${baseClasses} ${sizes[size]} ${variants[variant]} ${className}`;

  if (disabled) {
    return (
      <button disabled className={`${buttonClasses} opacity-50 cursor-not-allowed`}>
        {children}
      </button>
    );
  }

  return (
    <button onClick={handleButtonClick} className={buttonClasses}>
      {children}
    </button>
  );
}
