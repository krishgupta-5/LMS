'use client';

import { ReactNode, MouseEvent } from 'react';
import { useAuth } from '@/components/layout/AuthProvider';

export default function LessonLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const { user } = useAuth();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (user === undefined) {
      event.preventDefault();
      return;
    }

    if (user === null) {
      event.preventDefault();
      window.open('/auth/login', '_blank', 'noopener,noreferrer');
    }
  }

  return (
    <a href={href} className={className} onClick={handleClick}>
      {children}
    </a>
  );
}
