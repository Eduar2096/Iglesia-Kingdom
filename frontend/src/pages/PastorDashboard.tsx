import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error';
}

interface Unidad {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
}

interface Member {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  unidad_id: string | null;
  role: string;
  user_id: string | null;
}

const GOAL_KEY_PREFIX = 'kingdom_unidad_meta_';

export default function PastorDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [loading, setLoading] = useState(true);
  const [member, setMember] = useState<Member | null>(null);
  const [myUnit, setMyUnit] = useState<Unidad | null>(null);
  const [unitMemberCount, setUnitMemberCount] = useState(0);
  const [goal, setGoal] = useState(20);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState('20');

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = Math.random().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const loadDashboard = async () => {
    try {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error('Sesión no encontrada.');
      }

      let memberData: Member | null = null;

      const byUser = await supabase
        .from('members')
        .select('id, first_name, last_name, email, unidad_id, role, user_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (byUser.error) throw byUser.error;
      memberData = (byUser.data as Member | null) || null;

      if (!memberData && user.email) {
        const byEmail = await supabase
          .from('members')
          .select('id, first_name, last_name, email, unidad_id, role, user_id')
          .eq('email', user.email)
          .maybeSingle();

        if (byEmail.error) throw byEmail.error;
        memberData = (byEmail.data as Member | null) || null;
      }

      if (!memberData) {
        throw new Error('No se encontró el perfil del pastor en members.');
      }

      setMember(memberData);

      if (memberData.unidad_id) {
        const unitRes = await supabase
          .from('unidad')
          .select('id, name, description, is_active')
          .eq('id', memberData.unidad_id)
          .maybeSingle();

        if (unitRes.error) throw unitRes.error;

        const unit = (unitRes.data as Unidad | null) || null;
        setMyUnit(unit);

        const membersCountRes = await supabase
          .from('members')
          .select('*', { count: 'exact', head: true })
          .eq('unidad_id', memberData.unidad_id)
          .eq('is_active', true);

        if (membersCountRes.error) throw membersCountRes.error;
        setUnitMemberCount(membersCountRes.count || 0);

        const storedGoal = localStorage.getItem(`${GOAL_KEY_PREFIX}${memberData.unidad_id}`);
        const numericGoal = storedGoal ? Math.max(1, parseInt(storedGoal, 10) || 20) : 20;
        setGoal(numericGoal);
        setGoalInput(String(numericGoal));
      } else {
        setMyUnit(null);
        setUnitMemberCount(0);
        setGoal(20);
        setGoalInput('20');
      }
    } catch (err: any) {
      console.error('Error loading pastor dashboard:', err);
      addToast(`Error al cargar dashboard: ${err?.message || 'Error desconocido'}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const progress = useMemo(() => {
    if (goal <= 0) return 0;
    return Math.min(100, Math.round((unitMemberCount / goal) * 100));
  }, [goal, unitMemberCount]);

  const saveGoal = () => {
    const next = Math.max(1, parseInt(goalInput, 10) || 1);
    setGoal(next);
    if (myUnit?.id) {
      localStorage.setItem(`${GOAL_KEY_PREFIX}${myUnit.id}`, String(next));
    }
    setEditingGoal(false);
    addToast('Meta actualizada correctamente', 'success');
  };

  const handlePanelPastorClick = async () => {
    if (location.pathname === '/pastor') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      await loadDashboard();
      return;
    }

    navigate('/pastor');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-[#C9A94D]" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-gray-100 font-sans pb-16">
      <div className="fixed top-4 right-4 z-40 space-y-2 max-w-sm">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-lg text-sm font-medium shadow-lg ${
              toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>

      <nav className="sticky top-0 z-30 bg-black/80 backdrop-blur-xl border-b border-zinc-800/50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={handlePanelPastorClick}
            className="group flex items-center gap-3 cursor-pointer rounded-lg px-2 py-1.5 hover:bg-[#C9A94D]/10 transition-all"
            title="Ir al Panel Pastor"
          >
            <img
              src="/logo.png"
              alt="Iglesia Kingdom"
              className="w-8 h-8 object-contain drop-shadow-[0_0_10px_rgba(201,169,77,0.2)] group-hover:scale-105 transition-transform"
            />
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-amber-400 group-hover:brightness-110 transition-all">
              Panel Pastor
            </h1>
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/pastor/unidad')}
              className="px-4 py-2 border border-[#C9A94D]/40 text-[#C9A94D] hover:bg-[#C9A94D]/10 rounded-lg text-xs font-semibold uppercase tracking-wider"
            >
              Unidad
            </button>
            <button
              onClick={() => navigate('/pastor/eventos')}
              className="px-4 py-2 bg-[#C9A94D] hover:bg-[#D4B35F] text-black font-bold rounded-lg text-xs uppercase tracking-wider"
            >
              Eventos
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-white mb-2">
            Bienvenido, {member ? `${member.first_name} ${member.last_name}` : 'Pastor'}
          </h2>
          <div className="h-1 w-32 bg-gradient-to-r from-[#C9A94D] to-amber-400 rounded" />
          <p className="text-zinc-400 text-sm mt-3">
            Administra tu unidad con métricas de crecimiento y seguimiento pastoral.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          <section className="bg-[#0F0F0F] border border-zinc-800/50 rounded-xl p-5 shadow-lg">
            <p className="text-zinc-500 text-xs uppercase tracking-wider font-semibold mb-2">Mi Unidad</p>
            <p className="text-white text-xl font-bold leading-tight">{myUnit?.name || 'Sin unidad asignada'}</p>
            <p className="text-zinc-400 text-sm mt-2 line-clamp-2">{myUnit?.description || 'Asigna tu perfil a una unidad para ver métricas.'}</p>
          </section>

          <section className="bg-[#0F0F0F] border border-zinc-800/50 rounded-xl p-5 shadow-lg">
            <p className="text-zinc-500 text-xs uppercase tracking-wider font-semibold mb-2">Meta Actual</p>
            <p className="text-white text-3xl font-black">{goal}</p>
            <button
              onClick={() => setEditingGoal(true)}
              className="mt-3 px-3 py-1.5 text-xs rounded-lg border border-[#C9A94D]/40 text-[#C9A94D] hover:bg-[#C9A94D]/10"
            >
              Editar meta
            </button>
          </section>

          <section className="bg-[#0F0F0F] border border-zinc-800/50 rounded-xl p-5 shadow-lg">
            <p className="text-zinc-500 text-xs uppercase tracking-wider font-semibold mb-2">Progreso Actual</p>
            <p className="text-white text-3xl font-black">{progress}%</p>
            <div className="w-full bg-zinc-800 rounded-full h-2.5 mt-3">
              <div
                className="bg-gradient-to-r from-[#C9A94D] to-amber-400 h-2.5 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </section>

          <section className="bg-[#0F0F0F] border border-zinc-800/50 rounded-xl p-5 shadow-lg">
            <p className="text-zinc-500 text-xs uppercase tracking-wider font-semibold mb-2">Miembros de Unidad</p>
            <p className="text-white text-3xl font-black">{unitMemberCount}</p>
            <p className="text-zinc-400 text-xs mt-3">Miembros activos registrados</p>
          </section>
        </div>

        <section className="bg-[#0F0F0F] border border-zinc-800/50 rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-bold text-white mb-1">Acciones Pastorales</h3>
          <div className="h-1 w-16 bg-gradient-to-r from-[#C9A94D] to-amber-400 rounded mb-5" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => navigate('/pastor/unidad')}
              className="p-5 rounded-xl border border-zinc-800 bg-zinc-900/20 hover:border-[#C9A94D]/40 hover:bg-zinc-900/40 transition-all text-left"
            >
              <p className="text-[#C9A94D] text-xs uppercase tracking-widest font-bold mb-2">Unidades</p>
              <p className="text-white text-lg font-semibold">Gestionar Unidades y Miembros</p>
              <p className="text-zinc-400 text-sm mt-1">Crear, editar y asignar encargados/miembros.</p>
            </button>

            <button
              onClick={() => navigate('/pastor/eventos')}
              className="p-5 rounded-xl border border-zinc-800 bg-zinc-900/20 hover:border-[#C9A94D]/40 hover:bg-zinc-900/40 transition-all text-left"
            >
              <p className="text-[#C9A94D] text-xs uppercase tracking-widest font-bold mb-2">Eventos</p>
              <p className="text-white text-lg font-semibold">Gestionar Eventos de la Iglesia</p>
              <p className="text-zinc-400 text-sm mt-1">Publicar actividades y administrar agenda pastoral.</p>
            </button>
          </div>
        </section>
      </main>

      {editingGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0F0F0F] border border-zinc-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-800 bg-[#0A0A0A]">
              <h3 className="text-xl font-bold text-white">Editar Meta de Unidad</h3>
            </div>
            <div className="p-6">
              <label className="block text-sm font-semibold text-white mb-2">Meta actual</label>
              <input
                type="number"
                min="1"
                value={goalInput}
                onChange={e => setGoalInput(e.target.value)}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D]"
                placeholder="Ej: 20"
              />
            </div>
            <div className="px-6 py-4 border-t border-zinc-800 bg-[#0A0A0A] flex justify-end gap-3">
              <button
                onClick={() => {
                  setEditingGoal(false);
                  setGoalInput(String(goal));
                }}
                className="px-4 py-2 rounded-lg border border-zinc-700 text-zinc-300 hover:bg-zinc-800/50"
              >
                Cancelar
              </button>
              <button
                onClick={saveGoal}
                className="px-4 py-2 rounded-lg bg-[#C9A94D] text-black font-semibold hover:bg-[#D4B35F]"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
