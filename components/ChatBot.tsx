
import React, { useState, useRef, useEffect } from 'react';
import { getChatbotResponse } from '../services/geminiService';
import { RetroButton } from './RetroButton';
import { soundService } from '../services/soundService';

const PoloBotSprite = ({ className = "", isTyping = false }: { className?: string, isTyping?: boolean }) => (
  <svg viewBox="0 0 24 24" className={className} style={{ imageRendering: 'pixelated' }}>
    {/* Sombras de profundidad */}
    <rect x="7" y="7" width="12" height="12" fill="#2D004D" opacity="0.3" />
    
    {/* Cuerpo Principal */}
    <rect x="6" y="6" width="12" height="12" fill="#000000" />
    <rect x="7" y="7" width="10" height="10" fill="#1A1A1A" />
    
    {/* Pantalla Facial */}
    <rect x="8" y="9" width="8" height="5" fill="#3A7FC4" />
    <rect x="9" y="10" width="6" height="3" fill="#39B6E6" />
    
    {/* Ojos - Cambian si está "pensando" */}
    {isTyping ? (
      <>
        <rect x="10" y="11" width="1" height="1" fill="white" className="animate-pulse" />
        <rect x="13" y="11" width="1" height="1" fill="white" className="animate-pulse" />
      </>
    ) : (
      <>
        <rect x="10" y="11" width="2" height="1" fill="white" />
        <rect x="13" y="11" width="2" height="1" fill="white" />
      </>
    )}

    {/* Antena */}
    <rect x="11" y="3" width="2" height="3" fill="#FF00CC" />
    <rect x="10" y="2" width="4" height="1" fill="#FF5FD2" className="animate-pulse" />
    
    {/* Orejas/Propulsores Laterales */}
    <rect x="4" y="10" width="2" height="4" fill="#C400FF" />
    <rect x="18" y="10" width="2" height="4" fill="#C400FF" />
    
    {/* Propulsor Inferior (Animación steps para efecto 16-bit) */}
    <g className="animate-[thruster_0.3s_infinite_steps(2)]">
      <rect x="10" y="18" width="4" height="2" fill="#FF00CC" />
      <rect x="11" y="20" width="2" height="2" fill="#00C8FF" />
    </g>

    {/* Brillo de metal */}
    <rect x="7" y="7" width="1" height="1" fill="white" opacity="0.4" />
  </svg>
);

export const ChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleOpen = () => {
    soundService.play('transition');
    setIsOpen(true);
  };

  const handleClose = () => {
    soundService.play('click');
    setIsOpen(false);
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    soundService.play('msgSend');
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);
    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));
    const response = await getChatbotResponse(userMsg, history);
    soundService.play('msgReceive');
    setMessages(prev => [...prev, { role: 'model', text: response }]);
    setIsTyping(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[2000] font-mono">
      {!isOpen && (
        <div className="relative group">
          {/* Sombra proyectada pixelada */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-12 h-3 bg-black/40 blur-md rounded-full animate-[shadowPulse_4s_infinite]"></div>
          
          <button 
            onClick={handleOpen}
            className="w-20 h-20 flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95"
          >
            <div className="relative w-full h-full flex items-center justify-center animate-[float_4s_infinite_ease-in-out]">
              <PoloBotSprite className="w-16 h-16 drop-shadow-[0_0_12px_#FF00CC]" isTyping={false} />
              <div className="absolute -top-1 -right-1 bg-[#FF00CC] border-2 border-white px-1.5 py-0.5 shadow-[4px_4px_0_#000]">
                <span className="pixel-text text-[8px] text-white font-bold">HELP</span>
              </div>
            </div>
          </button>
        </div>
      )}

      {isOpen && (
        <div className="w-[340px] md:w-[420px] h-[540px] bg-black border-4 border-[#FF00CC] flex flex-col shadow-[12px_12px_0_rgba(0,0,0,1)] animate-[pixelPop_0.2s_ease-out] relative">
          {/* Efecto de Scanlines interno */}
          <div className="absolute inset-0 pointer-events-none opacity-5 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.5)_50%)] bg-[size:100%_4px] z-0"></div>

          {/* Header de Consola */}
          <div className="bg-[#FF00CC] p-3 flex justify-between items-center border-b-4 border-[#C400FF] relative z-10 shadow-[0_4px_0_#2D004D]">
            <div className="flex items-center gap-3">
              <PoloBotSprite className="w-8 h-8" isTyping={isTyping} />
              <div className="flex flex-col">
                <span className="pixel-text text-white text-[10px] leading-tight">POLOBOT v2.1</span>
                <span className="pixel-text text-black/60 text-[6px] uppercase">Neural Network Online</span>
              </div>
            </div>
            <button onClick={handleClose} className="text-white hover:text-black transition-colors p-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Área de Mensajes */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 bg-[#0a0a0a] relative z-10 scrollbar-thin scrollbar-thumb-[#FF00CC]">
            {messages.length === 0 && (
              <div className="bg-zinc-900/80 p-4 border-l-4 border-[#00C8FF] animate-[slideIn_0.4s_steps(5)]">
                <p className="pixel-text text-[8px] text-[#00C8FF] leading-relaxed italic">
                  [SISTEMA LISTO]<br/>
                  BIENVENIDO, JUGADOR. INICIANDO COMUNICACIÓN ENCRIPTADA... ¿QUÉ DATA NECESITÁS?
                </p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-[messageAppear_0.3s_ease-out]`}>
                <div className={`max-w-[85%] p-3 border-4 ${
                  m.role === 'user' 
                  ? 'bg-[#3A7FC4] border-[#245A8F] text-white shadow-[6px_6px_0_#000]' 
                  : 'bg-zinc-900 border-zinc-700 text-white shadow-[6px_6px_0_#000]'
                }`}>
                  <p className="font-mono text-xs leading-relaxed tracking-wide">{m.text}</p>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex items-center gap-3 text-[#00C8FF] text-[8px] pixel-text animate-pulse">
                <div className="w-2 h-2 bg-[#00C8FF]"></div>
                <span>PROCESANDO RESPUESTA...</span>
              </div>
            )}
          </div>

          {/* Input Terminal */}
          <div className="p-4 bg-zinc-900 border-t-4 border-zinc-800 flex flex-col gap-3 relative z-10">
            <div className="flex gap-2">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="INGRESAR COMANDO..."
                className="flex-1 bg-black border-4 border-zinc-700 p-3 text-[#00C8FF] outline-none focus:border-[#FF00CC] font-mono text-xs uppercase placeholder:opacity-30"
              />
              <RetroButton variant="primary" onClick={handleSend} className="!px-6 !py-1 !text-[10px]">
                EXE
              </RetroButton>
            </div>
            <div className="flex justify-between items-center opacity-40">
               <span className="pixel-text text-[6px] text-white tracking-widest">IA_CORE_v2.1_STABLE</span>
               <div className="flex gap-1">
                 <div className="w-1.5 h-1.5 bg-green-500 animate-ping"></div>
                 <div className="w-1.5 h-1.5 bg-blue-500"></div>
               </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes thruster {
          0%, 100% { transform: translateY(0) scaleY(1); opacity: 1; }
          50% { transform: translateY(2px) scaleY(1.3); opacity: 0.8; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        @keyframes shadowPulse {
          0%, 100% { transform: translateX(-50%) scaleX(1); opacity: 0.4; }
          50% { transform: translateX(-50%) scaleX(0.7); opacity: 0.2; }
        }
        @keyframes pixelPop {
          0% { transform: scale(0.8); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes messageAppear {
          0% { transform: translateY(10px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes slideIn {
          0% { transform: translateX(-10px); opacity: 0; }
          100% { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};
