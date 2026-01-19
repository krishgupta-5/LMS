import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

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
    <Link href={href}>
      <button className={buttonClasses}>{children}</button>
    </Link>
  );
}
