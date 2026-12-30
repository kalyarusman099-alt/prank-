import { useEffect, useRef, useState } from 'react';
import { PrankAudioEngine, type PrankSoundId } from '../audio/prankAudio';

interface PrankLaunchScreenProps {
  selectedSound: PrankSoundId;
  onSelectSound: (id: PrankSoundId) => void;
  onExit: () => void;
  autoFullscreenRequest?: boolean;
}

export function PrankLaunchScreen({
  selectedSound,
  onExit,
  autoFullscreenRequest = false,
}: PrankLaunchScreenProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<PrankAudioEngine | null>(null);
  const [isExiting, setIsExiting] = useState(false);

  // Request browser fullscreen when explicitly relaunched via click
  useEffect(() => {
    if (autoFullscreenRequest && containerRef.current && !document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {
        // Ignore if browser rejects fullscreen
      });
    }
  }, [autoFullscreenRequest]);

  // Start prank audio respecting device volume (looped, never forces system volume)
  useEffect(() => {
    const engine = new PrankAudioEngine();
    engineRef.current = engine;
    void engine.play(selectedSound, true, false);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [selectedSound]);

  // Cleanly stop audio, exit fullscreen, and return to source code / GitHub kit
  const handleExit = () => {
    if (isExiting) return;
    setIsExiting(true);
    engineRef.current?.stop();

    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {
        // Ignore exit errors
      });
    }

    window.setTimeout(() => {
      onExit();
    }, 150);
  };

  // Allow Escape key to leave the prank preview cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // A visible exit control keeps the prank easy to stop at any time.
  const handleSingleTap = () => {
    if (engineRef.current) {
      void engineRef.current.play(selectedSound, true, false);
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={handleSingleTap}
      onDoubleClick={handleExit}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-6 text-center text-[#0b0d12] transition-opacity duration-150 select-none ${
        isExiting ? 'opacity-0' : 'opacity-100 screen-enter'
      }`}
    >
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          handleExit();
        }}
        className="absolute right-4 top-4 rounded-lg border border-black/20 bg-white px-4 py-2 text-sm font-semibold shadow-sm"
        aria-label="Exit prank"
      >
        Exit
      </button>
      <h1
        style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        className="prank-white-headline max-w-4xl text-[clamp(2.1rem,7vw,5rem)] leading-[1.06] font-extrabold tracking-tight text-[#0b0d12]"
      >
        THERE WAS A PRANK BUDDY MADE BY USMAN
      </h1>
    </div>
  );
}
