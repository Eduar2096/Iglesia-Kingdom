import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { generateSlug } from '../../lib/slugUtils';
import { generateTimeOptions, convert12hTo24h } from '../../lib/timeUtils';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error';
}

interface EventFormData {
  title: string;
  subtitle: string;
  short_description: string;
  description: string;
  event_date: string;
  start_time: string;
  end_time: string;
  location: string;
  address: string;
  maps_url: string;
  image_url: string;
  capacity: string;
  has_limited_capacity: boolean;
  requires_registration: boolean;
  is_free: boolean;
  price: string;
  status: 'published' | 'draft';
}

export default function CreatePastorEventPage() {
  const navigate = useNavigate();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    subtitle: '',
    short_description: '',
    description: '',
    event_date: '',
    start_time: '',
    end_time: '',
    location: '',
    address: '',
    maps_url: '',
    image_url: '',
    capacity: '',
    has_limited_capacity: true,
    requires_registration: false,
    is_free: true,
    price: '',
    status: 'draft',
  });

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = Math.random().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);

      // Preview local
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Upload a Supabase Storage
      const timestamp = Date.now();
      const filename = `eventos/${timestamp}-${file.name}`;
      
      const { data, error } = await supabase.storage
        .from('event-images')
        .upload(filename, file);

      if (error) throw error;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('event-images')
        .getPublicUrl(data.path);

      setFormData(prev => ({
        ...prev,
        image_url: publicUrl,
      }));

      addToast('✅ Imagen subida correctamente', 'success');
    } catch (err: any) {
      console.error('Error uploading image:', err);
      let errorMsg = err.message;
      if (err.message?.includes('Bucket not found')) {
        errorMsg = 'Bucket "event-images" no encontrado en Supabase Storage';
      }
      addToast(`❌ Error al subir imagen: ${errorMsg}`, 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validaciones
    if (!formData.title.trim()) {
      addToast('El título es requerido', 'error');
      return;
    }
    if (!formData.event_date) {
      addToast('La fecha del evento es requerida', 'error');
      return;
    }
    if (!formData.start_time) {
      addToast('La hora de inicio es requerida', 'error');
      return;
    }
    if (!formData.location.trim()) {
      addToast('La ubicación es requerida', 'error');
      return;
    }
    if (formData.has_limited_capacity && (!formData.capacity || parseInt(formData.capacity, 10) <= 0)) {
      addToast('Ingresa una capacidad válida mayor a 0', 'error');
      return;
    }

    try {
      setLoading(true);

      // Calcular precio
      let priceValue = null;
      if (formData.is_free) {
        priceValue = 0;
      } else if (formData.price.trim()) {
        priceValue = parseFloat(formData.price);
      }

      const eventData = {
        slug: generateSlug(formData.title),
        title: formData.title.trim(),
        subtitle: formData.subtitle.trim(),
        short_description: formData.short_description.trim(),
        description: formData.description.trim(),
        event_date: formData.event_date,
        start_time: convert12hTo24h(formData.start_time),
        end_time: formData.end_time ? convert12hTo24h(formData.end_time) : null,
        location: formData.location.trim(),
        address: formData.address.trim() || null,
        maps_url: formData.maps_url.trim() || null,
        image_url: formData.image_url || null,
        capacity: formData.has_limited_capacity && formData.capacity ? parseInt(formData.capacity) : null,
        requires_registration: formData.requires_registration,
        price: priceValue,
        status: formData.status,
        created_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('events')
        .insert([eventData]);

      if (error) throw error;

      addToast('✅ Evento creado exitosamente', 'success');
      setTimeout(() => navigate('/pastor/eventos'), 1500);
    } catch (err: any) {
      console.error('Error:', err);
      addToast(`❌ Error: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = 'w-full bg-[#0F0F0F] border border-zinc-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 transition-all';
  const labelClass = 'block text-sm font-semibold text-white mb-2';

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-gray-100 font-sans">
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-lg text-sm font-medium shadow-lg backdrop-blur-sm border ${
              toast.type === 'success'
                ? 'bg-emerald-600/90 text-white border-emerald-500'
                : 'bg-red-600/90 text-white border-red-500'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-zinc-800/50 px-6 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/pastor/eventos')}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              ← Volver
            </button>
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-amber-400">
              Crear Evento
            </h1>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Datos Básicos */}
          <section className="bg-[#0F0F0F] border border-zinc-800/50 rounded-xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              📋 Datos Básicos
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Título *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  placeholder="Ej: Conferencia de Liderazgo"
                  className={inputClass}
                  disabled={loading}
                />
              </div>

              <div>
                <label className={labelClass}>Subtítulo</label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={e => setFormData({...formData, subtitle: e.target.value})}
                  placeholder="Ej: Desarrollando líderes para el reino"
                  className={inputClass}
                  disabled={loading}
                />
              </div>

              <div>
                <label className={labelClass}>Descripción Corta</label>
                <input
                  type="text"
                  value={formData.short_description}
                  onChange={e => setFormData({...formData, short_description: e.target.value})}
                  placeholder="Máximo 150 caracteres"
                  maxLength={150}
                  className={inputClass}
                  disabled={loading}
                />
              </div>

              <div>
                <label className={labelClass}>Descripción Completa</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Describe los detalles completos del evento..."
                  rows={5}
                  className={inputClass + ' resize-none'}
                  disabled={loading}
                />
              </div>
            </div>
          </section>

          {/* Fecha y Hora */}
          <section className="bg-[#0F0F0F] border border-zinc-800/50 rounded-xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              📅 Fecha y Hora
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Fecha del Evento *</label>
                <input
                  type="date"
                  value={formData.event_date}
                  onChange={e => setFormData({...formData, event_date: e.target.value})}
                  className={inputClass}
                  disabled={loading}
                />
              </div>

              <div>
                <label className={labelClass}>Hora de Inicio * <span className="text-zinc-500 text-xs font-normal">(12h format)</span></label>
                <select
                  value={formData.start_time}
                  onChange={e => setFormData({...formData, start_time: e.target.value})}
                  className={inputClass}
                  disabled={loading}
                >
                  <option value="">Selecciona hora...</option>
                  {generateTimeOptions().map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Hora Final <span className="text-zinc-500 text-xs font-normal">(12h format)</span></label>
                <select
                  value={formData.end_time}
                  onChange={e => setFormData({...formData, end_time: e.target.value})}
                  className={inputClass}
                  disabled={loading}
                >
                  <option value="">Selecciona hora...</option>
                  {generateTimeOptions().map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Ubicación */}
          <section className="bg-[#0F0F0F] border border-zinc-800/50 rounded-xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              📍 Ubicación
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Ubicación *</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  placeholder="Ej: Templo Principal"
                  className={inputClass}
                  disabled={loading}
                />
              </div>

              <div>
                <label className={labelClass}>Dirección</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  placeholder="Ej: Calle Principal 123, Ciudad"
                  className={inputClass}
                  disabled={loading}
                />
              </div>

              <div>
                <label className={labelClass}>URL de Google Maps</label>
                <input
                  type="url"
                  value={formData.maps_url}
                  onChange={e => setFormData({...formData, maps_url: e.target.value})}
                  placeholder="https://maps.google.com/..."
                  className={inputClass}
                  disabled={loading}
                />
              </div>
            </div>
          </section>

          {/* Imagen */}
          <section className="bg-[#0F0F0F] border border-zinc-800/50 rounded-xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              🖼️ Imagen Principal
            </h2>
            
            <div className="space-y-4">
              <div className="border-2 border-dashed border-zinc-700 rounded-lg p-6 text-center hover:border-[#C9A94D] transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage || loading}
                  className="hidden"
                  id="image-input"
                />
                <label htmlFor="image-input" className="cursor-pointer block">
                  <p className="text-white font-semibold mb-2">
                    {uploadingImage ? '⏳ Subiendo...' : '📸 Haz clic para subir imagen'}
                  </p>
                  <p className="text-zinc-500 text-sm">PNG, JPG o WEBP (máx. 5MB)</p>
                </label>
              </div>

              {imagePreview && (
                <div className="mt-4">
                  <p className="text-white font-semibold mb-2">Vista Previa:</p>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full max-h-64 object-cover rounded-lg border border-zinc-700"
                  />
                </div>
              )}

              {formData.image_url && (
                <div className="p-3 bg-emerald-600/20 border border-emerald-600/50 rounded-lg">
                  <p className="text-emerald-400 text-sm font-semibold">✅ Imagen subida correctamente</p>
                </div>
              )}
            </div>
          </section>

          {/* Precios y Capacidad */}
          <section className="bg-[#0F0F0F] border border-zinc-800/50 rounded-xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              💰 Precios y Capacidad
            </h2>
            
            <div className="space-y-6">
              {/* Capacidad del Evento */}
              <div>
                <p className="text-sm font-semibold text-white mb-1">Capacidad del Evento</p>
                <p className="text-xs text-zinc-500 mb-4">Define si el evento tendrá límite de asistentes</p>
                
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {/* Opción: Cupos Limitados */}
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, has_limited_capacity: true})}
                    className={`p-4 rounded-lg border-2 transition-all text-center ${
                      formData.has_limited_capacity
                        ? 'border-[#C9A94D] bg-[#C9A94D]/10'
                        : 'border-zinc-800/50 bg-zinc-900/30 hover:border-zinc-700'
                    }`}
                    disabled={loading}
                  >
                    <p className="font-semibold text-white">👥 Cupos Limitados</p>
                    <p className="text-xs text-zinc-400 mt-1">Con cupo máximo</p>
                  </button>
                  
                  {/* Opción: Cupos Ilimitados */}
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, has_limited_capacity: false, capacity: ''})}
                    className={`p-4 rounded-lg border-2 transition-all text-center ${
                      !formData.has_limited_capacity
                        ? 'border-[#C9A94D] bg-[#C9A94D]/10'
                        : 'border-zinc-800/50 bg-zinc-900/30 hover:border-zinc-700'
                    }`}
                    disabled={loading}
                  >
                    <p className="font-semibold text-white">∞ Cupos Ilimitados</p>
                    <p className="text-xs text-zinc-400 mt-1">Sin restricción</p>
                  </button>
                </div>
                
                {/* Input de capacidad - solo visible si está limitado */}
                {formData.has_limited_capacity && (
                  <div className="animate-in fade-in duration-200">
                    <label className={labelClass}>Capacidad Máxima</label>
                    <input
                      type="number"
                      value={formData.capacity}
                      onChange={e => setFormData({...formData, capacity: e.target.value})}
                      placeholder="Ej: 150"
                      min="1"
                      className={inputClass}
                      disabled={loading}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer p-3 bg-zinc-900/30 border border-zinc-800 rounded-lg hover:bg-zinc-900/50 transition-all">
                  <input
                    type="checkbox"
                    checked={formData.is_free}
                    onChange={e => {
                      setFormData({...formData, is_free: e.target.checked});
                      if (e.target.checked) {
                        setFormData(prev => ({...prev, price: ''}));
                      }
                    }}
                    disabled={loading}
                    className="w-5 h-5 rounded border-[#C9A94D] cursor-pointer"
                  />
                  <span className="text-white font-semibold">Es Gratuito</span>
                </label>

                {!formData.is_free && (
                  <div>
                    <label className={labelClass}>Precio</label>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-semibold">$</span>
                      <input
                        type="number"
                        value={formData.price}
                        onChange={e => setFormData({...formData, price: e.target.value})}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                        className={inputClass}
                        disabled={loading}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Configuración */}
          <section className="bg-[#0F0F0F] border border-zinc-800/50 rounded-xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              ⚙️ Configuración
            </h2>
            
            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer p-3 bg-zinc-900/30 border border-zinc-800 rounded-lg hover:bg-zinc-900/50 transition-all">
                <input
                  type="checkbox"
                  checked={formData.requires_registration}
                  onChange={e => setFormData({...formData, requires_registration: e.target.checked})}
                  disabled={loading}
                  className="w-5 h-5 rounded border-[#C9A94D] cursor-pointer"
                />
                <span className="text-white font-semibold">Requiere Registro Previo</span>
              </label>

              <div>
                <label className={labelClass}>Estado del Evento</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value as any})}
                  className={inputClass}
                  disabled={loading}
                >
                  <option value="draft">📝 Borrador</option>
                  <option value="published">✓ Publicado</option>
                </select>
              </div>
            </div>
          </section>

          {/* Actions */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate('/pastor/eventos')}
              disabled={loading}
              className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg font-semibold transition-all disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || uploadingImage}
              className="flex-1 py-3 bg-[#C9A94D] hover:bg-[#D4B35F] text-black rounded-lg font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? '⏳ Creando...' : '✅ Crear Evento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
