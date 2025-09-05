import React from 'react';
import { User } from 'lucide-react';

interface AvatarProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'withStatus';
  status?: 'online' | 'offline' | 'busy' | 'away';
  fallback?: string;
  className?: string;
}

export function Avatar({
  src,
  alt,
  size = 'md',
  variant = 'default',
  status,
  fallback,
  className = ''
}: AvatarProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const statusColors = {
    online: 'bg-green-500',
    offline: 'bg-gray-400',
    busy: 'bg-red-500',
    away: 'bg-yellow-500'
  };

  const statusSizes = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-4 h-4'
  };

  const getInitials = (name?: string) => {
    if (!name) return '';
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const renderFallback = () => {
    if (fallback) {
      const initials = getInitials(fallback);
      if (initials) {
        return (
          <div className={`
            ${sizeClasses[size]} 
            bg-gray-500 
            rounded-full 
            flex 
            items-center 
            justify-center 
            text-white 
            font-medium
            ${size === 'sm' ? 'text-xs' : size === 'md' ? 'text-sm' : size === 'lg' ? 'text-base' : 'text-lg'}
          `}>
            {initials}
          </div>
        );
      }
    }

    return (
      <div className={`
        ${sizeClasses[size]} 
        bg-gray-200 
        rounded-full 
        flex 
        items-center 
        justify-center 
        text-gray-500
      `}>
        <User className={`
          ${size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-5 h-5' : size === 'lg' ? 'w-6 h-6' : 'w-8 h-8'}
        `} />
      </div>
    );
  };

  return (
    <div className={`relative inline-block ${className}`}>
      {src ? (
        <img
          src={src}
          alt={alt || 'Avatar'}
          className={`
            ${sizeClasses[size]} 
            rounded-full 
            object-cover 
            border-2 
            border-white 
            shadow-sm
          `}
          onError={(e) => {
            // Hide the image and show fallback on error
            e.currentTarget.style.display = 'none';
          }}
        />
      ) : (
        renderFallback()
      )}

      {/* Status indicator */}
      {variant === 'withStatus' && status && (
        <div className={`
          absolute 
          bottom-0 
          right-0 
          ${statusSizes[size]} 
          ${statusColors[status]} 
          rounded-full 
          border-2 
          border-white
          ${status === 'online' ? 'animate-pulse' : ''}
        `} />
      )}
    </div>
  );
}
