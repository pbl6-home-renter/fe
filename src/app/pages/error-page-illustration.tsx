export type ErrorIllustrationVariant = 'forbidden' | 'not-found' | 'unexpected';

export interface ErrorPageIllustrationProps {
  variant: ErrorIllustrationVariant;
  code: string;
}

export const ErrorPageIllustration = ({ variant, code }: ErrorPageIllustrationProps) => {
  const isErrorTone = variant === 'forbidden' || variant === 'unexpected';
  const accentColor = isErrorTone ? 'var(--color-rentify-error)' : 'var(--color-rentify-primary)';
  const softFill = isErrorTone ? 'var(--color-error-container)' : 'var(--color-rentify-primary-container)';
  const midFill = isErrorTone ? 'var(--color-error-container)' : 'var(--color-rentify-primary-fixed)';

  return (
    <svg
      viewBox="20 26 560 356"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-auto w-full max-w-[840px] select-none"
    >
      <defs>
        <pattern id={`dots-${variant}`} x="0" y="0" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.6" fill="var(--color-slate-border)" />
        </pattern>
      </defs>

      {/* Large soft dotted circular backdrop */}
      <circle cx="268" cy="196" r="158" fill={`url(#dots-${variant})`} opacity="0.95" />

      {/* Tall organic cloud-like backdrop shape */}
      <path
        d="M116 322C74 322 46 288 54 246C61 210 92 186 128 184C144 114 206 62 280 62C334 62 382 90 408 132C426 124 446 120 468 120C534 120 572 174 568 238C564 288 526 322 478 322H116Z"
        fill={softFill}
      />

      {/* Secondary overlapping accent wave */}
      <path
        d="M230 96C272 58 340 48 398 76C444 98 468 134 494 156C518 176 554 186 566 218C578 248 562 292 526 308C486 326 436 322 394 322H212C194 252 188 138 230 96Z"
        fill={midFill}
        opacity="0.6"
      />

      {/* Decorative floating geometric accents */}
      <circle cx="72" cy="116" r="12" fill={softFill} stroke={accentColor} strokeWidth="2.4" opacity="0.75" />
      <circle cx="548" cy="96" r="8" fill={accentColor} opacity="0.35" />
      <circle cx="486" cy="54" r="5" fill="var(--color-teal-primary)" opacity="0.4" />
      <rect
        x="518"
        y="142"
        width="18"
        height="18"
        rx="5"
        transform="rotate(24 518 142)"
        fill="var(--color-rentify-surface)"
        stroke={accentColor}
        strokeWidth="2.4"
        opacity="0.65"
      />
      <path d="M112 72L118 84L106 84Z" fill="var(--color-teal-primary)" opacity="0.35" transform="rotate(-15 112 78)" />

      {/* Giant editorial status code */}
      <text
        x="312"
        y="252"
        textAnchor="middle"
        fill="var(--color-slate-darkest)"
        fontSize="168"
        fontWeight="800"
        letterSpacing="-6"
        fontFamily="var(--font-sans)"
      >
        {code}
      </text>

      {/* Horizon baseline */}
      <line
        x1="34"
        y1="358"
        x2="566"
        y2="358"
        stroke="var(--color-slate-darkest)"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Left Rentify apartment buildings */}
      <g>
        {/* Background smaller building */}
        <rect
          x="146"
          y="276"
          width="58"
          height="82"
          rx="10"
          fill={softFill}
          stroke="var(--color-slate-darkest)"
          strokeWidth="2.4"
        />
        <rect x="160" y="294" width="12" height="12" rx="3" fill="var(--color-rentify-surface)" />
        <rect x="178" y="294" width="12" height="12" rx="3" fill="var(--color-rentify-surface)" />
        <rect x="160" y="316" width="12" height="12" rx="3" fill="var(--color-rentify-surface)" />
        <rect x="178" y="316" width="12" height="12" rx="3" fill="var(--color-rentify-surface)" />

        {/* Foreground main building */}
        <rect
          x="68"
          y="238"
          width="94"
          height="120"
          rx="14"
          fill="var(--color-rentify-surface)"
          stroke="var(--color-slate-darkest)"
          strokeWidth="2.8"
        />
        <rect x="88" y="258" width="20" height="20" rx="5" fill={softFill} />
        <rect x="122" y="258" width="20" height="20" rx="5" fill={softFill} />
        <rect x="88" y="290" width="20" height="20" rx="5" fill={softFill} />
        <rect x="122" y="290" width="20" height="20" rx="5" fill={softFill} />
        <path
          d="M104 358V332C104 329.2 106.2 327 109 327H121C123.8 327 126 329.2 126 332V358"
          fill={accentColor}
          opacity="0.9"
        />
      </g>

      {/* Right contextual status badge illustration */}
      {variant === 'forbidden' && (
        <g>
          <rect
            x="426"
            y="258"
            width="108"
            height="100"
            rx="20"
            fill="var(--color-rentify-surface)"
            stroke="var(--color-slate-darkest)"
            strokeWidth="2.8"
          />
          <rect x="439" y="271" width="82" height="74" rx="12" fill={softFill} />
          <path
            d="M464 304V295C464 286.2 471.2 279 480 279C488.8 279 496 286.2 496 295V304"
            stroke={accentColor}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <rect x="456" y="304" width="48" height="32" rx="8" fill={accentColor} />
          <circle cx="480" cy="317" r="3.8" fill="var(--color-rentify-surface)" />
          <path d="M480 321V327" stroke="var(--color-rentify-surface)" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {variant === 'not-found' && (
        <g>
          <rect
            x="426"
            y="258"
            width="108"
            height="100"
            rx="20"
            fill="var(--color-rentify-surface)"
            stroke="var(--color-slate-darkest)"
            strokeWidth="2.8"
          />
          <rect x="439" y="271" width="82" height="74" rx="12" fill={softFill} />
          <circle cx="475" cy="304" r="19" stroke={accentColor} strokeWidth="3.6" fill="var(--color-rentify-surface)" />
          <path d="M489 318L502 331" stroke={accentColor} strokeWidth="3.8" strokeLinecap="round" />
          <path d="M469 298L481 310" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
          <path d="M481 298L469 310" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {variant === 'unexpected' && (
        <g>
          <rect
            x="426"
            y="258"
            width="108"
            height="100"
            rx="20"
            fill="var(--color-rentify-surface)"
            stroke="var(--color-slate-darkest)"
            strokeWidth="2.8"
          />
          <rect x="439" y="271" width="82" height="74" rx="12" fill={softFill} />
          <path
            d="M480 284L504 326H456L480 284Z"
            fill="var(--color-rentify-surface)"
            stroke={accentColor}
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <path d="M480 300V312" stroke={accentColor} strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="480" cy="319" r="2.4" fill={accentColor} />
        </g>
      )}

      {/* Ground accent pills */}
      <rect x="226" y="347" width="68" height="11" rx="5.5" fill={accentColor} opacity="0.26" />
      <rect x="308" y="347" width="28" height="11" rx="5.5" fill="var(--color-teal-primary)" opacity="0.34" />
      <rect x="358" y="347" width="46" height="11" rx="5.5" fill={accentColor} opacity="0.22" />
    </svg>
  );
};
