import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  fallbackClassName?: string;
}

export function ResilientImage({
  src,
  alt,
  title,
  className = '',
  fallbackClassName = '',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFE7DA] text-[#5D5E58] p-6 text-center ${fallbackClassName}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-8 h-8 mb-3 text-[#1E392B] opacity-75" strokeWidth={1.5} />
        {title && (
          <span className="font-serif text-sm font-medium text-[#222422] leading-snug max-w-[18ch]">
            {title}
          </span>
        )}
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
