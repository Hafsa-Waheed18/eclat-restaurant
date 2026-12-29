import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseFrameSequenceOptions {
  /** Total number of sequential frames to load. */
  frameCount: number;
  /** Zero-based frame index to prioritize for instant reduced-motion / fallback display. */
  posterIndex?: number;
  /** Function that resolves a zero-based frame index to its URL. */
  getFrameUrl: (index: number) => string;
  /** Number of parallel image requests allowed during background fill. */
  concurrency?: number;
}

export interface UseFrameSequenceResult {
  /** Direct mutable array of loaded HTMLImageElement slots (sparse until filled). */
  framesRef: React.MutableRefObject<(HTMLImageElement | null)[]>;
  /** 0..100 overall preload percentage (throttled to avoid excessive React renders). */
  loadProgress: number;
  /** True once frame 0 and the Tier-1 keyframe stride are decoded and ready. */
  isCoreReady: boolean;
  /** Returns the requested frame if ready, otherwise the closest decoded neighbor. */
  getBestFrame: (targetIndex: number) => HTMLImageElement | null;
  /** Hints the background queue to prioritize frames around the active playhead. */
  prioritizeAround: (centerIndex: number) => void;
}

const KEYFRAME_STRIDE = 8;

/**
 * Progressively preloads a numbered image sequence without blocking first paint.
 * Loads frame 0, poster frame, and strided keyframes first, then fills remaining frames
 * around the active playhead with bounded concurrency and clean teardown on unmount.
 */
export function useFrameSequence({
  frameCount,
  posterIndex = 0,
  getFrameUrl,
  concurrency = 6,
}: UseFrameSequenceOptions): UseFrameSequenceResult {
  const framesRef = useRef<(HTMLImageElement | null)[]>(new Array(frameCount).fill(null));
  const statusRef = useRef<Uint8Array>(new Uint8Array(frameCount)); // 0=pending, 1=loading, 2=ready, 3=error
  const centerIndexRef = useRef<number>(0);
  const loadedCountRef = useRef<number>(0);
  const progressTimerRef = useRef<number | null>(null);

  const [loadProgress, setLoadProgress] = useState(0);
  const [isCoreReady, setIsCoreReady] = useState(false);

  const prioritizeAround = useCallback((centerIndex: number) => {
    centerIndexRef.current = Math.max(0, Math.min(frameCount - 1, centerIndex));
  }, [frameCount]);

  const getBestFrame = useCallback(
    (targetIndex: number): HTMLImageElement | null => {
      const clamped = Math.max(0, Math.min(frameCount - 1, Math.round(targetIndex)));
      const frames = framesRef.current;

      const direct = frames[clamped];
      if (direct && direct.complete && direct.naturalWidth > 0) {
        return direct;
      }

      // Search symmetrically outward so rapid forward or reverse scrubbing never flashes blank.
      for (let offset = 1; offset < frameCount; offset++) {
        const forward = clamped + offset;
        if (forward < frameCount) {
          const img = frames[forward];
          if (img && img.complete && img.naturalWidth > 0) {
            return img;
          }
        }

        const backward = clamped - offset;
        if (backward >= 0) {
          const img = frames[backward];
          if (img && img.complete && img.naturalWidth > 0) {
            return img;
          }
        }
      }

      return null;
    },
    [frameCount]
  );

  useEffect(() => {
    let cancelled = false;
    framesRef.current = new Array(frameCount).fill(null);
    statusRef.current = new Uint8Array(frameCount);
    loadedCountRef.current = 0;

    // Build Tier-1 priority indices: frame 0, poster frame, last frame, and evenly spaced keyframes.
    const tier1Set = new Set<number>([
      0,
      Math.max(0, Math.min(frameCount - 1, posterIndex)),
      frameCount - 1,
    ]);
    for (let i = 0; i < frameCount; i += KEYFRAME_STRIDE) {
      tier1Set.add(i);
    }

    const tier1Queue = Array.from(tier1Set);
    const tier2Remaining: number[] = [];
    for (let i = 0; i < frameCount; i++) {
      if (!tier1Set.has(i)) {
        tier2Remaining.push(i);
      }
    }

    const flushProgress = () => {
      if (cancelled) return;
      const pct = Math.round((loadedCountRef.current / frameCount) * 100);
      setLoadProgress(pct);
    };

    const scheduleProgressUpdate = () => {
      if (progressTimerRef.current !== null) return;
      progressTimerRef.current = window.setTimeout(() => {
        progressTimerRef.current = null;
        flushProgress();
      }, 120);
    };

    let tier1Completed = 0;
    const checkCoreReady = (idx: number) => {
      if (tier1Set.has(idx)) {
        tier1Completed++;
        if (tier1Completed >= Math.min(tier1Queue.length, 10) && statusRef.current[0] >= 2) {
          setIsCoreReady(true);
        }
      }
    };

    const pickNextIndex = (): number | null => {
      if (tier1Queue.length > 0) {
        return tier1Queue.shift() ?? null;
      }
      if (tier2Remaining.length === 0) {
        return null;
      }

      // Dynamically pick the remaining frame nearest to the active scroll position.
      const center = centerIndexRef.current;
      let bestPos = 0;
      let bestDist = Math.abs(tier2Remaining[0] - center);

      for (let i = 1; i < tier2Remaining.length; i++) {
        const dist = Math.abs(tier2Remaining[i] - center);
        if (dist < bestDist) {
          bestDist = dist;
          bestPos = i;
          if (dist <= 1) break;
        }
      }

      const [picked] = tier2Remaining.splice(bestPos, 1);
      return picked;
    };

    const loadSingleFrame = (index: number): Promise<void> => {
      return new Promise((resolve) => {
        if (cancelled || statusRef.current[index] !== 0) {
          resolve();
          return;
        }

        statusRef.current[index] = 1;
        const img = new Image();
        img.decoding = 'async';

        const finalize = (ready: boolean) => {
          img.onload = null;
          img.onerror = null;

          if (cancelled) {
            resolve();
            return;
          }

          statusRef.current[index] = ready ? 2 : 3;
          if (ready) {
            framesRef.current[index] = img;
          }
          loadedCountRef.current += 1;
          checkCoreReady(index);
          scheduleProgressUpdate();
          resolve();
        };

        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(() => finalize(true), () => finalize(true));
          } else {
            finalize(true);
          }
        };

        img.onerror = () => finalize(false);
        img.src = getFrameUrl(index);
      });
    };

    const runWorker = async () => {
      while (!cancelled) {
        const nextIndex = pickNextIndex();
        if (nextIndex === null) break;
        await loadSingleFrame(nextIndex);
      }
    };

    const workerCount = Math.max(1, Math.min(concurrency, frameCount));
    const workers = Array.from({ length: workerCount }, () => runWorker());
    void Promise.all(workers).then(() => {
      if (!cancelled) {
        setIsCoreReady(true);
        flushProgress();
      }
    });

    return () => {
      cancelled = true;
      if (progressTimerRef.current !== null) {
        window.clearTimeout(progressTimerRef.current);
        progressTimerRef.current = null;
      }
      // Release image element references so browser can reclaim decoded caches promptly.
      for (let i = 0; i < framesRef.current.length; i++) {
        const img = framesRef.current[i];
        if (img) {
          img.onload = null;
          img.onerror = null;
        }
        framesRef.current[i] = null;
      }
    };
  }, [concurrency, frameCount, getFrameUrl, posterIndex]);

  return {
    framesRef,
    loadProgress,
    isCoreReady,
    getBestFrame,
    prioritizeAround,
  };
}
