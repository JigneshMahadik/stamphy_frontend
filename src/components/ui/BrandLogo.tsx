import React from 'react';
import { Stamp } from 'lucide-react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', subtitle }) => {
  const iconBox =
    size === 'sm'
      ? 'h-7 w-7 rounded-md'
      : size === 'lg'
      ? 'h-10 w-10 rounded-lg'
      : 'h-8 w-8 rounded-lg';
  const iconSize = size === 'sm' ? 15 : size === 'lg' ? 20 : 17;
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} bg-[#171A18] text-white flex items-center justify-center relative shrink-0`}
      >
        <Stamp size={iconSize} strokeWidth={2.2} />
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#3F8F62] border-2 border-white" />
      </div>
      <div className="leading-tight">
        <span className={`${textSize} font-bold tracking-tight text-[#171A18] block`}>
          Stamphy
        </span>
        {subtitle && (
          <span className="text-[11px] font-medium text-[#777F79] block -mt-0.5">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};
