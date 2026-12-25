import React, { useEffect, useState } from 'react';

interface LoadingScreenProps {
  ready: boolean;
  onFinished: () => void;
}

const SNOWFLAKES = Array.from({ length: 34 }).map((_, i) => ({
  id: i,
  left: `${(i * 29.3) % 100}%`,
  top: `${(i * 17.7) % 100}%`,
  size: 1.5 + (i % 4) * 0.85,
  opacity: 0.25 + (i % 5) * 0.14,
}));

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ ready, onFinished }) => {
  const [percent, setPercent] = useState(12);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setPercent((prev) => {
        if (ready) {
          if (prev >= 100) return 100;
          return Math.min(100, prev + 14);
        }
        return prev < 88 ? prev + 6 : prev;
      });
    }, 90);
    return () => window.clearInterval(interval);
  }, [ready]);

  useEffect(() => {
    if (percent >= 100 && ready) {
      const fadeTimer = window.setTimeout(() => setFading(true), 220);
      const doneTimer = window.setTimeout(() => onFinished(), 1050);
      return () => {
        window.clearTimeout(fadeTimer);
        window.clearTimeout(doneTimer);
      };
    }
  }, [percent, ready, onFinished]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050b16] transition-opacity duration-700 ease-out ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-live="polite"
    >
      {/* Subtle static deep midnight radial warmth */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(217, 180, 104, 0.12) 0%, rgba(9, 20, 42, 0.4) 38%, rgba(5, 11, 22, 1) 76%)',
        }}
      />

      {/* Delicate ambient snow specks */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {SNOWFLAKES.map((f) => (
          <span
            key={f.id}
            className="absolute rounded-full bg-[#e9f1ff]"
            style={{
              left: f.left,
              top: f.top,
              width: `${f.size}px`,
              height: `${f.size}px`,
              opacity: f.opacity,
            }}
          />
        ))}
      </div>

      {/* Glowing Golden 8-Point Christmas Star */}
      <div className="relative z-10 flex flex-col items-center">
        <div
          className="mb-8 flex items-center justify-center"
          style={{
            filter: 'drop-shadow(0 0 22px rgba(242, 213, 145, 0.55))',
          }}
        >
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M32 2L36.5 24.5L56 14L40.5 29.5L62 32L40.5 34.5L56 50L36.5 39.5L32 62L27.5 39.5L8 50L23.5 34.5L2 32L23.5 29.5L8 14L27.5 24.5L32 2Z"
              fill="#f2d591"
            />
            <circle cx="32" cy="32" r="5" fill="#fff9e8" />
          </svg>
        </div>

        <p className="font-display text-sm sm:text-base tracking-[0.26em] text-[#f2d591] uppercase mb-5 text-center px-6">
          Preparing Your Christmas Journey...
        </p>

        {/* Minimal Hairline Progress Track */}
        <div className="w-56 h-[1px] bg-[#d9b468]/25 relative overflow-hidden mb-3">
          <div
            className="absolute inset-y-0 left-0 bg-[#f2d591] transition-all duration-150 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>

        <span className="font-sans text-xs tracking-[0.2em] text-[#f7f1e3]/65 tabular-nums">
          {Math.round(percent)}%
        </span>
      </div>
    </div>
  );
};
