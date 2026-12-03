import React from 'react';
import { Stamp } from 'lucide-react';

interface StampSlotProps {
  filled: boolean;
  index: number;
  size?: 'sm' | 'md' | 'lg';
}

export const StampSlot: React.FC<StampSlotProps> = ({
  filled,
  index,
  size = 'md',
}) => {
  const boxSize =
    size === 'sm'
      ? 'h-8 w-8 rounded-lg'
      : size === 'lg'
      ? 'h-12 w-12 rounded-xl'
      : 'h-10 w-10 rounded-lg';

  const iconSize = size === 'sm' ? 14 : size === 'lg' ? 20 : 17;

  return (
    <div
      title={filled ? `Stamp ${index + 1} earned` : `Stamp ${index + 1} remaining`}
      className={`${boxSize} flex items-center justify-center transition-colors select-none ${
        filled
          ? 'bg-[#3F8F62] text-white shadow-xs border border-[#32764F]/30'
          : 'bg-[#F1F3F2] text-[#777F79]/65 border border-dashed border-[#C9D0CB]'
      }`}
    >
      <Stamp size={iconSize} strokeWidth={filled ? 2.2 : 1.75} />
    </div>
  );
};
