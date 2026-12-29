import React, { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useFrameSequence } from '../hooks/useFrameSequence';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TOTAL_FRAMES = 303;
const REDUCED_MOTION_POSTER_INDEX = 239; // frame_0240.jpg (fully lit plated dish with reduction & steam)

const getFrameUrl = (index: number): string => {
  const frameNumber = String(index + 1).padStart(4, '0');
  return `${import.meta.env.BASE_URL}frames/frame_${frameNumber}.jpg`;
};

export const CulinaryCanvasShowcase: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const introCueRef = useRef<HTMLDivElement>(null);
  const beatOneRef = useRef<HTMLDivElement>(null);
  const beatTwoRef = useRef<HTMLDivElement>(null);
  const beatThreeRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const playheadRef = useRef<{ frame: number }>({ frame: 0 });
  const lastDrawnFrameRef = useRef<number>(-1);
  const lastDrawnExactRef = useRef<boolean>(false);
  const canvasMetricsRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  });

  const { framesRef, loadProgress, isCoreReady, getBestFrame, prioritizeAround } =
    useFrameSequence({
      frameCount: TOTAL_FRAMES,
      posterIndex: REDUCED_MOTION_POSTER_INDEX,
      getFrameUrl,
      concurrency: 6,
    });

  const drawFrame = useCallback(
    (targetIndex: number, force = false) => {
      const canvas = canvasRef.current;
      const stage = pinStageRef.current;
      if (!canvas || !stage) return;

      const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(targetIndex)));
      const exactImg = framesRef.current[clamped];
      const isExactReady = Boolean(exactImg && exactImg.complete && exactImg.naturalWidth > 0);

      // Skip redundant GPU redraws when stationary on the exact decoded frame.
      if (
        !force &&
        lastDrawnFrameRef.current === clamped &&
        (lastDrawnExactRef.current || !isExactReady)
      ) {
        return;
      }

      const img = isExactReady ? exactImg : getBestFrame(clamped);
      const { width, height, dpr } = canvasMetricsRef.current;
      if (!width || !height) return;

      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#060606';
      ctx.fillRect(0, 0, width, height);

      if (!img || img.naturalWidth === 0 || img.naturalHeight === 0) {
        return;
      }

      const imgWidth = img.naturalWidth;
      const imgHeight = img.naturalHeight;
      const viewportAspect = width / height;

      let scale: number;
      let offsetYFactor = 0.5;

      if (viewportAspect >= 1.1) {
        // Landscape / desktop: full-bleed cover with slight upward framing to preserve steam curls.
        scale = Math.max(width / imgWidth, height / imgHeight);
        offsetYFactor = viewportAspect > 1.9 ? 0.44 : 0.5;
      } else {
        // Portrait / mobile: keep full plate width inside viewport while softly filling canvas height.
        const containWidthScale = width / imgWidth;
        scale = containWidthScale * 1.12;
        offsetYFactor = 0.48;
      }

      const drawWidth = imgWidth * scale;
      const drawHeight = imgHeight * scale;
      const dx = (width - drawWidth) * 0.5;
      const dy = (height - drawHeight) * offsetYFactor;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, dx, dy, drawWidth, drawHeight);

      // Soft top/bottom vignette inside the frame rect so portrait crops melt into #060606.
      if (viewportAspect < 1.1 && drawHeight < height) {
        const edgeFade = Math.max(24, drawHeight * 0.14);

        const topGrad = ctx.createLinearGradient(0, dy, 0, dy + edgeFade);
        topGrad.addColorStop(0, '#060606');
        topGrad.addColorStop(1, 'rgba(6, 6, 6, 0)');
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, Math.max(0, dy - 2), width, edgeFade + 2);

        const bottomStart = dy + drawHeight - edgeFade;
        const bottomGrad = ctx.createLinearGradient(0, bottomStart, 0, dy + drawHeight + 2);
        bottomGrad.addColorStop(0, 'rgba(6, 6, 6, 0)');
        bottomGrad.addColorStop(1, '#060606');
        ctx.fillStyle = bottomGrad;
        ctx.fillRect(0, bottomStart, width, edgeFade + 4);
      }

      lastDrawnFrameRef.current = clamped;
      lastDrawnExactRef.current = isExactReady;
    },
    [framesRef, getBestFrame]
  );

  // Maintain sharp HiDPI canvas sizing across viewport and orientation changes.
  useEffect(() => {
    const stage = pinStageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const syncCanvasSize = () => {
      const rect = stage.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      canvasMetricsRef.current = { width, height, dpr };
      drawFrame(playheadRef.current.frame, true);
    };

    syncCanvasSize();

    const resizeObserver = new ResizeObserver(() => {
      syncCanvasSize();
    });
    resizeObserver.observe(stage);

    return () => {
      resizeObserver.disconnect();
    };
  }, [drawFrame]);

  // Upgrade the currently displayed canvas frame as background frames finish decoding.
  useEffect(() => {
    if (!lastDrawnExactRef.current) {
      drawFrame(playheadRef.current.frame, true);
    }
  }, [drawFrame, isCoreReady, loadProgress]);

  useGSAP(
    () => {
      const stage = pinStageRef.current;
      if (!stage) return;

      ScrollTrigger.config({ ignoreMobileResize: true });
      const mm = gsap.matchMedia();

      // Reduced motion: avoid pinning/scrubbing and display a fully lit plated frame.
      mm.add('(prefers-reduced-motion: reduce)', () => {
        playheadRef.current.frame = REDUCED_MOTION_POSTER_INDEX;
        prioritizeAround(REDUCED_MOTION_POSTER_INDEX);
        drawFrame(REDUCED_MOTION_POSTER_INDEX, true);

        gsap.set(introCueRef.current, { autoAlpha: 0 });
        gsap.set([beatOneRef.current, beatTwoRef.current], { autoAlpha: 0 });
        gsap.set(beatThreeRef.current, { autoAlpha: 1, y: 0 });
        gsap.set(progressBarRef.current, { scaleX: 1 });
      });

      // Desktop & tablet landscape/portrait scroll-scrubbed pinning.
      mm.add(
        {
          isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
          isMobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const { isMobile } = context.conditions as { isDesktop: boolean; isMobile: boolean };
          const scrubDistance = isMobile ? 1900 : 2800;
          const scrubSmoothness = isMobile ? 0.35 : 0.45;

          playheadRef.current.frame = 0;
          drawFrame(0, true);

          gsap.set(introCueRef.current, { autoAlpha: 1, y: 0 });
          gsap.set([beatOneRef.current, beatTwoRef.current, beatThreeRef.current], {
            autoAlpha: 0,
            y: 18,
          });
          gsap.set(progressBarRef.current, { scaleX: 0, transformOrigin: 'left center' });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: stage,
              start: 'top top',
              end: `+=${scrubDistance}`,
              pin: true,
              pinSpacing: true,
              scrub: scrubSmoothness,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // Scrub linearly across all 303 frames (0..302) for symmetrical forward & reverse motion.
          tl.to(
            playheadRef.current,
            {
              frame: TOTAL_FRAMES - 1,
              duration: 1,
              ease: 'none',
              onUpdate: () => {
                const target = Math.round(playheadRef.current.frame);
                prioritizeAround(target);
                drawFrame(target);
              },
            },
            0
          );

          tl.to(
            progressBarRef.current,
            {
              scaleX: 1,
              duration: 1,
              ease: 'none',
            },
            0
          );

          // Entry prompt fades out cleanly as the dish illuminates from obsidian darkness.
          tl.to(
            introCueRef.current,
            {
              autoAlpha: 0,
              y: -12,
              duration: 0.06,
              ease: 'power1.out',
            },
            0.02
          );

          // Beat 01: Dish illuminated & aromatic steam rises (~frames 25..100).
          tl.fromTo(
            beatOneRef.current,
            { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, duration: 0.08, ease: 'power2.out' },
            0.08
          ).to(
            beatOneRef.current,
            { autoAlpha: 0, y: -12, duration: 0.07, ease: 'power1.in' },
            0.32
          );

          // Beat 02: Tableside jus reduction pour (~frames 120..200).
          tl.fromTo(
            beatTwoRef.current,
            { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, duration: 0.08, ease: 'power2.out' },
            0.40
          ).to(
            beatTwoRef.current,
            { autoAlpha: 0, y: -12, duration: 0.07, ease: 'power1.in' },
            0.66
          );

          // Beat 03: Settled glossy presentation (~frames 215..303).
          tl.fromTo(
            beatThreeRef.current,
            { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, duration: 0.08, ease: 'power2.out' },
            0.73
          );
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  // Recalculate ScrollTrigger positions after above-the-fold images and webfonts settle.
  useEffect(() => {
    let active = true;
    const handleRefresh = () => {
      if (active) {
        ScrollTrigger.refresh();
      }
    };

    if (document.readyState !== 'complete') {
      window.addEventListener('load', handleRefresh, { once: true });
    }
    if (document.fonts?.ready) {
      void document.fonts.ready.then(handleRefresh);
    }

    return () => {
      active = false;
      window.removeEventListener('load', handleRefresh);
    };
  }, []);

  return (
    <section
      id="culinary-showcase"
      ref={sectionRef}
      aria-label="Signature Culinary Craft"
      className="relative bg-[#060606]"
    >
      <div
        ref={pinStageRef}
        className="relative w-full h-[100svh] min-h-[540px] overflow-hidden bg-[#060606] select-none"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block w-full h-full"
        />

        {/* Top & bottom gradient bridges blending the obsidian canvas into #111111 sections */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#111111] via-[#060606]/50 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#111111] via-[#060606]/70 to-transparent"
        />

        {/* Subtle entry cue visible before pinning / first light */}
        <div
          ref={introCueRef}
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center z-10"
        >
          <span className="text-[11px] uppercase tracking-[0.28em] text-[#d4af37] font-medium mb-3">
            The Culinary Atelier
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-light text-white tracking-tight max-w-xl mb-5">
            From Live Ember to Tableside Pour
          </h2>
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-white/60">
            <span className="w-6 h-px bg-[#d4af37]/70" />
            Scroll to Reveal
            <span className="w-6 h-px bg-[#d4af37]/70" />
          </span>
        </div>

        {/* Synchronized editorial story beats in safe lower-left zone */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 w-full max-w-3xl h-72 bg-[radial-gradient(ellipse_at_bottom_left,rgba(6,6,6,0.96)_0%,rgba(10,10,10,0.82)_42%,rgba(6,6,6,0.35)_68%,transparent_88%)] z-[5]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-12 sm:bottom-14 px-6 lg:px-20 z-10">
          <div className="max-w-7xl mx-auto relative min-h-[96px]">
            <div
              ref={beatOneRef}
              className="absolute bottom-0 left-0 max-w-md border-l-2 border-[#d4af37]/65 pl-4 sm:pl-5 py-1 bg-gradient-to-r from-black/55 via-black/25 to-transparent rounded-r-lg"
            >
              <span className="block text-[11px] uppercase tracking-[0.24em] text-[#d4af37] font-semibold mb-2">
                01 / The Sear &amp; Garnish
              </span>
              <p className="text-xl sm:text-2xl font-serif text-white leading-snug">
                Seared fillet crowned with wild mushrooms, micro-herbs, and gold leaf.
              </p>
            </div>

            <div
              ref={beatTwoRef}
              className="absolute bottom-0 left-0 max-w-md border-l-2 border-[#d4af37]/65 pl-4 sm:pl-5 py-1 bg-gradient-to-r from-black/55 via-black/25 to-transparent rounded-r-lg"
            >
              <span className="block text-[11px] uppercase tracking-[0.24em] text-[#d4af37] font-semibold mb-2">
                02 / The Reduction
              </span>
              <p className="text-xl sm:text-2xl font-serif text-white leading-snug">
                Warm roasted jus poured tableside to awaken every savory aroma.
              </p>
            </div>

            <div
              ref={beatThreeRef}
              className="absolute bottom-0 left-0 max-w-md border-l-2 border-[#d4af37]/65 pl-4 sm:pl-5 py-1 bg-gradient-to-r from-black/55 via-black/25 to-transparent rounded-r-lg"
            >
              <span className="block text-[11px] uppercase tracking-[0.24em] text-[#d4af37] font-semibold mb-2">
                03 / The Service
              </span>
              <p className="text-xl sm:text-2xl font-serif text-white leading-snug">
                Balanced heat, glossy glaze, and quiet drama on black stoneware.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom hairline progress bar & subtle background preload status */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 px-6 lg:px-20 z-10">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex-1 h-[2px] bg-white/10 overflow-hidden rounded-full">
              <div
                ref={progressBarRef}
                className="h-full w-full bg-[#d4af37] origin-left"
              />
            </div>
            {(!isCoreReady || loadProgress < 100) && (
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/50 tabular-nums shrink-0">
                Reel {loadProgress}%
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
