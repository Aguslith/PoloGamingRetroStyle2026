
import React, { useEffect, useRef, useState } from 'react';
import { soundService } from '../services/soundService';
import { RetroButton } from './RetroButton';

interface ConsolaPGProps {
  onClose: () => void;
}

type GameType = 'snake' | 'pong' | 'breakout' | 'tetris' | 'invaders' | null;

export const ConsolaPG: React.FC<ConsolaPGProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentGame, setCurrentGame] = useState<GameType>(null);
  const [score, setScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [volumes, setVolumes] = useState(soundService.getVolumes());
  
  const gameRef = useRef<any>(null);
  const requestRef = useRef<number>(null);
  const keys = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'Escape') {
        if (showSettings) setShowSettings(false);
        else setCurrentGame(null);
      }
      if (e.code === 'Space' && isGameOver) restartGame();
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isGameOver, showSettings]);

  const restartGame = () => {
    setIsGameOver(false);
    setScore(0);
    if (gameRef.current) gameRef.current.init();
    soundService.play('transition');
  };

  const startGame = (type: GameType) => {
    setCurrentGame(type);
    setIsGameOver(false);
    setScore(0);
    soundService.play('modalOpen');
    
    switch(type) {
      case 'snake': gameRef.current = new SnakeGame(); break;
      case 'pong': gameRef.current = new PongGame(); break;
      case 'breakout': gameRef.current = new BreakoutGame(); break;
      case 'tetris': gameRef.current = new TetrisGame(); break;
      case 'invaders': gameRef.current = new InvadersGame(); break;
    }

    if (gameRef.current) {
      gameRef.current.init();
    }
  };

  const handleVolumeChange = (type: 'sfx' | 'music', val: number) => {
    if (type === 'sfx') soundService.setSfxVolume(val);
    else soundService.setMusicVolume(val);
    setVolumes(soundService.getVolumes());
    if (type === 'sfx') soundService.play('beep');
  };

  useEffect(() => {
    if (!currentGame) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = () => {
      if (!isGameOver && gameRef.current && !showSettings) {
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        gameRef.current.update(keys.current, (newScore: number) => setScore(newScore), () => {
          setIsGameOver(true);
          soundService.play('gameOver');
        });
        gameRef.current.draw(ctx);
      }
      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [currentGame, isGameOver, showSettings]);

  // --- GAME CLASSES ---
  class SnakeGame {
    grid = 20; cols = 24; rows = 30; x = 10; y = 10; vx = 0; vy = 0; trail: {x: number, y: number}[] = []; tail = 5; ax = 15; ay = 15; timer = 0;
    init() { this.x = 10; this.y = 10; this.vx = 0; this.vy = 0; this.trail = []; this.tail = 5; this.ax = 15; this.ay = 15; this.timer = 0; }
    update(keys: any, setS: any, setGO: any) {
      this.timer++; if (this.timer < 5) return; this.timer = 0;
      if (keys['ArrowLeft'] && this.vx !== 1) { this.vx = -1; this.vy = 0; }
      if (keys['ArrowUp'] && this.vy !== 1) { this.vx = 0; this.vy = -1; }
      if (keys['ArrowRight'] && this.vx !== -1) { this.vx = 1; this.vy = 0; }
      if (keys['ArrowDown'] && this.vy !== -1) { this.vx = 0; this.vy = 1; }
      this.x += this.vx; this.y += this.vy;
      if (this.x < 0) this.x = this.cols - 1; if (this.x >= this.cols) this.x = 0;
      if (this.y < 0) this.y = this.rows - 1; if (this.y >= this.rows) this.y = 0;
      for (let t of this.trail) { if (t.x === this.x && t.y === this.y && this.tail > 5) setGO(); }
      this.trail.push({x: this.x, y: this.y});
      while (this.trail.length > this.tail) this.trail.shift();
      if (this.ax === this.x && this.ay === this.y) {
        this.tail++; setS((s: number) => s + 10); soundService.play('beep');
        this.ax = Math.floor(Math.random() * this.cols); this.ay = Math.floor(Math.random() * this.rows);
      }
    }
    draw(ctx: CanvasRenderingContext2D) {
      ctx.fillStyle = "#00C8FF"; for (let t of this.trail) ctx.fillRect(t.x * this.grid, t.y * this.grid, this.grid - 2, this.grid - 2);
      ctx.fillStyle = "#FF00CC"; ctx.fillRect(this.ax * this.grid, this.ay * this.grid, this.grid - 2, this.grid - 2);
    }
  }

  class PongGame {
    paddleH = 80; paddleW = 10; p1y = 260; p2y = 260; bx = 240; by = 300; bvx = 5; bvy = 5;
    init() { this.p1y = 260; this.p2y = 260; this.bx = 240; this.by = 300; this.bvx = 5; this.bvy = 5; }
    update(keys: any, setS: any, setGO: any) {
      if (keys['ArrowUp']) this.p1y -= 7; if (keys['ArrowDown']) this.p1y += 7;
      this.p1y = Math.max(0, Math.min(600 - this.paddleH, this.p1y));
      let center = this.p2y + this.paddleH/2;
      if (center < this.by - 35) this.p2y += 5; else if (center > this.by + 35) this.p2y -= 5;
      this.p2y = Math.max(0, Math.min(600 - this.paddleH, this.p2y));
      this.bx += this.bvx; this.by += this.bvy;
      if (this.by < 0 || this.by > 600) this.bvy = -this.bvy;
      if (this.bx < 20) {
        if (this.by > this.p1y && this.by < this.p1y + this.paddleH) {
          this.bvx = -this.bvx; this.bvx *= 1.05; setS((s: number) => s + 1); 
          soundService.play('pointScored');
        } else if (this.bx < 0) setGO();
      }
      if (this.bx > 460) {
        if (this.by > this.p2y && this.by < this.p2y + this.paddleH) {
          this.bvx = -this.bvx;
          soundService.play('beep');
        } else if (this.bx > 480) { this.bx = 240; this.by = 300; this.bvx = -5; }
      }
    }
    draw(ctx: CanvasRenderingContext2D) {
      ctx.fillStyle = "white"; ctx.fillRect(10, this.p1y, this.paddleW, this.paddleH);
      ctx.fillRect(460, this.p2y, this.paddleW, this.paddleH);
      ctx.beginPath(); ctx.arc(this.bx, this.by, 8, 0, Math.PI*2); ctx.fill();
      for(let i=0; i<600; i+=40) ctx.fillRect(239, i, 2, 20);
    }
  }

  class BreakoutGame {
    paddleW = 80; paddleH = 10; px = 200; bx = 240; by = 570; bvx = 4; bvy = -4; bricks: any[] = [];
    init() {
      this.px = 200; this.bx = 240; this.by = 570; this.bvx = 4; this.bvy = -4; this.bricks = [];
      for(let c=0; c<7; c++) for(let r=0; r<5; r++) this.bricks.push({ x: c*(60+8)+5, y: r*(20+8)+30, status: 1 });
    }
    update(keys: any, setS: any, setGO: any) {
      if (keys['ArrowLeft']) this.px -= 7; if (keys['ArrowRight']) this.px += 7;
      this.px = Math.max(0, Math.min(480 - this.paddleW, this.px));
      this.bx += this.bvx; this.by += this.bvy;
      if (this.bx < 0 || this.bx > 480) this.bvx = -this.bvx;
      if (this.by < 0) this.bvy = -this.bvy;
      if (this.by > 600) setGO();
      if (this.by > 570 && this.by < 580 && this.bx > this.px && this.bx < this.px + this.paddleW) {
        this.bvy = -this.bvy; soundService.play('beep');
      }
      for(let b of this.bricks) {
        if (b.status === 1) {
          if (this.bx > b.x && this.bx < b.x + 60 && this.by > b.y && this.by < b.y + 20) {
            this.bvy = -this.bvy; b.status = 0; setS((s: number) => s + 10); soundService.play('beep');
          }
        }
      }
    }
    draw(ctx: CanvasRenderingContext2D) {
      ctx.fillStyle = "#3498db"; ctx.fillRect(this.px, 580, this.paddleW, this.paddleH);
      ctx.beginPath(); ctx.arc(this.bx, this.by, 6, 0, Math.PI*2); ctx.fillStyle = "white"; ctx.fill();
      for(let b of this.bricks) if(b.status === 1) { ctx.fillStyle = `hsl(${b.y}, 70%, 50%)`; ctx.fillRect(b.x, b.y, 60, 20); }
    }
  }

  class TetrisGame {
    grid = 30; cols = 16; rows = 20; board: any[][] = []; dropCounter = 0; dropInterval = 30; piece: any = null; shapes = [[[1,1,1,1]], [[1,1],[1,1]], [[0,1,0],[1,1,1]], [[1,0,0],[1,1,1]], [[0,0,1],[1,1,1]], [[0,1,1],[1,1,0]], [[1,1,0],[0,1,1]]]; colors = [null, 'cyan', 'yellow', 'purple', 'orange', 'blue', 'green', 'red'];
    init() { this.board = Array(20).fill(0).map(() => Array(16).fill(0)); this.newPiece(); this.dropCounter = 0; }
    newPiece() { const id = Math.floor(Math.random() * this.shapes.length); this.piece = { shape: this.shapes[id], color: id + 1, x: 7, y: 0 }; }
    collide() {
      for(let y=0; y<this.piece.shape.length; ++y) for(let x=0; x<this.piece.shape[y].length; ++x) {
        if(this.piece.shape[y][x] !== 0) {
          let ny = this.piece.y + y, nx = this.piece.x + x;
          if (nx < 0 || nx >= this.cols || ny >= this.rows || (ny >= 0 && this.board[ny][nx] !== 0)) return true;
        }
      } return false;
    }
    rotate() { const m = this.piece.shape; this.piece.shape = m[0].map((v: any, i: any) => m.map((r: any) => r[i]).reverse()); if (this.collide()) this.piece.shape = m; }
    merge(setS: any) {
      for(let y=0; y<this.piece.shape.length; ++y) for(let x=0; x<this.piece.shape[y].length; ++x) {
        if(this.piece.shape[y][x] !== 0) this.board[this.piece.y + y][this.piece.x + x] = this.piece.color;
      }
      outer: for(let y = this.rows - 1; y > 0; --y) {
        for(let x = 0; x < this.cols; ++x) if(this.board[y][x] === 0) continue outer;
        this.board.splice(y, 1); this.board.unshift(Array(16).fill(0)); y++; setS((s: number) => s + 100); soundService.play('msgReceive');
      }
      this.newPiece();
    }
    update(keys: any, setS: any, setGO: any) {
      this.dropCounter++;
      if (keys['ArrowLeft']) { this.piece.x--; if(this.collide()) this.piece.x++; keys['ArrowLeft']=false; }
      if (keys['ArrowRight']) { this.piece.x++; if(this.collide()) this.piece.x--; keys['ArrowRight']=false; }
      if (keys['ArrowUp']) { this.rotate(); keys['ArrowUp']=false; }
      if (this.dropCounter > this.dropInterval || keys['ArrowDown']) {
        this.piece.y++; if (this.collide()) { this.piece.y--; this.merge(setS); if(this.collide()) setGO(); }
        this.dropCounter = 0;
      }
    }
    draw(ctx: CanvasRenderingContext2D) {
      for(let y=0; y<this.rows; ++y) for(let x=0; x<this.cols; ++x) if(this.board[y][x] !== 0) {
        ctx.fillStyle = this.colors[this.board[y][x]] as string; ctx.fillRect(x*30, y*30, 29, 29);
      }
      ctx.fillStyle = this.colors[this.piece.color] as string;
      for(let y=0; y<this.piece.shape.length; ++y) for(let x=0; x<this.piece.shape[y].length; ++x) if(this.piece.shape[y][x] !== 0) { ctx.fillRect((this.piece.x+x)*30, (this.piece.y+y)*30, 29, 29); }
    }
  }

  class InvadersGame {
    player = { x: 225, y: 570, w: 30, h: 20 }; bullets: any[] = []; enemyBullets: any[] = []; enemies: any[] = []; dir = 1; moveTimer = 0;
    init() {
      this.player = { x: 225, y: 570, w: 30, h: 20 }; this.bullets = []; this.enemyBullets = []; this.enemies = []; this.dir = 1; this.moveTimer = 0;
      for(let r=0; r<4; r++) for(let c=0; c<8; c++) this.enemies.push({ x: 50 + c*45, y: 50 + r*35, w: 25, h: 20 });
    }
    update(keys: any, setS: any, setGO: any) {
      if(keys['ArrowLeft'] && this.player.x > 0) this.player.x -= 4;
      if(keys['ArrowRight'] && this.player.x < 450) this.player.x += 4;
      if(keys['Space']) { if (this.bullets.length < 1) { this.bullets.push({x: this.player.x + 13, y: this.player.y}); soundService.play('beep'); } keys['Space'] = false; }
      for(let i=this.bullets.length-1; i>=0; i--) {
        let b = this.bullets[i]; b.y -= 7; if(b.y < 0) this.bullets.splice(i, 1);
        for(let j=this.enemies.length-1; j>=0; j--) {
          let e = this.enemies[j]; if (b.x > e.x && b.x < e.x + e.w && b.y > e.y && b.y < e.y + e.h) { this.enemies.splice(j, 1); this.bullets.splice(i, 1); setS((s: number) => s + 20); soundService.play('msgReceive'); break; }
        }
      }
      if (this.enemies.length === 0) { this.init(); return; }
      this.moveTimer++;
      if (this.moveTimer > 30) {
        let drop = false; for(let e of this.enemies) if ((e.x > 440 && this.dir === 1) || (e.x < 10 && this.dir === -1)) drop = true;
        if (drop) { this.dir *= -1; for(let e of this.enemies) e.y += 20; } else { for(let e of this.enemies) e.x += 10 * this.dir; }
        this.moveTimer = 0;
        if (Math.random() < 0.3) { let s = this.enemies[Math.floor(Math.random() * this.enemies.length)]; this.enemyBullets.push({x: s.x+10, y: s.y+20}); }
      }
      for(let i=this.enemyBullets.length-1; i>=0; i--) {
        let eb = this.enemyBullets[i]; eb.y += 5; if (eb.y > 600) this.enemyBullets.splice(i, 1);
        if (eb.x > this.player.x && eb.x < this.player.x + 30 && eb.y > this.player.y && eb.y < this.player.y + 20) setGO();
      }
      for(let e of this.enemies) if (e.y > this.player.y) setGO();
    }
    draw(ctx: CanvasRenderingContext2D) {
      ctx.fillStyle = "#2ecc71"; ctx.fillRect(this.player.x, this.player.y, 30, 20); ctx.fillRect(this.player.x + 12, this.player.y - 5, 6, 5);
      ctx.fillStyle = "#e74c3c"; for(let e of this.enemies) { ctx.fillRect(e.x, e.y, 25, 20); ctx.fillStyle = "black"; ctx.fillRect(e.x+5, e.y+5, 5, 5); ctx.fillRect(e.x+15, e.y+5, 5, 5); ctx.fillStyle = "#e74c3c"; }
      ctx.fillStyle = "yellow"; for(let b of this.bullets) ctx.fillRect(b.x, b.y, 4, 10);
      ctx.fillStyle = "white"; for(let eb of this.enemyBullets) ctx.fillRect(eb.x, eb.y, 4, 10);
    }
  }

  return (
    <div className="fixed inset-0 z-[4000] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-[fadeIn_0.3s_ease-out]">
      <div className="relative w-full max-w-[550px] bg-zinc-900 border-4 border-[#FF00CC] p-6 shadow-[0_0_50px_rgba(255,0,204,0.3)] flex flex-col items-center">
        
        <div className="w-full flex justify-between items-center mb-4">
          <div className="flex items-center gap-4">
            <h2 className="pixel-text text-[#F21D8F] text-sm uppercase">ConsolaPG v1.0</h2>
            <button 
              onClick={() => { setShowSettings(!showSettings); soundService.play('click'); }}
              className="w-8 h-8 flex items-center justify-center bg-zinc-800 border-2 border-zinc-700 hover:border-[#39B6E6] transition-colors"
            >
              <svg viewBox="0 0 16 16" className="w-5 h-5 fill-[#39B6E6]" style={{ imageRendering: 'pixelated' }}>
                <path d="M7 0h2v2h2v1h1v2h2v2h-2v2h-1v1h-2v2h-2v-2h-2v-1h-1v-2h-2v-2h2v-2h1v-1h2v-2z M7 6h2v2h-2v-2z" />
              </svg>
            </button>
          </div>
          <button onClick={onClose} className="pixel-text text-[10px] text-zinc-500 hover:text-white transition-colors">SHUTDOWN</button>
        </div>

        <div className="relative border-8 border-zinc-800 bg-black overflow-hidden shadow-[inset_0_0_50px_black]">
          <canvas 
            ref={canvasRef} 
            width={480} 
            height={600} 
            className="block max-w-full h-auto image-pixelated"
          />

          {/* UI Layer */}
          <div className="absolute top-0 left-0 w-full p-4 pointer-events-none flex justify-between">
            <div className="pixel-text text-[#39B6E6] text-[8px] uppercase">
              {currentGame ? `QUEST: ${currentGame}` : "ARCADE READY"}
            </div>
            <div className="pixel-text text-white text-[8px] uppercase">
              SCORE: {score}
            </div>
          </div>

          {!currentGame && !showSettings && (
            <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-8">
              <h3 className="pixel-text text-[#F21D8F] text-xl mb-8 animate-pulse">SELECT GAME</h3>
              <div className="grid grid-cols-1 gap-4 w-full max-w-[280px]">
                <button className="consola-btn" onClick={() => startGame('snake')}>SNAKE PROT.</button>
                <button className="consola-btn" onClick={() => startGame('pong')}>PONG CLASH</button>
                <button className="consola-btn" onClick={() => startGame('breakout')}>WALL BREAKER</button>
                <button className="consola-btn" onClick={() => startGame('tetris')}>TETRA LOGIC</button>
                <button className="consola-btn" onClick={() => startGame('invaders')}>NEON INVADERS</button>
              </div>
            </div>
          )}

          {showSettings && (
            <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-8 border-4 border-[#39B6E6]">
              <h3 className="pixel-text text-[#39B6E6] text-xl mb-12 uppercase tracking-widest">Setup Configuration</h3>
              
              <div className="w-full max-w-[300px] space-y-10">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="pixel-text text-white text-[10px] uppercase">Sound FX</span>
                    <span className="pixel-text text-[#39B6E6] text-[8px]">{Math.round(volumes.sfx * 100)}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="1" step="0.05"
                    value={volumes.sfx}
                    onChange={(e) => handleVolumeChange('sfx', parseFloat(e.target.value))}
                    className="w-full h-2 bg-zinc-800 rounded-none appearance-none cursor-pointer accent-[#39B6E6]"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="pixel-text text-white text-[10px] uppercase">Music Loop</span>
                    <span className="pixel-text text-[#F21D8F] text-[8px]">{Math.round(volumes.music * 100)}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="1" step="0.05"
                    value={volumes.music}
                    onChange={(e) => handleVolumeChange('music', parseFloat(e.target.value))}
                    className="w-full h-2 bg-zinc-800 rounded-none appearance-none cursor-pointer accent-[#F21D8F]"
                  />
                </div>
              </div>

              <div className="mt-16">
                <RetroButton variant="secondary" onClick={() => setShowSettings(false)}>CLOSE SETUP</RetroButton>
              </div>
            </div>
          )}

          {isGameOver && !showSettings && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-8">
              <h3 className="pixel-text text-red-600 text-3xl mb-4 animate-bounce">GAME OVER</h3>
              <p className="pixel-text text-white text-[10px] mb-8">FINAL SCORE: {score}</p>
              <div className="flex gap-4">
                <RetroButton variant="primary" onClick={restartGame}>REPLAY</RetroButton>
                <RetroButton variant="secondary" onClick={() => setCurrentGame(null)}>MENU</RetroButton>
              </div>
            </div>
          )}
          
          {currentGame && !showSettings && (
            <button 
              onClick={() => setCurrentGame(null)}
              className="absolute top-10 right-4 pointer-events-auto bg-zinc-800 border-2 border-zinc-700 px-2 py-1 pixel-text text-[6px] text-zinc-400 hover:text-white"
            >
              MENU (ESC)
            </button>
          )}

          {/* Scanlines */}
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%)] bg-[size:100%_4px]"></div>
        </div>

        <div className="mt-6 w-full text-center">
          <p className="pixel-text text-[8px] text-zinc-500 uppercase leading-relaxed">
            ARROWS: MOVE • SPACE: ACTION • ESC: MENU
          </p>
        </div>
      </div>

      <style>{`
        .image-pixelated { image-rendering: pixelated; }
        .consola-btn {
          background: #000;
          border: 4px solid #39B6E6;
          color: #39B6E6;
          padding: 12px;
          font-family: 'Press Start 2P', cursive;
          font-size: 10px;
          text-align: left;
          transition: all 0.2s;
          position: relative;
          overflow: hidden;
        }
        .consola-btn:hover {
          background: #39B6E6;
          color: #000;
          box-shadow: 0 0 15px #39B6E6;
          transform: translateX(10px);
        }
        .consola-btn:active { transform: scale(0.95) translateX(10px); }
        
        input[type=range]::-webkit-slider-runnable-track {
          background: #27272a;
          height: 8px;
          border: 2px solid #3f3f46;
        }
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 16px;
          width: 16px;
          background: currentColor;
          margin-top: -6px;
          border: 2px solid black;
        }
      `}</style>
    </div>
  );
};
