import { useState } from 'react';
import { supabase } from '../../lib/supabase';

interface Ministry {
  id: string;
  name: string;
}

interface Props {
  onClose: () => void;
  onRefresh: () => void;
  ministries: Ministry[];
}

export default function UserCreateModal({ onClose, onRefresh, ministries }: Props) {
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    birth_date: '',
    ministry_id: '',
    role: 'miembro',
    password: '',
  });

  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);

  const generatePassword = () => {
    const pwd = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
    setForm({...form, password: pwd});
    setGeneratedPassword(pwd);
  };

  const handleCreate = async () => {
    setError(null);
    setSuccess(false);

    // Validaciones
    if (!form.first_name.trim() || !form.last_name.trim()) {
      setError('El nombre y apellido son obligatorios.');
      return;
    }

    if (!form.email.trim()) {
      setError('El correo es obligatorio.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      setError('El correo no es válido.');
      return;
    }

    if (!form.password.trim()) {
      setError('Por favor genera una contraseña.');
      return;
    }

    try {
      setCreating(true);

      // 1. Crear usuario en Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (authError) {
        if (authError.message.includes('already registered') || authError.message.includes('already exists')) {
          throw new Error('Este correo ya está registrado en el sistema.');
        }
        throw authError;
      }

      const userId = authData?.user?.id;
      if (!userId) {
        throw new Error('No se pudo obtener el ID del usuario.');
      }

      // 2. Crear el usuario en la tabla members
      const { error: insertError } = await supabase.from('members').insert([
        {
          user_id: userId,
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          birth_date: form.birth_date || null,
          ministry_id: form.ministry_id || null,
          role: form.role,
          status: 'activo',
        },
      ]);

      if (insertError) throw insertError;

      setSuccess(true);
      setTimeout(() => {
        onRefresh();
        onClose();
      }, 2000);
    } catch (err: any) {
      console.error('Error:', err);
      setError(err.message || 'Error al crear el usuario.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[#0F0F0F] border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
        {/* Gradient top accent */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C9A94D]/20 to-transparent" />
        
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-zinc-800 bg-gradient-to-r from-[#0A0A0A] to-[#111111]">
          <div>
            <h2 className="text-white font-bold text-lg uppercase tracking-widest">Crear Nuevo Usuario</h2>
            <p className="text-zinc-500 text-xs uppercase tracking-widest mt-1">Gestión de Usuarios</p>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors p-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Contenido */}
        <div className="overflow-y-auto flex-1 p-8 space-y-5">
          {error && (
            <div className="p-4 bg-red-950/30 border border-red-700/30 rounded-lg text-red-400 text-sm backdrop-blur-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="p-4 bg-emerald-950/30 border border-emerald-700/30 rounded-lg text-emerald-400 text-sm backdrop-blur-sm">
              ✓ Usuario creado correctamente
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Nombre *</label>
              <input
                type="text"
                value={form.first_name}
                onChange={e => setForm({...form, first_name: e.target.value})}
                disabled={creating}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] placeholder:text-zinc-600 disabled:opacity-50 transition-all hover:border-zinc-600"
                placeholder="Nombre"
              />
            </div>

            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Apellido *</label>
              <input
                type="text"
                value={form.last_name}
                onChange={e => setForm({...form, last_name: e.target.value})}
                disabled={creating}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] placeholder:text-zinc-600 disabled:opacity-50 transition-all hover:border-zinc-600"
                placeholder="Apellido"
              />
            </div>
          </div>

          <div>
            <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Correo Electrónico *</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm({...form, email: e.target.value})}
              disabled={creating}
              className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] placeholder:text-zinc-600 disabled:opacity-50 transition-all hover:border-zinc-600"
              placeholder="usuario@ejemplo.com"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Teléfono</label>
              <input
                type="tel"
                value={form.phone}
                onChange={e => setForm({...form, phone: e.target.value})}
                disabled={creating}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] placeholder:text-zinc-600 disabled:opacity-50 transition-all hover:border-zinc-600"
                placeholder="Teléfono"
              />
            </div>

            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Fecha de Nacimiento</label>
              <input
                type="date"
                value={form.birth_date}
                onChange={e => setForm({...form, birth_date: e.target.value})}
                disabled={creating}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] [color-scheme:dark] disabled:opacity-50 transition-all hover:border-zinc-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Unidad</label>
              <select
                value={form.ministry_id}
                onChange={e => setForm({...form, ministry_id: e.target.value})}
                disabled={creating}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] [color-scheme:dark] disabled:opacity-50 transition-all hover:border-zinc-600"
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
                disabled={creating}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] [color-scheme:dark] disabled:opacity-50 transition-all hover:border-zinc-600"
              >
                <option value="miembro">Miembro</option>
                <option value="servidor">Servidor</option>
                <option value="lider">Líder</option>
                <option value="pastor">Pastor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          {/* Contraseña */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold">Contraseña Temporal *</label>
              <button
                type="button"
                onClick={generatePassword}
                disabled={creating}
                className="text-xs text-[#C9A94D] hover:text-[#D4B35F] font-semibold uppercase tracking-widest disabled:opacity-50 transition-colors"
              >
                Generar Aleatoria
              </button>
            </div>
            <input
              type="text"
              value={form.password}
              onChange={e => setForm({...form, password: e.target.value})}
              disabled={creating}
              className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] placeholder:text-zinc-600 font-mono disabled:opacity-50 transition-all hover:border-zinc-600"
              placeholder="Ingresa o genera una contraseña temporal"
            />
            {generatedPassword && (
              <p className="text-zinc-600 text-xs mt-2">💡 Contraseña generada. El usuario podrá cambiarla en su primer login.</p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-zinc-800 bg-[#0A0A0A] px-8 py-5 flex gap-3">
          <button
            onClick={handleCreate}
            disabled={creating}
            className="flex-1 py-2.5 bg-[#C9A94D] hover:bg-[#D4B35F] disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold rounded-lg text-sm uppercase tracking-widest transition-all duration-200 shadow-lg"
          >
            {creating ? 'Creando...' : 'Crear Usuario'}
          </button>
          <button
            onClick={onClose}
            disabled={creating}
            className="flex-1 py-2.5 border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-600 rounded-lg text-sm font-semibold uppercase tracking-widest transition-all duration-200 disabled:opacity-40"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
