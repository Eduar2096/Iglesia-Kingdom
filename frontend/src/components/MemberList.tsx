import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface Member {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  birth_date: string | null;
  role: string;
  created_at: string;
  user_id?: string | null; // Para verificar si tiene cuenta
  unidad_id?: string | null;
  unidad?: { id: string; name: string } | null;
}

interface EditForm {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  birth_date: string;
  role: string;
  unidad_id: string;
}

interface Props {
  refreshTrigger: number;
}

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error';
}

const ROLE_BADGE: Record<string, { label: string; classes: string }> = {
  admin:   { label: 'Admin',   classes: 'bg-red-600 text-white' },
  pastor:  { label: 'Pastor',  classes: 'bg-[#C9A94D] text-black' },
  lider:   { label: 'Líder',   classes: 'bg-zinc-700 text-[#C9A94D]' },
  miembro: { label: 'Miembro', classes: 'bg-zinc-800 text-zinc-400' },
};

const UNIDAD_COLORS: Record<string, string> = {
  'Verde': 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30',
  'Roja': 'bg-red-600/20 text-red-400 border border-red-500/30',
  'Azul': 'bg-blue-600/20 text-blue-400 border border-blue-500/30',
  'Amarilla': 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  'Anaranjada': 'bg-orange-600/20 text-orange-400 border border-orange-500/30',
};

const inputClass =
  'w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm ' +
  'focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 transition-all duration-200';

export default function MemberList({ refreshTrigger }: Props) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Búsqueda y filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('');
  const [filterUnidad, setFilterUnidad] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Edición
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [saving, setSaving] = useState(false);

  // Confirmación de eliminar
  const [deletingMember, setDeletingMember] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Unidades completas para el select de edición
  const [unitsList, setUnitsList] = useState<{ id: string; name: string }[]>([]);
  const [unidades, setUnidades] = useState<string[]>([]);

  useEffect(() => { fetchMembers(); }, [refreshTrigger]);

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = Math.random().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const fetchMembers = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('members')
        .select('*, unidad(id, name)')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setMembers(data || []);

      // Extraer unidades únicas (solo activas para selección)
      const { data: unitsData } = await supabase
        .from('unidad')
        .select('id, name')
        .eq('is_active', true)
        .order('name');
      const units = unitsData || [];
      setUnitsList(units);
      setUnidades(units.map(u => u.name));
    } catch (err: any) {
      setError(err.message || 'Error al cargar miembros.');
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (m: Member) => {
    setEditForm({
      id: m.id,
      first_name: m.first_name,
      last_name: m.last_name,
      email: m.email,
      phone: m.phone || '',
      birth_date: m.birth_date || '',
      role: m.role || 'miembro',
      unidad_id: m.unidad_id || '',
    });
    setDeletingMember(null);
  };

  const cancelEdit = () => setEditForm(null);

  const saveEdit = async () => {
    if (!editForm) return;
    try {
      setSaving(true);

      const { id, first_name, last_name, email, phone, birth_date, role, unidad_id } = editForm;

      if (!first_name.trim() || !last_name.trim() || !email.trim()) {
        addToast('Nombre, Apellido y Correo son requeridos', 'error');
        setSaving(false);
        return;
      }

      const updateData = {
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        birth_date: birth_date || null,
        role: role,
        unidad_id: unidad_id || null,
      };

      console.log('📝 Enviando actualización a Supabase:', { id, ...updateData });

      const { data, error } = await supabase
        .from('members')
        .update(updateData)
        .eq('id', id)
        .select(); // Forzamos retorno para verificar persistencia

      if (error) {
        console.error('❌ Error de Supabase:', error);
        throw error;
      }

      console.log('✅ Respuesta de Supabase (data):', data);

      if (!data || data.length === 0) {
        console.warn('⚠️ No se encontró ninguna fila para actualizar o RLS bloqueó la operación.');
        addToast('Error: No se pudo actualizar el registro. Verifica los permisos.', 'error');
      } else {
        addToast('✓ Miembro actualizado correctamente', 'success');
        setEditForm(null);
        await fetchMembers();
      }
    } catch (err: any) {
      console.error('❌ Error al actualizar:', err);
      addToast('Error: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (m: Member) => {
    setDeletingMember(m);
    setEditForm(null);
  };

  const deleteMember = async () => {
    if (!deletingMember) return;
    try {
      setDeleting(true);
      console.log('🗑️ Eliminando miembro:', deletingMember.id);

      const { error } = await supabase
        .from('members')
        .delete()
        .eq('id', deletingMember.id);

      if (error) {
        console.error('❌ Error al eliminar:', error.message);
        addToast('Error al eliminar: ' + error.message, 'error');
        return;
      }

      console.log('✅ Miembro eliminado exitosamente');
      setMembers(members.filter(m => m.id !== deletingMember.id));
      addToast('✓ Miembro eliminado correctamente', 'success');
      setDeletingMember(null);
      await fetchMembers();
    } catch (err: any) {
      console.error('❌ Exception:', err);
      addToast('Error: ' + err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  // Filtrar miembros
  const filteredMembers = members.filter(m => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm ||
      m.first_name.toLowerCase().includes(searchLower) ||
      m.last_name.toLowerCase().includes(searchLower) ||
      m.email.toLowerCase().includes(searchLower) ||
      (m.phone || '').includes(searchTerm);

    const matchesRole = !filterRole || m.role === filterRole;
    const matchesUnidad = !filterUnidad || (m.unidad?.name === filterUnidad);

    return matchesSearch && matchesRole && matchesUnidad;
  });

  // Paginación
  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedMembers = filteredMembers.slice(startIdx, startIdx + itemsPerPage);

  // Estadísticas
  const totalMembers = members.length;
  const admins = members.filter(m => m.role === 'admin').length;
  const soloMiembros = members.filter(m => m.role === 'miembro').length;
  const nuevosEsteMes = members.filter(m => {
    const createdDate = new Date(m.created_at);
    const now = new Date();
    return createdDate.getMonth() === now.getMonth() && createdDate.getFullYear() === now.getFullYear();
  }).length;

  const formatDate = (d: string) =>
    d ? new Date(d).toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

  return (
    <div className="w-full">
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-40 space-y-2 max-w-sm">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-lg text-sm font-medium shadow-lg animate-in fade-in slide-in-from-top-4 ${
              toast.type === 'success'
                ? 'bg-emerald-600 text-white'
                : 'bg-red-600 text-white'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>

      {/* Modal de edición */}
      {editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-[#0F0F0F] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="px-8 py-6 border-b border-zinc-800 bg-[#0A0A0A] flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Editar Miembro</h2>
                <p className="text-zinc-500 text-xs uppercase tracking-widest mt-1">ID: {editForm.id}</p>
              </div>
              <button onClick={cancelEdit} className="text-zinc-500 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Nombre *</label>
                  <input value={editForm.first_name} onChange={e => setEditForm({...editForm, first_name: e.target.value})} className={inputClass} placeholder="Nombre" />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Apellido *</label>
                  <input value={editForm.last_name} onChange={e => setEditForm({...editForm, last_name: e.target.value})} className={inputClass} placeholder="Apellido" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Correo Electrónico *</label>
                <input type="email" value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} className={inputClass} placeholder="correo@ejemplo.com" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Teléfono</label>
                  <input value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value.replace(/[^0-9+\-\s]/g, '')})} className={inputClass} placeholder="Ej: 8888-8888" />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Fecha de Nacimiento</label>
                  <input type="date" value={editForm.birth_date} onChange={e => setEditForm({...editForm, birth_date: e.target.value})} className={`${inputClass} [color-scheme:dark]`} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Unidad *</label>
                  <select value={editForm.unidad_id} onChange={e => setEditForm({...editForm, unidad_id: e.target.value})} className={`${inputClass} [color-scheme:dark]`}>
                    <option value="">— Seleccionar Unidad —</option>
                    {unitsList.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Rol *</label>
                  <select value={editForm.role} onChange={e => setEditForm({...editForm, role: e.target.value})} className={`${inputClass} [color-scheme:dark]`}>
                    <option value="miembro">👤 Miembro</option>
                    <option value="lider">🌟 Líder</option>
                    <option value="pastor">⭐ Pastor</option>
                    <option value="admin">🔑 Admin</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="px-8 py-6 border-t border-zinc-800 bg-[#0A0A0A] flex gap-3">
              <button onClick={saveEdit} disabled={saving} className="flex-1 py-3 bg-[#C9A94D] hover:bg-[#D4B35F] text-black font-bold rounded-lg text-sm uppercase tracking-widest transition-all disabled:opacity-50">
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
              <button onClick={cancelEdit} disabled={saving} className="flex-1 py-3 border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 rounded-lg text-sm font-bold uppercase tracking-widest transition-all">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de eliminación */}
      {deletingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0F0F0F] border border-red-900/40 rounded-xl p-8 shadow-2xl">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-lg bg-red-950/40 border border-red-900/60 flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1-1v3M4 7h16" />
                </svg>
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">⚠️ Eliminar Miembro</h3>
                <p className="text-zinc-400 text-sm mt-1">Esta acción es irreversible</p>
              </div>
            </div>
            <div className="space-y-4 mb-8">
              <p className="text-zinc-300 text-sm leading-relaxed">
                ¿Estás completamente seguro que deseas eliminar a{' '}
                <span className="text-white font-semibold">{deletingMember.first_name} {deletingMember.last_name}</span>?
              </p>
              {deletingMember.user_id && (
                <div className="p-3 bg-red-900/20 border border-red-900/40 rounded-lg">
                  <p className="text-red-400 text-[11px] font-bold uppercase tracking-wider mb-1">Nota importante:</p>
                  <p className="text-red-500/80 text-[11px] leading-tight">
                    Este miembro tiene una cuenta activa. Esto eliminará su perfil de la base de datos, pero NO su acceso al login en Supabase Auth.
                  </p>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={deleteMember}
                disabled={deleting}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-sm uppercase tracking-wide transition-all disabled:opacity-50 shadow-lg"
              >
                {deleting ? '⏳ Eliminando...' : '✓ Eliminar'}
              </button>
              <button
                onClick={() => setDeletingMember(null)}
                disabled={deleting}
                className="flex-1 py-3 border border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-600 font-semibold rounded-lg text-sm uppercase tracking-wide transition-all"
              >
                ✕ Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Estadísticas */}
      {!loading && !error && members.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#0F0F0F] border border-zinc-800 rounded-lg p-6">
            <p className="text-zinc-500 text-xs font-semibold uppercase">Total Miembros</p>
            <p className="text-3xl font-bold text-white mt-2">{totalMembers}</p>
          </div>
          <div className="bg-[#0F0F0F] border border-red-900/30 rounded-lg p-6">
            <p className="text-zinc-500 text-xs font-semibold uppercase">Admins</p>
            <p className="text-3xl font-bold text-red-500 mt-2">{admins}</p>
          </div>
          <div className="bg-[#0F0F0F] border border-[#C9A94D]/30 rounded-lg p-6">
            <p className="text-zinc-500 text-xs font-semibold uppercase">Miembros</p>
            <p className="text-3xl font-bold text-[#C9A94D] mt-2">{soloMiembros}</p>
          </div>
          <div className="bg-[#0F0F0F] border border-emerald-900/30 rounded-lg p-6">
            <p className="text-zinc-500 text-xs font-semibold uppercase">Nuevos Mes</p>
            <p className="text-3xl font-bold text-emerald-500 mt-2">{nuevosEsteMes}</p>
          </div>
        </div>
      )}

      {/* Header y Controles */}
      <div className="mb-8">
        <div className="flex flex-col gap-4">
          {/* Búsqueda */}
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Buscar por nombre, apellido, correo o teléfono..."
              value={searchTerm}
              onChange={e => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-3 bg-[#0F0F0F] border border-zinc-800 text-white rounded-lg focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 transition-all"
            />
          </div>

          {/* Filtros */}
          <div className="flex gap-3 flex-wrap">
            <select
              value={filterRole}
              onChange={e => {
                setFilterRole(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 bg-[#0F0F0F] border border-zinc-800 text-zinc-300 rounded-lg focus:outline-none focus:border-[#C9A94D] transition-all text-sm"
            >
              <option value="">Todos los Roles</option>
              <option value="admin">🔑 Admin</option>
              <option value="pastor">⭐ Pastor</option>
              <option value="lider">🌟 Líder</option>
              <option value="miembro">👤 Miembro</option>
            </select>

            <select
              value={filterUnidad}
              onChange={e => {
                setFilterUnidad(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 bg-[#0F0F0F] border border-zinc-800 text-zinc-300 rounded-lg focus:outline-none focus:border-[#C9A94D] transition-all text-sm"
            >
              <option value="">Todas las Unidades</option>
              {unidades.map(u => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>

            <button
              onClick={() => {
                setSearchTerm('');
                setFilterRole('');
                setFilterUnidad('');
                setCurrentPage(1);
              }}
              className="px-4 py-2 bg-[#0F0F0F] border border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-600 rounded-lg transition-all text-sm font-medium"
            >
              ✕ Limpiar Filtros
            </button>

            <button
              onClick={fetchMembers}
              className="ml-auto px-4 py-2 bg-[#C9A94D] text-black rounded-lg hover:bg-[#D4B35F] transition-all text-sm font-semibold"
            >
              🔄 Actualizar
            </button>
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-16">
          <svg className="animate-spin h-8 w-8 text-[#C9A94D]" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="p-4 bg-red-950/40 border border-red-900/50 rounded-xl text-red-400 text-sm">{error}</div>
      )}

      {/* Vacío */}
      {!loading && !error && members.length === 0 && (
        <div className="text-center py-20 text-zinc-600">
          <svg className="w-12 h-12 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0" />
          </svg>
          <p className="text-sm">No hay miembros registrados aún.</p>
        </div>
      )}

      {/* Sin resultados de búsqueda */}
      {!loading && !error && members.length > 0 && filteredMembers.length === 0 && (
        <div className="text-center py-16 text-zinc-600">
          <svg className="w-12 h-12 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <p className="text-sm">No se encontraron miembros con esos criterios.</p>
        </div>
      )}

      {/* Tabla */}
      {!loading && filteredMembers.length > 0 && (
        <>
          <div className="bg-[#0F0F0F] border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 bg-gradient-to-r from-[#0F0F0F] to-[#0A0A0A]">
                    {['Nombre', 'Apellido', 'Correo', 'Teléfono', 'Unidad', 'Rol', 'Registro', 'Acciones'].map(h => (
                      <th key={h} className="px-5 py-4 text-left text-xs font-bold uppercase tracking-widest text-[#C9A94D]">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginatedMembers.map((m) => (
                    <tr key={m.id} className="border-b border-zinc-800/40 hover:bg-[#111111] transition-all duration-200 group">
                      <td className="px-5 py-4">
                        <div className="flex flex-col">
                          <span className="text-white font-semibold tracking-tight">{m.first_name}</span>
                          {m.user_id && <span className="text-[10px] text-amber-500/60 font-bold uppercase tracking-tighter mt-0.5">✓ Cuenta Activa</span>}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-zinc-300">{m.last_name}</td>
                      <td className="px-5 py-4 text-zinc-500 text-xs truncate max-w-[150px]">{m.email}</td>
                      <td className="px-5 py-4 text-zinc-400 font-mono text-xs">{m.phone || '—'}</td>
                      <td className="px-5 py-4">
                        {m.unidad?.name ? (
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-widest ${UNIDAD_COLORS[m.unidad.name] || 'bg-zinc-800 text-zinc-400'}`}>
                            {m.unidad.name}
                          </span>
                        ) : (
                          <span className="text-zinc-700 text-xs italic">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {(() => {
                          const badge = ROLE_BADGE[m.role] || ROLE_BADGE['miembro'];
                          return (
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-widest ${badge.classes}`}>
                              {badge.label}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="px-5 py-4 text-zinc-600 text-xs font-medium">{formatDate(m.created_at)}</td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                          <button
                            onClick={() => startEdit(m)}
                            className="p-2 text-[#C9A94D] hover:bg-[#C9A94D]/10 rounded-lg transition-all"
                            title="Editar"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => confirmDelete(m)}
                            className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                            title="Eliminar"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 bg-[#0F0F0F] border border-zinc-800 text-white rounded-lg disabled:opacity-50 hover:border-[#C9A94D] transition-all"
              >
                ← Anterior
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-2 rounded-lg transition-all ${
                    currentPage === page
                      ? 'bg-[#C9A94D] text-black font-semibold'
                      : 'bg-[#0F0F0F] border border-zinc-800 text-white hover:border-[#C9A94D]'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 bg-[#0F0F0F] border border-zinc-800 text-white rounded-lg disabled:opacity-50 hover:border-[#C9A94D] transition-all"
              >
                Siguiente →
              </button>
              <span className="ml-4 text-zinc-400 text-sm">
                Página {currentPage} de {totalPages} ({filteredMembers.length} resultados)
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
