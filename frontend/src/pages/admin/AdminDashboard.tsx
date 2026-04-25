import React from 'react';
import { useNavigate } from 'react-router-dom';

interface DashboardCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  path: string;
  isPlaceholder?: boolean;
}

const DashboardCard = ({ title, description, icon, path, isPlaceholder }: DashboardCardProps) => {
  const navigate = useNavigate();

  return (
    <div 
      className={`relative group bg-[#111111] border border-zinc-800/50 rounded-2xl p-8 transition-all duration-300 transform 
        ${isPlaceholder ? 'opacity-60 cursor-not-allowed' : 'hover:scale-[1.02] hover:border-[#C9A94D]/50 hover:shadow-[0_0_40px_rgba(201,169,77,0.1)] cursor-pointer'}`}
      onClick={() => !isPlaceholder && navigate(path)}
    >
      <div className="flex flex-col h-full">
        <div className="w-14 h-14 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 text-[#C9A94D] group-hover:bg-[#C9A94D] group-hover:text-black transition-colors duration-300">
          {icon}
        </div>
        <h3 className="text-xl font-bold text-white mb-2 tracking-tight">{title}</h3>
        <p className="text-zinc-500 text-sm leading-relaxed mb-6 italic">"{description}"</p>
        
        <div className={`mt-auto  ${isPlaceholder ? 'text-zinc-700' : 'text-[#C9A94D] group-hover:translate-x-2'} flex items-center gap-2 font-bold uppercase tracking-widest text-[10px] transition-all`}>
          {isPlaceholder ? 'Proximadamente' : 'Entrar al Módulo'}
          {!isPlaceholder && (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};

interface Props {
  userRole: string | null;
  onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: Props) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0A0A0A] font-sans text-zinc-300">
      {/* Navbar Premium */}
      <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-zinc-900 px-6 py-5">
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
          <button
            onClick={onLogout}
            className="px-6 py-2.5 text-xs text-black bg-[#C9A94D] rounded-lg font-bold uppercase tracking-widest hover:bg-[#D4B35F] transition-all shadow-[0_0_20px_rgba(201,169,77,0.2)]"
          >
            Cerrar Sesión
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-16">
        {/* Header Section */}
        <div className="mb-16">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-[2px] w-12 bg-[#C9A94D]"></div>
            <span className="text-[#C9A94D] text-xs font-bold uppercase tracking-[0.4em]">Panel Maestro</span>
          </div>
          <h1 className="text-5xl font-black text-white mb-4 tracking-tighter">Acciones Rápidas</h1>
          <p className="text-zinc-500 max-w-2xl leading-relaxed">
            Bienvenido al centro de operaciones de la Iglesia Kingdom. Gestione miembros, unidades y actividades desde una interfaz centralizada y profesional.
          </p>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <DashboardCard 
            title="Gestión de Miembros" 
            description="Ver y gestionar todos los miembros de la congregación"
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>}
            path="/miembros"
          />

          <DashboardCard 
            title="Unidades Kingdom" 
            description="Administrar unidades y equipos de trabajo"
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-10V4m0 10V4m-2 4h4" /></svg>}
            path="/unidades"
          />

          <DashboardCard 
            title="Gestión de Actividades" 
            description="Control de enseñanzas y calendario de eventos"
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
            path="/ensenanzas"
          />

          <DashboardCard 
            title="Finanzas y Cierres" 
            description="Historial de diezmos, ofrendas y control de caja"
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            path="/admin"
            isPlaceholder
          />

          <DashboardCard 
            title="Soporte y Usuarios" 
            description="Gestionar acceso al sistema y roles de usuarios"
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>}
            path="/admin/usuarios"
          />

          <DashboardCard 
            title="Reportes Kingdom" 
            description="Visualizar estadísticas y reportes detallados"
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
            path="/admin"
            isPlaceholder
          />
        </div>

        {/* Footer Info */}
        <div className="mt-20 pt-8 border-t border-zinc-900 flex flex-col md:flex-row justify-between items-center gap-4 text-zinc-600 text-xs uppercase tracking-tighter font-medium">
          <p>© 2026 Iglesia Kingdom — Sistema de Gestión Eclesiástica</p>
          <div className="flex gap-6">
            <span className="hover:text-zinc-400 cursor-pointer transition-colors">Seguridad RLS Activa</span>
            <span className="hover:text-zinc-400 cursor-pointer transition-colors">v2.4.0 Final</span>
          </div>
        </div>
      </div>
    </div>
  );
}
