import React from 'react';

export function AvocadoMascot({ className = 'w-11 h-11', partyHat = false }) {
  return (
    <svg viewBox="0 0 110 120" className={className} aria-hidden="true">
      {partyHat && (
        <g>
          <polygon
            points="55,2 40,26 70,26"
            fill="#C94A38"
            stroke="#252A1F"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="55" cy="4" r="4" fill="#E6BA47" stroke="#252A1F" strokeWidth="2" />
          <line x1="46" y1="16" x2="64" y2="16" stroke="#E6BA47" strokeWidth="2.5" />
        </g>
      )}
      {/* Little arms */}
      <path
        d="M24,62 Q13,58 14,50"
        fill="none"
        stroke="#252A1F"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M86,62 Q97,58 96,50"
        fill="none"
        stroke="#252A1F"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Little legs */}
      <path
        d="M44,102 L42,113 M66,102 L68,113"
        fill="none"
        stroke="#252A1F"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Outer Avocado Skin */}
      <path
        d="M55,16 C75,16 90,42 90,70 C90,94 74,106 55,106 C36,106 20,94 20,70 C20,42 35,16 55,16 Z"
        fill="#546D31"
        stroke="#252A1F"
        strokeWidth="3"
      />
      {/* Inner Avocado Flesh */}
      <path
        d="M55,22 C71,22 83,45 83,70 C83,90 70,99 55,99 C40,99 27,90 27,70 C27,45 39,22 55,22 Z"
        fill="#B6D164"
      />
      {/* Cream Belly Highlight */}
      <ellipse cx="55" cy="72" rx="20" ry="18" fill="#FAF3DF" opacity="0.65" />
      {/* Seed / Pit */}
      <circle
        cx="55"
        cy="74"
        r="12"
        fill="#7C5338"
        stroke="#252A1F"
        strokeWidth="2.2"
      />
      <ellipse cx="51" cy="70" rx="3.5" ry="2.2" fill="#A67858" opacity="0.7" />
      {/* Cute Eyes & Smile */}
      <circle cx="46" cy="48" r="2.6" fill="#252A1F" />
      <circle cx="64" cy="48" r="2.6" fill="#252A1F" />
      <circle cx="40" cy="52" r="2.8" fill="#E88B72" opacity="0.6" />
      <circle cx="70" cy="52" r="2.8" fill="#E88B72" opacity="0.6" />
      <path
        d="M49,53 Q55,59 61,53"
        fill="none"
        stroke="#252A1F"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MeepleIcon({ color = '#546D31', className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 2.5a3 3 0 0 1 2.6 4.5l4.4 2.8a1.2 1.2 0 0 1-.6 2.2h-2.5l1.6 7.5a1.2 1.2 0 0 1-1.2 1.5h-2.5l-1.8-3.6-1.8 3.6H7.7a1.2 1.2 0 0 1-1.2-1.5l1.6-7.5H5.6a1.2 1.2 0 0 1-.6-2.2L9.4 7A3 3 0 0 1 12 2.5Z"
        fill={color}
        stroke="#252A1F"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PosterDiceIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <rect
        x="3"
        y="3"
        width="22"
        height="22"
        rx="5"
        fill="#FFFDF7"
        stroke="#252A1F"
        strokeWidth="2"
      />
      <circle cx="9.5" cy="9.5" r="2" fill="#546D31" />
      <circle cx="18.5" cy="18.5" r="2" fill="#546D31" />
      <circle cx="18.5" cy="9.5" r="2" fill="#546D31" />
      <circle cx="9.5" cy="18.5" r="2" fill="#546D31" />
      <circle cx="14" cy="14" r="2" fill="#E6BA47" />
    </svg>
  );
}
