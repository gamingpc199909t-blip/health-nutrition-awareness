import { useState } from 'react';
import { Leaf } from 'lucide-react';

interface MediaImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackGradient?: string;
}

export function MediaImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackGradient = 'from-[#1B6B4A] via-[#2C8860] to-[#55B77A]',
}: MediaImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${fallbackGradient} text-white p-6 text-center ${className}`}
      >
        <Leaf className="w-8 h-8 mb-2 opacity-85" aria-hidden="true" />
        <span className="font-display text-sm font-semibold tracking-tight opacity-95">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
