import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Mail } from 'lucide-react';
import Particles from './Particles';
import FallingPetals from './FallingPetals';

const SCROLL_HEIGHT_VH = 500;
const TOTAL_FRAMES = 120;
const SHEET_COUNT = 6;
const SHEET_COLS = 4;
const FRAME_WIDTH = 960;
const FRAME_HEIGHT = 540;

const EMAIL = 'bdineshsai91826@gmail.com';
const REPO_URL = 'https://github.com/B-DINESH9/flower-BloomScroll';

async function loadSpriteSheet(url: string, signal: AbortSignal): Promise<ImageBitmap> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Failed to fetch sprite sheet: ${url} (${response.status})`);
  }
  const blob = await response.blob();
  return createImageBitmap(blob);
}

const App: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheetsRef = useRef<(ImageBitmap | null)[]>(Array(SHEET_COUNT).fill(null));
  const progressRef = useRef(0);
  const lastDrawnKeyRef = useRef('');

  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingPct, setLoadingPct] = useState(15);

  const drawFrameForIndex = useCallback((targetIndex: number, force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sheets = sheetsRef.current;
    let resolvedIndex = -1;

    // Pick the exact frame if its sheet has arrived, otherwise the nearest loaded keyframe
    for (let offset = 0; offset < SHEET_COUNT; offset++) {
      const back = targetIndex - offset;
      if (back >= 0 && sheets[back % SHEET_COUNT]) {
        resolvedIndex = back;
        break;
      }
      const fwd = targetIndex + offset;
      if (fwd < TOTAL_FRAMES && sheets[fwd % SHEET_COUNT]) {
        resolvedIndex = fwd;
        break;
      }
    }

    if (resolvedIndex < 0) return;

    const sheetIndex = resolvedIndex % SHEET_COUNT;
    const tileIndex = Math.floor(resolvedIndex / SHEET_COUNT);
    const drawKey = `${sheetIndex}:${tileIndex}`;
    if (!force && lastDrawnKeyRef.current === drawKey) return;

    const sheet = sheets[sheetIndex];
    if (!sheet) return;

    const sx = (tileIndex % SHEET_COLS) * FRAME_WIDTH;
    const sy = Math.floor(tileIndex / SHEET_COLS) * FRAME_HEIGHT;

    if (canvas.width !== FRAME_WIDTH || canvas.height !== FRAME_HEIGHT) {
      canvas.width = FRAME_WIDTH;
      canvas.height = FRAME_HEIGHT;
    }

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sheet, sx, sy, FRAME_WIDTH, FRAME_HEIGHT, 0, 0, FRAME_WIDTH, FRAME_HEIGHT);
    lastDrawnKeyRef.current = drawKey;
  }, []);

  // Load coarse keyframe sheet first for rapid startup, then stream finer sheets in background
  useEffect(() => {
    const controller = new AbortController();
    const base = import.meta.env.BASE_URL;
    let active = true;

    (async () => {
      try {
        setLoadingPct(30);
        const firstSheet = await loadSpriteSheet(`${base}sprites/sheet_0.webp`, controller.signal);
        if (!active) {
          firstSheet.close();
          return;
        }

        sheetsRef.current[0] = firstSheet;
        setLoadingPct(100);
        drawFrameForIndex(0, true);
        setLoading(false);

        await Promise.all(
          Array.from({ length: SHEET_COUNT - 1 }, async (_, idx) => {
            const sheetIndex = idx + 1;
            const bitmap = await loadSpriteSheet(
              `${base}sprites/sheet_${sheetIndex}.webp`,
              controller.signal
            );
            if (!active) {
              bitmap.close();
              return;
            }
            sheetsRef.current[sheetIndex] = bitmap;
            const currentIdx = Math.round(progressRef.current * (TOTAL_FRAMES - 1));
            drawFrameForIndex(currentIdx, true);
          })
        );
      } catch (err) {
        if ((err as Error).name !== 'AbortError') console.error(err);
      }
    })();

    return () => {
      active = false;
      controller.abort();
      sheetsRef.current.forEach((bmp) => bmp?.close());
      sheetsRef.current = Array(SHEET_COUNT).fill(null);
      lastDrawnKeyRef.current = '';
    };
  }, [drawFrameForIndex]);

  // Sync window scroll position directly to the current flower frame
  useEffect(() => {
    if (loading) return;

    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (maxScroll <= 0) {
          ticking = false;
          return;
        }

        const pct = Math.min(Math.max(scrollTop / maxScroll, 0), 1);
        progressRef.current = pct;
        setProgress(pct);

        const frameIndex = Math.round(pct * (TOTAL_FRAMES - 1));
        drawFrameForIndex(frameIndex);

        ticking = false;
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [loading, drawFrameForIndex]);

  const textOpacity = progress < 0.2 ? 0 : progress > 0.6 ? 1 : (progress - 0.2) / 0.4;
  const ctaOpacity = progress < 0.6 ? 0 : Math.min((progress - 0.6) / 0.2, 1);
  const chevronOpacity = progress < 0.02 ? 1 : 0;

  return (
    <>
      {/* Invisible scroll spacer */}
      <div style={{ height: `${SCROLL_HEIGHT_VH}vh` }} />

      {/* Minimal loader shown briefly until coarse sprite sheet arrives */}
      {loading && (
        <div className="fixed inset-0 z-[100] bg-[#010101] flex flex-col items-center justify-center gap-4">
          <span className="text-white font-bold text-xl tracking-tight">Dinesh</span>
          <div className="w-56 h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2C5C88] rounded-full transition-all duration-200"
              style={{ width: `${loadingPct}%` }}
            />
          </div>
          <p className="text-gray-500 text-xs font-mono">Loading bloom…</p>
        </div>
      )}

      {/* Display Canvas — FIXED, centered, flower stays in middle */}
      <div
        className="fixed inset-0 flex items-center justify-center"
        style={{ zIndex: 0, backgroundColor: '#010101' }}
      >
        <canvas
          ref={canvasRef}
          className="max-w-full max-h-full"
          style={{ objectFit: 'contain' }}
        />
      </div>

      {/* Cinematic Overlay — FIXED */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 1 }}>
        <div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.65) 100%)' }}
        />
        <div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at center, rgba(44,92,136,0.1) 0%, transparent 55%)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      </div>

      {/* Particles */}
      <Particles />

      {/* Falling Petals */}
      <FallingPetals />

      {/* Nav — FIXED */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 sm:px-6 md:px-10 py-4 sm:py-5">
        <div className="flex items-center gap-4 sm:gap-8">
          <span className="text-white font-bold text-lg sm:text-xl tracking-tight">Dinesh</span>
          <div className="hidden sm:flex items-center gap-6">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-300 hover:text-white transition-colors"
            >
              Project
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="text-sm text-gray-300 hover:text-white transition-colors"
            >
              Contact
            </a>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub Repository"
            className="text-gray-300 hover:text-white transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          </a>
          <a
            href={`mailto:${EMAIL}`}
            aria-label={`Email ${EMAIL}`}
            className="text-gray-300 hover:text-white transition-colors"
          >
            <Mail className="w-5 h-5" />
          </a>
        </div>
      </nav>

      {/* Hero Content — FIXED at bottom */}
      <div className="fixed inset-0 flex flex-col pointer-events-none" style={{ zIndex: 2 }}>
        <div className="flex-1 flex flex-col items-center justify-end pb-[6rem] sm:pb-[7rem] px-4">
          <p
            className="text-sm md:text-base text-gray-400 tracking-wide mb-3 sm:mb-4 transition-opacity duration-500"
            style={{ opacity: textOpacity }}
          >
            Our Purpose:
          </p>
          <h1
            className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-semibold leading-tight max-w-3xl text-white text-center transition-opacity duration-500"
            style={{ opacity: textOpacity }}
          >
            Instantly craft immersive{' '}
            <span className="relative inline-block whitespace-nowrap">
              <span className="absolute bottom-1 left-0 w-full h-[10px] bg-[#2C5C88] rounded-sm" />
              <span className="relative">3D worlds</span>
            </span>{' '}
            on the web.
          </h1>
          <div
            className="mt-8 sm:mt-10 flex flex-col sm:flex-row gap-3 sm:gap-4 items-center transition-opacity duration-500 pointer-events-auto"
            style={{ opacity: ctaOpacity }}
          >
            <a
              href={`mailto:${EMAIL}`}
              className="flex items-center gap-2.5 bg-[#1a1a1a] hover:bg-[#222222] border border-gray-700/50 hover:border-[#2C5C88] rounded-lg px-6 sm:px-7 py-3.5 sm:py-4 transition-colors"
            >
              <Mail className="w-4 h-4 text-[#2C5C88] shrink-0" />
              <span className="text-xs sm:text-sm text-gray-200 font-mono">{EMAIL}</span>
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#2C5C88] hover:bg-[#3a7aad] text-white font-medium rounded-lg px-8 py-3.5 sm:py-4 text-sm transition-colors flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              View on GitHub
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
        <div
          className="pb-8 flex justify-center transition-opacity duration-700"
          style={{ opacity: chevronOpacity }}
        >
          <ChevronDown className="w-6 h-6 text-gray-500 animate-bounce" />
        </div>
      </div>
    </>
  );
};

export default App;
