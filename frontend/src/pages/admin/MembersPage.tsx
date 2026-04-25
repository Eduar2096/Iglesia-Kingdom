import { useNavigate } from 'react-router-dom';
import MemberList from '../../components/MemberList';

interface Props {
  userRole: string | null;
  onLogout: () => void;
}

export default function MembersPage({ onLogout }: Props) {
  const navigate = useNavigate();
  const refreshTrigger = 0; // Se puede manejar con estado si es necesario

  return (
    <div className="min-h-screen bg-[#0A0A0A] font-sans">
      {/* Navbar Minimalista */}
      <nav className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-zinc-900 px-6 py-5">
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
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin')}
              className="text-xs text-zinc-400 hover:text-[#C9A94D] transition-colors uppercase tracking-widest font-bold"
            >
              ⚙️ Panel Admin
            </button>
            <button
              onClick={onLogout}
              className="px-5 py-2.5 text-xs text-black bg-[#C9A94D] rounded-lg font-bold uppercase tracking-widest hover:bg-[#D4B35F] transition-all shadow-lg"
            >
              Salir
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header Section */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-[2px] w-12 bg-[#C9A94D]"></div>
            <span className="text-[#C9A94D] text-xs font-bold uppercase tracking-[0.3em]">Directorio</span>
          </div>
          <h1 className="text-5xl font-black text-white mb-2 tracking-tighter">
            Base de Miembros
          </h1>
          <p className="text-zinc-500 text-sm max-w-xl">
            Gestión centralizada de la congregación de la Iglesia Kingdom. Visualiza, edita y administra los perfiles de los miembros.
          </p>
        </div>

        {/* Tabla Content */}
        <div className="bg-[#0F0F0F]/50 border border-zinc-800/50 rounded-2xl p-1 backdrop-blur-sm">
          <div className="bg-[#0A0A0A] rounded-2xl p-8 border border-zinc-800/30">
            <MemberList refreshTrigger={refreshTrigger} />
          </div>
        </div>
      </div>
    </div>
  );
}
