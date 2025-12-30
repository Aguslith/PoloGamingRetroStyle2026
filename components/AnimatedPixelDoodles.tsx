
import React, { useMemo } from 'react';

// Unified palette as per user request for high-contrast gaming aesthetic
const RETRO_PALETTE = [
  '#F21D8F', // Rosa Neón
  '#C400FF', // Fucsia/Púrpura Neón
  '#E84FAF', // Rosa Claro Neón
  '#6A3FA0', // Púrpura Profundo
  '#8E5CCB', // Violeta Medio
  '#C9B6E4', // Violeta Claro
  '#39B6E6', // Azul Neón
  '#5FAFE0', // Azul Medio
  '#3A7FC4', // Azul Profundo
  '#245A8F', // Azul Oscuro
  '#D9D9D9', // Gris Claro
  '#9B9B9B', // Gris Medio
  '#4A4A4A', // Gris Oscuro
  '#FFFFFF'  // Blanco
];

interface PixelIconProps {
  children: React.ReactNode;
  className?: string;
  animation: string;
  delay?: string;
  scrollY: number;
  parallaxFactor: number;
  opacity?: number;
}

const PixelIcon: React.FC<PixelIconProps> = ({ children, className, animation, delay = "0s", scrollY, parallaxFactor, opacity = 1 }) => {
  // Parallax calculation
  const parallaxY = scrollY * parallaxFactor;

  return (
    <div 
      className={`absolute select-none pointer-events-none ${className}`} 
      style={{ 
        transform: `translateY(${parallaxY}px)`,
        opacity: opacity,
        imageRendering: 'pixelated',
        willChange: 'transform'
      }}
    >
      <div 
        style={{ 
          animation: `${animation} 3s infinite ease-in-out`, 
          animationDelay: delay,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const AnimatedPixelDoodles: React.FC<{ scrollY: number }> = ({ scrollY }) => {
  // Generate stable random colors from the requested palette for each part of the doodles
  const doodleColors = useMemo(() => {
    const getRandom = () => RETRO_PALETTE[Math.floor(Math.random() * RETRO_PALETTE.length)];
    return {
      debris: [...Array(16)].map(() => getRandom()),
      rocket: getRandom(),
      rocketFlame: getRandom(),
      coin: getRandom(),
      coinRim: getRandom(),
      gamepad: getRandom(),
      gamepadButtons: getRandom(),
      gamepadDpad: getRandom(),
      invader: getRandom(),
      mushroomTop: getRandom(),
      mushroomBottom: getRandom(),
      mushroomDots: getRandom(),
      tetris: getRandom(),
      ghost: getRandom(),
      ghostEyes: getRandom(),
      heart: getRandom(),
      joystickBase: getRandom(),
      joystickStick: getRandom(),
      potionLiquid: getRandom(),
      potionBottle: getRandom(),
      potionCork: getRandom(),
      shieldMain: getRandom(),
      shieldDetail: getRandom(),
      shieldHighlight: getRandom(),
    };
  }, []);

  // Background grid movement for Layer 0
  const gridStyle = {
    transform: `translateY(${scrollY * 0.02}px)`,
    backgroundSize: '32px 32px',
    backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
    willChange: 'transform'
  };

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {/* LAYER 0: PARALLAX GRID */}
      <div 
        className="absolute inset-[-100px] opacity-5 text-white pointer-events-none"
        style={gridStyle}
      />

      {/* LAYER 1: FAR FIELD DEBRIS */}
      {[...Array(16)].map((_, i) => (
        <PixelIcon 
          key={`debris-${i}`}
          className={`top-[${(i * 123) % 100}%] left-[${(i * 47) % 100}%]`}
          animation="floaty"
          delay={`${i * 0.2}s`}
          scrollY={scrollY}
          parallaxFactor={0.01 + (i % 4) * 0.005}
          opacity={0.1 + (i % 3) * 0.05}
        >
          <svg width="3" height="3" viewBox="0 0 3 3">
            <rect width="3" height="3" fill={doodleColors.debris[i]} />
          </svg>
        </PixelIcon>
      ))}

      {/* LAYER 2: MAIN ICONS (MID-GROUND) */}
      
      {/* ROCKET */}
      <PixelIcon className="top-[15%] left-[80%]" animation="rocketJitter" scrollY={scrollY} parallaxFactor={-0.08}>
        <svg width="40" height="40" viewBox="0 0 20 20">
          <path d="M9 2h2v2H9zM8 4h4v2H8zM7 6h6v8H7zM6 14h8v2H6zM5 16h2v2H5zm8 0h2v2h-2z" fill={doodleColors.rocket} />
          <path d="M9 18h2v2H9z" fill={doodleColors.rocketFlame} />
        </svg>
      </PixelIcon>

      {/* COIN */}
      <PixelIcon className="top-[25%] left-[35%]" animation="floaty" delay="0.2s" scrollY={scrollY} parallaxFactor={0.04}>
        <svg width="20" height="20" viewBox="0 0 16 16">
          <circle cx="8" cy="8" r="6" fill={doodleColors.coin} />
          <rect x="7" y="5" width="2" height="6" fill={doodleColors.coinRim} />
        </svg>
      </PixelIcon>

      {/* GAMEPAD */}
      <PixelIcon className="top-[40%] left-[8%]" animation="floaty" delay="0.5s" scrollY={scrollY} parallaxFactor={-0.05}>
        <svg width="50" height="30" viewBox="0 0 24 16">
          <rect x="2" y="4" width="20" height="10" fill={doodleColors.gamepad} />
          <rect x="4" y="8" width="4" height="2" fill={doodleColors.gamepadDpad} />
          <rect x="5" y="7" width="2" height="4" fill={doodleColors.gamepadDpad} />
          <rect x="16" y="8" width="2" height="2" fill={doodleColors.gamepadButtons} />
          <rect x="18" y="8" width="2" height="2" fill={doodleColors.gamepadButtons} />
        </svg>
      </PixelIcon>

      {/* INVADER */}
      <PixelIcon className="top-[45%] left-[85%]" animation="ghostSlide" delay="0.3s" scrollY={scrollY} parallaxFactor={0.12}>
        <svg width="40" height="30" viewBox="0 0 11 8" fill={doodleColors.invader}>
          <rect x="2" y="0" width="1" height="1" /><rect x="8" y="0" width="1" height="1" />
          <rect x="3" y="1" width="1" height="1" /><rect x="7" y="1" width="1" height="1" />
          <rect x="2" y="2" width="7" height="1" />
          <rect x="1" y="3" width="2" height="1" /><rect x="4" y="3" width="3" height="1" /><rect x="8" y="3" width="2" height="1" />
          <rect x="0" y="4" width="11" height="1" />
          <rect x="0" y="5" width="11" height="1" />
          <rect x="1" y="6" width="1" height="1" /><rect x="9" y="6" width="1" height="1" />
          <rect x="0" y="7" width="1" height="1" /><rect x="10" y="7" width="1" height="1" />
        </svg>
      </PixelIcon>

      {/* MUSHROOM */}
      <PixelIcon className="bottom-[10%] left-[15%]" animation="bounce" delay="0.5s" scrollY={scrollY} parallaxFactor={-0.03}>
        <svg width="35" height="35" viewBox="0 0 16 16">
          <rect x="3" y="1" width="10" height="8" fill={doodleColors.mushroomTop} />
          <rect x="5" y="3" width="2" height="2" fill={doodleColors.mushroomDots} />
          <rect x="10" y="4" width="2" height="2" fill={doodleColors.mushroomDots} />
          <rect x="4" y="9" width="8" height="6" fill={doodleColors.mushroomBottom} />
          <rect x="6" y="11" width="1" height="2" fill="black" />
          <rect x="9" y="11" width="1" height="2" fill="black" />
        </svg>
      </PixelIcon>

      {/* TETRIS BLOCK */}
      <PixelIcon className="top-[55%] left-[5%]" animation="floaty" delay="0.8s" scrollY={scrollY} parallaxFactor={0.07}>
        <svg width="30" height="40" viewBox="0 0 3 4">
          <rect x="0" y="0" width="1" height="3" fill={doodleColors.tetris} />
          <rect x="1" y="2" width="1" height="1" fill={doodleColors.tetris} />
        </svg>
      </PixelIcon>

      {/* GHOST */}
      <PixelIcon className="bottom-[25%] right-[10%]" animation="ghostSlide" scrollY={scrollY} parallaxFactor={0.05}>
        <svg width="35" height="35" viewBox="0 0 20 20">
          <path d="M5 4h10v12h-2v2h-2v-2h-2v2h-2v-2h-2V4z" fill={doodleColors.ghost} />
          <rect x="7" y="7" width="2" height="2" fill={doodleColors.ghostEyes} />
          <rect x="11" y="7" width="2" height="2" fill={doodleColors.ghostEyes} />
          <rect x="8" y="7" width="1" height="1" fill="black" />
          <rect x="12" y="7" width="1" height="1" fill="black" />
        </svg>
      </PixelIcon>

      {/* HEART */}
      <PixelIcon className="top-[50%] left-[25%]" animation="heartBeat" scrollY={scrollY} parallaxFactor={-0.06}>
        <svg width="25" height="25" viewBox="0 0 20 20">
          <path d="M4 6h2v2H4zM6 4h3v2H6zM9 6h2v2H9zM11 4h3v2H11zM14 6h2v2H14zM16 8v3h-2v2h-2v2h-2v2H8v-2H6v-2H4V8h2z" fill={doodleColors.heart} />
        </svg>
      </PixelIcon>

      {/* JOYSTICK */}
      <PixelIcon className="top-[65%] right-[25%]" animation="joystickWobble" delay="1s" scrollY={scrollY} parallaxFactor={0.09}>
        <svg width="35" height="35" viewBox="0 0 16 16">
          <rect x="3" y="11" width="10" height="4" fill={doodleColors.joystickBase} />
          <rect x="7" y="5" width="2" height="6" fill={doodleColors.joystickStick} />
          <rect x="6" y="1" width="4" height="4" fill={doodleColors.joystickStick} />
          <rect x="11" y="12" width="1" height="1" fill="white" opacity="0.3" />
        </svg>
      </PixelIcon>

      {/* POTION */}
      <PixelIcon className="bottom-[45%] left-[25%]" animation="potionBubble" delay="0.4s" scrollY={scrollY} parallaxFactor={-0.04}>
        <svg width="25" height="35" viewBox="0 0 10 14">
          <rect x="3" y="0" width="4" height="2" fill={doodleColors.potionCork} />
          <rect x="2" y="2" width="6" height="2" fill={doodleColors.potionBottle} />
          <rect x="1" y="4" width="8" height="10" fill={doodleColors.potionLiquid} />
          <rect x="3" y="6" width="2" height="2" fill="white" opacity="0.4" />
        </svg>
      </PixelIcon>

      {/* SHIELD */}
      <PixelIcon className="top-[75%] left-[40%]" animation="shieldShine" delay="1.2s" scrollY={scrollY} parallaxFactor={0.06}>
        <svg width="35" height="35" viewBox="0 0 16 16">
          <path d="M2 2h12v8c0 4-6 6-6 6s-6-2-6-6V2z" fill={doodleColors.shieldMain} />
          <path d="M4 4h8v6c0 3-4 4-4 4s-4-1-4-4V4z" fill={doodleColors.shieldDetail} />
          <rect x="7" y="6" width="2" height="4" fill={doodleColors.shieldHighlight} opacity="0.4" />
        </svg>
      </PixelIcon>

      <style>{`
        @keyframes rocketJitter {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(2px, -15px) rotate(2deg); }
        }
        @keyframes floaty {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-10px) rotate(2deg); }
        }
        @keyframes ghostSlide {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(-30px); }
        }
        @keyframes heartBeat {
          0%, 100% { transform: scale(1); }
          15% { transform: scale(1.3); }
          30% { transform: scale(1.1); }
          45% { transform: scale(1.4); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        @keyframes joystickWobble {
          0%, 100% { transform: rotate(-5deg); }
          50% { transform: rotate(5deg); }
        }
        @keyframes potionBubble {
          0%, 100% { transform: scale(1) translateY(0); }
          50% { transform: scale(1.1) translateY(-5px); }
        }
        @keyframes shieldShine {
          0%, 100% { opacity: 1; filter: brightness(1); }
          50% { opacity: 0.8; filter: brightness(1.3); }
        }
      `}</style>
    </div>
  );
};
