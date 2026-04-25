import { useState } from 'react';
import { supabase } from '../../lib/supabase';

interface Member {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  birth_date: string;
  ministry_id: string;
  role: string;
  status: string;
  ministry?: { name: string } | null;
}

interface Props {
  member: Member;
  onClose: () => void;
  onEdit: () => void;
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrador',
  pastor: 'Pastor',
  lider: 'Líder',
  servidor: 'Servidor',
  miembro: 'Miembro',
};

const STATUS_LABELS: Record<string, string> = {
  activo: 'Activo',
  inactivo: 'Inactivo',
  suspendido: 'Suspendido',
};

export default function UserViewModal({ member, onClose, onEdit }: Props) {
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const handleChangePassword = async () => {
    setPasswordError(null);
    setPasswordSuccess(false);

    if (!newPassword.trim()) {
      setPasswordError('Por favor ingresa una nueva contraseña.');
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Las contraseñas no coinciden.');
      return;
    }

    try {
      setChangingPassword(true);

      // Actualizar contraseña del usuario
      const { error } = await supabase.auth.admin.updateUserById(member.user_id, {
        password: newPassword,
      });

      if (error) throw error;

      setPasswordSuccess(true);
      setTimeout(() => {
        setShowPasswordModal(false);
        setNewPassword('');
        setConfirmPassword('');
        setPasswordSuccess(false);
      }, 2000);
    } catch (err: any) {
      console.error('Error:', err);
      setPasswordError(err.message || 'Error al cambiar la contraseña.');
    } finally {
      setChangingPassword(false);
    }
  };

  const formatDate = (date: string) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[#111111] border border-zinc-800 rounded-2xl w-full max-w-2xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-gradient-to-r from-[#0A0A0A] to-[#111111]">
          <h2 className="text-white font-bold text-lg uppercase tracking-widest">Información del Usuario</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6 space-y-6">
          {/* Avatar y Nombre */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-600 to-amber-400 flex items-center justify-center">
              <span className="text-black font-bold text-2xl">{member.first_name.charAt(0)}</span>
            </div>
            <div>
              <h3 className="text-white font-bold text-xl">{member.first_name} {member.last_name}</h3>
              <p className="text-zinc-500 text-sm">{member.email}</p>
            </div>
          </div>

          {/* Detalles */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded-lg">
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-1">Teléfono</label>
              <p className="text-white">{member.phone || '—'}</p>
            </div>

            <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded-lg">
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-1">Fecha de Nacimiento</label>
              <p className="text-white">{formatDate(member.birth_date)}</p>
            </div>

            <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded-lg">
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-1">Unidad</label>
              <p className="text-white">{member.ministry?.name || '—'}</p>
            </div>

            <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded-lg">
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-1">Rol</label>
              <p className="text-[#C9A94D] font-semibold">{ROLE_LABELS[member.role] || member.role}</p>
            </div>

            <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded-lg">
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-1">Estado</label>
              <p className="text-emerald-400 font-semibold">{STATUS_LABELS[member.status] || member.status}</p>
            </div>

            <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded-lg">
              <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-1">ID de Usuario</label>
              <p className="text-white text-xs font-mono truncate">{member.user_id}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-zinc-800 bg-[#0A0A0A] px-6 py-4 flex gap-3">
          <button
            onClick={() => setShowPasswordModal(true)}
            className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg text-sm uppercase tracking-widest transition-all"
          >
            Cambiar Contraseña
          </button>
          <button
            onClick={onEdit}
            className="flex-1 py-2.5 bg-[#C9A94D] hover:bg-[#D4B35F] text-black font-semibold rounded-lg text-sm uppercase tracking-widest transition-all shadow-lg"
          >
            Editar
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2.5 border border-zinc-700 text-zinc-400 hover:text-white rounded-lg text-sm font-bold uppercase tracking-widest transition-all"
          >
            Cerrar
          </button>
        </div>
      </div>

      {/* Modal Cambiar Contraseña */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111111] border border-zinc-800 rounded-2xl w-full max-w-md shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
              <h3 className="text-white font-bold text-lg uppercase tracking-widest">Cambiar Contraseña</h3>
              <button onClick={() => setShowPasswordModal(false)} className="text-zinc-500 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-4">
              {passwordSuccess && (
                <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-lg text-emerald-400 text-sm text-center">
                  ✓ Contraseña actualizada correctamente
                </div>
              )}

              {passwordError && (
                <div className="p-3 bg-red-950/40 border border-red-500/40 rounded-lg text-red-400 text-sm text-center">{passwordError}</div>
              )}

              <div>
                <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Nueva Contraseña *</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  disabled={changingPassword}
                  className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 placeholder:text-zinc-700"
                />
              </div>

              <div>
                <label className="block text-zinc-500 text-xs uppercase tracking-widest font-semibold mb-2">Confirmar Contraseña *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Repite la contraseña"
                    disabled={changingPassword}
                    className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 placeholder:text-zinc-600 hover:border-zinc-600 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-[#C9A94D] transition-colors"
                  >
                    {showPassword ? (
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-14-14zM10 18a8 8 0 100-16 8 8 0 000 16zM7.354 9.529a2 2 0 10-2.83-2.83 2 2 0 002.83 2.83z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-zinc-800 bg-[#0A0A0A] px-6 py-4 flex gap-3">
              <button
                onClick={handleChangePassword}
                disabled={changingPassword || !newPassword || !confirmPassword}
                className="flex-1 py-2.5 bg-[#C9A94D] hover:bg-[#D4B35F] disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold rounded-lg text-sm uppercase tracking-widest transition-all shadow-lg"
              >
                {changingPassword ? 'Procesando...' : 'Cambiar Contraseña'}
              </button>
              <button
                onClick={() => setShowPasswordModal(false)}
                disabled={changingPassword}
                className="flex-1 py-2.5 border border-zinc-700 text-zinc-400 hover:text-white rounded-lg text-sm font-bold uppercase tracking-widest transition-all disabled:opacity-40"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
