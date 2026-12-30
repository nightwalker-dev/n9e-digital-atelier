import React, { useEffect, useState } from 'react';

/**
 * TopScrollProgressBar
 *
 * A refined, thin horizontal progress bar fixed at the very top of the viewport (z-[100])
 * that visualizes page scroll progress in the Scent No. N9E signature gold brand accent (#C89B3C).
 * Uses GPU-accelerated scaleX transforms and requestAnimationFrame for 60/120fps smoothness.
 */
export const TopScrollProgressBar: React.FC = () => {
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    let rafId: number | null = null;

    const computeProgress = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const ratio = Math.min(1, Math.max(0, scrollY / docHeight));
      setProgress(ratio);
    };

    const handleScroll = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(computeProgress);
    };

    computeProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      role="progressbar"
      aria-label="Page scroll progress"
      aria-valuenow={Math.round(progress * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="fixed top-0 left-0 right-0 z-[100] h-[2.5px] pointer-events-none bg-black/40"
    >
      <div
        className="h-full w-full bg-gradient-to-r from-[#8C6D23] via-[#C89B3C] to-[#F7E2A4] origin-left relative shadow-[0_0_10px_rgba(200,155,60,0.75),0_0_2px_#F7E2A4]"
        style={{
          transform: `scaleX(${progress})`,
          transition: 'transform 80ms cubic-bezier(0.2, 0.8, 0.4, 1)',
          willChange: 'transform',
        }}
      >
        {/* Soft gold specular tip light at the leading edge */}
        {progress > 0.005 && (
          <span
            aria-hidden="true"
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#FFF6DE] shadow-[0_0_8px_#FFDF86,0_0_2px_#FFFFFF]"
          />
        )}
      </div>
    </div>
  );
};
