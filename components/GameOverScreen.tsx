
import React, { useEffect } from 'react';
import { RetroButton } from './RetroButton';
import { soundService } from '../services/soundService';

const PixelSkull = () => (
  <svg viewBox="0 0 16 16" className="w-32 h-32 animate-[float_3s_infinite_ease-in-out]" style={{ imageRendering: 'pixelated' }}>
    <g fill="#FFFFFF">
      <rect x="4" y="2" width="8" height="10" />
      <rect x="3" y="4" width="10" height="6" />
      <rect x="5" y="12" width="6" height="2" />
    </g>
    <g fill="#000000">
      <rect x="5" y="5" width="2" height="3" />
      <rect x="9" y="5" width="2" height="3" />
      <rect x="7" y="8" width="2" height="1" />
      <rect x="6" y="10" width="1" height="2" />
      <rect x="8" y="10" width="1" height="2" />
      <rect x="10" y="10" width="1" height="2" />
    </g>
    <rect x="5" y="5" width="1" height="1" fill="#F21D8F" className="animate-pulse" />
    <rect x="10" y="5" width="1" height="1" fill="#F21D8F" className="animate-pulse" />
  </svg>
);

export const GameOverScreen: React.FC<{ onRestart: () => void; onLobby: () => void; }> = ({ onRestart, onLobby }) => {
  useEffect(() => {
    soundService.play('gameOver');
  }, []);

  return (
    <div className="fixed inset-0 z-[10000] bg-black flex flex-col items-center justify-center p-6 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none z-10 opacity-20 bg-[url('https://media.giphy.com/media/oEI9uWUqnW9kA/giphy.gif')] bg-cover mix-blend-screen"></div>
      
      <div className="relative z-20 flex flex-col items-center gap-12 text-center">
        <PixelSkull />
        
        <div className="space-y-4">
          <h2 className="pixel-text text-5xl md:text-8xl text-[#F21D8F] animate-[glitch_0.2s_infinite] drop-shadow-[0_0_20px_rgba(242,29,143,0.8)]">
            GAME OVER
          </h2>
          <p className="pixel-text text-[10px] text-zinc-600 uppercase tracking-[4px]">
            System Integrity Compromised
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-6 mt-8">
          <RetroButton 
            variant="primary" 
            className="!px-12 !py-4 !text-lg animate-bounce" 
            onClick={onRestart}
          >
            CONTINUE?
          </RetroButton>
          <RetroButton 
            variant="secondary" 
            className="!px-12 !py-4 !text-lg" 
            onClick={onLobby}
          >
            QUIT TO LOBBY
          </RetroButton>
        </div>

        <div className="mt-12">
          <p className="pixel-text text-[8px] text-zinc-700 animate-pulse uppercase">
            INSERT COIN TO PREVENT SYSTEM PURGE
          </p>
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none z-30 shadow-[inset_0_0_150px_rgba(0,0,0,1)] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.3)_50%)] bg-[size:100%_4px]"></div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
        @keyframes glitch {
          0% { transform: translate(0); }
          20% { transform: translate(-5px, 5px); }
          40% { transform: translate(-5px, -5px); }
          60% { transform: translate(5px, 5px); }
          80% { transform: translate(5px, -5px); }
          100% { transform: translate(0); }
        }
      `}</style>
    </div>
  );
};
