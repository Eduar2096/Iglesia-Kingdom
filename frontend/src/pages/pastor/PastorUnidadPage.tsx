import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

interface Unidad {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

interface Member {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  unidad_id: string | null;
  is_active: boolean;
}

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error';
}

interface Assignment {
  leaderId: string | null;
  serverIds: string[];
}

type AssignmentMap = Record<string, Assignment>;

const ASSIGNMENTS_KEY = 'kingdom_unidad_assignments_v1';

const inputClass =
  'w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm ' +
  'focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 transition-all duration-200';

function getErrorMessage(err: unknown): string {
  if (!err) return 'Error desconocido';
  if (typeof err === 'string') return err;
  if (err instanceof Error) return err.message;

  const maybe = err as {
    message?: string;
    code?: string;
    details?: string;
    hint?: string;
    error_description?: string;
    status?: number;
    statusCode?: number;
  };

  const status = maybe.status ?? maybe.statusCode;
  if (status === 401 || status === 403 || maybe.code === '42501') {
    return 'No tienes permisos para crear o editar unidades (RLS/ACL).';
  }

  const parts = [maybe.message, maybe.details, maybe.hint, maybe.error_description].filter(Boolean);
  if (parts.length > 0) {
    return parts.join(' | ');
  }

  try {
    return JSON.stringify(err);
  } catch {
    return 'Error desconocido';
  }
}

export default function PastorUnidadPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [units, setUnits] = useState<Unidad[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [assignments, setAssignments] = useState<AssignmentMap>({});

  const [showModal, setShowModal] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unidad | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    loadData();

    try {
      const raw = localStorage.getItem(ASSIGNMENTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AssignmentMap;
        setAssignments(parsed);
      }
    } catch {
      setAssignments({});
    }
  }, []);

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = Math.random().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const saveAssignments = (next: AssignmentMap) => {
    setAssignments(next);
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(next));
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [unitsRes, membersRes] = await Promise.all([
        supabase.from('unidad').select('*').order('name', { ascending: true }),
        supabase.from('members').select('id, first_name, last_name, email, role, unidad_id, is_active').order('first_name', { ascending: true }),
      ]);

      if (unitsRes.error) throw unitsRes.error;
      if (membersRes.error) throw membersRes.error;

      setUnits(unitsRes.data || []);
      setMembers(membersRes.data || []);
    } catch (err: any) {
      console.error('Error loading unidades:', err);
      addToast(`Error al cargar unidades: ${err?.message || 'Error desconocido'}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (unit?: Unidad) => {
    setSaveError(null);
    if (unit) {
      setEditingUnit(unit);
      setFormData({ name: unit.name, description: unit.description || '' });
    } else {
      setEditingUnit(null);
      setFormData({ name: '', description: '' });
    }
    setShowModal(true);
  };

  const handleSaveUnit = async () => {
    if (!formData.name.trim()) return;

    try {
      setSaving(true);
      setSaveError(null);
      if (editingUnit) {
        const { error } = await supabase
          .from('unidad')
          .update({
            name: formData.name.trim(),
            description: formData.description.trim() || null,
          })
          .eq('id', editingUnit.id);

        if (error) throw error;
        addToast('Unidad actualizada', 'success');
      } else {
        const { error } = await supabase.from('unidad').insert([
          {
            name: formData.name.trim(),
            description: formData.description.trim() || null,
          },
        ]);

        if (error) throw error;
        addToast('Unidad creada', 'success');
      }

      setShowModal(false);
      await loadData();
    } catch (err: unknown) {
      console.error('Error saving unidad:', err);
      const parsedMessage = getErrorMessage(err);
      setSaveError(parsedMessage);
      addToast(`Error al guardar unidad: ${parsedMessage}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateLeader = (unitId: string, leaderId: string) => {
    const prev = assignments[unitId] || { leaderId: null, serverIds: [] };
    const next: AssignmentMap = {
      ...assignments,
      [unitId]: { ...prev, leaderId: leaderId || null },
    };
    saveAssignments(next);
  };

  const toggleServer = (unitId: string, memberId: string) => {
    const prev = assignments[unitId] || { leaderId: null, serverIds: [] };
    const exists = prev.serverIds.includes(memberId);
    const serverIds = exists
      ? prev.serverIds.filter(id => id !== memberId)
      : [...prev.serverIds, memberId];

    const next: AssignmentMap = {
      ...assignments,
      [unitId]: { ...prev, serverIds },
    };

    saveAssignments(next);
  };

  const activeMembers = useMemo(() => members.filter(member => member.is_active), [members]);

  const getUnitMembers = (unitId: string) => activeMembers.filter(member => member.unidad_id === unitId);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <svg className="animate-spin h-9 w-9 text-[#C9A94D]" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-zinc-100 font-sans pb-16">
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
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/pastor')}
              className="group flex items-center gap-3 cursor-pointer rounded-lg px-2 py-1.5 hover:bg-[#C9A94D]/10 transition-all"
              title="Ir al Panel Pastor"
            >
              <img
                src="/logo.png"
                alt="Iglesia Kingdom"
                className="w-8 h-8 object-contain drop-shadow-[0_0_10px_rgba(201,169,77,0.2)] group-hover:scale-105 transition-transform"
              />
              <span className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-amber-400 group-hover:brightness-110 transition-all">
                Panel Pastor
              </span>
            </button>
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-amber-400">
              Gestión de Unidad
            </h1>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="px-4 py-2 bg-[#C9A94D] hover:bg-[#D4B35F] text-black font-bold rounded-lg transition-all"
          >
            + Crear Unidad
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10 space-y-8">
        {units.length === 0 ? (
          <div className="text-center py-16 bg-[#0F0F0F] border border-zinc-800/50 rounded-xl">
            <p className="text-zinc-400 mb-4">No hay unidades registradas</p>
            <button
              onClick={() => handleOpenModal()}
              className="px-5 py-2 bg-[#C9A94D] text-black rounded-lg font-semibold hover:bg-[#D4B35F]"
            >
              Crear primera unidad
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {units.map(unit => {
              const unitMembers = getUnitMembers(unit.id);
              const assignment = assignments[unit.id] || { leaderId: null, serverIds: [] };

              return (
                <section
                  key={unit.id}
                  className="bg-[#0F0F0F] border border-zinc-800/50 rounded-xl p-6 shadow-lg hover:border-[#C9A94D]/40 transition-all"
                >
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div>
                      <h2 className="text-xl font-bold text-white">{unit.name}</h2>
                      <p className="text-sm text-zinc-400 mt-1">{unit.description || 'Sin descripción'}</p>
                      <div className="mt-3 inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border border-zinc-700 text-zinc-300">
                        {unitMembers.length} miembros
                      </div>
                    </div>
                    <button
                      onClick={() => handleOpenModal(unit)}
                      className="px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-xs font-semibold text-zinc-300 hover:text-white hover:border-zinc-500"
                    >
                      Editar
                    </button>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-zinc-500 font-bold mb-2">
                        Pastor responsable / Lider responsable
                      </label>
                      <select
                        value={assignment.leaderId || ''}
                        onChange={e => updateLeader(unit.id, e.target.value)}
                        className={inputClass}
                      >
                        <option value="">Seleccionar responsable</option>
                        {unitMembers.map(member => (
                          <option key={member.id} value={member.id}>
                            {member.first_name} {member.last_name} ({member.role})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold mb-2">Miembros de Unidad</p>
                      {unitMembers.length === 0 ? (
                        <p className="text-sm text-zinc-500">Sin miembros activos asignados a esta unidad.</p>
                      ) : (
                        <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
                          {unitMembers.map(member => (
                            <label
                              key={member.id}
                              className="flex items-center justify-between p-2.5 rounded-lg border border-zinc-800 bg-zinc-900/30"
                            >
                              <span className="text-sm text-zinc-200">
                                {member.first_name} {member.last_name}
                              </span>
                              <input
                                type="checkbox"
                                checked={assignment.serverIds.includes(member.id)}
                                onChange={() => toggleServer(unit.id, member.id)}
                                className="w-4 h-4 accent-[#C9A94D]"
                              />
                            </label>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold mb-2">Miembros de la Unidad</p>
                      <div className="space-y-1.5">
                        {unitMembers.length === 0 ? (
                          <p className="text-sm text-zinc-500">No hay miembros en esta unidad.</p>
                        ) : (
                          unitMembers.map(member => (
                            <p key={member.id} className="text-sm text-zinc-300">
                              • {member.first_name} {member.last_name} <span className="text-zinc-500">({member.role})</span>
                            </p>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#0F0F0F] border border-zinc-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-800 bg-[#0A0A0A]">
              <h3 className="text-xl font-bold text-white">
                {editingUnit ? 'Editar Unidad' : 'Crear Unidad'}
              </h3>
            </div>
            <div className="p-6 space-y-4">
              {saveError && (
                <div className="rounded-lg border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-300">
                  {saveError}
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-white mb-2">Nombre</label>
                <input
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className={inputClass}
                  placeholder="Ej: Unidad de Alabanza"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-white mb-2">Descripción</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className={`${inputClass} resize-none`}
                  placeholder="Descripción de la unidad"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-zinc-800 bg-[#0A0A0A] flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowModal(false);
                  setSaveError(null);
                }}
                className="px-4 py-2 rounded-lg border border-zinc-700 text-zinc-300 hover:bg-zinc-800/50"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveUnit}
                disabled={saving || !formData.name.trim()}
                className="px-4 py-2 rounded-lg bg-[#C9A94D] text-black font-semibold hover:bg-[#D4B35F] disabled:opacity-50"
              >
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
