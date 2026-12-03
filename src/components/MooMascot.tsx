import React from 'react';

export type MooExpression =
  | 'curious'
  | 'mischievous'
  | 'proud'
  | 'apologetic'
  | 'alarmed';

interface MooMascotProps {
  expression?: MooExpression;
  size?: number;
  className?: string;
}

export const MooMascot: React.FC<MooMascotProps> = ({
  expression = 'curious',
  size = 64,
  className = '',
}) => {
  const hoodieColor = expression === 'alarmed' ? '#312E81' : '#0F766E';
  const hoodieHighlight = expression === 'alarmed' ? '#4338CA' : '#14B8A6';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`Moo the armor-plated buffalo mascot looking ${expression}`}
    >
      {/* Subtle grounded shadow */}
      <ellipse cx="60" cy="111" rx="34" ry="5" fill="#1E1B4B" fillOpacity="0.12" />

      {/* Hoodie back & shoulders with armor plates */}
      <path
        d="M25 82C25 65 40 56 60 56C80 56 95 65 95 82V101C95 104.314 92.3137 107 89 107H31C27.6863 107 25 104.314 25 101V82Z"
        fill={hoodieColor}
      />
      {/* Shoulder armor pauldrons */}
      <path
        d="M21 81C21 71 30 64 39 66L36 86C27 87 21 85 21 81Z"
        fill="#4F46E5"
        stroke="#312E81"
        strokeWidth="2.5"
      />
      <path
        d="M99 81C99 71 90 64 81 66L84 86C93 87 99 85 99 81Z"
        fill="#4F46E5"
        stroke="#312E81"
        strokeWidth="2.5"
      />
      {/* Armor rivets */}
      <circle cx="29" cy="76" r="2" fill="#C7D2FE" />
      <circle cx="91" cy="76" r="2" fill="#C7D2FE" />

      {/* Hoodie collar & drawstrings */}
      <path
        d="M39 74C45 81 75 81 81 74"
        stroke={hoodieHighlight}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M51 79V93" stroke="#CCFBF1" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M69 79V93" stroke="#CCFBF1" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="51" cy="94" r="2.2" fill="#CCFBF1" />
      <circle cx="69" cy="94" r="2.2" fill="#CCFBF1" />

      {/* Tiny chest armor plate */}
      <rect
        x="52"
        y="83"
        width="16"
        height="13"
        rx="4"
        fill="#312E81"
        stroke="#818CF8"
        strokeWidth="1.5"
      />
      <path
        d="M56.5 89.5L59 92L63.5 87"
        stroke={expression === 'alarmed' ? '#FBBF24' : '#2DD4BF'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Curved Buffalo Horns */}
      <path
        d="M35 37C23 34 19 23 25 15C28 21 34 25 42 26"
        fill="#FDE68A"
        stroke="#312E81"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M85 37C97 34 101 23 95 15C92 21 86 25 78 26"
        fill="#FDE68A"
        stroke="#312E81"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Ears */}
      <ellipse
        cx="28"
        cy="44"
        rx="7"
        ry="4.5"
        transform="rotate(-18 28 44)"
        fill="#64748B"
        stroke="#312E81"
        strokeWidth="2.2"
      />
      <ellipse
        cx="92"
        cy="44"
        rx="7"
        ry="4.5"
        transform="rotate(18 92 44)"
        fill="#64748B"
        stroke="#312E81"
        strokeWidth="2.2"
      />

      {/* Round Buffalo Head */}
      <rect
        x="31"
        y="25"
        width="58"
        height="48"
        rx="24"
        fill="#475569"
        stroke="#312E81"
        strokeWidth="2.5"
      />

      {/* Fluffy forehead tuft / armored brow */}
      <path
        d="M44 26C48 19 56 18 60 22C65 18 73 20 76 26C70 29 50 29 44 26Z"
        fill="#334155"
        stroke="#312E81"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Snout */}
      <rect
        x="39"
        y="50"
        width="42"
        height="22"
        rx="11"
        fill="#CBD5E1"
        stroke="#312E81"
        strokeWidth="2.2"
      />
      {/* Nostrils */}
      <ellipse cx="49" cy="58" rx="2.6" ry="3.4" fill="#334155" />
      <ellipse cx="71" cy="58" rx="2.6" ry="3.4" fill="#334155" />

      {/* Mouth expressions */}
      {expression === 'curious' && (
        <path
          d="M55 65C57.5 66.5 62.5 66.5 65 65"
          stroke="#1E293B"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
      {expression === 'mischievous' && (
        <path
          d="M53 64C57 67 64 67 68 62.5"
          stroke="#1E293B"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      )}
      {expression === 'proud' && (
        <path
          d="M52 63C55 68 65 68 68 63"
          stroke="#1E293B"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      )}
      {expression === 'apologetic' && (
        <path
          d="M54 66C57 64 63 64 66 66"
          stroke="#1E293B"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
      {expression === 'alarmed' && (
        <path
          d="M53 66H67"
          stroke="#1E293B"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      )}

      {/* Eyes */}
      <circle cx="48" cy="42" r="4.2" fill="#FFFFFF" />
      <circle cx="72" cy="42" r="4.2" fill="#FFFFFF" />
      <circle
        cx={expression === 'curious' ? 49 : 48}
        cy="42"
        r="2.2"
        fill="#0F172A"
      />
      <circle
        cx={expression === 'curious' ? 73 : 72}
        cy="42"
        r="2.2"
        fill="#0F172A"
      />

      {/* Eyebrows per expression */}
      {expression === 'mischievous' && (
        <>
          <path d="M43 35L52 37" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M67 34C70 32 74 32 77 35" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {expression === 'alarmed' && (
        <>
          <path d="M43 35L52 38" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M77 35L68 38" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {expression === 'apologetic' && (
        <>
          <path d="M43 37L51 34" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <path d="M77 37L69 34" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          {/* Sweat drop */}
          <path
            d="M84 34C84 34 88 39 88 41.5C88 43.5 86.2 45 84 45C81.8 45 80 43.5 80 41.5C80 39 84 34 84 34Z"
            fill="#38BDF8"
          />
        </>
      )}

      {/* Gold Monocle over right eye */}
      <circle
        cx="72"
        cy="42"
        r="8"
        fill="#E0F2FE"
        fillOpacity="0.28"
        stroke="#F59E0B"
        strokeWidth="2.2"
      />
      <path
        d="M80 44C82 52 82 60 80 68"
        stroke="#F59E0B"
        strokeWidth="1.5"
        strokeDasharray="2 2"
        strokeLinecap="round"
      />

      {/* Curious magnifying glass */}
      {expression === 'curious' && (
        <g transform="translate(81, 66)">
          <circle
            cx="12"
            cy="12"
            r="9"
            fill="#E0F2FE"
            fillOpacity="0.65"
            stroke="#312E81"
            strokeWidth="2.4"
          />
          <path d="M18.5 18.5L26 26" stroke="#312E81" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {/* Proud sparkle check */}
      {expression === 'proud' && (
        <path
          d="M95 23L97 27L101 29L97 31L95 35L93 31L89 29L93 27L95 23Z"
          fill="#14B8A6"
        />
      )}
    </svg>
  );
};
