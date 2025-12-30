
import React, { useEffect, useRef } from 'react';

// Paleta de partículas solicitada: Celeste #32D2FF, Azul #1A7CFF, Rosa #FF5FD2
const PARTICLE_PALETTE = ['#32D2FF', '#1A7CFF', '#FF5FD2', '#F2F2F2'];

export const InteractiveHero: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: (Particle | BurstParticle)[] = [];
    const mouse = { x: -1000, y: -1000 };

    class Particle {
      x: number;
      y: number;
      size: number;
      baseX: number;
      baseY: number;
      density: number;
      color: string;
      speed: number;

      constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 2 + 1;
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 40) + 10;
        this.speed = Math.random() * 0.3 + 0.1;
        this.color = PARTICLE_PALETTE[Math.floor(Math.random() * PARTICLE_PALETTE.length)];
      }

      draw() {
        if (!ctx) return;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.fillRect(Math.floor(this.x), Math.floor(this.y), this.size, this.size);
      }

      update() {
        this.baseY -= this.speed;
        if (this.baseY < -10) this.baseY = canvas.height + 10;

        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        const maxDistance = 150;
        if (distance < maxDistance) {
          let force = (maxDistance - distance) / maxDistance;
          let forceDirectionX = dx / distance;
          let forceDirectionY = dy / distance;
          this.x -= forceDirectionX * force * this.density * 0.4;
          this.y -= forceDirectionY * force * this.density * 0.4;
        } else {
          if (this.x !== this.baseX) this.x -= (this.x - this.baseX) / 20;
          if (this.y !== this.baseY) this.y -= (this.y - this.baseY) / 20;
        }
      }
    }

    class BurstParticle {
      x: number;
      y: number;
      size: number;
      vx: number;
      vy: number;
      color: string;
      life: number;
      gravity: number;
      drag: number;

      constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.size = Math.floor(Math.random() * 5) + 3;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 10 + 5;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.color = PARTICLE_PALETTE[Math.floor(Math.random() * PARTICLE_PALETTE.length)];
        this.life = 1.0;
        this.gravity = 0.2;
        this.drag = 0.96;
      }

      draw() {
        if (!ctx) return;
        if (this.life < 0.2 && Math.random() > 0.5) return;
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fillRect(Math.floor(this.x), Math.floor(this.y), this.size, this.size);
        ctx.restore();
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= this.drag;
        this.vy *= this.drag;
        this.vy += this.gravity;
        this.life -= 0.015;
      }

      isDead() {
        return this.life <= 0;
      }
    }

    const init = () => {
      particles = [];
      const numberOfParticles = Math.min((canvas.width * canvas.height) / 3000, 400);
      for (let i = 0; i < numberOfParticles; i++) {
        let x = Math.random() * canvas.width;
        let y = Math.random() * canvas.height;
        particles.push(new Particle(x, y));
      }
    };

    const animate = () => {
      // Background clear with slight persistent glow
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles = particles.filter(p => {
        p.update();
        p.draw();
        if (p instanceof BurstParticle) return !p.isDead();
        return true;
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
      init();
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleBurstEvent = (e: any) => {
      const { x: viewportX, y: viewportY } = e.detail;
      const rect = canvas.getBoundingClientRect();
      const localX = viewportX - rect.left;
      const localY = viewportY - rect.top;
      for (let i = 0; i < 120; i++) {
        particles.push(new BurstParticle(localX, localY));
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('pixel-burst', handleBurstEvent);
    handleResize();
    animate();
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('pixel-burst', handleBurstEvent);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 z-0 pointer-events-none"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};
