import { useState } from 'react';
import { supabase } from '../../lib/supabase';

interface Member {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  birth_date: string;
  ministry_id: string;
  role: string;
  status: string;
}

interface Ministry {
  id: string;
  name: string;
}

interface Props {
  member: Member;
  onClose: () => void;
  onRefresh: () => void;
  ministries: Ministry[];
}

export default function UserEditModal({ member, onClose, onRefresh, ministries }: Props) {
  const [form, setForm] = useState({
    first_name: member.first_name,
    last_name: member.last_name,
    email: member.email,
    phone: member.phone || '',
    birth_date: member.birth_date || '',
    ministry_id: member.ministry_id || '',
    role: member.role,
    status: member.status,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSave = async () => {
    setError(null);
    setSuccess(false);

    if (!form.first_name.trim() || !form.last_name.trim()) {
      setError('El nombre y apellido son obligatorios.');
      return;
    }

    try {
      setSaving(true);

      const { error: updateError } = await supabase
        .from('members')
        .update({
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          birth_date: form.birth_date || null,
          ministry_id: form.ministry_id || null,
          role: form.role,
          status: form.status,
        })
        .eq('id', member.id);

      if (updateError) throw updateError;

      setSuccess(true);
      setTimeout(() => {
        onRefresh();
        onClose();
      }, 1500);
    } catch (err: any) {
      console.error('Error:', err);
      setError(err.message || 'Error al guardar los cambios.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[#111111] border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-gradient-to-r from-[#0A0A0A] to-[#111111]">
          <h2 className="text-white font-bold text-lg uppercase tracking-widest">Editar Usuario</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Contenido */}
        <div className="overflow-y-auto flex-1 p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-950/40 border border-red-500/40 rounded-lg text-red-400 text-sm">{error}</div>
          )}

          {success && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-lg text-emerald-400 text-sm">
              ✓ Cambios guardados correctamente
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Nombre *</label>
              <input
                type="text"
                value={form.first_name}
                onChange={e => setForm({...form, first_name: e.target.value})}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 placeholder:text-zinc-600 hover:border-zinc-600 transition-all"
                placeholder="Nombre"
              />
            </div>

            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Apellido *</label>
              <input
                type="text"
                value={form.last_name}
                onChange={e => setForm({...form, last_name: e.target.value})}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 placeholder:text-zinc-600 hover:border-zinc-600 transition-all"
                placeholder="Apellido"
              />
            </div>
          </div>

          <div>
            <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Correo Electrónico</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm({...form, email: e.target.value})}
              disabled
              className="w-full bg-zinc-900/50 border border-zinc-700 text-zinc-500 rounded-lg px-4 py-2.5 text-sm cursor-not-allowed"
              placeholder="Correo"
            />
            <p className="text-zinc-600 text-xs mt-1">El correo no se puede cambiar</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Teléfono</label>
              <input
                type="tel"
                value={form.phone}
                onChange={e => setForm({...form, phone: e.target.value})}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 placeholder:text-zinc-600 hover:border-zinc-600 transition-all"
                placeholder="Teléfono"
              />
            </div>

            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Fecha de Nacimiento</label>
              <input
                type="date"
                value={form.birth_date}
                onChange={e => setForm({...form, birth_date: e.target.value})}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 [color-scheme:dark] hover:border-zinc-600 transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Unidad</label>
              <select
                value={form.ministry_id}
                onChange={e => setForm({...form, ministry_id: e.target.value})}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 [color-scheme:dark] hover:border-zinc-600 transition-all"
              >
                <option value="">— Sin unidad —</option>
                {ministries.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Rol</label>
              <select
                value={form.role}
                onChange={e => setForm({...form, role: e.target.value})}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 [color-scheme:dark] hover:border-zinc-600 transition-all"
              >
                <option value="miembro">Miembro</option>
                <option value="servidor">Servidor</option>
                <option value="lider">Líder</option>
                <option value="pastor">Pastor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Estado</label>
            <select
              value={form.status}
              onChange={e => setForm({...form, status: e.target.value})}
              className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 [color-scheme:dark] hover:border-zinc-600 transition-all"
            >
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
              <option value="suspendido">Suspendido</option>
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-zinc-800 bg-[#0A0A0A] px-6 py-4 flex gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 py-2.5 bg-[#C9A94D] hover:bg-[#D4B35F] disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold rounded-lg text-sm uppercase tracking-widest transition-all shadow-lg"
          >
            {saving ? 'Guardando...' : 'Guardar Cambios'}
          </button>
          <button
            onClick={onClose}
            disabled={saving}
            className="flex-1 py-2.5 border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-600 rounded-lg text-sm font-semibold uppercase tracking-widest transition-all disabled:opacity-40"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
