import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'dark' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#3F8F62] text-white hover:bg-[#32764F] border border-transparent shadow-xs disabled:bg-[#3F8F62]/50',
  secondary:
    'bg-white text-[#171A18] hover:bg-[#F1F3F2] border border-[#E1E5E2] disabled:text-[#777F79]',
  dark:
    'bg-[#171A18] text-white hover:bg-[#2A2F2C] border border-transparent disabled:bg-[#171A18]/50',
  danger:
    'bg-[#D65B5B] text-white hover:bg-[#BF4A4A] border border-transparent disabled:bg-[#D65B5B]/50',
  ghost:
    'bg-transparent text-[#171A18] hover:bg-[#F1F3F2] border border-transparent disabled:text-[#777F79]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-md gap-1.5',
  md: 'h-10 px-4 text-sm rounded-lg gap-2',
  lg: 'h-11 px-5 text-sm rounded-lg gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center whitespace-nowrap shrink-0 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F8F62] disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
