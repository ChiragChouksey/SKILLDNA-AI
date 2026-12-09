import { useEffect, useRef, useState } from 'react';

interface LazyVideoProps {
  src: string;
  label: string;
  className?: string;
  /** When true the video only downloads once scrolled near the viewport. */
  eager?: boolean;
}

/**
 * Decorative ambient video: muted, looping, no audio, lazy-mounted via
 * IntersectionObserver so off-screen clips never download. Respects
 * prefers-reduced-motion by not autoplaying (shows first frame instead).
 */
export function LazyVideo({ src, label, className = '', eager = false }: LazyVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(eager);
  const reducedMotion = useRef(
    typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (eager) return;
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [eager]);

  useEffect(() => {
    if (!inView || !videoRef.current) return;
    if (reducedMotion.current) {
      videoRef.current.pause();
      return;
    }
    videoRef.current.play().catch(() => {
      // Autoplay may be blocked — the controls-less clip simply stays paused.
    });
  }, [inView]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-xl ${className}`}
      style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
    >
      {inView ? (
        <video
          ref={videoRef}
          src={src}
          muted
          loop
          playsInline
          preload={eager ? 'metadata' : 'none'}
          aria-label={label}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full min-h-[180px] flex items-center justify-center">
          <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
            {label}
          </span>
        </div>
      )}
    </div>
  );
}
