import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

// ─── Tipos ────────────────────────────────────────────────────────────────────
interface FormData {
  first_name: string;
  last_name: string;
  birth_date: string;
  email: string;
  phone: string;
  unidad_id: string;
  role: string;
}

interface Unit {
  id: string;
  name: string;
}

const INITIAL_FORM: FormData = {
  first_name: '',
  last_name: '',
  birth_date: '',
  email: '',
  phone: '',
  unidad_id: '',
  role: 'miembro',
};

// ─── Clases reutilizables ─────────────────────────────────────────────────────
const inputClass =
  'w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 ' +
  'placeholder-zinc-600 focus:outline-none focus:border-[#C9A94D] focus:ring-1 ' +
  'focus:ring-[#C9A94D]/30 transition-all duration-200 hover:border-zinc-600 text-sm';

const labelClass =
  'block text-xs tracking-widest uppercase text-zinc-500 font-semibold mb-2';

// ─── Componente ───────────────────────────────────────────────────────────────
interface Props {
  onMemberAdded?: () => void;
}

export default function MemberForm({ onMemberAdded }: Props) {
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM);

  // Estado de Unidades (viene de la tabla 'ministries')
  const [units, setUnits] = useState<Unit[]>([]);
  const [loadingUnits, setLoadingUnits] = useState(true);

  // UX
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // ── 1. Cargar unidades desde Supabase ────────────────────────────────────
  useEffect(() => {
    async function fetchUnits() {
      try {
        const { data, error } = await supabase
          .from('unidad')
          .select('*')
          .eq('is_active', true)
          .order('name');

        if (error) throw error;
        setUnits(data ?? []);
      } catch (err) {
        console.error('Error al cargar unidades:', err);
      } finally {
        setLoadingUnits(false);
      }
    }
    fetchUnits();
  }, []);

  // ── 2. Handler campos ─────────────────────────────────────────────────────
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ── 3. Envío del formulario ───────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Validación de campos obligatorios
    const { first_name, last_name, birth_date, email, phone, unidad_id } = formData;
    if (!first_name.trim() || !last_name.trim() || !birth_date || !email.trim() || !phone.trim() || !unidad_id) {
      setError('Por favor completa todos los campos antes de continuar.');
      return;
    }

    // Validación de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    try {
      setLoading(true);

      const { error: insertError } = await supabase
        .from('members')
        .insert([{
          first_name: first_name.trim(),
          last_name: last_name.trim(),
          birth_date,
          email: email.trim(),
          phone: phone.trim(),
          unidad_id: unidad_id,
          role: formData.role,
        }]);

      if (insertError) throw insertError;

      // Éxito
      setFormData(INITIAL_FORM);
      setSuccess(true);
      if (onMemberAdded) onMemberAdded();
      setTimeout(() => setSuccess(false), 5000);

    } catch (err: any) {
      console.error('Error al registrar miembro:', err);
      if (err.code === '23505') {
        setError('Ya existe un miembro registrado con este correo electrónico.');
      } else {
        setError(err.message || 'Error inesperado. Intenta de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="w-full max-w-2xl mx-auto bg-[#0A0A0A] border border-zinc-800 rounded-2xl p-8 shadow-[0_10px_40px_rgba(0,0,0,0.8)]">

      {/* Encabezado */}
      <div className="mb-8 pb-6 border-b border-zinc-800 text-center">
        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-yellow-300 tracking-tight">
          Agregar Nuevo Miembro
        </h2>
        <p className="text-gray-500 text-xs uppercase tracking-widest mt-2">Base de Datos — Iglesia Kingdom</p>
      </div>

      {/* Alertas */}
      {error && (
        <div className="mb-6 flex items-start gap-3 p-4 bg-red-950/40 border border-red-900/50 rounded-lg">
          <svg className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-6 flex items-start gap-3 p-4 bg-emerald-950/40 border border-emerald-800/50 rounded-lg">
          <svg className="h-5 w-5 text-emerald-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <p className="text-emerald-400 text-sm">¡Miembro registrado exitosamente en el sistema!</p>
        </div>
      )}

      {/* Formulario */}
      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Fila: Nombre + Apellido */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label htmlFor="first_name" className={labelClass}>Nombre *</label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              placeholder="Juan"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="last_name" className={labelClass}>Apellido *</label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              placeholder="Pérez"
              className={inputClass}
              required
            />
          </div>
        </div>

        {/* Fila: Fecha de Nacimiento + Teléfono */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label htmlFor="birth_date" className={labelClass}>Fecha de Nacimiento *</label>
            <input
              type="date"
              id="birth_date"
              name="birth_date"
              value={formData.birth_date}
              onChange={handleChange}
              className={`${inputClass} [color-scheme:dark]`}
              required
            />
          </div>
          <div>
            <label htmlFor="phone" className={labelClass}>Teléfono *</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+506 8888-8888"
              className={inputClass}
              required
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className={labelClass}>Correo Electrónico *</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="juan.perez@ejemplo.com"
            className={inputClass}
            required
          />
        </div>

        {/* Unidad */}
        <div>
          <label htmlFor="unidad_id" className={labelClass}>Unidad *</label>
          <div className="relative">
            <select
              id="unidad_id"
              name="unidad_id"
              value={formData.unidad_id}
              onChange={handleChange}
              disabled={loadingUnits}
              className={`${inputClass} appearance-none pr-10 ${loadingUnits ? 'cursor-wait opacity-60' : 'cursor-pointer'}`}
              required
            >
              <option value="" disabled>
                {loadingUnits ? 'Cargando unidades...' : 'Selecciona una unidad'}
              </option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>

            {/* Ícono de flecha (decorativo) */}
            <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
              {loadingUnits ? (
                <svg className="animate-spin h-4 w-4 text-[#C9A94D]" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                <svg className="h-4 w-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              )}
            </div>
          </div>
        </div>

        {/* Rol del Miembro */}
        <div>
          <label htmlFor="role" className={labelClass}>Rol *</label>
          <div className="relative">
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              className={`${inputClass} appearance-none pr-10 cursor-pointer`}
              required
            >
              <option value="admin">🔑 Admin</option>
              <option value="miembro">👤 Miembro</option>
              <option value="lider">🌟 Líder</option>
              <option value="pastor">⭐ Pastor</option>
            </select>
            <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Botón */}
        <button
          type="submit"
          disabled={loading || loadingUnits}
          className={`w-full py-4 rounded-lg font-bold tracking-widest text-sm uppercase transition-all duration-300
            ${loading || loadingUnits
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              : 'bg-[#C9A94D] text-black hover:bg-[#E6C76B] hover:shadow-[0_0_25px_rgba(201,169,77,0.35)] hover:scale-[1.02]'
            }`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Guardando...
            </span>
          ) : (
            'Guardar Miembro'
          )}
        </button>

      </form>
    </div>
  );
}
