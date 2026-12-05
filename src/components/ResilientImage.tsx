import { useState } from 'react';
import { CameraOff } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#0B1220] to-[#070B14] text-slate-400 border border-[#1F2E4A] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <CameraOff className="w-7 h-7 text-slate-500 mb-2" />
        <span className="text-xs font-medium text-slate-300">{fallbackLabel ?? alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
