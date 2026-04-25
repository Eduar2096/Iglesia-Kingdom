import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface Props {
  onLoginSuccess?: (email: string) => void;
  initialMode?: AuthMode;
}

type AuthMode = 'login' | 'signup';

interface Unit {
  id: string;
  name: string;
}

interface SignupForm {
  first_name: string;
  last_name: string;
  birth_date: string;
  email: string;
  phone: string;
  unidad_id: string;
  password: string;
}

const INITIAL_SIGNUP: SignupForm = {
  first_name: '',
  last_name: '',
  birth_date: '',
  email: '',
  phone: '',
  unidad_id: '',
  password: '',
};

const inputClass =
  'w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm ' +
  'placeholder-zinc-600 focus:outline-none focus:border-[#C9A94D] focus:ring-1 ' +
  'focus:ring-[#C9A94D]/30 transition-all duration-200 hover:border-zinc-600';

const labelClass = 'block text-xs tracking-widest uppercase text-zinc-500 font-semibold mb-2';

export default function Login({ onLoginSuccess, initialMode = 'login' }: Props) {
  const [mode, setMode] = useState<AuthMode>(initialMode);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup state
  const [signupForm, setSignupForm] = useState<SignupForm>(INITIAL_SIGNUP);

  // Unidades para el select
  const [units, setUnits] = useState<Unit[]>([]);
  const [loadingUnits, setLoadingUnits] = useState(true);

  // UX
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Unidades fallback si Supabase no tiene datos aún
  const FALLBACK_UNITS: Unit[] = [
    { id: 'azul', name: 'Azul' },
    { id: 'rojo', name: 'Rojo' },
    { id: 'amarillo', name: 'Amarillo' },
    { id: 'verde', name: 'Verde' },
    { id: 'anaranjado', name: 'Anaranjado' },
  ];

  // Cargar unidades desde Supabase
  useEffect(() => {
    supabase
      .from('unidad')
      .select('id, name')
      .order('name')
      .then(({ data, error }) => {
        if (error || !data || data.length === 0) {
          // Si hay error o la tabla está vacía, usar fallback
          setUnits(FALLBACK_UNITS);
        } else {
          setUnits(data);
        }
        setLoadingUnits(false);
      });
  }, []);

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setError(null);
    setSuccessMsg(null);
    setLoginEmail('');
    setLoginPassword('');
    setSignupForm(INITIAL_SIGNUP);
  };

  const handleSignupChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setSignupForm({ ...signupForm, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    try {
      setLoading(true);

      // ── LOGIN ────────────────────────────────────────────────────────────
      if (mode === 'login') {
        if (!loginEmail.trim() || !loginPassword.trim()) {
          setError('Por favor completa todos los campos.');
          return;
        }
        if (loginPassword.length < 6) {
          setError('La contraseña debe tener al menos 6 caracteres.');
          return;
        }

        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: loginEmail,
          password: loginPassword,
        });

        if (authError) {
          throw new Error(
            authError.message === 'Invalid login credentials'
              ? 'Credenciales incorrectas. Verifica tu correo y contraseña.'
              : authError.message
          );
        }
        if (data.user && onLoginSuccess) onLoginSuccess(data.user.email ?? '');

        // ── REGISTRO ─────────────────────────────────────────────────────────
      } else {
        const { first_name, last_name, birth_date, email, phone, unidad_id, password } = signupForm;

        // Validación campos
        if (!first_name.trim() || !last_name.trim() || !birth_date || !email.trim() || !phone.trim() || !unidad_id || !password) {
          setError('Por favor completa todos los campos antes de continuar.');
          return;
        }
        if (password.length < 6) {
          setError('La contraseña debe tener al menos 6 caracteres.');
          return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          setError('Ingresa un correo electrónico válido.');
          return;
        }

        // 1. Crear usuario en Supabase Auth
        const { data: authData, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) throw signUpError;

        // 2. Extraer el ID único del usuario (user_id)
        const userId = authData?.user?.id;
        if (!userId) {
          throw new Error('No se pudo generar un ID de usuario válido.');
        }

        // 3. Guardar el registro en la tabla 'members' vinculado al user_id
        const { error: insertError } = await supabase
          .from('members')
          .insert([{
            user_id: userId,
            first_name: first_name.trim(),
            last_name: last_name.trim(),
            birth_date,
            email: email.trim(),
            phone: phone.trim(),
            unidad_id: unidad_id,
            role: 'miembro' // Rol por defecto profesional
          }]);

        if (insertError) {
          console.error('Error al insertar miembro:', insertError);
          throw new Error('Se creó el acceso pero no se pudo completar el perfil. Por favor, intenta iniciar sesión para completar tus datos.');
        }

        // 4. Verificar si se inició sesión automáticamente o requiere confirmación
        if (authData.session) {
          if (onLoginSuccess) onLoginSuccess(email);
        } else {
          setSuccessMsg('¡Registro exitoso! Revisa tu correo electrónico para confirmar tu cuenta.');
          setSignupForm(INITIAL_SIGNUP);
        }
      }

    } catch (err: any) {
      console.error('Error Auth:', err);
      
      let friendlyMsg = err.message || 'Ocurrió un error inesperado.';

      // Traducciones profesionales de errores comunes de Supabase
      if (friendlyMsg.includes('User already registered') || friendlyMsg.includes('already exists')) {
        friendlyMsg = 'Este correo ya está registrado. Inicia sesión o usa otro correo.';
      } else if (friendlyMsg.includes('Invalid login credentials')) {
        friendlyMsg = 'Correo o contraseña incorrectos. Por favor, verifica tus datos.';
      } else if (friendlyMsg.includes('Email not confirmed')) {
        friendlyMsg = 'Tu correo aún no ha sido confirmado. Revisa tu bandeja de entrada.';
      } else if (friendlyMsg.includes('Too many requests')) {
        friendlyMsg = 'Demasiados intentos. Por favor, espera un momento antes de volver a intentarlo.';
      }

      setError(friendlyMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">

      {/* Resplandor decorativo sutil */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-96 bg-[#C9A94D]/3 blur-[140px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md bg-[#0F0F0F] border border-zinc-800 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.6)] relative z-10 overflow-hidden">
        {/* Gradient top accent */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C9A94D]/20 to-transparent" />
        
        <div className="p-8 sm:p-10">
          {/* Logo con Título oficial */}
          <div className="flex flex-col items-center mb-8">
            <img src="/logo-titulo.png" alt="Iglesia Kingdom" className="w-48 object-contain mb-6" />
            <h1 className="text-2xl font-bold text-white tracking-tight text-center">
              {mode === 'login' ? 'Acceso al Sistema' : 'Crear Cuenta'}
            </h1>
            <p className="text-zinc-500 text-xs tracking-widest uppercase mt-2">Iglesia Kingdom</p>
          </div>

          {/* Tabs mejorados */}
          <div className="grid grid-cols-2 gap-2 mb-8 p-1 bg-zinc-950/50 rounded-lg border border-zinc-800">
            <button type="button" onClick={() => switchMode('login')}
              className={`py-2.5 text-xs font-semibold uppercase tracking-widest transition-all duration-200 rounded-md ${mode === 'login' ? 'bg-[#C9A94D] text-black shadow-lg' : 'bg-transparent text-zinc-400 hover:text-white'}`}>
              Iniciar Sesión
            </button>
            <button type="button" onClick={() => switchMode('signup')}
              className={`py-2.5 text-xs font-semibold uppercase tracking-widest transition-all duration-200 rounded-md ${mode === 'signup' ? 'bg-[#C9A94D] text-black shadow-lg' : 'bg-transparent text-zinc-400 hover:text-white'}`}>
              Registrarse
            </button>
          </div>

          {/* Alertas mejoradas */}
          {error && (
            <div className="mb-6 flex items-start gap-3 p-4 bg-red-950/30 border border-red-700/30 rounded-lg backdrop-blur-sm">
              <svg className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {successMsg && (
            <div className="mb-6 flex items-start gap-3 p-4 bg-emerald-950/30 border border-emerald-700/30 rounded-lg backdrop-blur-sm">
              <svg className="h-5 w-5 text-emerald-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <p className="text-emerald-400 text-sm">{successMsg}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

          {/* ── LOGIN ─────────────────────────────────────────────────────── */}
          {mode === 'login' && (
            <>
              <div>
                <label className={labelClass}>Correo Electrónico</label>
                <input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)}
                  placeholder="tu@correo.com" className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Contraseña</label>
                <input type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)}
                  placeholder="••••••••" className={`${inputClass} tracking-widest`} required />
              </div>
            </>
          )}

          {/* ── REGISTRO ──────────────────────────────────────────────────── */}
          {mode === 'signup' && (
            <>
              {/* Nombre + Apellido */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Nombre *</label>
                  <input type="text" name="first_name" value={signupForm.first_name}
                    onChange={handleSignupChange} placeholder="Juan Fernando"
                    autoComplete="given-name"
                    className={inputClass} required />
                </div>
                <div>
                  <label className={labelClass}>Apellido *</label>
                  <input type="text" name="last_name" value={signupForm.last_name}
                    onChange={handleSignupChange} placeholder="Vargas Ugarte"
                    autoComplete="family-name"
                    className={inputClass} required />
                </div>
              </div>

              {/* Fecha de nacimiento */}
              <div>
                <label className={labelClass}>Fecha de Nacimiento *</label>
                <input type="date" name="birth_date" value={signupForm.birth_date}
                  onChange={handleSignupChange}
                  autoComplete="bday"
                  className={`${inputClass} [color-scheme:dark]`} required />
              </div>

              {/* Correo */}
              <div>
                <label className={labelClass}>Correo Electrónico *</label>
                <input type="email" name="email" value={signupForm.email}
                  onChange={handleSignupChange} placeholder="tu@correo.com"
                  autoComplete="email"
                  className={inputClass} required />
              </div>

              {/* Teléfono — solo números */}
              <div>
                <label className={labelClass}>Teléfono *</label>
                <input
                  type="tel"
                  name="phone"
                  value={signupForm.phone}
                  onChange={(e) => {
                    // Permitir solo dígitos, +, -, espacios
                    const val = e.target.value.replace(/[^0-9+\-\s]/g, '');
                    setSignupForm({ ...signupForm, phone: val });
                  }}
                  placeholder="88888888"
                  inputMode="numeric"
                  autoComplete="tel"
                  className={inputClass}
                  required
                />
              </div>

              {/* Unidad */}
              <div>
                <label className={labelClass}>Unidad *</label>
                <div className="relative">
                  <select name="unidad_id" value={signupForm.unidad_id}
                    onChange={handleSignupChange} disabled={loadingUnits}
                    className={`${inputClass} appearance-none pr-10 ${loadingUnits ? 'opacity-60 cursor-wait' : 'cursor-pointer'}`}
                    required>
                    <option value="" disabled>
                      {loadingUnits ? 'Cargando...' : 'Selecciona una unidad'}
                    </option>
                    {units.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                    <svg className="h-4 w-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Contraseña */}
              <div>
                <label className={labelClass}>
                  Contraseña * <span className="text-zinc-600 normal-case">(mín. 6 caracteres)</span>
                </label>
                <input type="password" name="password" value={signupForm.password}
                  onChange={handleSignupChange} placeholder="••••••••"
                  autoComplete="new-password"
                  className={`${inputClass} tracking-widest`} required minLength={6} />
              </div>
            </>
          )}

          {/* Botón mejorado */}
          <button type="submit" disabled={loading}
            className={`w-full py-3 rounded-lg font-semibold tracking-widest text-sm uppercase transition-all duration-200 mt-6 ${loading ? 'bg-zinc-800/50 text-zinc-500 cursor-not-allowed' : 'bg-[#C9A94D] text-black hover:bg-[#D4B35F] hover:shadow-[0_0_20px_rgba(201,169,77,0.3)] active:scale-[0.98]'}`}>
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Procesando...
              </span>
            ) : (
              mode === 'login' ? 'Ingresar al Sistema' : 'Crear Cuenta'
            )}
          </button>
        </form>

          {/* Link de cambio de modo */}
          <div className="mt-6 pt-6 border-t border-zinc-800 text-center">
            {mode === 'login' ? (
              <p className="text-zinc-400 text-sm">
                ¿No tienes cuenta?{' '}
                <button onClick={() => switchMode('signup')} className="text-[#C9A94D] hover:text-[#D4B35F] font-semibold transition-colors duration-200">
                  Regístrate aquí
                </button>
              </p>
            ) : (
              <p className="text-zinc-400 text-sm">
                ¿Ya tienes cuenta?{' '}
                <button onClick={() => switchMode('login')} className="text-[#C9A94D] hover:text-[#D4B35F] font-semibold transition-colors duration-200">
                  Inicia sesión
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
