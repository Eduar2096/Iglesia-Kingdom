import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

interface Unidad {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

interface Props {
  userRole: string | null;
  onLogout: () => void;
}

const inputClass =
  'w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm ' +
  'focus:outline-none focus:border-[#C9A94D] focus:ring-1 focus:ring-[#C9A94D]/30 transition-all duration-200';

export default function UnitsPage({ onLogout }: Props) {
  const navigate = useNavigate();
  const [units, setUnits] = useState<Unidad[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unidad | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchUnits();
  }, []);

  const fetchUnits = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('unidad')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setUnits(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (unit: Unidad) => {
    try {
      const newStatus = !unit.is_active;
      const { error } = await supabase
        .from('unidad')
        .update({ is_active: newStatus })
        .eq('id', unit.id);
      
      if (error) throw error;
      
      setUnits(units.map(u => u.id === unit.id ? { ...u, is_active: newStatus } : u));
    } catch (err: any) {
      alert('Error al cambiar estado: ' + err.message);
    }
  };

  const handleOpenModal = (unit?: Unidad) => {
    if (unit) {
      setEditingUnit(unit);
      setFormData({ name: unit.name, description: unit.description || '' });
    } else {
      setEditingUnit(null);
      setFormData({ name: '', description: '' });
    }
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) return;
    
    try {
      setSaving(true);
      if (editingUnit) {
        const { error } = await supabase
          .from('unidad')
          .update({ name: formData.name, description: formData.description })
          .eq('id', editingUnit.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('unidad')
          .insert([{ name: formData.name, description: formData.description, is_active: true }]);
        if (error) throw error;
      }
      
      setShowModal(false);
      fetchUnits();
    } catch (err: any) {
      alert('Error al guardar: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] font-sans text-zinc-300 pb-20">
      {/* Navbar Minimalista */}
      <nav className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-zinc-900 px-6 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => navigate('/')}>
            <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain" />
            <span className="text-lg font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-amber-400">
              KINGDOM
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/admin')} className="text-xs text-zinc-400 hover:text-[#C9A94D] transition-colors uppercase tracking-widest font-bold">
              ← Dashboard
            </button>
            <button onClick={onLogout} className="px-5 py-2.5 text-xs text-black bg-[#C9A94D] rounded-lg font-bold hover:bg-[#D4B35F] transition-all">
              Salir
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="h-[2px] w-12 bg-[#C9A94D]"></div>
              <span className="text-[#C9A94D] text-xs font-bold uppercase tracking-[0.3em]">Administración</span>
            </div>
            <h1 className="text-5xl font-black text-white mb-2 tracking-tighter">Unidades Kingdom</h1>
            <p className="text-zinc-500 text-sm max-w-xl italic">"Gestiona las unidades activas de la iglesia."</p>
          </div>
          <button 
            onClick={() => handleOpenModal()} 
            className="px-8 py-4 bg-[#C9A94D] hover:bg-[#D4B35F] text-black font-black rounded-xl text-xs uppercase tracking-widest transition-all shadow-[0_0_30px_rgba(201,169,77,0.15)] flex items-center gap-3"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
            Nueva Unidad
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-20">
            <svg className="animate-spin h-10 w-10 text-[#C9A94D]" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
          </div>
        ) : error ? (
          <div className="bg-red-900/20 border border-red-900/40 p-6 rounded-xl text-red-500 text-sm">{error}</div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {units.map(unit => (
              <div key={unit.id} className="group bg-[#0F0F0F] border border-zinc-800/40 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-[#C9A94D]/30 transition-all duration-300">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-white tracking-tight">{unit.name}</h3>
                    <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${unit.is_active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-800 text-zinc-500'}`}>
                      {unit.is_active ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>
                  <p className="text-zinc-500 text-sm leading-relaxed truncate max-w-lg">{unit.description || 'Sin descripción detallada...'}</p>
                </div>
                
                <div className="flex items-center gap-6">
                  {/* Status Toggle */}
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-[10px] uppercase font-bold text-zinc-600 tracking-tighter">Estado</span>
                    <button 
                      onClick={() => toggleStatus(unit)}
                      className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${unit.is_active ? 'bg-[#C9A94D]' : 'bg-zinc-800'}`}
                    >
                      <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-300 ${unit.is_active ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </button>
                  </div>

                  {/* Actions */}
                  <button 
                    onClick={() => handleOpenModal(unit)}
                    className="p-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-xl transition-all border border-zinc-800"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Nueva/Editar Unidad */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0F0F0F] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-8 py-6 border-b border-zinc-800 bg-[#0A0A0A]">
              <h2 className="text-xl font-bold text-white tracking-tight">{editingUnit ? 'Editar Unidad' : 'Nueva Unidad Kingdom'}</h2>
            </div>
            <div className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-black">Nombre de la Unidad</label>
                <input 
                  value={formData.name} 
                  onChange={e => setFormData({ ...formData, name: e.target.value })} 
                  className={inputClass} 
                  placeholder="Ej: Unidad de Alabanza" 
                />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2 font-black">Descripción</label>
                <textarea 
                  rows={3}
                  value={formData.description} 
                  onChange={e => setFormData({ ...formData, description: e.target.value })} 
                  className={`${inputClass} resize-none`} 
                  placeholder="Breve descripción de la unidad..." 
                />
              </div>
            </div>
            <div className="px-8 py-6 border-t border-zinc-800 bg-[#0A0A0A] flex gap-3">
              <button 
                onClick={handleSave} 
                disabled={saving || !formData.name.trim()}
                className="flex-1 py-3 bg-[#C9A94D] hover:bg-[#D4B35F] text-black font-black rounded-lg text-xs uppercase tracking-widest transition-all disabled:opacity-50 shadow-md"
              >
                {saving ? 'Guardando...' : 'Confirmar'}
              </button>
              <button 
                onClick={() => setShowModal(false)}
                className="flex-1 py-3 border border-zinc-800 text-zinc-500 hover:text-white rounded-lg text-xs uppercase font-bold tracking-widest"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
