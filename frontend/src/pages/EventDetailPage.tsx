import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { formatDate, formatTime } from '../lib/dateUtils';

interface Event {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  short_description: string;
  description: string;
  event_date: string;
  start_time: string;
  end_time: string | null;
  location: string;
  address: string | null;
  maps_url: string | null;
  image_url: string | null;
  capacity: number | null;
  requires_registration: boolean;
  price: number | null;
  status: string;
  created_at: string;
  updated_at: string;
}

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error';
}

export default function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [registering, setRegistering] = useState(false);
  const [heroOrientation, setHeroOrientation] = useState<'portrait' | 'landscape'>('landscape');

  useEffect(() => {
    loadEvent();
  }, [slug]);

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = Math.random().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const loadEvent = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .single();

      if (error) throw error;
      setEvent(data);
      setHeroOrientation('landscape');
    } catch (err: any) {
      console.error('Error:', err);
      addToast('Evento no encontrado', 'error');
      setTimeout(() => navigate('/eventos'), 2000);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    try {
      setRegistering(true);
      // Aquí irá la lógica de registro - por ahora solo notificamos
      addToast('¡Registro enviado! Confirmaremos tu asistencia por email.', 'success');
      setTimeout(() => setRegistering(false), 2000);
    } catch (err: any) {
      addToast('Error al registrarse', 'error');
      setRegistering(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 text-[#C9A94D] mx-auto mb-4">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" className="opacity-25" />
              <path className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
          <p className="text-zinc-400">Cargando evento...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-2">Evento no encontrado</h1>
          <button
            onClick={() => navigate('/eventos')}
            className="text-[#C9A94D] hover:text-[#D4B35F] font-semibold"
          >
            Volver a eventos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-gray-100 font-sans">
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-40 space-y-2 max-w-sm">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-lg text-sm font-medium shadow-lg ${
              toast.type === 'success'
                ? 'bg-emerald-600 text-white'
                : 'bg-red-600 text-white'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>

      {/* Back Navigation */}
      <nav className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-zinc-800/50 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/eventos')}
            className="flex items-center gap-2 text-[#C9A94D] hover:text-[#D4B35F] font-semibold transition-colors"
          >
            ← Volver a Eventos
          </button>
          <img src="/logo.png" alt="Iglesia Kingdom" className="w-8 h-8 object-contain opacity-95" />
        </div>
      </nav>

      {/* Hero Image */}
      {event.image_url ? (
        <div className={`relative w-full overflow-hidden bg-black ${heroOrientation === 'portrait' ? 'h-[30rem] md:h-[40rem]' : 'h-96 md:h-[500px]'}`}>
          <img
            src={event.image_url}
            alt={event.title}
            onLoad={e => {
              const img = e.currentTarget;
              setHeroOrientation(img.naturalHeight > img.naturalWidth ? 'portrait' : 'landscape');
            }}
            className={`w-full h-full ${heroOrientation === 'portrait' ? 'object-contain p-4 md:p-6' : 'object-cover'}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent" />
        </div>
      ) : (
        <div className="relative h-80 md:h-96 bg-gradient-to-br from-[#141414] via-[#0F0F0F] to-[#0A0A0A] border-b border-[#C9A94D]/15 flex items-center justify-center">
          <div className="text-center">
            <img src="/logo.png" alt="Iglesia Kingdom" className="w-24 h-24 object-contain mx-auto mb-3 opacity-95 drop-shadow-[0_0_14px_rgba(201,169,77,0.35)]" />
            <p className="text-sm uppercase tracking-[0.24em] text-[#C9A94D]/80 font-semibold">Iglesia Kingdom</p>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            {event.title}
          </h1>
          {event.subtitle && (
            <p className="text-xl text-[#C9A94D] font-semibold mb-6">{event.subtitle}</p>
          )}

          {/* Quick Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-[#0F0F0F] border border-zinc-800/50 rounded-lg p-4">
              <p className="text-zinc-400 text-sm font-semibold mb-1">📅 Fecha</p>
              <p className="text-white font-bold text-lg">{formatDate(event.event_date)}</p>
            </div>
            <div className="bg-[#0F0F0F] border border-zinc-800/50 rounded-lg p-4">
              <p className="text-zinc-400 text-sm font-semibold mb-1">🕐 Hora</p>
              <p className="text-white font-bold text-lg">
                {formatTime(event.start_time)}
                {event.end_time && ` - ${formatTime(event.end_time)}`}
              </p>
            </div>
            <div className="bg-[#0F0F0F] border border-zinc-800/50 rounded-lg p-4">
              <p className="text-zinc-400 text-sm font-semibold mb-1">📍 Lugar</p>
              <p className="text-white font-bold text-lg">{event.location}</p>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-8">
            {event.price === 0 && (
              <span className="text-sm bg-emerald-600/20 text-emerald-400 px-3 py-1 rounded-full border border-emerald-600/30 font-semibold">
                ✓ Gratuito
              </span>
            )}
            {event.requires_registration && (
              <span className="text-sm bg-blue-600/20 text-blue-400 px-3 py-1 rounded-full border border-blue-600/30 font-semibold">
                📝 Registro Requerido
              </span>
            )}
            {event.capacity && (
              <span className="text-sm bg-amber-600/20 text-amber-400 px-3 py-1 rounded-full border border-amber-600/30 font-semibold">
                👥 Cupos limitados
              </span>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Description */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-white mb-6">Descripción</h2>
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-lg">
              {event.description}
            </p>

            {/* Location Details */}
            {event.address && (
              <div className="mt-12 p-6 bg-[#0F0F0F] border border-zinc-800/50 rounded-lg">
                <h3 className="text-xl font-bold text-white mb-4">📍 Ubicación Completa</h3>
                <p className="text-gray-300 mb-4">{event.address}</p>
                {event.maps_url && (
                  <a
                    href={event.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#C9A94D] hover:text-[#D4B35F] font-semibold transition-colors"
                  >
                    Ver en Google Maps →
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Register Box */}
            <div className="sticky top-20 p-6 bg-gradient-to-b from-[#0F0F0F] to-[#0A0A0A] border border-[#C9A94D]/30 rounded-lg shadow-lg">
              <h3 className="text-xl font-bold text-white mb-6">Información</h3>

              {event.capacity && (
                <div className="mb-6">
                  <p className="text-zinc-400 text-sm mb-2">Cupos Disponibles</p>
                  <div className="w-full bg-zinc-800 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-[#C9A94D] to-amber-400 h-2 rounded-full"
                      style={{ width: '75%' }}
                    ></div>
                  </div>
                  <p className="text-[#C9A94D] font-semibold mt-2">3 de {event.capacity} cupos</p>
                </div>
              )}

              <button
                onClick={handleRegister}
                disabled={registering}
                className="w-full py-4 bg-gradient-to-r from-[#C9A94D] to-amber-400 hover:from-[#D4B35F] hover:to-amber-300 text-black font-bold rounded-lg transition-all disabled:opacity-50 mb-4 flex items-center justify-center gap-2"
              >
                {registering ? '⏳ Registrando...' : '✓ Inscribirse al Evento'}
              </button>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <span className="text-[#C9A94D]">✓</span>
                  <span className="text-gray-400">Confirmación por email</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-[#C9A94D]">✓</span>
                  <span className="text-gray-400">Recordatorio antes del evento</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-[#C9A94D]">✓</span>
                  <span className="text-gray-400">100% seguro y gratuito</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* More Events Section */}
      <div className="mt-20 border-t border-zinc-800/50 py-12">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">¿Buscas más eventos?</h2>
          <button
            onClick={() => navigate('/eventos')}
            className="px-8 py-3 bg-[#C9A94D] hover:bg-[#D4B35F] text-black font-bold rounded-lg transition-all"
          >
            Ver todos los eventos
          </button>
        </div>
      </div>
    </div>
  );
}
