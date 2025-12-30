
import React from 'react';
import { soundService } from '../services/soundService';

interface RetroButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'accent' | 'discord';
  className?: string;
}

export const RetroButton: React.FC<RetroButtonProps> = ({ children, onClick, variant = 'primary', className = "" }) => {
  const variants = {
    primary: "bg-[#FF00CC] border-[#B3B3B3] text-white hover:bg-[#FF5FD2] hover:shadow-[0_0_20px_rgba(255,0,204,0.8)]",
    secondary: "bg-[#00C8FF] border-[#B3B3B3] text-white hover:bg-[#32D2FF] hover:shadow-[0_0_20px_rgba(0,200,255,0.8)]",
    accent: "bg-[#1A7CFF] border-[#B3B3B3] text-white hover:bg-[#32D2FF] hover:shadow-[0_0_20px_rgba(26,124,255,0.8)]",
    discord: "bg-[#5865F2] border-zinc-900 text-white hover:bg-[#7289da] hover:shadow-[0_0_20px_rgba(88,101,242,0.6)]"
  };

  const handleClick = (e: React.MouseEvent) => {
    soundService.play('click');
    if (onClick) onClick();
  };

  return (
    <button
      onMouseEnter={() => soundService.play('beep')}
      onClick={handleClick}
      className={`
        px-8 py-3 border-b-4 border-r-4 active:border-0 active:translate-y-1 active:translate-x-1
        transition-all duration-75 select-none pixel-text text-[10px] md:text-[12px] uppercase
        ${variants[variant]} ${className}
      `}
    >
      {children}
    </button>
  );
};
