import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChristmasScene } from './components/three/ChristmasScene';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { CinematicHUD } from './components/ui/CinematicHUD';
import { WishModal } from './components/ui/WishModal';
import { ChristmasAudioEngine } from './audio/christmasAudio';
import { detectIsMobile, usePrefersReducedMotion } from './utils/performance';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const audioRef = useRef<ChristmasAudioEngine | null>(null);

  const reducedMotion = usePrefersReducedMotion();
  const [sceneReady, setSceneReady] = useState(false);
  const [loadingDone, setLoadingDone] = useState(false);
  const [uiProgress, setUiProgress] = useState(0);
  const [audioOn, setAudioOn] = useState(false);
  const [lowQuality, setLowQuality] = useState(() => detectIsMobile());
  const [modalMode, setModalMode] = useState<'wish' | 'share' | null>(null);
  const [personalizedName, setPersonalizedName] = useState('');

  // Initialize continuous GSAP ScrollTrigger driving the entire 3D cinematic journey
  useEffect(() => {
    const track = scrollTrackRef.current;
    if (!track) return;

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: reducedMotion ? true : 1.15,
      onUpdate: (self) => {
        const p = Math.max(0, Math.min(1, self.progress));
        progressRef.current = p;
        setUiProgress(p);
        audioRef.current?.updateProgress(p);
      },
    });

    return () => {
      trigger.kill();
    };
  }, [reducedMotion]);

  // Clean up audio engine on unmount
  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const handleToggleAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new ChristmasAudioEngine();
    }
    if (audioOn) {
      audioRef.current.stop();
      setAudioOn(false);
    } else {
      audioRef.current.start();
      audioRef.current.updateProgress(progressRef.current);
      setAudioOn(true);
    }
  }, [audioOn]);

  const handleReplay = useCallback(() => {
    setModalMode(null);
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [reducedMotion]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleLoadingFinished = useCallback(() => {
    setLoadingDone(true);
  }, []);

  return (
    <main className="relative bg-[#050b16] text-[#f7f1e3]">
      {/* Fixed 100% Continuous 3D Cinematic World */}
      <ChristmasScene
        progressRef={progressRef}
        lowQuality={lowQuality}
        reducedMotion={reducedMotion}
        onReady={handleSceneReady}
      />

      {/* Minimal Gold & Ivory Cinematic Interface */}
      {loadingDone && (
        <CinematicHUD
          progress={uiProgress}
          audioOn={audioOn}
          lowQuality={lowQuality}
          personalizedName={personalizedName}
          onToggleAudio={handleToggleAudio}
          onToggleQuality={() => setLowQuality((q) => !q)}
          onReplay={handleReplay}
          onOpenWish={() => setModalMode('wish')}
          onOpenShare={() => setModalMode('share')}
        />
      )}

      {/* Personalized Wish & Social Share Dialog */}
      <WishModal
        mode={modalMode}
        personalizedName={personalizedName}
        onSaveName={setPersonalizedName}
        onClose={() => setModalMode(null)}
      />

      {/* Elegant Christmas Loading Screen */}
      {!loadingDone && (
        <LoadingScreen ready={sceneReady} onFinished={handleLoadingFinished} />
      )}

      {/* Tall Scroll Choreography Track driving GSAP ScrollTrigger */}
      <div
        ref={scrollTrackRef}
        className="relative w-full pointer-events-none"
        style={{ height: '920vh' }}
        aria-hidden="true"
      />
    </main>
  );
}

export default App;
