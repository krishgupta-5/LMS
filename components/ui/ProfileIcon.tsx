'use client';

import React from 'react';
import { User } from 'lucide-react';

interface ProfileIconProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const ProfileIcon: React.FC<ProfileIconProps> = ({ className = '', size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  return (
    <div className={`flex items-center justify-center bg-zinc-700 rounded-full ${className}`}>
      <User className={`${sizeClasses[size]} text-zinc-400`} />
    </div>
  );
};

export default ProfileIcon;
