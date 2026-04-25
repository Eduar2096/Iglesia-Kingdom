import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Props {
  isAuthenticated?: boolean;
  userEmail?: string | null;
  userRole?: string | null;
  onLogout?: () => void;
}

export default function Home({ isAuthenticated, userEmail, userRole, onLogout }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    navigate(path);
    setMenuOpen(false);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0A0A0A] text-gray-100 font-sans">
      {/* Fondo radiante expansivo */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute left-1/2 top-[28%] h-[24rem] w-[24rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,_rgba(201,169,77,0.24)_0%,_rgba(201,169,77,0.09)_35%,_rgba(10,10,10,0)_72%)] blur-2xl radiant-expand" />
        <div className="absolute left-1/2 top-[28%] h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,_rgba(201,169,77,0.12)_0%,_rgba(201,169,77,0.05)_40%,_rgba(10,10,10,0)_75%)] blur-3xl radiant-expand-delayed" />
        <div className="absolute left-1/2 top-[28%] h-[44rem] w-[44rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,_rgba(255,255,255,0.04)_0%,_rgba(10,10,10,0)_70%)] blur-3xl radiant-expand-slow" />
      </div>

      <div className="relative z-10">
      {/* Navbar Premium */}
      <nav className="sticky top-0 z-50 bg-black/65 backdrop-blur-2xl border-b border-white/10">
        <div className="flex items-center justify-between px-6 py-4 max-w-full">

          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-all duration-300" onClick={() => handleNavigate('/')}>
            <img src="/logo.png" alt="Iglesia Kingdom Logo" className="w-10 h-10 object-contain" />
            <span className="text-lg font-bold tracking-[0.18em] text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-amber-400">
              KINGDOM
            </span>
          </div>

          {/* Links escritorio */}
          <div className="hidden md:flex items-center gap-10 text-sm uppercase tracking-[0.16em] text-gray-400">
            <button onClick={() => handleNavigate('/')} className="text-[#C9A94D] font-semibold pb-2 border-b-2 border-[#C9A94D] transition-all">Inicio</button>
            <button onClick={() => handleNavigate('/ensenanzas')} className="hover:text-[#C9A94D] transition-colors duration-200">Enseñanzas</button>
            <button onClick={() => handleNavigate('/oracion')} className="hover:text-[#C9A94D] transition-colors duration-200">Oración</button>
            <button onClick={() => handleNavigate('/eventos')} className="hover:text-[#C9A94D] transition-colors duration-200">Eventos</button>
            {isAuthenticated ? (
              <div className="flex items-center gap-6 pl-10 border-l border-zinc-800">
                <button onClick={() => handleNavigate('/perfil')} className="flex items-center gap-2 text-[#C9A94D] font-semibold hover:text-[#D4B35F] transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="text-xs">{userEmail?.split('@')[0]}</span>
                  {userRole === 'admin'   && <span className="text-[10px] bg-red-600/80 text-white px-2 py-0.5 rounded font-bold">Admin</span>}
                  {userRole === 'pastor'  && <span className="text-[10px] bg-[#C9A94D]/80 text-black px-2 py-0.5 rounded font-bold">Pastor</span>}
                  {userRole === 'lider'   && <span className="text-[10px] bg-blue-600/80 text-white px-2 py-0.5 rounded font-bold">Líder</span>}
                  {userRole === 'miembro' && <span className="text-[10px] bg-zinc-700 text-zinc-300 px-2 py-0.5 rounded font-bold">Miembro</span>}
                </button>
                {userRole === 'pastor' && (
                  <button onClick={() => handleNavigate('/pastor')} className="text-[#C9A94D] font-semibold hover:text-[#D4B35F] transition-colors">Panel Pastor</button>
                )}
                {(userRole === 'admin' || userRole === 'lider') && (
                  <button onClick={() => handleNavigate('/admin')} className="hover:text-[#C9A94D] transition-colors duration-200">Panel Admin</button>
                )}
                <button onClick={onLogout} className="text-xs text-zinc-500 hover:text-red-400 transition-colors uppercase tracking-widest font-semibold">
                  Salir
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4 pl-10 border-l border-zinc-800">
                <button onClick={() => handleNavigate('/login')} className="hover:text-[#C9A94D] transition-colors duration-200">Inicio Sesión</button>
                <button onClick={() => handleNavigate('/registro')} className="px-4 py-2 bg-[#C9A94D] text-black font-semibold rounded-lg text-xs hover:bg-[#D4B35F] hover:scale-105 transition-all duration-300 shadow-[0_0_18px_rgba(201,169,77,0.28)]">Registro</button>
              </div>
            )}
          </div>

          {/* Botón hamburguesa (móvil) */}
          <button
            className="md:hidden text-[#C9A94D] p-2 hover:opacity-80 transition-opacity"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menú"
          >
            {menuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            )}
          </button>
        </div>

        {/* Menú móvil desplegable */}
        {menuOpen && (
          <div className="md:hidden border-t border-white/10 bg-black/95 px-6 py-4 flex flex-col gap-3 text-sm uppercase tracking-[0.16em] text-gray-400">
            <button onClick={() => handleNavigate('/')} className="text-[#C9A94D] font-semibold text-left hover:opacity-80">
              Inicio
            </button>
            <button onClick={() => handleNavigate('/ensenanzas')} className="hover:text-[#C9A94D] transition-colors text-left">
              Enseñanzas
            </button>
            <button onClick={() => handleNavigate('/oracion')} className="hover:text-[#C9A94D] transition-colors text-left">
              Oración
            </button>
            <button onClick={() => handleNavigate('/eventos')} className="hover:text-[#C9A94D] transition-colors text-left">
              Eventos
            </button>
            {isAuthenticated ? (
              <>
                <button onClick={() => handleNavigate('/perfil')} className="flex items-center gap-2 text-[#C9A94D] font-semibold hover:opacity-80 text-left">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>Mi Cuenta</span>
                </button>
                {userRole === 'pastor' && (
                  <button onClick={() => handleNavigate('/pastor')} className="text-[#C9A94D] font-semibold hover:opacity-80 text-left">
                    Panel Pastor
                  </button>
                )}
                {(userRole === 'admin' || userRole === 'lider') && (
                  <>
                    <button onClick={() => handleNavigate('/admin')} className="hover:text-[#C9A94D] transition-colors text-left">
                      Panel Admin
                    </button>
                    <button onClick={() => handleNavigate('/miembros')} className="hover:text-[#C9A94D] transition-colors text-left">
                      Lista Miembros
                    </button>
                  </>
                )}
                <button onClick={() => { if (onLogout) onLogout(); setMenuOpen(false); }} className="text-red-400 hover:text-red-300 transition-colors text-left font-semibold">
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <>
                <button onClick={() => handleNavigate('/login')} className="text-[#C9A94D] font-semibold text-left">
                  Inicio Sesión
                </button>
                <button onClick={() => handleNavigate('/registro')} className="text-white font-semibold text-left hover:text-[#C9A94D]">
                  Registrarse
                </button>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Hero Section Mejorado */}
      <header className="relative flex flex-col items-center justify-center text-center px-4 py-32 md:py-48 bg-transparent">
        <h1 className="relative z-10 text-5xl md:text-7xl font-extrabold tracking-[0.04em] mb-6 leading-tight">
          <span className="block text-white">Bienvenidos a</span>
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-yellow-500 mt-3 text-6xl md:text-8xl">
            Iglesia Kingdom
          </span>
        </h1>
        <p className="relative z-10 max-w-2xl text-lg md:text-xl text-gray-400 mb-12 leading-relaxed">
          Un lugar para conectar con Dios, crecer en comunidad e impactar el mundo.
        </p>
        <button className="relative z-10 px-8 py-3.5 bg-[#C9A94D] text-black font-bold uppercase tracking-[0.18em] text-sm rounded-lg hover:bg-[#D4B35F] hover:scale-105 transition-all duration-300 shadow-[0_0_24px_rgba(201,169,77,0.33)]">
          Planifica tu visita
        </button>
      </header>

      {/* Welcome Section */}
      <section className="px-6 py-24 bg-transparent">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
          <h2 className="text-3xl md:text-5xl font-bold tracking-[0.06em] text-white mb-8 border-b-2 border-[#C9A94D] pb-4 inline-block">
            Nuestra Casa es tu Casa
          </h2>
          <p className="text-gray-300 text-base md:text-lg leading-loose mb-12">
            En Iglesia Kingdom creemos en el poder transformador de la fe. Somos una comunidad vibrante donde 
            cada persona cuenta y donde buscamos establecer el Reino de Dios en la tierra. 
            Te invitamos a ser parte de nuestras unidades, actividades y a vivir una experiencia real 
            con el Espíritu Santo.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full mt-8">
            <div className="p-8 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-[#C9A94D]/55 hover:scale-[1.02] hover:shadow-[0_0_24px_rgba(201,169,77,0.16)] transition-all duration-300">
              <h3 className="text-[#C9A94D] font-bold text-xl mb-4">Adoración</h3>
              <p className="text-sm text-gray-400">Momentos profundos de alabanza y conexión espiritual cada domingo.</p>
            </div>
            <div className="p-8 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-[#C9A94D]/55 hover:scale-[1.02] hover:shadow-[0_0_24px_rgba(201,169,77,0.16)] transition-all duration-300">
              <h3 className="text-[#C9A94D] font-bold text-xl mb-4">Comunidad</h3>
              <p className="text-sm text-gray-400">Grupos de conexión diseñados para que crezcas junto a otros hermanos.</p>
            </div>
            <div className="p-8 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-[#C9A94D]/55 hover:scale-[1.02] hover:shadow-[0_0_24px_rgba(201,169,77,0.16)] transition-all duration-300">
              <h3 className="text-[#C9A94D] font-bold text-xl mb-4">Servicio</h3>
              <p className="text-sm text-gray-400">Unidades activas enfocadas en bendecir las vidas de otros.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Enseñanzas Section */}
      <section className="px-6 py-32 bg-zinc-950/60 border-t border-white/10 text-center flex flex-col items-center backdrop-blur-sm">
        <h2 className="text-3xl md:text-5xl font-bold tracking-[0.06em] text-white mb-6">
          Nuestras Predicaciones
        </h2>
        <p className="text-gray-400 text-lg max-w-2xl mb-10">
          Tenemos un portal dedicado exclusivamente para el estudio y meditación de la palabra ordenado por series temáticas.
        </p>
        <button
          onClick={() => navigate('/ensenanzas')}
          className="px-10 py-4 bg-transparent border-2 border-amber-500 text-amber-500 font-bold uppercase tracking-[0.16em] text-sm hover:bg-amber-500 hover:text-black hover:scale-105 transition-all duration-300 rounded-sm"
        >
          Entrar a Enseñanzas
        </button>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 border-t border-white/10 bg-zinc-950/70">
        <p className="text-zinc-600 text-sm">
          &copy; {new Date().getFullYear()} Iglesia Kingdom. Todos los derechos reservados.
        </p>
      </footer>
      </div>
    </div>
  );
}
