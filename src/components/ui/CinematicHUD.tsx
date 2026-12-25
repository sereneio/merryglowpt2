import React from 'react';
import { Volume2, VolumeX, RotateCcw, ChevronDown, SlidersHorizontal } from 'lucide-react';

interface CinematicHUDProps {
  progress: number;
  audioOn: boolean;
  lowQuality: boolean;
  personalizedName: string;
  onToggleAudio: () => void;
  onToggleQuality: () => void;
  onReplay: () => void;
  onOpenWish: () => void;
  onOpenShare: () => void;
}

function bandOpacity(p: number, start: number, peakIn: number, peakOut: number, end: number): number {
  if (p < start || p > end) return 0;
  if (p < peakIn) return (p - start) / (peakIn - start);
  if (p > peakOut) return 1 - (p - peakOut) / (end - peakOut);
  return 1;
}

const CHAPTERS = [
  { at: 0, label: 'The Cathedral' },
  { at: 0.22, label: 'The Doors Open' },
  { at: 0.4, label: 'The Sacred Nave' },
  { at: 0.64, label: 'The Nativity' },
  { at: 0.88, label: 'Merry Christmas' },
];

export const CinematicHUD: React.FC<CinematicHUDProps> = ({
  progress,
  audioOn,
  lowQuality,
  personalizedName,
  onToggleAudio,
  onToggleQuality,
  onReplay,
  onOpenWish,
  onOpenShare,
}) => {
  const openingAlpha = bandOpacity(progress, -0.05, 0.0, 0.09, 0.16);
  const gateAlpha = bandOpacity(progress, 0.17, 0.21, 0.26, 0.31);
  const naveAlpha = bandOpacity(progress, 0.35, 0.4, 0.48, 0.54);
  const nativityAlpha = bandOpacity(progress, 0.58, 0.63, 0.71, 0.76);
  const treeAlpha = bandOpacity(progress, 0.77, 0.81, 0.86, 0.9);
  const finalAlpha = Math.max(0, Math.min(1, (progress - 0.89) / 0.08));

  const currentChapter = [...CHAPTERS].reverse().find((c) => progress >= c.at - 0.02) || CHAPTERS[0];

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Minimal Top Navigation Chrome */}
      <header className="flex items-center justify-between px-5 sm:px-8 py-4 sm:py-5 pointer-events-auto">
        <button
          type="button"
          onClick={onReplay}
          className="font-display text-xs sm:text-sm tracking-[0.22em] text-[#f7f1e3]/92 hover:text-[#f2d591] transition-colors uppercase whitespace-nowrap shrink-0 cursor-pointer soft-cinematic-shadow"
        >
          The Christmas Journey
        </button>

        <div className="flex items-center gap-4 sm:gap-6 shrink-0">
          <button
            type="button"
            onClick={onToggleQuality}
            title={lowQuality ? 'Switch to high visual detail' : 'Switch to reduced quality for smoother playback'}
            className="hidden sm:inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#f7f1e3]/75 hover:text-[#f2d591] transition-colors cursor-pointer soft-cinematic-shadow whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{lowQuality ? 'Lite' : 'High'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={audioOn ? 'Mute background music' : 'Play background music'}
            className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#f7f1e3]/85 hover:text-[#f2d591] transition-colors cursor-pointer soft-cinematic-shadow whitespace-nowrap"
          >
            {audioOn ? (
              <Volume2 className="w-4 h-4 text-[#f2d591]" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">{audioOn ? 'Sound On' : 'Sound'}</span>
          </button>

          {progress > 0.12 && (
            <button
              type="button"
              onClick={onReplay}
              aria-label="Replay journey from the beginning"
              className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#f7f1e3]/80 hover:text-[#f2d591] transition-colors cursor-pointer soft-cinematic-shadow whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Replay</span>
            </button>
          )}
        </div>
      </header>

      {/* Subtle Left Hairline Scroll Progress Thread */}
      <aside className="hidden sm:flex fixed left-7 top-1/2 -translate-y-1/2 flex-col items-center gap-3 pointer-events-none">
        <div className="w-[1px] h-32 bg-[#f7f1e3]/20 relative overflow-hidden">
          <div
            className="absolute top-0 inset-x-0 bg-[#f2d591]"
            style={{ height: `${Math.round(progress * 100)}%` }}
          />
        </div>
        <span className="font-sans text-[10px] tracking-[0.18em] uppercase text-[#f2d591]/85 tabular-nums soft-cinematic-shadow">
          {Math.round(progress * 100)}%
        </span>
      </aside>

      {/* Subtle Top-Center Current Chapter Micro-Caption on Scroll */}
      {progress > 0.14 && progress < 0.89 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 text-center">
          <span className="font-display text-[10px] sm:text-[11px] tracking-[0.26em] uppercase text-[#f2d591]/80 soft-cinematic-shadow whitespace-nowrap">
            {currentChapter.label}
          </span>
        </div>
      )}

      {/* SCENE 1 — OPENING ESTABLISHING SHOT */}
      {openingAlpha > 0.01 && (
        <div
          className="fixed inset-x-0 bottom-12 sm:bottom-16 flex flex-col items-center text-center px-6"
          style={{
            opacity: openingAlpha,
            transform: `translateY(${(1 - openingAlpha) * 14}px)`,
          }}
        >
          <p className="font-editorial italic text-xl sm:text-3xl md:text-[2.15rem] leading-snug text-[#f7f1e3] max-w-2xl gold-text-glow mb-6">
            “Somewhere between the stars and the snow, a Christmas miracle awaits...”
          </p>
          <div className="flex flex-col items-center gap-2 text-[#f2d591]/90">
            <span className="font-display text-[11px] tracking-[0.28em] uppercase soft-cinematic-shadow">
              Scroll to Begin Your Journey
            </span>
            <ChevronDown className="w-4 h-4 animate-scroll-cue" />
          </div>
        </div>
      )}

      {/* SCENE 2 — APPROACHING THE CHURCH GATE */}
      {gateAlpha > 0.01 && (
        <div
          className="fixed inset-x-0 bottom-16 sm:bottom-20 flex flex-col items-center text-center px-6"
          style={{
            opacity: gateAlpha,
            transform: `translateY(${(1 - gateAlpha) * 12}px)`,
          }}
        >
          <h2 className="font-display text-lg sm:text-2xl tracking-[0.18em] text-[#f2d591] uppercase gold-text-glow mb-2">
            Step Inside the Warmth
          </h2>
          <p className="font-editorial italic text-lg sm:text-2xl text-[#f7f1e3]/92 max-w-xl soft-cinematic-shadow">
            The cathedral doors open gently to welcome every weary heart.
          </p>
        </div>
      )}

      {/* SCENE 3 — ENTERING THE CATHEDRAL NAVE */}
      {naveAlpha > 0.01 && (
        <div
          className="fixed inset-x-0 bottom-16 sm:bottom-20 flex flex-col items-center text-center px-6"
          style={{
            opacity: naveAlpha,
            transform: `translateY(${(1 - naveAlpha) * 12}px)`,
          }}
        >
          <h2 className="font-display text-lg sm:text-2xl tracking-[0.18em] text-[#f2d591] uppercase gold-text-glow mb-2">
            A Sanctuary of Grace
          </h2>
          <p className="font-editorial italic text-lg sm:text-2xl text-[#f7f1e3]/92 max-w-xl soft-cinematic-shadow">
            Beneath soaring stone arches and candlelight, stillness becomes prayer.
          </p>
        </div>
      )}

      {/* SCENE 4 — THE NATIVITY OF JESUS CHRIST */}
      {nativityAlpha > 0.01 && (
        <div
          className="fixed inset-x-0 bottom-16 sm:bottom-20 flex flex-col items-center text-center px-6"
          style={{
            opacity: nativityAlpha,
            transform: `translateY(${(1 - nativityAlpha) * 12}px)`,
          }}
        >
          <h2 className="font-display text-lg sm:text-2xl tracking-[0.18em] text-[#f2d591] uppercase gold-text-glow mb-2">
            The Nativity of Jesus Christ
          </h2>
          <p className="font-editorial italic text-lg sm:text-2xl text-[#f7f1e3]/94 max-w-xl soft-cinematic-shadow">
            For unto us a Child is born — bringing eternal love, peace, and hope.
          </p>
        </div>
      )}

      {/* SCENE 5 — GRAND TREE REVEAL */}
      {treeAlpha > 0.01 && (
        <div
          className="fixed inset-x-0 bottom-16 sm:bottom-20 flex flex-col items-center text-center px-6"
          style={{
            opacity: treeAlpha,
            transform: `translateY(${(1 - treeAlpha) * 12}px)`,
          }}
        >
          <h2 className="font-display text-lg sm:text-2xl tracking-[0.2em] text-[#f2d591] uppercase gold-text-glow">
            Light in the Darkness
          </h2>
        </div>
      )}

      {/* FINAL CHRISTMAS WISHING EXPERIENCE — Clean lower scrim so Grand Tree & Nativity shine unobstructed above */}
      {finalAlpha > 0.01 && (
        <div
          className="fixed inset-x-0 bottom-0 pt-20 pb-8 sm:pb-11 px-6 flex flex-col items-center text-center pointer-events-auto"
          style={{
            opacity: finalAlpha,
            transform: `translateY(${(1 - finalAlpha) * 18}px)`,
            background:
              'linear-gradient(to top, rgba(6, 10, 18, 0.92) 0%, rgba(6, 10, 18, 0.62) 55%, rgba(6, 10, 18, 0) 100%)',
          }}
        >
          <h1 className="font-display text-3xl sm:text-5xl tracking-[0.18em] text-[#f2d591] gold-text-glow mb-3">
            MERRY CHRISTMAS
          </h1>

          {personalizedName && (
            <p className="font-display text-xs sm:text-sm tracking-[0.22em] text-[#fff4d6] uppercase mb-2">
              Warmest blessings to {personalizedName}
            </p>
          )}

          <p className="font-editorial text-base sm:text-xl leading-relaxed text-[#f7f1e3]/95 max-w-2xl mb-1.5 soft-cinematic-shadow">
            May the light of Jesus Christ illuminate your life with endless love, happiness, peace and hope.
          </p>
          <p className="font-editorial italic text-sm sm:text-lg leading-relaxed text-[#f7f1e3]/82 max-w-xl mb-6 soft-cinematic-shadow">
            May this Christmas bring warmth to your home, smiles to your family, and countless blessings to your heart.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenWish}
              className="px-5 py-2.5 bg-[#d9b468] text-[#050b16] font-display text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-[#f2d591] transition-colors cursor-pointer whitespace-nowrap"
            >
              Create Your Christmas Wish
            </button>
            <button
              type="button"
              onClick={onOpenShare}
              className="px-5 py-2.5 border border-[#d9b468]/55 bg-[#081222]/85 text-[#f2d591] font-display text-[11px] tracking-[0.18em] uppercase hover:border-[#f2d591] hover:bg-[#d9b468]/15 transition-colors cursor-pointer whitespace-nowrap"
            >
              Share the Christmas Magic
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="px-5 py-2.5 border border-[#f7f1e3]/30 bg-[#081222]/75 text-[#f7f1e3]/90 font-display text-[11px] tracking-[0.18em] uppercase hover:border-[#f2d591] hover:text-[#f2d591] transition-colors cursor-pointer whitespace-nowrap"
            >
              Experience Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
