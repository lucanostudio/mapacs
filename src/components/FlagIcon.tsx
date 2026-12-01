import { useState } from 'react';

interface FlagIconProps {
  flagCode: string;
  emojiFlag: string;
  alt: string;
  className?: string;
}

export function FlagIcon({ flagCode, emojiFlag, alt, className = 'w-8 h-6' }: FlagIconProps) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded bg-[#EEF5FE] text-lg leading-none ${className}`}
        role="img"
        aria-label={alt}
      >
        {emojiFlag}
      </span>
    );
  }

  return (
    <img
      src={`https://flagcdn.com/w80/${flagCode.toLowerCase()}.png`}
      srcSet={`https://flagcdn.com/w160/${flagCode.toLowerCase()}.png 2x`}
      alt={alt}
      loading="lazy"
      onError={() => setImgError(true)}
      className={`inline-block rounded-[4px] object-cover shadow-xs ring-1 ring-black/10 ${className}`}
    />
  );
}
