import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { formatDate, formatTime } from '../../lib/dateUtils';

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

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [filtroStatus, setFiltroStatus] = useState('all');

  useEffect(() => {
    loadEvents();
  }, [filtroStatus]);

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
      let query = supabase
        .from('events')
        .select('*')
        .order('event_date', { ascending: true });

      if (filtroStatus !== 'all') {
        query = query.eq('status', filtroStatus);
      }

      const { data, error } = await query;
      if (error) throw error;
      setEvents(data || []);
    } catch (err: any) {
      console.error('Error:', err);
      addToast('Error al cargar eventos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eventId: string) => {
    if (!window.confirm('¿Eliminar este evento?')) return;

    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', eventId);

      if (error) throw error;
      addToast('✓ Evento eliminado', 'success');
      loadEvents();
    } catch (err: any) {
      console.error('Error:', err);
      addToast('Error al eliminar evento', 'error');
    }
  };

  const toggleStatus = async (event: Event) => {
    const newStatus = event.status === 'published' ? 'draft' : 'published';

    try {
      const { error } = await supabase
        .from('events')
        .update({ status: newStatus })
        .eq('id', event.id);

      if (error) throw error;
      addToast(`✓ Evento ${newStatus === 'published' ? 'publicado' : 'archivado'}`, 'success');
      loadEvents();
    } catch (err: any) {
      console.error('Error:', err);
      addToast('Error al cambiar estado', 'error');
    }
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
          <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-amber-400">
            📅 Gestión de Eventos
          </h1>
          <a
            href="/admin/eventos/nuevo"
            className="px-4 py-2 bg-[#C9A94D] hover:bg-[#D4B35F] text-black font-bold rounded-lg transition-all"
          >
            + Crear Evento
          </a>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Filter */}
        <div className="mb-8 flex gap-2">
          <button
            onClick={() => setFiltroStatus('all')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
              filtroStatus === 'all'
                ? 'bg-[#C9A94D] text-black'
                : 'bg-zinc-900 text-zinc-300 hover:border-[#C9A94D] border border-zinc-800'
            }`}
          >
            Todos ({events.length})
          </button>
          <button
            onClick={() => setFiltroStatus('published')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
              filtroStatus === 'published'
                ? 'bg-[#C9A94D] text-black'
                : 'bg-zinc-900 text-zinc-300 hover:border-[#C9A94D] border border-zinc-800'
            }`}
          >
            Publicados
          </button>
          <button
            onClick={() => setFiltroStatus('draft')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
              filtroStatus === 'draft'
                ? 'bg-[#C9A94D] text-black'
                : 'bg-zinc-900 text-zinc-300 hover:border-[#C9A94D] border border-zinc-800'
            }`}
          >
            Borradores
          </button>
        </div>

        {/* Events Table */}
        {loading ? (
          <div className="text-center py-20 text-zinc-400">Cargando eventos...</div>
        ) : events.length === 0 ? (
          <div className="text-center py-20 text-zinc-400">No hay eventos</div>
        ) : (
          <div className="bg-[#0F0F0F] border border-zinc-800/50 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-[#C9A94D]/20 to-amber-400/20 border-b border-zinc-800/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white">Título</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white">Fecha</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white">Hora</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white">Ubicación</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white">Estado</th>
                    <th className="px-6 py-4 text-right text-sm font-bold text-white">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event, idx) => (
                    <tr
                      key={event.id}
                      className={`border-b border-zinc-800/30 hover:bg-zinc-900/30 transition-colors ${
                        idx % 2 === 0 ? 'bg-zinc-900/10' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-white">{event.title}</p>
                          <p className="text-xs text-zinc-400">{event.slug}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {formatDate(event.event_date)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {formatTime(event.start_time)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">{event.location}</td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleStatus(event)}
                          className={`text-xs font-bold px-3 py-1 rounded-full ${
                            event.status === 'published'
                              ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-600/50'
                              : 'bg-zinc-700/50 text-zinc-400 border border-zinc-700'
                          }`}
                        >
                          {event.status === 'published' ? '✓ Publicado' : '📝 Borrador'}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <a
                            href={`/admin/eventos/${event.id}/editar`}
                            className="px-3 py-1 bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-600/50 rounded-lg text-xs font-semibold transition-all"
                          >
                            Editar
                          </a>
                          <button
                            onClick={() => handleDelete(event.id)}
                            className="px-3 py-1 bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-600/50 rounded-lg text-xs font-semibold transition-all"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
