import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function computeTargetScrollLeft(
  pill: HTMLElement | null,
  container: HTMLElement | null
): number | null {
  if (!pill || !container) return null;
  const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
  if (maxScroll <= 0) return null;

  const cRect = container.getBoundingClientRect();
  const pRect = pill.getBoundingClientRect();
  const pillCenter = pRect.left - cRect.left + pRect.width / 2;
  const containerCenter = cRect.width / 2;

  return Math.max(
    0,
    Math.min(maxScroll, container.scrollLeft + (pillCenter - containerCenter))
  );
}

interface ScrollablePillStripProps {
  children: ReactNode;
  activeKey?: string | null;
  className?: string;
  wrapperClassName?: string;
  showArrows?: boolean;
  variant?: 'light' | 'dark';
  ariaLabel?: string;
}

export function ScrollablePillStrip({
  children,
  activeKey,
  className = '',
  wrapperClassName = '',
  showArrows = false,
  variant = 'light',
  ariaLabel,
}: ScrollablePillStripProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const animRafRef = useRef<number | null>(null);
  const isInitialMount = useRef(true);
  const [scrollMeta, setScrollMeta] = useState({
    isOverflowing: false,
    canScrollLeft: false,
    canScrollRight: false,
  });

  const syncScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const isOverflowing = maxScroll > 3;
    const canScrollLeft = isOverflowing && el.scrollLeft > 3;
    const canScrollRight = isOverflowing && el.scrollLeft < maxScroll - 3;

    setScrollMeta((prev) => {
      if (
        prev.isOverflowing === isOverflowing &&
        prev.canScrollLeft === canScrollLeft &&
        prev.canScrollRight === canScrollRight
      ) {
        return prev;
      }
      return { isOverflowing, canScrollLeft, canScrollRight };
    });
  }, []);

  const animateScrollTo = useCallback(
    (targetLeft: number, immediate = false) => {
      const container = scrollRef.current;
      if (!container) return;

      if (animRafRef.current !== null) {
        window.cancelAnimationFrame(animRafRef.current);
        animRafRef.current = null;
      }

      const startLeft = container.scrollLeft;
      const delta = targetLeft - startLeft;
      if (Math.abs(delta) < 1) {
        container.scrollLeft = targetLeft;
        syncScrollState();
        return;
      }

      if (immediate) {
        container.scrollLeft = targetLeft;
        syncScrollState();
        return;
      }

      const durationMs = 240;
      const startTime = performance.now();

      const step = (now: number) => {
        const el = scrollRef.current;
        if (!el) return;
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        el.scrollLeft = startLeft + delta * eased;

        if (t < 1) {
          animRafRef.current = window.requestAnimationFrame(step);
        } else {
          el.scrollLeft = targetLeft;
          animRafRef.current = null;
          syncScrollState();
        }
      };

      animRafRef.current = window.requestAnimationFrame(step);
    },
    [syncScrollState]
  );

  const centerPill = useCallback(
    (pill: HTMLElement | null, immediate = false) => {
      const container = scrollRef.current;
      const targetLeft = computeTargetScrollLeft(pill, container);
      if (targetLeft === null) return;
      animateScrollTo(targetLeft, immediate);
    },
    [animateScrollTo]
  );

  useEffect(() => {
    return () => {
      if (animRafRef.current !== null) {
        window.cancelAnimationFrame(animRafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    syncScrollState();

    const ro = new ResizeObserver(() => syncScrollState());
    ro.observe(el);
    return () => ro.disconnect();
  }, [syncScrollState]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const immediate = isInitialMount.current;
    isInitialMount.current = false;

    const rafId = window.requestAnimationFrame(() => {
      const activeEl = container.querySelector<HTMLElement>('[data-pill-active="true"]');
      if (activeEl) {
        centerPill(activeEl, immediate);
      }
      syncScrollState();
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [activeKey, centerPill, syncScrollState]);

  const handleStripClick = (e: MouseEvent<HTMLDivElement>) => {
    const container = scrollRef.current;
    if (!container) return;
    const pill = (e.target as HTMLElement).closest<HTMLElement>('button, a');
    if (pill && container.contains(pill)) {
      centerPill(pill, false);
    }
  };

  const nudgeScroll = (direction: -1 | 1) => {
    const container = scrollRef.current;
    if (!container) return;
    const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
    const step = Math.max(180, Math.round(container.clientWidth * 0.55));
    const targetLeft = Math.max(0, Math.min(maxScroll, container.scrollLeft + direction * step));
    animateScrollTo(targetLeft, false);
  };

  if (!showArrows) {
    return (
      <div
        ref={scrollRef}
        role={ariaLabel ? 'region' : undefined}
        aria-label={ariaLabel}
        onScroll={syncScrollState}
        onClick={handleStripClick}
        className={`overflow-x-auto no-scrollbar ${className}`}
      >
        {children}
      </div>
    );
  }

  const arrowBase =
    variant === 'dark'
      ? 'border-white/15 bg-[#101C2C]/90 text-slate-200 hover:bg-[#1976D2] hover:text-white disabled:opacity-30 disabled:hover:bg-[#101C2C]/90'
      : 'border-slate-200 bg-white text-[#253448] hover:border-[#1976D2] hover:text-[#1976D2] disabled:opacity-30 disabled:hover:border-slate-200 disabled:hover:text-[#253448]';

  return (
    <div className={`flex min-w-0 max-w-full items-center gap-1.5 ${wrapperClassName}`}>
      {scrollMeta.isOverflowing && (
        <button
          type="button"
          onClick={() => nudgeScroll(-1)}
          disabled={!scrollMeta.canScrollLeft}
          aria-label="Geser daftar kategori ke kiri"
          title="Geser ke kiri"
          className={`hidden sm:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border shadow-2xs transition-colors disabled:cursor-default ${arrowBase}`}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}

      <div
        ref={scrollRef}
        role={ariaLabel ? 'region' : undefined}
        aria-label={ariaLabel}
        onScroll={syncScrollState}
        onClick={handleStripClick}
        className={`min-w-0 flex-1 overflow-x-auto no-scrollbar ${className}`}
      >
        {children}
      </div>

      {scrollMeta.isOverflowing && (
        <button
          type="button"
          onClick={() => nudgeScroll(1)}
          disabled={!scrollMeta.canScrollRight}
          aria-label="Geser daftar kategori ke kanan"
          title="Geser ke kanan"
          className={`hidden sm:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border shadow-2xs transition-colors disabled:cursor-default ${arrowBase}`}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
