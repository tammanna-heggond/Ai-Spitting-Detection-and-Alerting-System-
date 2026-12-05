interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-7 h-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Optical viewfinder frame */}
      <path
        d="M4 11V6.5C4 5.12 5.12 4 6.5 4H11"
        stroke="#3B82F6"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M21 4H25.5C26.88 4 28 5.12 28 6.5V11"
        stroke="#3B82F6"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M28 21V25.5C28 26.88 26.88 28 25.5 28H21"
        stroke="#06B6D4"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M11 28H6.5C5.12 28 4 26.88 4 25.5V21"
        stroke="#06B6D4"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Central surveillance iris */}
      <circle cx="16" cy="16" r="5.5" stroke="#E2E8F0" strokeWidth="1.8" />
      <circle cx="16" cy="16" r="2.2" fill="#22D3EE" />
    </svg>
  );
}
