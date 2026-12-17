import React from "react";

export const BrandLogo: React.FC<{ size?: number; showTagline?: boolean }> = ({
  size = 36,
  showTagline = false,
}) => (
  <div className="inline-flex items-center gap-2.5">
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="12" fill="#080D17" />
      <rect x="1" y="1" width="38" height="38" rx="11" stroke="#22C55E" strokeOpacity="0.45" />
      <path
        d="M20 8C13.9 8 9 12.8 9 18.8C9 21.8 10.2 24.4 12.1 26.2L14 29.8H26L27.9 26.2C29.8 24.4 31 21.8 31 18.8C31 12.8 26.1 8 20 8Z"
        stroke="#22C55E"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M14 17.5C14 14.5 16.7 12 20 12C23.3 12 26 14.5 26 17.5V19.5H14V17.5Z"
        fill="#2563EB"
        fillOpacity="0.85"
      />
      <path
        d="M15.5 25.5L18.5 28.5L25 22"
        stroke="#22C55E"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    <div className="leading-tight">
      <div className="font-heading text-lg font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
        StrapCheck <span className="text-[#22C55E]">AI</span>
      </div>
      {showTagline && (
        <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Strap Before You Start. Ride Safe. Save Lives.
        </div>
      )}
    </div>
  </div>
);
