import React from 'react';

interface N9EWordmarkProps {
  size?: 'sm' | 'md' | 'lg' | 'hero';
  showSubtext?: boolean;
  showVolume?: boolean;
  className?: string;
}

/**
 * Renders the authentic Scent No. N9E Fragrance typographic lockup in crisp HTML/SVG
 * matching the metallic gold foil stamp on the physical bottles and magnetic gift box.
 * Never relies on AI-generated text.
 */
export const N9EWordmark: React.FC<N9EWordmarkProps> = ({
  size = 'md',
  showSubtext = true,
  showVolume = false,
  className = '',
}) => {
  const sizeConfig = {
    sm: {
      sub: 'text-[8px] tracking-[0.28em]',
      n9e: 'text-2xl',
      nineScale: 'text-3xl',
      frag: 'text-[9px] tracking-[0.26em]',
      edp: 'text-[7px] tracking-[0.22em]',
    },
    md: {
      sub: 'text-[10px] tracking-[0.32em]',
      n9e: 'text-4xl',
      nineScale: 'text-5xl',
      frag: 'text-[11px] tracking-[0.3em]',
      edp: 'text-[9px] tracking-[0.25em]',
    },
    lg: {
      sub: 'text-xs tracking-[0.35em]',
      n9e: 'text-6xl sm:text-7xl',
      nineScale: 'text-7xl sm:text-8xl',
      frag: 'text-sm tracking-[0.34em]',
      edp: 'text-[11px] tracking-[0.28em]',
    },
    hero: {
      sub: 'text-xs sm:text-sm tracking-[0.42em]',
      n9e: 'text-7xl sm:text-8xl md:text-9xl',
      nineScale: 'text-8xl sm:text-9xl md:text-[8.5rem]',
      frag: 'text-sm sm:text-base tracking-[0.38em]',
      edp: 'text-xs tracking-[0.3em]',
    },
  }[size];

  return (
    <div
      dir="ltr"
      className={`inline-flex flex-col items-center select-none text-center ${className}`}
      aria-label="Scent No. N9E Fragrance"
    >
      {showSubtext && (
        <span
          className={`font-sans-clean font-semibold uppercase text-[#E2B857] mb-0.5 ${sizeConfig.sub}`}
        >
          SCENT NO.
        </span>
      )}

      <div className="flex items-center justify-center leading-none font-display font-bold tracking-tight">
        <span
          className={`${sizeConfig.n9e} bg-gradient-to-b from-[#F3D78A] via-[#C89B3C] to-[#8F681E] bg-clip-text text-transparent`}
        >
          N
        </span>
        <span
          className={`${sizeConfig.nineScale} -mx-0.5 sm:-mx-1 bg-gradient-to-b from-[#FAE4A4] via-[#D4A642] to-[#8A6218] bg-clip-text text-transparent font-mono-tabular font-bold`}
        >
          9
        </span>
        <span
          className={`${sizeConfig.n9e} bg-gradient-to-b from-[#F3D78A] via-[#C89B3C] to-[#8F681E] bg-clip-text text-transparent`}
        >
          E
        </span>
      </div>

      {showSubtext && (
        <span
          className={`font-sans-clean font-semibold uppercase text-[#C89B3C] mt-1 ${sizeConfig.frag}`}
        >
          FRAGRANCE
        </span>
      )}

      {showVolume && (
        <>
          <span
            className={`font-sans-clean uppercase text-[#D8B15B]/90 mt-0.5 ${sizeConfig.edp}`}
          >
            EAU DE PARFUM
          </span>
          <span className="w-10 h-[1px] bg-gradient-to-r from-transparent via-[#C89B3C] to-transparent my-1.5" />
          <span className={`font-mono-tabular text-[#E2B857] ${sizeConfig.edp}`}>
            50ml
          </span>
        </>
      )}
    </div>
  );
};
