import React, { useState } from 'react';
import { X, Check, Copy, Share2 } from 'lucide-react';

interface WishModalProps {
  mode: 'wish' | 'share' | null;
  personalizedName: string;
  onSaveName: (name: string) => void;
  onClose: () => void;
}

const BLESSINGS = [
  {
    id: 'peace',
    label: 'Peace & Hope',
    body: 'May the gentle light of Jesus Christ fill your home with lasting peace, quiet joy, and renewed hope throughout the coming year.',
  },
  {
    id: 'family',
    label: 'Family Warmth',
    body: 'May this Christmas gather your loved ones close, fill every room with laughter and gratitude, and shower your family with abundant blessings.',
  },
  {
    id: 'grace',
    label: 'Faith & Grace',
    body: 'May the miracle born in Bethlehem guide every step you take with grace, compassion, and unfailing light.',
  },
];

export const WishModal: React.FC<WishModalProps> = ({
  mode,
  personalizedName,
  onSaveName,
  onClose,
}) => {
  const [nameInput, setNameInput] = useState(personalizedName);
  const [selectedBlessing, setSelectedBlessing] = useState('peace');
  const [generated, setGenerated] = useState(Boolean(personalizedName));
  const [copied, setCopied] = useState(false);

  if (!mode) return null;

  const blessingObj = BLESSINGS.find((b) => b.id === selectedBlessing) || BLESSINGS[0];
  const displayName = (nameInput.trim() || 'Dear Friend');
  const shareMessage = `Merry Christmas from ${displayName}! ${blessingObj.body} Experience The Christmas Journey: ${
    typeof window !== 'undefined' ? window.location.href : ''
  }`;

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveName(nameInput.trim() || 'Dear Friend');
    setGenerated(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'The Christmas Journey',
          text: shareMessage,
          url: window.location.href,
        });
      } catch {
        // User cancelled share
      }
    } else {
      void handleCopy();
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMessage)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    typeof window !== 'undefined' ? window.location.href : '',
  )}`;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#040914]/82"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'wish' ? 'Create Your Christmas Wish' : 'Share the Christmas Magic'}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg border border-[#d9b468]/35 bg-[#081222] text-[#f7f1e3] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 p-2 text-[#f7f1e3]/60 hover:text-[#f2d591] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {mode === 'wish' ? (
          <div>
            <p className="font-display text-xs tracking-[0.24em] text-[#d9b468] uppercase mb-2">
              Personalized Greeting
            </p>
            <h3 className="font-display text-2xl sm:text-3xl text-[#f7f1e3] tracking-[0.06em] mb-6">
              Create Your Christmas Wish
            </h3>

            <form onSubmit={handleGenerate} className="space-y-5">
              <div>
                <label
                  htmlFor="wish-name"
                  className="block text-xs tracking-[0.14em] uppercase text-[#f7f1e3]/70 mb-2"
                >
                  Your Name
                </label>
                <input
                  id="wish-name"
                  type="text"
                  maxLength={40}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-4 py-3 bg-[#050b16] border border-[#d9b468]/30 text-[#f7f1e3] placeholder:text-[#f7f1e3]/35 focus:outline-none focus:border-[#f2d591] font-editorial text-lg"
                />
              </div>

              <div>
                <span className="block text-xs tracking-[0.14em] uppercase text-[#f7f1e3]/70 mb-2">
                  Choose a Blessing
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {BLESSINGS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBlessing(b.id)}
                      className={`py-2.5 px-2 text-xs tracking-[0.06em] border transition-colors cursor-pointer whitespace-nowrap ${
                        selectedBlessing === b.id
                          ? 'border-[#f2d591] bg-[#d9b468]/18 text-[#fff3d2]'
                          : 'border-[#d9b468]/20 text-[#f7f1e3]/65 hover:border-[#d9b468]/45'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#d9b468] text-[#050b16] font-display text-xs font-semibold tracking-[0.2em] uppercase hover:bg-[#f2d591] transition-colors cursor-pointer"
              >
                Generate Blessing Card
              </button>
            </form>

            {generated && (
              <div className="mt-6 pt-6 border-t border-[#d9b468]/25 text-center">
                <p className="font-display text-lg tracking-[0.12em] text-[#f2d591] mb-2">
                  Merry Christmas, {displayName}
                </p>
                <p className="font-editorial italic text-lg leading-relaxed text-[#f7f1e3]/90 mb-5">
                  “{blessingObj.body}”
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs tracking-[0.14em] uppercase border border-[#d9b468]/40 text-[#f2d591] hover:bg-[#d9b468]/12 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy Wish'}
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs tracking-[0.14em] uppercase border border-[#d9b468]/40 text-[#f7f1e3] hover:border-[#f2d591] hover:text-[#f2d591] transition-colors"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <p className="font-display text-xs tracking-[0.24em] text-[#d9b468] uppercase mb-2">
              Spread Light &amp; Joy
            </p>
            <h3 className="font-display text-2xl sm:text-3xl text-[#f7f1e3] tracking-[0.06em] mb-4">
              Share the Christmas Magic
            </h3>
            <p className="font-editorial text-lg leading-relaxed text-[#f7f1e3]/80 mb-6">
              Send this peaceful cathedral journey and Christmas blessing to family and friends.
            </p>

            <div className="space-y-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between px-4 py-3 border border-[#d9b468]/35 text-sm text-[#f7f1e3] hover:border-[#f2d591] hover:bg-[#d9b468]/10 transition-colors"
              >
                <span className="font-display tracking-[0.12em] uppercase text-xs">
                  Share on WhatsApp
                </span>
                <span className="text-[#f2d591] text-xs">Send →</span>
              </a>

              <a
                href={facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between px-4 py-3 border border-[#d9b468]/25 text-sm text-[#f7f1e3] hover:border-[#f2d591] hover:bg-[#d9b468]/10 transition-colors"
              >
                <span className="font-display tracking-[0.12em] uppercase text-xs">
                  Share on Facebook
                </span>
                <span className="text-[#f2d591] text-xs">Post →</span>
              </a>

              <a
                href={twitterUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between px-4 py-3 border border-[#d9b468]/25 text-sm text-[#f7f1e3] hover:border-[#f2d591] hover:bg-[#d9b468]/10 transition-colors"
              >
                <span className="font-display tracking-[0.12em] uppercase text-xs">
                  Share on X
                </span>
                <span className="text-[#f2d591] text-xs">Post →</span>
              </a>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center justify-center gap-2 py-3 border border-[#d9b468]/35 text-xs tracking-[0.14em] uppercase text-[#f2d591] hover:bg-[#d9b468]/12 transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy Message'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleNativeShare()}
                  className="inline-flex items-center justify-center gap-2 py-3 bg-[#d9b468] text-[#050b16] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#f2d591] transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  More Options
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
