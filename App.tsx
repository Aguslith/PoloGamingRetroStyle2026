
import React, { useState, useEffect } from 'react';
import { AppSection, NewsItem, EventItem } from './types';
import { RetroButton } from './components/RetroButton';
import { ChatBot } from './components/ChatBot';
import { InteractiveHero } from './components/InteractiveHero';
import { CreationModal } from './components/CreationModal';
import { AnimatedPixelDoodles } from './components/AnimatedPixelDoodles';
import { BootScreen } from './components/BootScreen';
import { GameOverScreen } from './components/GameOverScreen';
import { ConsolaPG } from './components/ConsolaPG';
import { soundService } from './services/soundService';
import { fetchExternalNews } from './services/newsService';
import { api } from './services/api';

type View = 'inicio' | 'noticias' | 'eventos';

const NEON_PALETTE = [
  '#FF00CC', // Fuchsia
  '#00C8FF', // Electric Blue
  '#32D2FF', // Light Blue
  '#1A7CFF', // Blue
  '#FF5FD2', // Pink
  '#F2F2F2'  // White
];

// Pixel Decorator para las noticias
const NewsIcon = ({ type }: { type: string }) => {
  const isVandal = type.includes('Vandal');
  const is3DJ = type.includes('3DJ');
  const isTN = type.includes('TN');
  const isLevelUp = type.includes('LevelUp');
  
  return (
    <div className="w-12 h-12 flex-shrink-0 relative overflow-hidden bg-zinc-900 border-2 border-zinc-700 flex items-center justify-center">
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle,white_1px,transparent_1px)] bg-[size:4px_4px]"></div>
      {isVandal ? (
        <div className="w-6 h-6 bg-[#FF00CC] shadow-[0_0_10px_#FF00CC] animate-pulse"></div>
      ) : is3DJ ? (
        <div className="w-6 h-6 bg-[#00C8FF] shadow-[0_0_10px_#00C8FF] rotate-45"></div>
      ) : isTN ? (
        <div className="w-6 h-6 bg-white shadow-[0_0_10px_#FFFFFF] rounded-full"></div>
      ) : isLevelUp ? (
        <div className="w-6 h-6 bg-[#1A7CFF] shadow-[0_0_10px_#1A7CFF] -rotate-12"></div>
      ) : (
        <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[20px] border-b-[#FF5FD2] shadow-[0_5px_10px_rgba(255,95,210,0.5)]"></div>
      )}
    </div>
  );
};

// Pixel Icon Components
const InstagramIcon = () => (
  <svg viewBox="0 0 20 20" className="w-8 h-8">
    <path d="M4 2h12v1H4V2zm-1 1h1v14H3V3zm1 14h12v1H4v-1zm12-14h1v14h-1V3z" fill="#FF00CC" />
    <rect x="4" y="3" width="12" height="14" fill="#2D004D" />
    <rect x="6" y="6" width="8" height="8" fill="white" />
    <rect x="7" y="7" width="6" height="6" fill="#FF00CC" />
    <rect x="9" y="9" width="2" height="2" fill="white" />
    <rect x="14" y="4" width="2" height="2" fill="#00C8FF" />
  </svg>
);

const XIcon = () => (
  <svg viewBox="0 0 20 20" className="w-8 h-8">
    <rect x="2" y="2" width="16" height="16" fill="black" />
    <path d="M4 4l5 6-5 6h2l4-5 4 5h2l-5-6 5-6h-2l-4 5-4-5H4z" fill="white" />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 20 20" className="w-8 h-8">
    <rect x="2" y="2" width="16" height="16" fill="#1A7CFF" />
    <path d="M12 18V11H14.5L15 8.5H12V7C12 6.5 12.2 6 13 6H15V3.5C15 3.5 14.2 3.3 13.5 3.3C11.5 3.3 10 4.5 10 7V8.5H8V11H10V18H12Z" fill="white" />
  </svg>
);

const GamepadIcon = () => (
  <svg viewBox="0 0 20 20" className="w-8 h-8" style={{ imageRendering: 'pixelated' }}>
    <rect x="2" y="6" width="16" height="8" fill="#4A4A4A" />
    <rect x="3" y="5" width="14" height="1" fill="#4A4A4A" />
    <rect x="4" y="9" width="3" height="2" fill="#000000" />
    <rect x="13" y="8" width="2" height="2" fill="#FF00CC" />
    <rect x="15" y="10" width="2" height="2" fill="#FF00CC" />
    <rect x="8" y="11" width="2" height="1" fill="#00C8FF" />
  </svg>
);

const PoloPixelLogo = ({ size = "small", onClick }: { size?: "small" | "large", onClick?: () => void }) => {
  const s = size === "small" ? "w-10 h-10" : "w-20 h-20";
  return (
    <div 
      onClick={onClick}
      className={`${s} relative flex items-center justify-center transition-transform group-hover:scale-110 active:scale-95 cursor-pointer`}
    >
      <svg viewBox="0 0 24 24" className="w-full h-full drop-shadow-[0_0_8px_rgba(255,0,204,0.8)] group-hover:drop-shadow-[0_0_12px_rgba(255,0,204,1)] transition-all" style={{ imageRendering: 'pixelated' }}>
        <rect x="2" y="2" width="7" height="7" fill="#FF00CC" />
        <rect x="14" y="2" width="8" height="8" fill="#00C8FF" />
        <rect x="12" y="14" width="8" height="8" fill="#FF5FD2" />
        <rect x="9" y="4" width="5" height="2" fill="#F2F2F2" />
        <rect x="17" y="10" width="2" height="4" fill="#FF00CC" />
        <rect x="8" y="8" width="2" height="2" fill="#32D2FF" />
        <rect x="10" y="10" width="2" height="2" fill="#1A7CFF" />
      </svg>
    </div>
  );
};

const App: React.FC = () => {
  const [view, setView] = useState<View>('inicio');
  const [news, setNews] = useState<NewsItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [modalType, setModalType] = useState<'news' | 'event' | null>(null);
  const [isBooting, setIsBooting] = useState(true);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isConsolaOpen, setIsConsolaOpen] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [isSyncingNews, setIsSyncingNews] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  
  const handleLogoClick = () => {
    const newCount = logoClicks + 1;
    setLogoClicks(newCount);
    soundService.play('beep');
    
    if (newCount >= 7) {
      setIsGameOver(true);
      setLogoClicks(0);
    }
  };

  const restartApp = () => {
    setIsGameOver(false);
    setIsBooting(true);
  };

  const handleViewChange = (newView: View) => {
    if (newView !== view) {
      soundService.play('transition');
      setView(newView);
    } else {
      soundService.play('click');
    }
  };

  const openModal = (type: 'news' | 'event') => {
    soundService.play('modalOpen');
    setModalType(type);
  };

  const closeModal = () => {
    soundService.play('modalClose');
    setModalType(null);
  };

  const handleSyncNews = async () => {
    setIsSyncingNews(true);
    soundService.play('transition');
    
    const tickInterval = setInterval(() => {
      soundService.play('loadTick');
    }, 200);

    const externalNews = await fetchExternalNews();
    
    clearInterval(tickInterval);
    setIsSyncingNews(false);
    
    if (externalNews.length > 0) {
      soundService.play('msgReceive');
      
      // Save new external news to DB
      for (const item of externalNews) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id, ...data } = item;
        await api.news.create(data);
      }
      
      const updatedNews = await api.news.getAll();
      setNews(updatedNews);
    }
  };

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const newsData = await api.news.getAll();
        if (newsData.length > 0) {
          setNews(newsData);
        } else {
          const initialNews: NewsItem[] = [
            { id: '1', title: "SISTEMA DE NOTICIAS ONLINE", tag: "POLO-MSG", date: "ONLINE", content: "Sincronizá para recibir las últimas novedades del mundo gaming de Vandal, 3DJuegos, Extragamers, TN y LevelUp." },
          ];
          setNews(initialNews);
        }

        const eventsData = await api.events.getAll();
        if (eventsData.length > 0) {
          setEvents(eventsData);
        } else {
          const initialEvents: EventItem[] = [
            { id: '1', name: "ARENA FUCSIA SUPREMA", status: 'VIVO', location: "POLO HUB", date: "HOY" },
            { id: '2', name: "GAME JAM NOCTURNA", status: 'PRONTO', location: "ONLINE", date: "PROX. SEMANA" }
          ];
          setEvents(initialEvents);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const saveNews = async (item: NewsItem) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...data } = item;
    const newItem = await api.news.create(data);
    setNews([newItem, ...news]);
    closeModal();
  };

  const saveEvent = async (item: EventItem) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...data } = item;
    const newItem = await api.events.create(data);
    setEvents([newItem, ...events]);
    closeModal();
  };

  const deleteNews = async (id: string) => {
    soundService.play('click');
    setNews(news.filter(n => n.id !== id));
    await api.news.delete(id);
  };

  const deleteEvent = async (id: string) => {
    soundService.play('click');
    setEvents(events.filter(e => e.id !== id));
    await api.events.delete(id);
  };

  const triggerHeroBurst = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    window.dispatchEvent(new CustomEvent('pixel-burst', { detail: { x, y } }));
    soundService.play('transition');
  };

  if (isGameOver) return <GameOverScreen onRestart={restartApp} onLobby={() => { setIsGameOver(false); setView('inicio'); }} />;
  if (isBooting) return <BootScreen onComplete={() => setIsBooting(false)} />;

  return (
    <div className="min-h-screen flex flex-col selection:bg-[#FF00CC] selection:text-white">
      <nav className="fixed top-0 w-full z-[100] bg-black/90 border-b-4 border-[#FF00CC] backdrop-blur-md shadow-[0_4px_20px_rgba(255,0,204,0.4)]">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 group cursor-pointer" onClick={() => handleViewChange('inicio')}>
            <PoloPixelLogo onClick={handleLogoClick} />
            <div className="flex flex-col">
              <h1 className="pixel-text text-white text-[10px] md:text-sm tracking-widest hidden sm:block uppercase transition-colors group-hover:text-[#FF00CC]">
                POLO GAMING
              </h1>
              <span className="pixel-text text-[6px] text-zinc-500 hidden sm:block uppercase">Secretaría de Ciencia y Tecnología</span>
            </div>
          </div>

          <div className="flex items-center bg-zinc-900/80 border-2 border-zinc-700 px-6 py-2 gap-4 md:gap-8 shadow-[4px_4px_0_rgba(0,200,255,0.2)]">
            {['inicio', 'noticias', 'eventos'].map((v) => (
              <button 
                key={v}
                onClick={() => handleViewChange(v as View)} 
                className={`text-[10px] pixel-text uppercase transition-all duration-300 hover:scale-110 ${view === v ? 'text-[#00C8FF] drop-shadow-[0_0_8px_#00C8FF]' : 'text-zinc-500 hover:text-white'}`}
              >
                {v}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <RetroButton variant="accent" className="!text-[8px] !px-4" onClick={() => window.open('https://discord.com', '_blank')}>
              DISCORD
            </RetroButton>
          </div>
        </div>
      </nav>

      <main className="flex-1 mt-20 relative">
        {view === 'inicio' && (
          <section className="relative min-h-[calc(100vh-80px)] flex flex-col items-center justify-center text-center p-6 overflow-hidden">
            <InteractiveHero />
            <div className="relative z-10 flex flex-col items-center max-w-7xl w-full">
              <div className="mb-8 p-4 bg-gradient-to-r from-transparent via-[#FF00CC]/10 to-transparent w-full">
                 <h2 
                  onClick={triggerHeroBurst}
                  className="polo-logo-text pixel-text text-5xl md:text-9xl animate-[bounce_6s_infinite] cursor-pointer select-none active:scale-95 transition-transform"
                >
                  POLO GAMING
                </h2>
              </div>
              
              <div className="bg-black/80 neon-border-blue p-8 md:p-12 backdrop-blur-xl relative overflow-hidden max-w-3xl">
                <div className="absolute top-0 left-0 w-full h-1 bg-[#00C8FF]/40 animate-[scanline_3s_linear_infinite]"></div>
                <p className="pixel-text text-sm md:text-xl text-[#00C8FF] leading-relaxed uppercase tracking-widest drop-shadow-[0_0_5px_rgba(0,200,255,0.5)]">
                  Para aquellos que se atreven a desafiar la jugabilidad avanzada.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-8 mt-16">
                <RetroButton onClick={() => handleViewChange('noticias')}>CARGAR LOGS</RetroButton>
                <RetroButton variant="accent" onClick={() => handleViewChange('eventos')}>INICIAR QUESTS</RetroButton>
              </div>
            </div>
          </section>
        )}

        {view === 'noticias' && (
          <section className="min-h-screen py-24 px-6 relative">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-16 border-l-8 border-[#FF00CC] pl-8">
                <div>
                  <h3 className="pixel-text text-4xl text-[#FF00CC] mb-2 uppercase drop-shadow-[0_0_10px_#FF00CC]">SISTEMA DE LOGS</h3>
                  <p className="font-mono text-zinc-500 uppercase tracking-widest text-xs">Vandal • 3DJ • Extragamers • TN • LevelUp</p>
                </div>
                <div className="flex gap-4">
                  <RetroButton 
                    variant="secondary" 
                    onClick={handleSyncNews} 
                    className={`${isSyncingNews ? 'animate-pulse opacity-50' : ''}`}
                  >
                    {isSyncingNews ? 'CARGANDO...' : 'SINC. FEED'}
                  </RetroButton>
                </div>
              </div>

              {isSyncingNews && (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <div className="w-full max-w-md h-4 bg-zinc-900 border-2 border-[#39B6E6] relative overflow-hidden">
                    <div className="h-full bg-[#39B6E6] animate-[bootProgress_5s_linear_forwards]"></div>
                  </div>
                  <p className="pixel-text text-[#39B6E6] text-[10px] animate-pulse">ESCANEO DE RED EN PROGRESO (5 FUENTES ACTIVAS)...</p>
                </div>
              )}

              <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 transition-opacity duration-500 ${isSyncingNews ? 'opacity-30' : 'opacity-100'}`}>
                {news.map((item, idx) => (
                  <article key={item.id} className="group flex flex-col bg-zinc-900 border-4 border-zinc-800 hover:border-[#00C8FF] transition-all relative overflow-hidden shadow-[10px_10px_0_rgba(0,0,0,1)]">
                    {/* Header Estético */}
                    <div className="bg-zinc-800 p-2 flex justify-between items-center border-b-4 border-zinc-700">
                      <div className="flex items-center gap-2">
                         <div className="w-2 h-2 bg-green-500 animate-pulse"></div>
                         <span className="pixel-text text-[6px] text-zinc-400 uppercase">SYS_LOG_0{idx + 1}</span>
                      </div>
                      <span className="pixel-text text-[6px] text-zinc-500 uppercase">{item.date}</span>
                    </div>

                    <div className="p-6 flex flex-col gap-4">
                      <div className="flex gap-4 items-start">
                        <NewsIcon type={item.tag} />
                        <div className="flex flex-col gap-1">
                          <span className={`pixel-text text-[8px] uppercase ${
                            item.tag.includes('Vandal') ? 'text-[#FF00CC]' : 
                            item.tag.includes('3DJ') ? 'text-[#00C8FF]' : 
                            item.tag.includes('TN') ? 'text-white' : 
                            item.tag.includes('LevelUp') ? 'text-[#1A7CFF]' : 
                            'text-[#FF5FD2]'
                          }`}>
                            [{item.tag}]
                          </span>
                          <h4 className="pixel-text text-[10px] md:text-xs font-bold text-white uppercase leading-relaxed line-clamp-3 group-hover:text-[#00C8FF] transition-colors">
                            {item.title}
                          </h4>
                        </div>
                      </div>

                      <div className="bg-black/50 p-4 border-l-4 border-zinc-700">
                        <p className="text-zinc-400 font-mono text-xs leading-relaxed italic">
                          "{item.content}"
                        </p>
                      </div>

                      <div className="mt-4 pt-4 border-t-2 border-zinc-800 flex justify-between items-center">
                        {item.sourceUrl ? (
                          <a 
                            href={item.sourceUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 bg-[#00C8FF]/10 hover:bg-[#00C8FF] border-2 border-[#00C8FF] px-4 py-2 pixel-text text-[8px] text-[#00C8FF] hover:text-black uppercase transition-all"
                            onClick={() => soundService.play('click')}
                          >
                            <span>ACCEDER DATA</span>
                            <span className="animate-pulse">▶</span>
                          </a>
                        ) : (
                          <span className="pixel-text text-[7px] text-zinc-600 uppercase italic">REGISTRO MANUAL</span>
                        )}
                        <button onClick={() => deleteNews(item.id)} className="text-zinc-700 hover:text-red-500 pixel-text text-[8px] uppercase p-2">BORRAR</button>
                      </div>
                    </div>
                    {/* Scanlines Effect */}
                    <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.5)_50%)] bg-[size:100%_4px]"></div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {view === 'eventos' && (
          <section className="min-h-screen py-24 px-6">
            <div className="max-w-5xl mx-auto">
              {isLoadingEvents ? (
                <div className="flex flex-col items-center justify-center py-40 gap-12">
                  <div className="w-24 h-24 border-8 border-zinc-900 border-t-[#00C8FF] rounded-full animate-spin shadow-[0_0_15px_#00C8FF]"></div>
                  <h3 className="pixel-text text-xl text-[#00C8FF] animate-pulse">ESCANEANDO QUESTS...</h3>
                </div>
              ) : (
                <>
                  <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-16 border-r-8 border-[#00C8FF] pr-8 text-right">
                    <RetroButton variant="accent" onClick={() => openModal('event')}>+ CREAR QUEST</RetroButton>
                    <div>
                      <h3 className="pixel-text text-4xl text-[#00C8FF] mb-2 uppercase drop-shadow-[0_0_10px_#00C8FF]">MISIONES</h3>
                      <p className="font-mono text-zinc-500 uppercase tracking-widest text-xs">Eventos y Torneos</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-8">
                    {events.map(ev => (
                      <div key={ev.id} className="group bg-black border-4 border-zinc-800 hover:border-[#00C8FF] p-8 flex flex-col md:flex-row justify-between items-center gap-10 transition-all shadow-[10px_10px_0_rgba(255,0,204,0.05)]">
                        <div className="flex-1">
                          <h4 className="pixel-text text-lg mb-4 text-white uppercase group-hover:text-[#00C8FF] transition-colors">{ev.name}</h4>
                          <div className="flex flex-wrap gap-8 text-[10px] font-mono text-zinc-500 uppercase">
                            <span className="bg-zinc-900 px-3 py-1 border border-zinc-800">📍 {ev.location}</span>
                            <span className="bg-zinc-900 px-3 py-1 border border-zinc-800">📅 {ev.date}</span>
                            <span className={`px-3 py-1 ${ev.status === 'VIVO' ? 'text-green-500 border border-green-900 shadow-[0_0_10px_rgba(34,197,94,0.3)]' : 'text-zinc-600 border border-zinc-800'}`}>{ev.status}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <RetroButton variant={ev.status === 'VIVO' ? 'primary' : 'secondary'} className="!px-6 !py-2">UNIRSE</RetroButton>
                          <button onClick={() => deleteEvent(ev.id)} className="text-zinc-800 hover:text-red-600 pixel-text text-[8px] uppercase">X</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="relative bg-black text-white py-24 border-t-8 border-[#FF00CC] overflow-hidden">
        <AnimatedPixelDoodles scrollY={scrollY} />
        <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col gap-16">
          <div className="flex flex-col md:flex-row justify-between items-center gap-12">
            <div className="flex flex-col items-center md:items-start gap-6 max-w-sm">
              <div 
                className="flex items-center gap-4 group cursor-pointer"
                onMouseEnter={() => soundService.play('beep')}
              >
                <PoloPixelLogo />
                <div>
                  <h5 className="pixel-text text-[#FF00CC] text-xl tracking-[4px] drop-shadow-[0_0_10px_#FF00CC] group-hover:animate-[subtleFlicker_0.5s_infinite] transition-all">
                    POLO GAMING
                  </h5>
                  <p className="pixel-text text-[8px] text-zinc-500 uppercase group-hover:text-zinc-300 transition-colors">
                    Secretaría de Ciencia y Tecnología
                  </p>
                </div>
              </div>
              <p className="font-mono text-xs text-zinc-500 leading-relaxed text-center md:text-left italic">
                Potenciando la industria del conocimiento en La Rioja. Estética Gaming de alto rendimiento.
              </p>
            </div>
            
            <div className="flex flex-col items-center md:items-end gap-8">
              <div className="grid grid-cols-4 gap-4">
                <button onMouseEnter={() => soundService.play('beep')} onClick={() => window.open('https://instagram.com', '_blank')} className="w-12 h-12 border-4 border-zinc-800 bg-black flex items-center justify-center transition-all hover:border-[#FF00CC] hover:scale-110 shadow-[4px_4px_0_rgba(0,0,0,1)]">
                  <InstagramIcon />
                </button>
                <button onMouseEnter={() => soundService.play('beep')} onClick={() => window.open('https://x.com', '_blank')} className="w-12 h-12 border-4 border-zinc-800 bg-black flex items-center justify-center transition-all hover:border-white hover:scale-110 shadow-[4px_4px_0_rgba(0,0,0,1)]">
                  <XIcon />
                </button>
                <button onMouseEnter={() => soundService.play('beep')} onClick={() => window.open('https://facebook.com', '_blank')} className="w-12 h-12 border-4 border-zinc-800 bg-black flex items-center justify-center transition-all hover:border-[#1A7CFF] hover:scale-110 shadow-[4px_4px_0_rgba(0,0,0,1)]">
                  <FacebookIcon />
                </button>
                <button onMouseEnter={() => soundService.play('beep')} onClick={() => { setIsConsolaOpen(true); soundService.play('modalOpen'); }} className="w-12 h-12 border-4 border-zinc-800 bg-black flex items-center justify-center transition-all hover:border-[#00C8FF] hover:scale-110 shadow-[4px_4px_0_rgba(0,0,0,1)]">
                  <GamepadIcon />
                </button>
              </div>

              <div className="flex flex-wrap justify-center md:justify-end gap-4">
                <RetroButton variant="discord" className="!px-6 !py-2 !text-[9px]" onClick={() => window.open('https://discord.com', '_blank')}>DISCORD</RetroButton>
                <RetroButton className="!px-6 !py-2 !text-[9px]" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>VOLVER ↑</RetroButton>
              </div>
            </div>
          </div>

          <div className="w-full text-center">
            <p className="pixel-text text-[10px] text-[#FF00CC] uppercase drop-shadow-[0_0_5px_#FF00CC]">
              © 2024 • BRANDED BY AH • PIXEL PERFECT UI
            </p>
          </div>
        </div>
      </footer>

      {modalType && <CreationModal type={modalType} onClose={closeModal} onSave={modalType === 'news' ? saveNews : saveEvent} />}
      {isConsolaOpen && <ConsolaPG onClose={() => setIsConsolaOpen(false)} />}
      <ChatBot />

      <style>{`
        @keyframes subtleFlicker {
          0%, 100% { opacity: 1; transform: scale(1); filter: brightness(1); }
          50% { opacity: 0.85; transform: scale(1.02); filter: brightness(1.2) contrast(1.1); }
          25%, 75% { opacity: 0.95; transform: scale(1.01); filter: brightness(1.1); }
        }
        @keyframes bootProgress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default App;
