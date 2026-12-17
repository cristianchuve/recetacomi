'use client';

import Image from 'next/image';
import { useState } from 'react';

interface RecipeImageProps {
  src: string;
  alt: string;
  emoji: string;
  className: string;
  sizes: string;
  priority?: boolean;
}

export default function RecipeImage({
  src,
  alt,
  emoji,
  className,
  sizes,
  priority = false,
}: RecipeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hasError = failedSrc === src;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {hasError ? (
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 flex items-center justify-center bg-[#E8E7DD]"
        >
          <span className="absolute -right-10 -top-14 h-56 w-56 rounded-full bg-white/40" />
          <span className="absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-[#183A2F]/10" />
          <span className="relative flex flex-col items-center gap-3 text-center">
            <span aria-hidden="true" className="text-6xl drop-shadow-sm">
              {emoji}
            </span>
            <span className="rounded-full bg-white/75 px-4 py-2 text-xs font-semibold tracking-wide text-[#514A42]">
              Foto próximamente
            </span>
          </span>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          unoptimized
          onError={() => setFailedSrc(src)}
          className="object-cover"
        />
      )}
    </div>
  );
}
