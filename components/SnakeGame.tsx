
import React, { useEffect, useRef, useState } from 'react';
import { soundService } from '../services/soundService';
import { RetroButton } from './RetroButton';

interface SnakeGameProps {
  onClose: () => void;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(Number(localStorage.getItem('snakeHighScore') || 0));
  const [isGameOver, setIsGameOver] = useState(false);
  
  // Game state refs to avoid re-render lag
  const gameState = useRef({
    px: 10, py: 10, // player position
    ax: 15, ay: 15, // apple position
    xv: 0, yv: 0,   // velocity
    trail: [] as {x: number, y: number}[],
    tail: 5,
    gridSize: 20,
    tileCount: 20,
    paused: false
  });

  const resetInternalState = () => {
    gameState.current = {
      ...gameState.current,
      px: 10, py: 10,
      ax: 15, ay: 15,
      xv: 0, yv: 0,
      trail: [],
      tail: 5,
      paused: false
    };
    setScore(0);
    setIsGameOver(false);
  };

  const handleInput = (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    const s = gameState.current;
    if (s.paused || isGameOver) return;
    
    switch(dir) {
      case 'LEFT': if(s.xv !== 1) { s.xv = -1; s.yv = 0; } break;
      case 'UP': if(s.yv !== 1) { s.xv = 0; s.yv = -1; } break;
      case 'RIGHT': if(s.xv !== -1) { s.xv = 1; s.yv = 0; } break;
      case 'DOWN': if(s.yv !== -1) { s.xv = 0; s.yv = 1; } break;
    }
    soundService.play('beep');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch(e.keyCode) {
        case 37: handleInput('LEFT'); break;
        case 38: handleInput('UP'); break;
        case 39: handleInput('RIGHT'); break;
        case 40: handleInput('DOWN'); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGameOver]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gameLoop = setInterval(() => {
      const s = gameState.current;
      if (s.paused || isGameOver) return;

      // Move snake
      s.px += s.xv;
      s.py += s.yv;

      // Wrap around walls
      if(s.px < 0) s.px = s.tileCount - 1;
      if(s.px > s.tileCount - 1) s.px = 0;
      if(s.py < 0) s.py = s.tileCount - 1;
      if(s.py > s.tileCount - 1) s.py = 0;

      // Background
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Snake
      ctx.fillStyle = "#00C8FF";
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#00C8FF";
      
      for(let i = 0; i < s.trail.length; i++) {
        ctx.fillRect(s.trail[i].x * s.gridSize, s.trail[i].y * s.gridSize, s.gridSize - 2, s.gridSize - 2);
        if(s.xv !== 0 || s.yv !== 0) {
          if(s.trail[i].x === s.px && s.trail[i].y === s.py) {
            setIsGameOver(true);
            soundService.play('gameOver');
          }
        }
      }

      s.trail.push({x: s.px, y: s.py});
      while(s.trail.length > s.tail) {
        s.trail.shift();
      }

      // Draw Apple
      ctx.fillStyle = "#FF00CC";
      ctx.shadowColor = "#FF00CC";
      ctx.fillRect(s.ax * s.gridSize, s.ay * s.gridSize, s.gridSize - 2, s.gridSize - 2);

      // Eat Apple
      if(s.ax === s.px && s.ay === s.py) {
        s.tail++;
        const newScore = score + 10;
        setScore(prev => {
          const updated = prev + 10;
          if (updated > highScore) {
            setHighScore(updated);
            localStorage.setItem('snakeHighScore', updated.toString());
          }
          return updated;
        });
        soundService.play('msgReceive');
        s.ax = Math.floor(Math.random() * s.tileCount);
        s.ay = Math.floor(Math.random() * s.tileCount);
      }
      
      ctx.shadowBlur = 0;
    }, 1000/12);

    return () => clearInterval(gameLoop);
  }, [score, highScore, isGameOver]);

  return (
    <div className="fixed inset-0 z-[4000] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-[fadeIn_0.3s_ease-out]">
      <div className="relative w-full max-w-[450px] bg-zinc-900 border-4 border-[#00C8FF] p-6 shadow-[0_0_30px_rgba(0,200,255,0.3)]">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 border-b-2 border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
             <div className="w-4 h-4 bg-[#FF00CC] animate-pulse"></div>
             <h2 className="pixel-text text-[#00C8FF] text-sm uppercase">Snake Protocol</h2>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors pixel-text text-xs">EXIT</button>
        </div>

        {/* Scoreboard */}
        <div className="flex justify-between mb-4 bg-black/50 p-3 border-2 border-zinc-800">
          <div className="flex flex-col">
            <span className="pixel-text text-[8px] text-zinc-500 mb-1">SCORE</span>
            <span className="pixel-text text-white text-[12px]">{score}</span>
          </div>
          <div className="flex flex-col text-right">
            <span className="pixel-text text-[8px] text-zinc-500 mb-1">RECORD</span>
            <span className="pixel-text text-[#FF00CC] text-[12px]">{highScore}</span>
          </div>
        </div>

        {/* Game Area */}
        <div className="relative aspect-square w-full border-4 border-zinc-800 bg-black overflow-hidden mb-6">
          <canvas 
            ref={canvasRef} 
            width={400} 
            height={400} 
            className="w-full h-full block image-pixelated"
          />
          
          {/* Scanlines Overlay for Canvas */}
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%)] bg-[size:100%_4px]"></div>

          {(isGameOver || (gameState.current.xv === 0 && gameState.current.yv === 0)) && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm">
              {isGameOver ? (
                <>
                  <h3 className="pixel-text text-[#FF00CC] text-xl mb-4 animate-bounce">GAME OVER</h3>
                  <RetroButton variant="primary" onClick={resetInternalState}>RETRY</RetroButton>
                </>
              ) : (
                <>
                  <p className="pixel-text text-white text-[10px] mb-6 text-center leading-relaxed">PUSH ARROWS<br/>TO START MISSION</p>
                  <div className="flex gap-4">
                    <RetroButton variant="secondary" className="!px-4" onClick={() => handleInput('UP')}>▲</RetroButton>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* On-screen Controls for Mobile/Visual */}
        <div className="flex justify-between items-center bg-zinc-800/50 p-4 border-t-2 border-zinc-700">
          <div className="grid grid-cols-3 gap-2">
            <div />
            <button onMouseDown={() => handleInput('UP')} className="w-10 h-10 bg-zinc-700 border-b-4 border-black active:border-0 active:translate-y-1 flex items-center justify-center text-white text-xs">▲</button>
            <div />
            <button onMouseDown={() => handleInput('LEFT')} className="w-10 h-10 bg-zinc-700 border-b-4 border-black active:border-0 active:translate-y-1 flex items-center justify-center text-white text-xs">◀</button>
            <button onMouseDown={() => handleInput('DOWN')} className="w-10 h-10 bg-zinc-700 border-b-4 border-black active:border-0 active:translate-y-1 flex items-center justify-center text-white text-xs">▼</button>
            <button onMouseDown={() => handleInput('RIGHT')} className="w-10 h-10 bg-zinc-700 border-b-4 border-black active:border-0 active:translate-y-1 flex items-center justify-center text-white text-xs">▶</button>
          </div>
          
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
               <div className="w-4 h-4 rounded-full bg-red-600 border-2 border-black"></div>
               <div className="w-4 h-4 rounded-full bg-yellow-500 border-2 border-black"></div>
            </div>
            <p className="pixel-text text-[6px] text-zinc-500 uppercase">Input Terminal v1.0</p>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .image-pixelated {
          image-rendering: pixelated;
        }
      `}</style>
    </div>
  );
};
