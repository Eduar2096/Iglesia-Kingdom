import { useNavigate } from 'react-router-dom';
import PrayerForm from '../components/PrayerForm';

interface OracionPageProps {
  isAuthenticated: boolean;
  userEmail?: string | null;
  userRole?: string | null;
  onLogout?: () => void;
}

export default function OracionPage({ isAuthenticated, userEmail, onLogout }: OracionPageProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-zinc-800/50 px-6 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div
            className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => navigate('/')}
          >
            <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain" />
            <span className="text-lg font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-amber-400">
              KINGDOM
            </span>
          </div>
          <div className="flex items-center gap-3">
            {!isAuthenticated ? (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="px-5 py-2.5 text-sm text-[#C9A94D] border border-[#C9A94D]/30 rounded-lg font-semibold hover:bg-[#C9A94D]/10 transition-all"
                >
                  Ingresar
                </button>
                <button
                  onClick={() => navigate('/registro')}
                  className="px-5 py-2.5 text-sm text-black bg-[#C9A94D] rounded-lg font-semibold hover:bg-[#D4B35F] transition-all shadow-lg"
                >
                  Registrarse
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => navigate('/perfil')}
                  className="px-5 py-2.5 text-sm text-[#C9A94D] border border-[#C9A94D]/30 rounded-lg font-semibold hover:bg-[#C9A94D]/10 transition-all"
                >
                  👤 Perfil
                </button>
                <button
                  onClick={onLogout}
                  className="px-5 py-2.5 text-sm text-black bg-[#C9A94D] rounded-lg font-semibold hover:bg-[#D4B35F] transition-all shadow-lg"
                >
                  Cerrar Sesión
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-gradient-to-b from-[#0F0F0F] to-[#0A0A0A] py-16 md:py-24 border-b border-zinc-800/50">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            ¿Necesitas oración?
          </h1>
          <p className="text-lg text-zinc-400 mb-8">
            Queremos orar contigo. Comparte tu petición y estaremos orando por ti.
          </p>
          <div className="flex justify-center gap-2 flex-wrap">
            <div className="text-2xl">🙏</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-6 py-16">
        <div className="bg-[#0F0F0F] border border-zinc-800 rounded-xl p-8 md:p-12 shadow-xl">
          <PrayerForm userEmail={userEmail} />
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div className="bg-[#0F0F0F] border border-zinc-800 rounded-lg p-6 text-center hover:border-[#C9A94D]/50 transition-all">
            <div className="text-4xl mb-4">🤝</div>
            <h3 className="text-white font-bold mb-2">Somos Una Comunidad</h3>
            <p className="text-zinc-400 text-sm">
              Creemos en el poder de la oración intercesora. Tu petición es importante.
            </p>
          </div>

          <div className="bg-[#0F0F0F] border border-zinc-800 rounded-lg p-6 text-center hover:border-[#C9A94D]/50 transition-all">
            <div className="text-4xl mb-4">💪</div>
            <h3 className="text-white font-bold mb-2">Confidencial</h3>
            <p className="text-zinc-400 text-sm">
              Tus peticiones son tratadas con respeto y confidencialidad.
            </p>
          </div>

          <div className="bg-[#0F0F0F] border border-zinc-800 rounded-lg p-6 text-center hover:border-[#C9A94D]/50 transition-all">
            <div className="text-4xl mb-4">✨</div>
            <h3 className="text-white font-bold mb-2">Transformación</h3>
            <p className="text-zinc-400 text-sm">
              Dios tiene poder para transformar toda situación.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-zinc-800/50 mt-16 py-8 bg-[#0F0F0F]">
        <div className="max-w-7xl mx-auto px-6 text-center text-zinc-500 text-sm">
          <p>© 2026 Iglesia Kingdom. Todos los derechos reservados.</p>
        </div>
      </div>
    </div>
  );
}
