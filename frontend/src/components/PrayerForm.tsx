import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

interface PrayerFormProps {
  userEmail?: string | null;
  onSuccess?: () => void;
}

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error';
}

export default function PrayerForm({ userEmail, onSuccess }: PrayerFormProps) {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: userEmail || '',
    phone: '',
    country: '',
    city: '',
    prayer_request: '',
    contact_me: false,
  });

  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = Math.random().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validaciones
    if (!formData.first_name.trim()) {
      addToast('El nombre es requerido', 'error');
      return;
    }
    if (!formData.last_name.trim()) {
      addToast('El apellido es requerido', 'error');
      return;
    }
    if (!formData.email.trim()) {
      addToast('El correo es requerido', 'error');
      return;
    }
    if (!formData.prayer_request.trim()) {
      addToast('La petición de oración es requerida', 'error');
      return;
    }

    try {
      setLoading(true);

      const { data: { user } } = await supabase.auth.getUser();

      const submitData = {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || null,
        country: formData.country.trim() || null,
        city: formData.city.trim() || null,
        message: formData.prayer_request.trim(),
        contact_requested: formData.contact_me,
        user_id: user?.id || null,
        status: 'pendiente',
      };

      console.log('📝 Enviando petición de oración:', submitData);

      const { error } = await supabase
        .from('prayer_requests')
        .insert([submitData]);

      if (error) {
        console.error('❌ Error:', error.message);
        addToast('Error al enviar la petición. Intenta de nuevo.', 'error');
        return;
      }

      console.log('✅ Petición enviada exitosamente');
      addToast('✓ Hemos recibido tu petición. Estaremos orando por ti.', 'success');

      // Limpiar formulario
      setFormData({
        first_name: '',
        last_name: '',
        email: userEmail || '',
        phone: '',
        country: '',
        city: '',
        prayer_request: '',
        contact_me: false,
      });

      if (onSuccess) {
        onSuccess();
      }

    } catch (err: any) {
      console.error('❌ Exception:', err);
      addToast('Error: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full bg-[#0F0F0F] border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm ' +
    'focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 transition-all';

  const textareaClass =
    'w-full bg-[#0F0F0F] border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm ' +
    'focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 transition-all resize-none';

  return (
    <>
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

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Nombre y Apellido */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-white mb-2">Nombre *</label>
            <input
              type="text"
              value={formData.first_name}
              onChange={e => setFormData({...formData, first_name: e.target.value})}
              placeholder="Tu nombre"
              className={inputClass}
              disabled={loading}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-white mb-2">Apellido *</label>
            <input
              type="text"
              value={formData.last_name}
              onChange={e => setFormData({...formData, last_name: e.target.value})}
              placeholder="Tu apellido"
              className={inputClass}
              disabled={loading}
            />
          </div>
        </div>

        {/* Email y Teléfono */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-white mb-2">Correo Electrónico *</label>
            <input
              type="email"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
              placeholder="tu@correo.com"
              className={inputClass}
              disabled={loading}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-white mb-2">Teléfono</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={e => setFormData({...formData, phone: e.target.value})}
              placeholder="+1 (555) 123-4567"
              className={inputClass}
              disabled={loading}
            />
          </div>
        </div>

        {/* País y Ciudad */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-white mb-2">País</label>
            <input
              type="text"
              value={formData.country}
              onChange={e => setFormData({...formData, country: e.target.value})}
              placeholder="Tu país"
              className={inputClass}
              disabled={loading}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-white mb-2">Ciudad</label>
            <input
              type="text"
              value={formData.city}
              onChange={e => setFormData({...formData, city: e.target.value})}
              placeholder="Tu ciudad"
              className={inputClass}
              disabled={loading}
            />
          </div>
        </div>

        {/* Petición de Oración */}
        <div>
          <label className="block text-sm font-semibold text-white mb-2">Petición de Oración *</label>
          <textarea
            value={formData.prayer_request}
            onChange={e => setFormData({...formData, prayer_request: e.target.value})}
            placeholder="Cuéntanos qué está en tu corazón. ¿Por qué te gustaría que oremos?"
            rows={8}
            className={textareaClass}
            disabled={loading}
          />
          <p className="text-zinc-500 text-xs mt-2">Mínimo 10 caracteres</p>
        </div>

        {/* Checkboxes */}
        <div className="space-y-3 p-4 bg-zinc-900/20 border border-zinc-800 rounded-lg">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={formData.contact_me}
              onChange={e => setFormData({...formData, contact_me: e.target.checked})}
              className="w-5 h-5 rounded bg-[#0F0F0F] border border-[#C9A94D] checked:bg-[#C9A94D] cursor-pointer"
              disabled={loading}
            />
            <span className="text-sm text-white group-hover:text-[#C9A94D] transition-colors">
              Deseo ser contactado
            </span>
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-[#C9A94D] hover:bg-[#D4B35F] disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold text-lg rounded-lg transition-all shadow-lg hover:shadow-xl"
        >
          {loading ? '⏳ Enviando...' : '🙏 Enviar Petición'}
        </button>

        <p className="text-center text-zinc-500 text-xs">
          Los campos marcados con * son obligatorios
        </p>
      </form>
    </>
  );
}
