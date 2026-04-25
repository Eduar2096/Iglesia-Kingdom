import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useNavigate } from 'react-router-dom';

interface PrayerRequest {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  country: string | null;
  city: string | null;
  message: string;
  contact_requested: boolean;
  user_id: string | null;
  status: 'pendiente' | 'atendida';
  created_at: string;
}

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error';
}

export default function AdminPrayerPage() {
  const navigate = useNavigate();
  const [prayers, setPrayers] = useState<PrayerRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPrayer, setSelectedPrayer] = useState<PrayerRequest | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchPrayers();
  }, []);

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = Math.random().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const fetchPrayers = async () => {
    try {
      setLoading(true);
      console.log('🙏 [AdminPrayerPage] Iniciando fetch de peticiones...');
      
      const { data, error, count, status } = await supabase
        .from('prayer_requests')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false });

      setDebugInfo({ data, error, count, status, timestamp: new Date().toISOString() });
      
      console.log('📊 [AdminPrayerPage] Response:', { data, error, count, status });
      console.log('🔍 Data length:', data?.length);
      console.log('🔍 Error message:', error?.message);
      console.log('🔍 HTTP Status:', status);
      
      if (error) {
        console.error('❌ [AdminPrayerPage] Error from Supabase:', error);
        console.error('   Código:', error.code);
        console.error('   Mensaje:', error.message);
        console.error('   Details:', error.details);
        console.error('   Hint:', error.hint);
        addToast(`🔴 Error: ${error.message}`, 'error');
        setPrayers([]);
        return;
      }

      console.log(`✅ [AdminPrayerPage] Data recibida: ${data?.length || 0} peticiones`);
      setPrayers(data || []);
    } catch (err: any) {
      console.error('💥 [AdminPrayerPage] Exception:', err);
      console.error('   Stack:', err.stack);
      setDebugInfo({ error: err, timestamp: new Date().toISOString() });
      addToast(`🔴 Exception: ${err.message}`, 'error');
      setPrayers([]);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('prayer_requests')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;

      setPrayers(prayers.map(p => p.id === id ? {...p, status: newStatus as any} : p));
      addToast('Estado actualizado', 'success');
    } catch (err: any) {
      console.error('Error:', err);
      addToast('Error al actualizar', 'error');
    }
  };

  const filteredPrayers = prayers.filter(p => {
    const matchesStatus = !filterStatus || p.status === filterStatus;
    const matchesSearch = !searchTerm ||
      p.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.email?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
      (p.city?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);

    return matchesStatus && matchesSearch;
  });

  const totalPages = Math.ceil(filteredPrayers.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedPrayers = filteredPrayers.slice(startIdx, startIdx + itemsPerPage);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const statusBadge: Record<string, string> = {
    pendiente: 'bg-yellow-600 text-white',
    atendida: 'bg-emerald-600 text-white',
  };

  const statusLabel: Record<string, string> = {
    pendiente: 'Pendiente',
    atendida: 'Atendida',
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-zinc-800/50 px-6 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div
            className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => navigate('/admin')}
          >
            <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain" />
            <span className="text-lg font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-amber-400">
              KINGDOM
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin')}
              className="px-5 py-2.5 text-sm text-[#C9A94D] border border-[#C9A94D]/30 rounded-lg font-semibold hover:bg-[#C9A94D]/10 transition-all"
            >
              ⚙️ Panel Admin
            </button>
          </div>
        </div>
      </nav>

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

      {/* Modal Detalle */}
      {selectedPrayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
          <div className="w-full max-w-2xl bg-[#0F0F0F] border border-zinc-800 rounded-xl p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold text-white">Petición de Oración</h3>
                <p className="text-zinc-400 text-sm mt-1">{formatDate(selectedPrayer.created_at)}</p>
              </div>
              <button
                onClick={() => setSelectedPrayer(null)}
                className="text-zinc-400 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-zinc-500 text-xs uppercase font-semibold mb-2">Quién lo solicita</p>
                <p className="text-white text-lg font-semibold">
                  {selectedPrayer.first_name} {selectedPrayer.last_name}
                </p>
                {selectedPrayer.email && <p className="text-zinc-400 text-sm">{selectedPrayer.email}</p>}
                {selectedPrayer.phone && <p className="text-zinc-400 text-sm">{selectedPrayer.phone}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {selectedPrayer.city && (
                  <div>
                    <p className="text-zinc-500 text-xs uppercase font-semibold mb-1">Ciudad</p>
                    <p className="text-white">{selectedPrayer.city}</p>
                  </div>
                )}
                {selectedPrayer.country && (
                  <div>
                    <p className="text-zinc-500 text-xs uppercase font-semibold mb-1">País</p>
                    <p className="text-white">{selectedPrayer.country}</p>
                  </div>
                )}
              </div>

              <div>
                <p className="text-zinc-500 text-xs uppercase font-semibold mb-2">Petición de Oración</p>
                <p className="text-white text-sm leading-relaxed bg-zinc-900/30 border border-zinc-800 rounded-lg p-4">
                  {selectedPrayer.message}
                </p>
              </div>

              <div className="flex items-center gap-4 p-4 bg-zinc-900/20 border border-zinc-800 rounded-lg">
                <div>
                  <p className="text-zinc-500 text-xs uppercase font-semibold">Desea ser contactado</p>
                  <p className="text-white text-sm mt-1">{selectedPrayer.contact_requested ? 'Sí' : 'No'}</p>
                </div>
              </div>

              <div>
                <p className="text-zinc-500 text-xs uppercase font-semibold mb-4">Cambiar Estado</p>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(statusLabel).map(([key, label]) => {
                    const isActive = selectedPrayer.status === key;
                    const isPendiente = key === 'pendiente';
                    
                    return (
                      <button
                        key={key}
                        onClick={() => updateStatus(selectedPrayer.id, key)}
                        className={`
                          relative px-6 py-3 rounded-lg font-semibold text-sm
                          transition-all duration-300 cursor-pointer
                          border-2 transform
                          ${isActive
                            ? isPendiente
                              ? 'bg-zinc-700 border-[#C9A94D] text-white shadow-lg shadow-yellow-600/40'
                              : 'bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-600/40'
                            : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300'
                          }
                          hover:scale-105 hover:shadow-lg
                          active:scale-95
                          focus:outline-none focus:ring-2 focus:ring-offset-2
                          ${isPendiente ? 'focus:ring-yellow-600/50' : 'focus:ring-emerald-600/50'}
                        `}
                      >
                        {isPendiente ? '⏳' : '✅'} {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedPrayer(null)}
              className="w-full mt-6 py-3 bg-[#C9A94D] hover:bg-[#D4B35F] text-black font-bold rounded-lg transition-all"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">🙏 Peticiones de Oración</h1>
          <p className="text-zinc-400">Gestiona todas las peticiones de oración enviadas</p>
        </div>

        {/* Debug Panel */}
        {debugInfo && debugInfo.error && (
          <div className="mb-8 p-4 bg-red-950/30 border border-red-900 rounded-lg">
            <p className="text-red-400 font-bold text-sm mb-2">🔴 Información de Error:</p>
            <div className="text-xs text-red-300 space-y-1 font-mono bg-black/30 p-2 rounded">
              <p><strong>Código:</strong> {debugInfo.error.code}</p>
              <p><strong>Mensaje:</strong> {debugInfo.error.message}</p>
              {debugInfo.error.hint && <p><strong>Hint:</strong> {debugInfo.error.hint}</p>}
              {debugInfo.error.details && <p><strong>Details:</strong> {debugInfo.error.details}</p>}
              <p><strong>Status HTTP:</strong> {debugInfo.status}</p>
            </div>
            <p className="text-red-300 text-xs mt-2">
              ⚠️ Esto probablemente es un problema de RLS (Row Level Security) en Supabase. Abre la consola del navegador para más detalles.
            </p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#0F0F0F] border border-zinc-800 rounded-lg p-6">
            <p className="text-zinc-500 text-xs uppercase font-semibold">Total</p>
            <p className="text-3xl font-bold text-white mt-2">{prayers.length}</p>
          </div>
          <div className="bg-[#0F0F0F] border border-yellow-900/30 rounded-lg p-6">
            <p className="text-zinc-500 text-xs uppercase font-semibold">Pendientes</p>
            <p className="text-3xl font-bold text-yellow-500 mt-2">{prayers.filter(p => p.status === 'pendiente').length}</p>
          </div>
          <div className="bg-[#0F0F0F] border border-emerald-900/30 rounded-lg p-6">
            <p className="text-zinc-500 text-xs uppercase font-semibold">Atendidas</p>
            <p className="text-3xl font-bold text-emerald-500 mt-2">{prayers.filter(p => p.status === 'atendida').length}</p>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex gap-3 mb-8 flex-wrap">
          <input
            type="text"
            placeholder="Buscar por nombre, correo o ciudad..."
            value={searchTerm}
            onChange={e => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="flex-1 min-w-[250px] px-4 py-2 bg-[#0F0F0F] border border-zinc-800 text-white rounded-lg focus:outline-none focus:border-[#C9A94D] transition-all"
          />

          <select
            value={filterStatus}
            onChange={e => {
              setFilterStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="px-4 py-2 bg-[#0F0F0F] border border-zinc-800 text-zinc-300 rounded-lg focus:outline-none focus:border-[#C9A94D] transition-all"
          >
            <option value="">Todos los Estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="atendida">Atendida</option>
          </select>

          <button
            onClick={fetchPrayers}
            className="px-4 py-2 bg-[#C9A94D] hover:bg-[#D4B35F] text-black font-semibold rounded-lg transition-all"
          >
            🔄 Actualizar
          </button>
        </div>

        {/* Tabla */}
        {loading ? (
          <div className="flex justify-center py-16">
            <svg className="animate-spin h-8 w-8 text-[#C9A94D]" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            </svg>
          </div>
        ) : paginatedPrayers.length === 0 ? (
          <div className="text-center py-16 text-zinc-600">
            <p>No hay peticiones de oración</p>
          </div>
        ) : (
          <>
            <div className="bg-[#0F0F0F] border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-800 bg-gradient-to-r from-[#0F0F0F] to-[#0A0A0A]">
                      <th className="px-5 py-4 text-left text-xs font-bold uppercase text-[#C9A94D]">Nombre</th>
                      <th className="px-5 py-4 text-left text-xs font-bold uppercase text-[#C9A94D]">Correo</th>
                      <th className="px-5 py-4 text-left text-xs font-bold uppercase text-[#C9A94D]">Ciudad</th>
                      <th className="px-5 py-4 text-left text-xs font-bold uppercase text-[#C9A94D]">Fecha</th>
                      <th className="px-5 py-4 text-left text-xs font-bold uppercase text-[#C9A94D]">Estado</th>
                      <th className="px-5 py-4 text-left text-xs font-bold uppercase text-[#C9A94D]">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedPrayers.map(prayer => (
                      <tr key={prayer.id} className="border-b border-zinc-800/40 hover:bg-zinc-900/30 transition-all bg-[#0A0A0A]">
                        <td className="px-5 py-4 text-white font-medium">
                          {prayer.first_name} {prayer.last_name}
                        </td>
                        <td className="px-5 py-4 text-zinc-400 text-xs truncate">
                          {prayer.email || '—'}
                        </td>
                        <td className="px-5 py-4 text-zinc-400">
                          {prayer.city || '—'}
                        </td>
                        <td className="px-5 py-4 text-zinc-500 text-xs">
                          {formatDate(prayer.created_at)}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-xs font-semibold px-3 py-1 rounded-md ${statusBadge[prayer.status]}`}>
                            {statusLabel[prayer.status]}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <button
                            onClick={() => setSelectedPrayer(prayer)}
                            className="px-4 py-2 text-xs font-semibold text-black bg-[#C9A94D] hover:bg-[#D4B35F] rounded-lg transition-all"
                          >
                            Ver Detalle
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-2 bg-[#0F0F0F] border border-zinc-800 text-white rounded-lg disabled:opacity-50"
                >
                  ← Anterior
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-2 rounded-lg ${
                      currentPage === page
                        ? 'bg-[#C9A94D] text-black font-semibold'
                        : 'bg-[#0F0F0F] border border-zinc-800 text-white'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 bg-[#0F0F0F] border border-zinc-800 text-white rounded-lg disabled:opacity-50"
                >
                  Siguiente →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
