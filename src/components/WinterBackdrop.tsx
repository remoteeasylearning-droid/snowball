import React from 'react';

interface SnowflakeSpec {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  driftX: string;
  opacity: number;
}

const SNOWFLAKES: SnowflakeSpec[] = [
  {id: 1, left: '4%', size: 8, duration: '15s', delay: '-2s', driftX: '18px', opacity: 0.55},
  {id: 2, left: '11%', size: 6, duration: '19s', delay: '-7s', driftX: '-14px', opacity: 0.45},
  {id: 3, left: '18%', size: 10, duration: '17s', delay: '-4s', driftX: '24px', opacity: 0.5},
  {id: 4, left: '26%', size: 7, duration: '21s', delay: '-11s', driftX: '-16px', opacity: 0.4},
  {id: 5, left: '34%', size: 9, duration: '16s', delay: '-6s', driftX: '14px', opacity: 0.45},
  {id: 6, left: '43%', size: 6, duration: '20s', delay: '-1s', driftX: '-12px', opacity: 0.35},
  {id: 7, left: '52%', size: 11, duration: '18s', delay: '-9s', driftX: '20px', opacity: 0.5},
  {id: 8, left: '61%', size: 7, duration: '22s', delay: '-13s', driftX: '-18px', opacity: 0.4},
  {id: 9, left: '69%', size: 9, duration: '15.5s', delay: '-5s', driftX: '16px', opacity: 0.5},
  {id: 10, left: '78%', size: 6, duration: '19.5s', delay: '-10s', driftX: '-20px', opacity: 0.4},
  {id: 11, left: '86%', size: 10, duration: '17.5s', delay: '-3s', driftX: '22px', opacity: 0.52},
  {id: 12, left: '94%', size: 7, duration: '16.5s', delay: '-8s', driftX: '-15px', opacity: 0.45},
  {id: 13, left: '22%', size: 5, duration: '23s', delay: '-15s', driftX: '10px', opacity: 0.35},
  {id: 14, left: '47%', size: 8, duration: '18.5s', delay: '-14s', driftX: '-10px', opacity: 0.42},
  {id: 15, left: '74%', size: 5, duration: '20.5s', delay: '-4s', driftX: '12px', opacity: 0.38},
  {id: 16, left: '90%', size: 8, duration: '14.5s', delay: '-12s', driftX: '-18px', opacity: 0.48},
];

const STARS = [
  {id: 1, top: '8%', left: '9%', size: 14, duration: '4.2s', delay: '0s'},
  {id: 2, top: '14%', left: '24%', size: 10, duration: '5.1s', delay: '1.1s'},
  {id: 3, top: '9%', left: '42%', size: 12, duration: '3.8s', delay: '0.6s'},
  {id: 4, top: '13%', left: '65%', size: 11, duration: '4.8s', delay: '1.8s'},
  {id: 5, top: '7%', left: '82%', size: 15, duration: '4.4s', delay: '0.3s'},
  {id: 6, top: '19%', left: '92%', size: 10, duration: '5.5s', delay: '2.1s'},
];

export const WinterBackdrop: React.FC<{celebrationBoost?: boolean}> = ({celebrationBoost}) => {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 overflow-hidden z-0 select-none"
    >
      {/* Gentle drifting snow clouds */}
      <svg
        className="animate-cloud-drift absolute top-4 left-[4%] w-64 h-24 text-[#d8e6f5]/60"
        viewBox="0 0 260 90"
        fill="currentColor"
      >
        <path d="M40 72c-16 0-28-10-28-23 0-12 10-21 23-22 6-13 20-21 36-21 19 0 35 12 40 28 4-2 9-3 14-3 16 0 29 11 29 25 0 9-6 16-15 16H40z" />
      </svg>
      <svg
        className="animate-cloud-drift absolute top-10 right-[6%] w-72 h-24 text-[#e3dff1]/55"
        style={{animationDelay: '-7s'}}
        viewBox="0 0 280 90"
        fill="currentColor"
      >
        <path d="M56 72c-18 0-32-11-32-24 0-12 11-22 26-23 7-13 22-21 39-21 20 0 37 12 42 29 5-2 10-3 15-3 17 0 30 11 30 25 0 10-7 17-16 17H56z" />
      </svg>

      {/* Twinkling winter stars */}
      {STARS.map((star) => (
        <svg
          key={star.id}
          className="animate-star-twinkle absolute text-[#b3c9e4]"
          style={
            {
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              '--twinkle-duration': star.duration,
              '--twinkle-delay': star.delay,
            } as React.CSSProperties
          }
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 1.5l2.3 7.2 7.2 2.3-7.2 2.3L12 20.5l-2.3-7.2-7.2-2.3 7.2-2.3L12 1.5z" />
        </svg>
      ))}

      {/* Slow falling snowflakes */}
      {SNOWFLAKES.map((flake) => (
        <div
          key={flake.id}
          className="animate-snowfall absolute -top-6"
          style={
            {
              left: flake.left,
              '--fall-duration': celebrationBoost
                ? `${parseFloat(flake.duration) * 0.72}s`
                : flake.duration,
              '--fall-delay': flake.delay,
              '--drift-x': flake.driftX,
            } as React.CSSProperties
          }
        >
          <svg
            width={flake.size}
            height={flake.size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#8cb2d9"
            strokeWidth="2"
            strokeLinecap="round"
            style={{opacity: celebrationBoost ? Math.min(0.85, flake.opacity + 0.25) : flake.opacity}}
          >
            <line x1="12" y1="2" x2="12" y2="22" />
            <line x1="3.3" y1="7" x2="20.7" y2="17" />
            <line x1="20.7" y1="7" x2="3.3" y2="17" />
          </svg>
        </div>
      ))}

      {/* Subtle bottom winter village & snowdrift horizon */}
      <svg
        className="absolute bottom-0 left-0 w-full h-28 md:h-36"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
      >
        {/* Distant lilac-blue snow hills */}
        <path
          d="M0,115 C220,75 420,130 680,102 C940,74 1180,122 1440,88 L1440,160 L0,160 Z"
          fill="#e2ebf6"
          opacity="0.7"
        />
        {/* Pine trees & tiny winter silhouettes */}
        <g fill="#c2d5ea" opacity="0.65">
          <polygon points="88,125 104,78 120,125" />
          <polygon points="114,126 128,88 142,126" />
          <polygon points="1310,122 1326,76 1342,122" />
          <polygon points="1340,124 1354,88 1368,124" />
        </g>
        {/* Foreground snowy drift */}
        <path
          d="M0,132 C260,106 540,148 820,122 C1080,98 1280,135 1440,118 L1440,160 L0,160 Z"
          fill="#edf3fa"
        />
      </svg>
    </div>
  );
};
