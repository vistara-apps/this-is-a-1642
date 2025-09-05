import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'interactive' | 'static';
  onRatingChange?: (rating: number) => void;
  className?: string;
}

export function RatingStars({
  rating,
  maxRating = 5,
  size = 'md',
  variant = 'static',
  onRatingChange,
  className = ''
}: RatingStarsProps) {
  const [hoverRating, setHoverRating] = useState(0);
  const [tempRating, setTempRating] = useState(rating);

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const handleStarClick = (starRating: number) => {
    if (variant === 'static') return;
    
    setTempRating(starRating);
    onRatingChange?.(starRating);
  };

  const handleStarHover = (starRating: number) => {
    if (variant === 'static') return;
    
    setHoverRating(starRating);
  };

  const handleMouseLeave = () => {
    if (variant === 'static') return;
    
    setHoverRating(0);
  };

  const getStarFill = (starIndex: number) => {
    const currentRating = variant === 'interactive' ? (hoverRating || tempRating) : rating;
    
    if (starIndex <= Math.floor(currentRating)) {
      return 'fill-yellow-400 text-yellow-400';
    } else if (starIndex - 0.5 <= currentRating) {
      return 'fill-yellow-400/50 text-yellow-400';
    } else {
      return 'fill-gray-200 text-gray-200';
    }
  };

  const stars = Array.from({ length: maxRating }, (_, index) => {
    const starIndex = index + 1;
    const fillClass = getStarFill(starIndex);
    
    return (
      <button
        key={starIndex}
        type="button"
        className={`
          ${sizeClasses[size]} 
          ${variant === 'interactive' ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}
          ${fillClass}
        `}
        onClick={() => handleStarClick(starIndex)}
        onMouseEnter={() => handleStarHover(starIndex)}
        disabled={variant === 'static'}
      >
        <Star className="w-full h-full" />
      </button>
    );
  });

  return (
    <div 
      className={`flex items-center gap-1 ${className}`}
      onMouseLeave={handleMouseLeave}
    >
      <div className="flex items-center">
        {stars}
      </div>
      
      {/* Rating Text */}
      <span className={`
        ml-2 font-medium
        ${size === 'sm' ? 'text-sm' : size === 'md' ? 'text-base' : 'text-lg'}
        ${variant === 'interactive' ? 'text-gray-700' : 'text-gray-600'}
      `}>
        {variant === 'interactive' ? (hoverRating || tempRating).toFixed(1) : rating.toFixed(1)}
      </span>
      
      {/* Max rating indicator */}
      {variant === 'static' && (
        <span className={`
          text-gray-400
          ${size === 'sm' ? 'text-xs' : size === 'md' ? 'text-sm' : 'text-base'}
        `}>
          /{maxRating}
        </span>
      )}
    </div>
  );
}
