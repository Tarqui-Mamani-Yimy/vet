import React from 'react';

interface UserAvatarProps {
  name: string;
  className?: string;
}

/** Initials avatar drawn locally (no third-party avatar service receives the user's name). */
export function UserAvatar({ name, className = 'h-9 w-9 text-xs' }: UserAvatarProps) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-primary font-bold text-on-primary ring-2 ring-primary-container ${className}`}
    >
      {initials || '?'}
    </span>
  );
}
