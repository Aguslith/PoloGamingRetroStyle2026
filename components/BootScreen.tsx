
import React, { useState, useEffect } from 'react';
import { soundService } from '../services/soundService';

export const BootScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    let loadInterval: number;

    const timers = [
      setTimeout(() => setStage(1), 500),
      setTimeout(() => { 
        setStage(2); 
        soundService.play('boot');
        // Play rhythmic loading ticks during stage 2 - faster interval for better feedback
        loadInterval = window.setInterval(() => {
          soundService.play('loadTick');
        }, 100);
      }, 1200),
      setTimeout(() => {
        clearInterval(loadInterval);
        setStage(3);
        soundService.play('startup');
      }, 3500),
      setTimeout(() => onComplete(), 5000),
    ];

    return () => {
      timers.forEach(t => clearTimeout(t));
      if (loadInterval) clearInterval(loadInterval);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center overflow-hidden font-mono">
      {stage === 1 && (
        <div className="w-full h-1 bg-white animate-[crtExpandX_0.3s_forwards]"></div>
      )}

      {stage >= 2 && stage < 3 && (
        <div className="text-[#39B6E6] text-xs md:text-sm p-10 w-full max-w-2xl uppercase leading-relaxed tracking-wider">
          <p className="animate-pulse">{'>>>'} POLO GAMING ESPORTS V4.0.0_</p>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1">
            <p>CPU: NEON-CORE @ 8GHZ</p><p className="text-white">... OK</p>
            <p>RAM CHECK: 1TB (H-BW)</p><p className="text-white">... OK</p>
            <p>GFX: 16-BIT ENGINE</p><p className="text-white">... OK</p>
            <p>AUDIO: SYTH CHIP</p><p className="text-white">... OK</p>
          </div>
          
          <div className="mt-8 flex justify-between items-end">
            <p className="text-white">CARGANDO AMBIENTE COMPETITIVO...</p>
            <p className="text-[10px] text-[#F21D8F] animate-pulse">DATA READING...</p>
          </div>
          <div className="mt-2 w-full h-4 bg-zinc-900 border-2 border-[#39B6E6] p-0.5 overflow-hidden">
             <div className="h-full bg-[#F21D8F] animate-[bootProgress_2.3s_linear_forwards] shadow-[0_0_15px_#F21D8F] relative overflow-hidden">
                {/* Visual scanline effect inside the bar */}
                <div className="absolute inset-0 bg-white/20 w-4 h-full animate-[barScan_0.5s_linear_infinite]"></div>
             </div>
          </div>
          <p className="mt-2 text-[8px] text-zinc-500 text-right uppercase tracking-[2px]">Streaming binary assets...</p>
        </div>
      )}

      {stage === 3 && (
        <div className="flex flex-col items-center gap-6 animate-[logoGlitch_0.5s_infinite]">
          <svg viewBox="0 0 24 24" className="w-32 h-32 drop-shadow-[0_0_20px_rgba(242,29,143,0.8)]" style={{ imageRendering: 'pixelated' }}>
            <rect x="2" y="2" width="7" height="7" fill="#F21D8F" />
            <rect x="14" y="2" width="8" height="8" fill="#F21D8F" />
            <rect x="12" y="14" width="8" height="8" fill="#F21D8F" />
            <rect x="9" y="4" width="5" height="2" fill="#F21D8F" />
            <rect x="17" y="10" width="2" height="4" fill="#F21D8F" />
            <rect x="8" y="8" width="2" height="2" fill="#F21D8F" />
            <rect x="10" y="10" width="2" height="2" fill="#F21D8F" />
          </svg>
          <h1 className="pixel-text pixel-shadow-md text-xl text-white tracking-[8px]">POLO GAMING</h1>
        </div>
      )}

      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle,transparent_50%,rgba(0,0,0,0.4)_100%)]"></div>
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%)] bg-[size:100%_4px]"></div>

      <style>{`
        @keyframes crtExpandX {
          0% { transform: scaleX(0); height: 2px; }
          100% { transform: scaleX(1); height: 100vh; }
        }
        @keyframes bootProgress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        @keyframes barScan {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
        @keyframes logoGlitch {
          0% { transform: translate(0); filter: hue-rotate(0deg); }
          25% { transform: translate(-2px, 2px); }
          50% { transform: translate(2px, -2px); filter: hue-rotate(90deg); }
          75% { transform: translate(-2px, -2px); }
          100% { transform: translate(0); }
        }
      `}</style>
    </div>
  );
};
