import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface Props {
  userEmail: string;
  onLogout: () => void;
  userRole?: string | null;
}

interface MemberInfo {
  id: string;
  first_name: string;
  last_name: string;
  birth_date: string;
  email: string;
  phone: string;
  role: string;
  unidad_id?: string | null;
  unidad_name?: string;
}

interface Unidad {
  id: string;
  name: string;
}

interface ChangePasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

type EditModalTab = 'personal' | 'security';

const inputClass =
  'w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm ' +
  'focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 transition-all placeholder:text-zinc-600 hover:border-zinc-600';

export default function Profile({ userEmail, onLogout, userRole }: Props) {
  const [member, setMember]     = useState<MemberInfo | null>(null);
  const [loading, setLoading]   = useState(true);
  const [notFound, setNotFound] = useState(false);
  const navigate = useNavigate();

  // Modo edición
  const [editing, setEditing]   = useState(false);
  const [activeTab, setActiveTab] = useState<EditModalTab>('personal');
  const [saving,  setSaving]    = useState(false);
  const [success, setSuccess]   = useState(false);
  const [editForm, setEditForm] = useState({
    first_name: '', last_name: '', phone: '', birth_date: '', unidad_id: '' as string | null,
  });

  // Formulario para crear perfil si no existe
  const [createForm, setCreateForm] = useState({
    first_name: '', last_name: '', phone: '', birth_date: '', unidad_id: '' as string | null,
  });
  const [creating, setCreating]     = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Formulario para cambiar contraseña
  const [passwordForm, setPasswordForm] = useState<ChangePasswordForm>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Unidades
  const [unidades, setUnidades] = useState<Unidad[]>([]);

  useEffect(() => {
    fetchProfile();
    fetchUnidades();
  }, [userEmail]);

  const fetchUnidades = async () => {
    const { data } = await supabase.from('unidad').select('id, name').order('name');
    if (data) setUnidades(data);
  };

  const fetchProfile = async () => {
    setLoading(true);
    setNotFound(false);
    const { data, error } = await supabase
      .from('members')
      .select('id, first_name, last_name, birth_date, email, phone, role, unidad_id, unidad!inner(name)')
      .eq('email', userEmail)
      .maybeSingle();   // no lanza error si no existe

    if (error) {
      console.error('Fetch Profile Error:', error);
      setProfileError('No se pudo conectar con la base de datos para obtener tu perfil. Por favor, intenta más tarde.');
    } else if (!data) {
      setNotFound(true);
    } else {
      const m: MemberInfo = {
        id:            data.id,
        first_name:    data.first_name,
        last_name:     data.last_name,
        birth_date:    data.birth_date,
        email:         data.email,
        phone:         data.phone,
        role:          data.role,
        unidad_id:     (data as any).unidad_id ?? null,
        unidad_name:   (data.unidad as any)?.name,
      };
      setMember(m);
      setEditForm({
        first_name:  m.first_name,
        last_name:   m.last_name,
        phone:       m.phone || '',
        birth_date:  m.birth_date || '',
        unidad_id:   m.unidad_id || null,
      });
    }
    setLoading(false);
  };

  const saveProfile = async () => {
    if (!member) return;
    setSaving(true);
    setSuccess(false);
    const { error } = await supabase
      .from('members')
      .update({
        first_name:  editForm.first_name.trim(),
        last_name:   editForm.last_name.trim(),
        phone:       editForm.phone.trim(),
        birth_date:  editForm.birth_date || null,
        unidad_id:   editForm.unidad_id || null,
      })
      .eq('id', member.id);

    setSaving(false);
    if (error) {
      alert('Error al guardar los cambios. Intenta de nuevo.');
    } else {
      setSuccess(true);
      setEditing(false);
      fetchProfile();
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  const createProfile = async () => {
    if (!createForm.first_name.trim() || !createForm.last_name.trim()) {
      setCreateError('El nombre y apellido son obligatorios.');
      return;
    }
    setCreating(true);
    setCreateError(null);
    const { error } = await supabase
      .from('members')
      .insert([{
        first_name:  createForm.first_name.trim(),
        last_name:   createForm.last_name.trim(),
        email:       userEmail,
        phone:       createForm.phone.trim() || null,
        birth_date:  createForm.birth_date || null,
        unidad_id:   createForm.unidad_id || null,
        role:       'miembro',
      }]);
    setCreating(false);
    if (error) {
      let friendlyMsg = 'Error al crear perfil. Intenta de nuevo.';
      if (error.message.includes('already exists')) {
        friendlyMsg = 'Este perfil ya existe para este correo.';
      }
      setCreateError(friendlyMsg);
    } else {
      setNotFound(false);
      fetchProfile();
    }
  };

  const changePassword = async () => {
    setPasswordError(null);
    setPasswordSuccess(false);

    // Validaciones
    if (!passwordForm.currentPassword.trim()) {
      setPasswordError('Por favor ingresa tu contraseña actual.');
      return;
    }

    if (!passwordForm.newPassword.trim()) {
      setPasswordError('Por favor ingresa una nueva contraseña.');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordError('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Las contraseñas no coinciden. Verifica la confirmación.');
      return;
    }

    if (passwordForm.newPassword === passwordForm.currentPassword) {
      setPasswordError('La nueva contraseña debe ser diferente a la actual.');
      return;
    }

    try {
      setChangingPassword(true);

      // Re-autenticar con la contraseña actual
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: userEmail,
        password: passwordForm.currentPassword,
      });

      if (signInError) {
        throw new Error('La contraseña actual es incorrecta.');
      }

      // Actualizar a la nueva contraseña
      const { error: updateError } = await supabase.auth.updateUser({
        password: passwordForm.newPassword,
      });

      if (updateError) {
        throw new Error(updateError.message);
      }

      // Éxito
      setPasswordSuccess(true);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

      // Auto-ocultar mensaje tras 4 segundos
      setTimeout(() => setPasswordSuccess(false), 4000);

    } catch (err: any) {
      console.error('Error al cambiar contraseña:', err);
      setPasswordError(err.message || 'Error al cambiar la contraseña. Intenta de nuevo.');
    } finally {
      setChangingPassword(false);
    }
  };

  const formatDate = (d: string) =>
    d ? new Date(d).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' }) : '—';

  const ROLE_BADGE: Record<string, { label: string; classes: string }> = {
    admin:   { label: 'Admin',   classes: 'bg-red-600 text-white' },
    pastor:  { label: 'Pastor',  classes: 'bg-[#C9A94D] text-black' },
    lider:   { label: 'Líder',   classes: 'bg-zinc-700 text-[#C9A94D]' },
    miembro: { label: 'Miembro', classes: 'bg-zinc-800 text-zinc-400' },
  };

  const canAccessAdmin = userRole === 'admin' || userRole === 'pastor' || userRole === 'lider';

  return (
    <div className="min-h-screen bg-[#0A0A0A] font-sans">

      {/* Navbar */}
      <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 bg-black/80 backdrop-blur-xl border-b border-zinc-800/50">
        <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => navigate('/')}>
          <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain" />
          <span className="text-xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-amber-400">KINGDOM</span>
        </div>
        <div className="flex items-center gap-3">
          {canAccessAdmin && (
            <button onClick={() => navigate('/admin')} className="text-xs text-[#C9A94D] font-bold border border-[#C9A94D]/30 px-3 py-1.5 rounded hover:bg-[#C9A94D] hover:text-black transition-all">
              Panel Admin
            </button>
          )}
          <button onClick={() => navigate('/')} className="text-sm text-zinc-400 hover:text-white transition-colors uppercase tracking-wide">
            ← Inicio
          </button>
          <button onClick={onLogout} className="text-sm px-4 py-2 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-red-400 hover:border-red-900 rounded transition-all uppercase tracking-wide">
            Cerrar Sesión
          </button>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-16">

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-24">
            <svg className="animate-spin h-8 w-8 text-[#C9A94D]" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        )}

        {/* Global Error */}
        {!loading && profileError && (
          <div className="p-8 rounded-2xl bg-red-950/20 border border-red-900/50 text-center backdrop-blur-xl shadow-2xl">
            <div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-900/30">
              <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-red-400 font-extrabold text-lg uppercase tracking-tight">Acceso Interrumpido</h3>
            <p className="text-zinc-400 text-sm mt-3 leading-relaxed">No hemos podido sincronizar con la base de datos para obtener tu perfil.</p>
            <button onClick={fetchProfile} className="mt-6 px-6 py-2 bg-red-900/30 text-red-400 border border-red-900/40 rounded-lg hover:bg-red-900/50 transition-all text-xs font-bold uppercase tracking-widest">
              Reintentar Conexión
            </button>
          </div>
        )}

        {/* Sin perfil — formulario para completar */}
        {!loading && notFound && !profileError && (
          <div className="max-w-md mx-auto">
            <div className="text-center mb-8">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#C9A94D]/20 to-amber-400/10 border border-[#C9A94D]/30 flex items-center justify-center mx-auto mb-5">
                <svg className="w-8 h-8 text-[#C9A94D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h2 className="text-white text-2xl font-extrabold mb-1">Completa tu perfil</h2>
              <p className="text-zinc-500 text-sm">Bienvenido <span className="text-[#C9A94D]">{userEmail}</span></p>
              <p className="text-zinc-600 text-xs mt-1">Ingresa tus datos para registrarte como miembro.</p>
            </div>

            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-[0_10px_40px_rgba(0,0,0,0.6)]">
              {createError && (
                <div className="p-3 bg-red-950/40 border border-red-900/50 rounded-lg text-red-400 text-xs">{createError}</div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1.5">Nombre *</label>
                  <input value={createForm.first_name} onChange={e => setCreateForm({...createForm, first_name: e.target.value})} className={inputClass} placeholder="Tu nombre" />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1.5">Apellido *</label>
                  <input value={createForm.last_name} onChange={e => setCreateForm({...createForm, last_name: e.target.value})} className={inputClass} placeholder="Tu apellido" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1.5">Teléfono</label>
                <input value={createForm.phone} onChange={e => setCreateForm({...createForm, phone: e.target.value.replace(/[^0-9+\-\s]/g, '')})} className={inputClass} placeholder="Ej: 8888-8888" inputMode="numeric" />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1.5">Fecha de Nacimiento</label>
                <input type="date" value={createForm.birth_date} onChange={e => setCreateForm({...createForm, birth_date: e.target.value})} className={`${inputClass} [color-scheme:dark]`} />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1.5">Unidad</label>
                <select value={createForm.unidad_id || ''} onChange={e => setCreateForm({...createForm, unidad_id: e.target.value || null})}
                  className={`${inputClass} [color-scheme:dark]`}>
                  <option value="">— Sin unidad —</option>
                  {unidades.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1.5">Correo <span className="text-zinc-700">(automático)</span></label>
                <input value={userEmail} disabled className={`${inputClass} opacity-40 cursor-not-allowed`} />
              </div>
              <button onClick={createProfile} disabled={creating}
                className="w-full py-3 bg-[#C9A94D] hover:bg-[#D4B35F] text-black font-semibold rounded-lg text-sm uppercase tracking-widest transition-all disabled:opacity-50 mt-2 shadow-lg">
                {creating ? 'Registrando...' : 'Registrarme como Miembro'}
              </button>
            </div>
          </div>
        )}

        {/* Perfil encontrado */}
        {!loading && member && !profileError && (
          <div>
            {/* Éxito */}
            {success && (
              <div className="mb-8 flex items-center gap-4 px-6 py-4 bg-emerald-950/30 border border-emerald-500/30 rounded-2xl text-emerald-400 text-sm shadow-[0_0_20px_rgba(16,185,129,0.1)] backdrop-blur-sm animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-bold">Actualización Exitosa</p>
                  <p className="text-emerald-500/70 text-xs">Tus cambios se han guardado en la base de datos.</p>
                </div>
              </div>
            )}

            {/* Header avatar */}
            <div className="flex flex-col items-center mb-10">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#C9A94D] to-amber-400 flex items-center justify-center mb-4 shadow-lg">
                <span className="text-black font-extrabold text-4xl">
                  {member.first_name.charAt(0).toUpperCase()}
                </span>
              </div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                {member.first_name} {member.last_name}
              </h1>
              <div className="flex items-center gap-2 mt-3">
                {member.unidad_name && (
                  <span className="px-3 py-1 text-xs font-semibold bg-[#C9A94D]/10 text-[#C9A94D] border border-[#C9A94D]/30 rounded-full uppercase tracking-widest">
                    Unidad {member.unidad_name}
                  </span>
                )}
                {(() => {
                  const badge = ROLE_BADGE[member.role] || ROLE_BADGE['miembro'];
                  return (
                    <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-widest ${badge.classes}`}>
                      {badge.label}
                    </span>
                  );
                })()}
              </div>
            </div>

            {/* Formulario de edición - Modal con Tabs */}
            {editing ? (
              <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-[#111111] border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
                  
                  {/* Header con Tabs */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-gradient-to-r from-[#0A0A0A] to-[#111111]">
                    <h2 className="text-white font-bold text-lg uppercase tracking-widest">Configuración de Cuenta</h2>
                    <button onClick={() => { setEditing(false); setActiveTab('personal'); }} className="text-zinc-500 hover:text-white transition-colors">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  {/* Tabs Navigation */}
                  <div className="flex border-b border-zinc-800 bg-[#0A0A0A] px-6">
                    <button
                      onClick={() => setActiveTab('personal')}
                      className={`flex items-center gap-2 px-6 py-4 text-sm font-bold uppercase tracking-widest transition-all border-b-2 ${
                        activeTab === 'personal'
                          ? 'text-amber-500 border-b-amber-500'
                          : 'text-zinc-500 border-b-transparent hover:text-white'
                      }`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Información Personal
                    </button>
                    <button
                      onClick={() => setActiveTab('security')}
                      className={`flex items-center gap-2 px-6 py-4 text-sm font-bold uppercase tracking-widest transition-all border-b-2 ${
                        activeTab === 'security'
                          ? 'text-amber-500 border-b-amber-500'
                          : 'text-zinc-500 border-b-transparent hover:text-white'
                      }`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      CAMBIAR CONTRASEÑA
                    </button>
                  </div>

                  {/* Contenido de Tabs */}
                  <div className="overflow-y-auto flex-1 p-6">
                    {/* TAB: INFORMACIÓN PERSONAL */}
                    {activeTab === 'personal' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Nombre</label>
                            <input value={editForm.first_name} onChange={e => setEditForm({...editForm, first_name: e.target.value})} className={inputClass} placeholder="Tu nombre" />
                          </div>
                          <div>
                            <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Apellido</label>
                            <input value={editForm.last_name} onChange={e => setEditForm({...editForm, last_name: e.target.value})} className={inputClass} placeholder="Tu apellido" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Teléfono</label>
                          <input value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value.replace(/[^0-9+\-\s]/g, '')})} className={inputClass} placeholder="Ej: 8888-8888" inputMode="numeric" />
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Fecha de Nacimiento</label>
                          <input type="date" value={editForm.birth_date} onChange={e => setEditForm({...editForm, birth_date: e.target.value})} className={`${inputClass} [color-scheme:dark]`} />
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Unidad</label>
                          <select value={editForm.unidad_id || ''} onChange={e => setEditForm({...editForm, unidad_id: e.target.value || null})} className={`${inputClass} [color-scheme:dark]`}>
                            <option value="">— Sin unidad —</option>
                            {unidades.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                          </select>
                        </div>
                        <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-lg">
                          <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Correo Electrónico</label>
                          <p className="text-white text-sm">{member.email}</p>
                          <p className="text-zinc-600 text-xs mt-2">⚠️ No se puede cambiar el correo. Contáctanos para asistencia.</p>
                        </div>
                      </div>
                    )}

                    {/* TAB: CAMBIAR CONTRASEÑA */}
                    {activeTab === 'security' && (
                      <div className="space-y-4">
                        {/* Mensaje de éxito */}
                        {passwordSuccess && (
                          <div className="p-4 bg-emerald-950/40 border border-emerald-500/40 rounded-lg flex items-center gap-3 animate-in fade-in duration-300">
                            <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                              <svg className="w-3 h-3 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <div className="flex-1">
                              <p className="text-emerald-400 text-sm font-bold">Contraseña actualizada</p>
                              <p className="text-emerald-500/70 text-xs">Tu nueva contraseña está activa desde ahora.</p>
                            </div>
                          </div>
                        )}

                        {/* Mensaje de error */}
                        {passwordError && (
                          <div className="p-4 bg-red-950/40 border border-red-500/40 rounded-lg flex items-center gap-3 animate-in fade-in duration-300">
                            <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                              <svg className="w-3 h-3 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <div className="flex-1">
                              <p className="text-red-400 text-sm font-bold">Error al cambiar contraseña</p>
                              <p className="text-red-500/70 text-xs">{passwordError}</p>
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Contraseña Actual *</label>
                          <div className="relative">
                            <input
                              type={showCurrentPassword ? 'text' : 'password'}
                              value={passwordForm.currentPassword}
                              onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                              placeholder="Ingresa tu contraseña actual"
                              className={inputClass}
                              disabled={changingPassword}
                            />
                            <button
                              type="button"
                              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-amber-500 transition-colors"
                            >
                              {showCurrentPassword ? (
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

                        <div>
                          <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Nueva Contraseña *</label>
                          <div className="relative">
                            <input
                              type={showNewPassword ? 'text' : 'password'}
                              value={passwordForm.newPassword}
                              onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                              placeholder="Mínimo 8 caracteres"
                              className={inputClass}
                              disabled={changingPassword}
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPassword(!showNewPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-amber-500 transition-colors"
                            >
                              {showNewPassword ? (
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
                            {passwordForm.newPassword && passwordForm.newPassword.length < 8 && (
                              <p className="text-xs text-red-500/70 mt-1.5">Mínimo 8 caracteres ({passwordForm.newPassword.length}/8)</p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-semibold">Confirmar Contraseña *</label>
                          <div className="relative">
                            <input
                              type={showConfirmPassword ? 'text' : 'password'}
                              value={passwordForm.confirmPassword}
                              onChange={e => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                              placeholder="Repite la nueva contraseña"
                              className={inputClass}
                              disabled={changingPassword}
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-amber-500 transition-colors"
                            >
                              {showConfirmPassword ? (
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
                            {passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword && (
                              <p className="text-xs text-red-500/70 mt-1.5">Las contraseñas no coinciden</p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer con Botones */}
                  <div className="border-t border-zinc-800 bg-[#0A0A0A] px-6 py-4 flex gap-3">
                    {activeTab === 'personal' ? (
                      <>
                        <button onClick={saveProfile} disabled={saving} className="flex-1 py-3 bg-[#C9A94D] hover:bg-[#D4B35F] disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold rounded-lg text-sm uppercase tracking-widest transition-all shadow-lg">
                          {saving ? (
                            <span className="flex items-center justify-center gap-2">
                              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                              </svg>
                              Guardando...
                            </span>
                          ) : (
                            'Guardar Cambios'
                          )}
                        </button>
                        <button onClick={() => { setEditing(false); setActiveTab('personal'); setEditForm({ first_name: member.first_name, last_name: member.last_name, phone: member.phone || '', birth_date: member.birth_date || '', unidad_id: member.unidad_id || null }); }}
                          className="flex-1 py-3 border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 rounded-lg text-sm font-bold uppercase tracking-widest transition-all">
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={changePassword} disabled={changingPassword || !passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword}
                          className="flex-1 py-3 bg-[#C9A94D] hover:bg-[#D4B35F] disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold rounded-lg text-sm uppercase tracking-widest transition-all shadow-lg">
                          {changingPassword ? (
                            <span className="flex items-center justify-center gap-2">
                              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                              </svg>
                              Procesando...
                            </span>
                          ) : (
                            'Cambiar Contraseña'
                          )}
                        </button>
                        <button onClick={() => { setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' }); setPasswordError(null); setShowCurrentPassword(false); setShowNewPassword(false); setShowConfirmPassword(false); }}
                          disabled={changingPassword}
                          className="flex-1 py-3 border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 rounded-lg text-sm font-bold uppercase tracking-widest transition-all disabled:opacity-40">
                          Limpiar
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Vista de solo lectura */
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.6)]">
                {[
                  { label: 'Correo Electrónico', value: member.email, icon: '✉️' },
                  { label: 'Teléfono',           value: member.phone || '—', icon: '📞' },
                  { label: 'Fecha de Nacimiento', value: formatDate(member.birth_date), icon: '🎂' },
                  { label: 'Unidad',              value: member.unidad_name || '—', icon: '⛪' },
                ].map((row, idx) => (
                  <div key={row.label} className={`flex items-center justify-between px-6 py-5 ${idx < 3 ? 'border-b border-zinc-800/60' : ''}`}>
                    <div className="flex items-center gap-4">
                      <span className="text-lg">{row.icon}</span>
                      <span className="text-xs tracking-widest text-zinc-500 uppercase font-semibold">{row.label}</span>
                    </div>
                    <span className="text-white font-medium text-sm">{row.value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Botones */}
            {!editing && (
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button onClick={() => setEditing(true)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#C9A94D]/10 border border-[#C9A94D]/30 text-[#C9A94D] text-sm font-semibold rounded-lg uppercase tracking-widest hover:bg-[#C9A94D]/20 transition-all">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Editar mi perfil
                </button>
                {canAccessAdmin && (
                  <button onClick={() => navigate('/admin')}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-zinc-900 border border-zinc-700 text-zinc-300 text-sm font-bold rounded-lg uppercase tracking-widest hover:border-zinc-500 hover:text-white transition-all">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    Panel Admin
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
