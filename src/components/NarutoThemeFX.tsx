import React from 'react';

const EMBER_PARTICLES = [
  { left: '7%', delay: '0s', duration: '9s', size: 6 },
  { left: '19%', delay: '2.1s', duration: '11s', size: 8 },
  { left: '34%', delay: '1.2s', duration: '8.5s', size: 5 },
  { left: '52%', delay: '3.4s', duration: '10.5s', size: 7 },
  { left: '68%', delay: '0.6s', duration: '9.5s', size: 6 },
  { left: '83%', delay: '2.8s', duration: '12s', size: 8 },
  { left: '92%', delay: '1.7s', duration: '10s', size: 5 },
];

/**
 * Ambient animated chakra, spiral, and shuriken backdrop rendered only in Animasi Naruto theme.
 * Strictly pointer-events-none and uses GPU-composited transform & opacity only.
 */
export const NarutoThemeFX: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 select-none"
    >
      {/* Top-right rotating Rasengan / Chakra Vortex */}
      <svg
        viewBox="0 0 220 220"
        className="naruto-spin-slow absolute -top-14 -right-14 w-64 h-64 sm:w-80 sm:h-80 text-sky-500 opacity-[0.11]"
        fill="none"
      >
        <circle cx="110" cy="110" r="96" stroke="currentColor" strokeWidth="2.5" strokeDasharray="16 10" />
        <circle cx="110" cy="110" r="74" stroke="#F97316" strokeWidth="2" strokeDasharray="10 8" />
        <path
          d="M110 28C155 28 192 65 192 110C192 148 162 178 124 178C92 178 66 152 66 120C66 94 87 73 113 73C133 73 150 90 150 110C150 125 138 137 123 137"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="110" cy="110" r="14" fill="currentColor" fillOpacity="0.35" />
      </svg>

      {/* Bottom-left Uzumaki Spiral & Shuriken Orbit */}
      <svg
        viewBox="0 0 180 180"
        className="naruto-spin-reverse absolute bottom-12 -left-12 w-52 h-52 sm:w-64 sm:h-64 text-orange-500 opacity-[0.1]"
        fill="none"
      >
        <circle cx="90" cy="90" r="78" stroke="currentColor" strokeWidth="2" strokeDasharray="12 10" />
        <path
          d="M90 36C120 36 144 60 144 90C144 114 124 134 100 134C80 134 64 118 64 98C64 82 77 69 93 69C105 69 115 79 115 91"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      {/* Drifting Shuriken emblem */}
      <svg
        viewBox="0 0 64 64"
        className="naruto-spin-slow hidden sm:block absolute top-1/3 right-10 w-11 h-11 text-orange-600 opacity-[0.12]"
        fill="currentColor"
      >
        <path d="M32 2L39 25L62 32L39 39L32 62L25 39L2 32L25 25L32 2ZM32 24A8 8 0 1 0 32 40A8 8 0 1 0 32 24Z" />
      </svg>

      {/* Floating Nine-Tails / Chakra Ember Sparks */}
      {EMBER_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="naruto-chakra-float absolute -bottom-6 rounded-full"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.delay,
            animationDuration: p.duration,
            background:
              idx % 2 === 0
                ? 'radial-gradient(circle, rgba(249,115,22,0.55) 0%, rgba(251,191,36,0.15) 70%, transparent 100%)'
                : 'radial-gradient(circle, rgba(56,189,248,0.55) 0%, rgba(14,165,233,0.15) 70%, transparent 100%)',
          }}
        />
      ))}
    </div>
  );
};

/**
 * Animated chakra swirl overlay positioned inside hero banners when theme === 'naruto'.
 */
export const NarutoHeroOverlay: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] select-none"
    >
      <div className="naruto-aura-pulse absolute -top-12 -right-10 w-56 h-56 rounded-full bg-gradient-to-br from-amber-300/25 via-orange-400/15 to-sky-400/20 blur-xl" />
      <svg
        viewBox="0 0 160 160"
        className="naruto-spin-slow absolute -right-6 -top-6 w-40 h-40 text-amber-200/20"
        fill="none"
      >
        <circle cx="80" cy="80" r="68" stroke="currentColor" strokeWidth="2" strokeDasharray="10 8" />
        <path
          d="M80 28C109 28 132 51 132 80C132 103 113 122 90 122C71 122 56 107 56 88C56 73 68 61 83 61C94 61 103 70 103 81"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <svg
        viewBox="0 0 64 64"
        className="naruto-spin-reverse absolute right-24 bottom-3 w-8 h-8 text-sky-200/25"
        fill="currentColor"
      >
        <path d="M32 2L39 25L62 32L39 39L32 62L25 39L2 32L25 25L32 2ZM32 24A8 8 0 1 0 32 40A8 8 0 1 0 32 24Z" />
      </svg>
    </div>
  );
};
