import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { formatTime, formatDate } from '../lib/dateUtils';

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

export default function EventsPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [imageOrientations, setImageOrientations] = useState<Record<string, 'portrait' | 'landscape'>>({});

  useEffect(() => {
    loadEvents();
  }, []);

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = Math.random().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const loadEvents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('status', 'published')
        .order('event_date', { ascending: true });

      if (error) throw error;
      setEvents(data || []);
    } catch (err: any) {
      console.error('Error:', err);
      addToast('Error al cargar eventos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleImageLoad = (eventId: string, img: HTMLImageElement) => {
    const isPortrait = img.naturalHeight > img.naturalWidth;
    setImageOrientations(prev => ({
      ...prev,
      [eventId]: isPortrait ? 'portrait' : 'landscape',
    }));
  };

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

      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-zinc-800/50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="text-[#C9A94D] font-bold tracking-widest hover:opacity-80 transition-opacity"
          >
            ← Kingdom
          </button>
          <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-amber-400 flex items-center gap-3">
            <img src="/logo.png" alt="Iglesia Kingdom" className="w-8 h-8 object-contain" />
            <span>Eventos</span>
          </h1>
          <div className="w-24"></div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative px-6 py-20 md:py-32 bg-gradient-to-b from-[#0F0F0F] to-[#0A0A0A]">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Eventos de Kingdom
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Descubre todas nuestras actividades, conferencias y reuniones. Sé parte de la comunidad Kingdom.
          </p>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Events Grid */}
        {loading ? (
          <div className="text-center py-20">
            <p className="text-zinc-400 text-lg">⏳ Cargando eventos...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-zinc-400 text-lg">No hay eventos disponibles en este momento</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map(event => (
              (() => {
                const orientation = imageOrientations[event.id] || 'landscape';
                const isPortrait = event.image_url && orientation === 'portrait';

                return (
              <div
                key={event.id}
                onClick={() => navigate(`/eventos/${event.slug}`)}
                className={`group bg-[#0F0F0F] border border-zinc-800/50 rounded-xl overflow-hidden hover:border-[#C9A94D]/60 hover:shadow-2xl hover:shadow-[#C9A94D]/10 transition-all duration-300 cursor-pointer transform hover:-translate-y-1 ${
                  isPortrait ? 'ring-1 ring-[#C9A94D]/20' : ''
                }`}
              >
                {/* Imagen */}
                {event.image_url ? (
                  <div className={`relative ${isPortrait ? 'h-[26rem] md:h-[28rem]' : 'h-48'} overflow-hidden bg-black`}>
                    <img
                      src={event.image_url}
                      alt={event.title}
                      onLoad={e => handleImageLoad(event.id, e.currentTarget)}
                      className={`w-full h-full ${isPortrait ? 'object-contain p-3' : 'object-cover group-hover:scale-110'} transition-transform duration-300`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                  </div>
                ) : (
                  <div className="relative h-56 bg-gradient-to-br from-[#141414] via-[#0F0F0F] to-[#0A0A0A] border-b border-[#C9A94D]/15 flex items-center justify-center">
                    <div className="text-center">
                      <img src="/logo.png" alt="Iglesia Kingdom" className="w-20 h-20 object-contain mx-auto mb-2 opacity-95 drop-shadow-[0_0_12px_rgba(201,169,77,0.35)]" />
                      <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A94D]/80 font-semibold">Iglesia Kingdom</p>
                    </div>
                  </div>
                )}

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="text-lg font-bold text-white flex-1 group-hover:text-[#C9A94D] transition-colors">
                      {event.title}
                    </h3>
                  </div>

                  {event.subtitle && (
                    <p className="text-sm text-[#C9A94D] font-semibold mb-2">{event.subtitle}</p>
                  )}

                  {event.short_description && (
                    <p className="text-sm text-gray-400 mb-4 line-clamp-2">{event.short_description}</p>
                  )}

                  {/* Date & Time */}
                  <div className="flex items-center gap-2 text-sm text-zinc-400 mb-3">
                    <span>📅 {formatDate(event.event_date)}</span>
                    {event.start_time && <span>🕐 {formatTime(event.start_time)}</span>}
                  </div>

                  {/* Location */}
                  <div className="flex items-center gap-2 text-sm text-zinc-400 mb-4">
                    <span>📍 {event.location}</span>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {event.price === 0 && (
                      <span className="text-xs bg-emerald-600/20 text-emerald-400 px-2 py-1 rounded border border-emerald-600/30">
                        ✓ Gratuito
                      </span>
                    )}
                    {event.requires_registration && (
                      <span className="text-xs bg-blue-600/20 text-blue-400 px-2 py-1 rounded border border-blue-600/30">
                        📝 Registro Requerido
                      </span>
                    )}
                    {event.capacity === null ? (
                      <span className="text-xs bg-amber-600/20 text-amber-400 px-2 py-1 rounded border border-amber-600/30">
                        ∞ Cupos Ilimitados
                      </span>
                    ) : (
                      <span className="text-xs bg-amber-600/20 text-amber-400 px-2 py-1 rounded border border-amber-600/30">
                        👥 {event.capacity} cupos
                      </span>
                    )}
                  </div>

                  <button
                    className="w-full py-2.5 bg-[#C9A94D] hover:bg-[#D4B35F] text-black font-bold rounded-lg transition-all text-sm"
                  >
                    Ver Detalles
                  </button>
                </div>
              </div>
                );
              })()
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
