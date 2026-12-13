import React from 'react';

/**
 * Abstract editorial illustration of multiple human-like figures,
 * with one distinctive peach/indigo character representing an individual thought.
 */
export function HeroCrowdIllustration() {
  return (
    <div
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-xl)',
        padding: 'var(--space-4)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <svg
        viewBox="0 0 480 340"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Illustration of many similar figures and one distinctive figure representing unique vs shared thoughts"
        style={{ width: '100%', height: 'auto' }}
      >
        {/* Subtle concentric rings representing shared thought space */}
        <circle cx="240" cy="175" r="145" stroke="#FAF6F0" strokeOpacity="0.06" strokeDasharray="4 6" />
        <circle cx="240" cy="175" r="96" stroke="#F4A28C" strokeOpacity="0.14" />

        {/* Back row — shared / similar figures */}
        {[
          { x: 82, y: 120, h: 66 },
          { x: 145, y: 105, h: 72 },
          { x: 210, y: 98, h: 74 },
          { x: 335, y: 108, h: 70 },
          { x: 398, y: 122, h: 64 },
        ].map((fig, idx) => (
          <g key={idx} opacity="0.45">
            <circle cx={fig.x} cy={fig.y} r="15" stroke="#B8ACA6" strokeWidth="1.8" fill="#221919" />
            <path
              d={`M${fig.x - 20} ${fig.y + fig.h} C${fig.x - 20} ${fig.y + 24}, ${fig.x + 20} ${fig.y + 24}, ${fig.x + 20} ${fig.y + fig.h}`}
              stroke="#B8ACA6"
              strokeWidth="1.8"
              fill="#1E1616"
            />
            {/* Small uniform thought dot */}
            <circle cx={fig.x} cy={fig.y - 26} r="3.5" fill="#B8ACA6" opacity="0.7" />
          </g>
        ))}

        {/* Middle row — ivory figures */}
        {[
          { x: 112, y: 185 },
          { x: 184, y: 192 },
          { x: 368, y: 188 },
        ].map((fig, idx) => (
          <g key={idx} opacity="0.82">
            <circle cx={fig.x} cy={fig.y} r="17" fill="#2B2020" stroke="#FAF6F0" strokeWidth="2" />
            <path
              d={`M${fig.x - 24} ${fig.y + 76} C${fig.x - 24} ${fig.y + 28}, ${fig.x + 24} ${fig.y + 28}, ${fig.x + 24} ${fig.y + 76}`}
              fill="#221919"
              stroke="#FAF6F0"
              strokeWidth="2"
            />
            <rect x={fig.x - 10} y={fig.y - 34} width="20" height="8" rx="4" fill="#FAF6F0" fillOpacity="0.2" />
          </g>
        ))}

        {/* Distinctive individual figure in warm peach & indigo */}
        <g>
          {/* Connection arc to one subtle distant figure */}
          <path
            d="M276 142 Q325 76 368 148"
            stroke="#818CF8"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            opacity="0.75"
          />
          <circle cx="368" cy="148" r="4" fill="#818CF8" />

          {/* Distinctive figure */}
          <circle cx="276" cy="182" r="20" fill="#F4A28C" />
          <path
            d="M246 270 C246 212, 306 212, 306 270"
            fill="#F4A28C"
            fillOpacity="0.22"
            stroke="#F4A28C"
            strokeWidth="2.4"
          />
          {/* Distinctive thought spark */}
          <circle cx="276" cy="142" r="10" fill="#818CF8" fillOpacity="0.22" stroke="#818CF8" strokeWidth="2" />
          <circle cx="276" cy="142" r="4" fill="#FAF6F0" />
        </g>

        {/* Subtle caption pills inside illustration */}
        <g transform="translate(24, 294)">
          <rect width="144" height="28" rx="14" fill="#181111" stroke="#FAF6F0" strokeOpacity="0.14" />
          <circle cx="16" cy="14" r="4" fill="#FAF6F0" opacity="0.8" />
          <text x="28" y="18" fill="#B8ACA6" fontSize="11" fontFamily="Inter, sans-serif">
            Common associations
          </text>
        </g>
        <g transform="translate(304, 294)">
          <rect width="152" height="28" rx="14" fill="#181111" stroke="#F4A28C" strokeOpacity="0.4" />
          <circle cx="16" cy="14" r="4" fill="#F4A28C" />
          <text x="28" y="18" fill="#FAF6F0" fontSize="11" fontFamily="Inter, sans-serif">
            Unexpected spark
          </text>
        </g>
      </svg>
    </div>
  );
}

export function StepIllustration({ step }) {
  if (step === 1) {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="6" y="10" width="36" height="28" rx="8" stroke="#F4A28C" strokeWidth="2" />
        <path d="M14 21H34" stroke="#FAF6F0" strokeWidth="2" strokeLinecap="round" />
        <path d="M14 28H25" stroke="#B8ACA6" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (step === 2) {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="19" cy="24" r="11" stroke="#FAF6F0" strokeWidth="2" />
        <circle cx="29" cy="24" r="11" stroke="#F4A28C" strokeWidth="2" fill="#F4A28C" fillOpacity="0.14" />
      </svg>
    );
  }
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M24 8L27.5 18.5L38 22L27.5 25.5L24 36L20.5 25.5L10 22L20.5 18.5L24 8Z" stroke="#818CF8" strokeWidth="2" fill="#818CF8" fillOpacity="0.18" />
    </svg>
  );
}
