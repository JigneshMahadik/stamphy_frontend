import React from 'react';

interface ShopAvatarProps {
  code: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'dark' | 'green' | 'neutral';
}

export const ShopAvatar: React.FC<ShopAvatarProps> = ({
  code,
  size = 'md',
  tone = 'dark',
}) => {
  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-xs rounded-md'
      : size === 'lg'
      ? 'h-12 w-12 text-base rounded-xl'
      : 'h-10 w-10 text-sm rounded-lg';

  const toneClass =
    tone === 'green'
      ? 'bg-[#E8F2EB] text-[#3F8F62] border border-[#C9E2D2]'
      : tone === 'neutral'
      ? 'bg-[#F1F3F2] text-[#171A18] border border-[#E1E5E2]'
      : 'bg-[#171A18] text-white';

  return (
    <div
      className={`${sizeClass} ${toneClass} font-semibold tracking-tight flex items-center justify-center shrink-0 select-none`}
    >
      {code.slice(0, 2).toUpperCase()}
    </div>
  );
};
