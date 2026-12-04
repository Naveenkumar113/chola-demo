interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Architectural crest logo for Chola Finance Capital in royal blue & light blue.
 */
export function BrandLogo({ className = '', size = 'md' }: BrandLogoProps) {
  const dimensions =
    size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white shadow-sm shadow-[#1D4ED8]/25 ${dimensions} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6"
      >
        <path
          d="M18 4L5 10.5V13.5H31V10.5L18 4Z"
          fill="#FFFFFF"
          fillOpacity="0.96"
        />
        <rect x="8.5" y="15.5" width="3.5" height="10.5" rx="1" fill="#DBEAFE" />
        <rect x="16.25" y="15.5" width="3.5" height="10.5" rx="1" fill="#FFFFFF" />
        <rect x="24" y="15.5" width="3.5" height="10.5" rx="1" fill="#DBEAFE" />
        <path
          d="M6 28.5H30C30.8284 28.5 31.5 29.1716 31.5 30V31.5H4.5V30C4.5 29.1716 5.17157 28.5 6 28.5Z"
          fill="#FFFFFF"
        />
      </svg>
    </div>
  );
}
