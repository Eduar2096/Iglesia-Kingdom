import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface MemberFormData {
  first_name: string;
  last_name: string;
  birth_date: string;
  email: string;
  phone: string;
  ministry_id: string;
}

interface Ministry {
  id: string;
  name: string;
}

const INITIAL_STATE: MemberFormData = {
  first_name: '',
  last_name: '',
  birth_date: '',
  email: '',
  phone: '',
  ministry_id: '',
};

export default function MemberRegistrationForm({ onMemberAdded }: { onMemberAdded?: () => void }) {
  const [formData, setFormData] = useState<MemberFormData>(INITIAL_STATE);
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [loadingMinistries, setLoadingMinistries] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // 1. Efecto: Cargar Unidades desde Supabase
  useEffect(() => {
    async function fetchMinistries() {
      try {
        const { data, error } = await supabase
          .from('unidad')
          .select('id, name')
          .order('name');
        
        if (error) throw error;
        setMinistries(data || []);
      } catch (err) {
        console.error('Error al cargar unidades:', err);
      } finally {
        setLoadingMinistries(false);
      }
    }
    fetchMinistries();
  }, []);

  // Handler Reactivo
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Lógica de Envío
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Validación Exhaustiva de Campos Obligatorios
    if (
      !formData.first_name.trim() || 
      !formData.last_name.trim() || 
      !formData.birth_date || 
      !formData.email.trim() || 
      !formData.phone.trim() || 
      !formData.ministry_id
    ) {
      setError('Por favor, completa absolutamente todos los campos, incluyendo la unidad.');
      return;
    }

    // Validación Básica Regex para Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Por favor, ingresa un correo electrónico válido.');
      return;
    }

    try {
      setLoading(true);

      const email = formData.email.trim();
      const tempPassword = Math.random().toString(36).slice(-8); // Contraseña temporal

      // 1. Crear usuario en Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password: tempPassword,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (authError) throw authError;

      const userId = authData?.user?.id;
      if (!userId) {
        throw new Error('No se pudo obtener el ID del usuario registrado.');
      }

      // 2. Guardar datos del miembro en members con user_id
      const payload = {
        user_id: userId,  // ✅ CRÍTICO: Incluir user_id para cumplir RLS
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        birth_date: formData.birth_date,
        email: email,
        phone: formData.phone.trim(),
        unidad_id: formData.ministry_id,
        role: 'miembro',  // Default al agregar desde admin
      };

      const { error: submitError } = await supabase
        .from('members')
        .insert([payload]);

      if (submitError) throw submitError;

      // Reset y Success
      setFormData(INITIAL_STATE);
      setSuccess(true);
      
      if (onMemberAdded) onMemberAdded();
      
      // Auto-ocultar success message tras unos segundos
      setTimeout(() => setSuccess(false), 5000);

    } catch (err: any) {
      console.error('Error al guardar el miembro:', err);
      if (err.code === '23505' || err.message?.includes('already exists')) {
        setError('Acción Rechazada: Ya existe un miembro registrado con este correo electrónico.');
      } else {
        setError(err.message || 'Ocurrió un error inesperado al registrar el miembro.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-8 rounded-2xl bg-[#0A0A0A] border border-zinc-800 shadow-[0_10px_40px_rgba(0,0,0,0.8)] relative z-10 font-sans mt-10">
      
      {/* Cabecera del Formulario */}
      <div className="mb-8 text-center border-b border-zinc-800 pb-6">
        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500 tracking-tight">
          Agregar Nuevo Miembro
        </h2>
        <p className="text-zinc-500 text-sm tracking-widest mt-2 uppercase">Base de Datos Kingdom</p>
      </div>

      {/* Alertas */}
      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-950/40 border border-red-900/50 flex items-center gap-3">
          <svg className="h-5 w-5 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-red-400 text-sm font-medium">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 rounded-lg bg-emerald-950/40 border border-emerald-900/50 flex items-center gap-3">
          <svg className="h-5 w-5 text-emerald-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <p className="text-emerald-400 text-sm font-medium">¡Dato procesado! Miembro registrado con éxito en la base matriz.</p>
        </div>
      )}

      {/* Grid del Formulario */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Nombre */}
          <div className="space-y-1">
            <label htmlFor="first_name" className="text-xs tracking-widest uppercase text-zinc-400 font-semibold px-1">
              Nombre *
            </label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              className="w-full bg-[#0A0A0A] border border-zinc-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all duration-300 placeholder-zinc-700"
              placeholder="Juan"
              required
            />
          </div>

          {/* Apellido */}
          <div className="space-y-1">
            <label htmlFor="last_name" className="text-xs tracking-widest uppercase text-zinc-400 font-semibold px-1">
              Apellido *
            </label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              className="w-full bg-[#0A0A0A] border border-zinc-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all duration-300 placeholder-zinc-700"
              placeholder="Pérez"
              required
            />
          </div>

          {/* Fecha de Nacimiento */}
          <div className="space-y-1">
            <label htmlFor="birth_date" className="text-xs tracking-widest uppercase text-zinc-400 font-semibold px-1">
              Fecha de Nacimiento *
            </label>
            <input
              type="date"
              id="birth_date"
              name="birth_date"
              value={formData.birth_date}
              onChange={handleChange}
              className="w-full bg-[#0A0A0A] border border-zinc-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all duration-300 [&::-webkit-calendar-picker-indicator]:filter-[invert(1)]"
              required
            />
          </div>

          {/* Teléfono */}
          <div className="space-y-1">
            <label htmlFor="phone" className="text-xs tracking-widest uppercase text-zinc-400 font-semibold px-1">
              Teléfono *
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full bg-[#0A0A0A] border border-zinc-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all duration-300 placeholder-zinc-700"
              placeholder="Ej: +506 8888 8888"
              required
            />
          </div>

        </div>

        {/* Email Full Width */}
        <div className="space-y-1">
          <label htmlFor="email" className="text-xs tracking-widest uppercase text-zinc-400 font-semibold px-1">
            Correo Electrónico *
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full bg-[#0A0A0A] border border-zinc-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all duration-300 placeholder-zinc-700"
            placeholder="juan.perez@ejemplo.com"
            required
          />
        </div>

        {/* Unidad Dropdown */}
        <div className="space-y-1">
          <label htmlFor="ministry_id" className="text-xs tracking-widest uppercase text-zinc-400 font-semibold px-1">
            Unidad que pertenece *
          </label>
          <div className="relative">
            <select
              id="ministry_id"
              name="ministry_id"
              value={formData.ministry_id}
              onChange={handleChange}
              disabled={loadingMinistries}
              className={`w-full bg-[#0A0A0A] border border-zinc-800 text-white rounded-lg px-4 py-3 appearance-none focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all duration-300 
                ${loadingMinistries ? 'cursor-wait text-zinc-500' : 'cursor-pointer'}
              `}
              required
            >
              <option value="" disabled className="text-zinc-500">Selecciona la unidad...</option>
              {ministries.map((min) => (
                <option key={min.id} value={min.id} className="text-white bg-zinc-900 border-0">
                  {min.name}
                </option>
              ))}
            </select>
            
            {/* Custom Arrow Icon for Dropdown */}
            <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none">
              {loadingMinistries ? (
                 <svg className="animate-spin h-4 w-4 text-amber-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                 </svg>
              ) : (
                <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              )}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || loadingMinistries}
          className={`w-full relative overflow-hidden py-4 mt-4 rounded-lg font-bold tracking-widest text-sm uppercase transition-all duration-300 shadow-[0_0_20px_rgba(245,158,11,0.15)]
            ${loading || loadingMinistries
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
              : 'bg-gradient-to-r from-amber-600 to-amber-500 text-black hover:from-amber-500 hover:to-yellow-400 hover:shadow-[0_0_30px_rgba(245,158,11,0.4)] hover:scale-[1.02]'
            }`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-zinc-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Escribiendo en Archivo Central...
            </span>
          ) : (
            'Guardar Nuevo Miembro'
          )}
        </button>
      </form>
    </div>
  );
}
