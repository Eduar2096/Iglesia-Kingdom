import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import UserTable from '../../components/admin/UserTable';
import UserViewModal from '../../components/admin/UserViewModal';
import UserEditModal from '../../components/admin/UserEditModal';
import UserCreateModal from '../../components/admin/UserCreateModal';

interface Member {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  birth_date: string;
  ministry_id: string;
  role: 'admin' | 'pastor' | 'lider' | 'servidor' | 'miembro';
  status: 'activo' | 'inactivo' | 'suspendido';
  created_at: string;
  ministry?: { name: string } | null;
}

interface Ministry {
  id: string;
  name: string;
}

type ModalType = 'view' | 'edit' | 'create' | null;

const ROLE_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  admin: { bg: 'bg-red-950/30', text: 'text-red-400', label: 'Admin' },
  pastor: { bg: 'bg-amber-950/30', text: 'text-amber-400', label: 'Pastor' },
  lider: { bg: 'bg-blue-950/30', text: 'text-blue-400', label: 'Líder' },
  servidor: { bg: 'bg-purple-950/30', text: 'text-purple-400', label: 'Servidor' },
  miembro: { bg: 'bg-zinc-900/30', text: 'text-zinc-400', label: 'Miembro' },
};

const STATUS_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  activo: { bg: 'bg-emerald-950/30', text: 'text-emerald-400', label: 'Activo' },
  inactivo: { bg: 'bg-zinc-950/30', text: 'text-zinc-400', label: 'Inactivo' },
  suspendido: { bg: 'bg-red-950/30', text: 'text-red-400', label: 'Suspendido' },
};

export default function UsersPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState<Member[]>([]);
  const [filteredMembers, setFilteredMembers] = useState<Member[]>([]);
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [ministryFilter, setMinistryFilter] = useState<string>('');

  // Modales
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  useEffect(() => {
    fetchMinistries();
    fetchMembers();
  }, [refreshTrigger]);

  useEffect(() => {
    applyFilters();
  }, [members, searchTerm, roleFilter, statusFilter, ministryFilter]);

  const fetchMinistries = async () => {
    const { data } = await supabase.from('ministries').select('id, name').order('name');
    if (data) setMinistries(data);
  };

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('members')
        .select('*, ministry:ministry_id(name)')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setMembers((data || []) as Member[]);
    } catch (err) {
      console.error('Error fetching members:', err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = members;

    // Búsqueda
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        m =>
          m.first_name.toLowerCase().includes(term) ||
          m.last_name.toLowerCase().includes(term) ||
          m.email.toLowerCase().includes(term) ||
          m.phone.includes(term)
      );
    }

    // Rol
    if (roleFilter) {
      filtered = filtered.filter(m => m.role === roleFilter);
    }

    // Estado
    if (statusFilter) {
      filtered = filtered.filter(m => m.status === statusFilter);
    }

    // Unidad
    if (ministryFilter) {
      filtered = filtered.filter(m => m.ministry_id === ministryFilter);
    }

    setFilteredMembers(filtered);
  };

  const openViewModal = (member: Member) => {
    setSelectedMember(member);
    setActiveModal('view');
  };

  const openEditModal = (member: Member) => {
    setSelectedMember(member);
    setActiveModal('edit');
  };

  const openCreateModal = () => {
    setSelectedMember(null);
    setActiveModal('create');
  };

  const closeModal = () => {
    setActiveModal(null);
    setSelectedMember(null);
  };

  const handleRefresh = () => {
    setRefreshTrigger(t => t + 1);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] font-sans">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 flex items-center justify-between px-6 py-4 bg-black/80 backdrop-blur-xl border-b border-zinc-800">
        <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => navigate('/')}>
          <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain" />
          <span className="text-lg font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-amber-400">
            KINGDOM
          </span>
        </div>
        <button
          onClick={() => navigate('/')}
          className="text-sm text-zinc-400 hover:text-white transition-colors uppercase tracking-widest font-semibold"
        >
          ← Volver al Inicio
        </button>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-white tracking-tight">Gestión de Usuarios</h1>
          <p className="text-zinc-500 text-sm mt-2">Administra usuarios, roles y permisos del sistema</p>
        </div>

        {/* Top Bar Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {/* Búsqueda */}
          <div className="lg:col-span-2">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Buscar usuario..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] placeholder:text-zinc-600 transition-all hover:border-zinc-600"
              />
            </div>
          </div>

          {/* Filtro Rol */}
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            className="bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] [color-scheme:dark] hover:border-zinc-600 transition-all"
          >
            <option value="">Todos los roles</option>
            <option value="admin">Admin</option>
            <option value="pastor">Pastor</option>
            <option value="lider">Líder</option>
            <option value="servidor">Servidor</option>
            <option value="miembro">Miembro</option>
          </select>

          {/* Filtro Estado */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] [color-scheme:dark] hover:border-zinc-600 transition-all"
          >
            <option value="">Todos los estados</option>
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
            <option value="suspendido">Suspendido</option>
          </select>

          {/* Filtro Unidad */}
          <select
            value={ministryFilter}
            onChange={e => setMinistryFilter(e.target.value)}
            className="bg-[#0A0A0A] border border-zinc-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A94D] [color-scheme:dark] hover:border-zinc-600 transition-all"
          >
            <option value="">Todas las unidades</option>
            {ministries.map(m => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mb-8">
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#C9A94D] hover:bg-[#D4B35F] text-black font-semibold rounded-lg text-sm uppercase tracking-widest transition-all duration-200 shadow-lg"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nuevo Usuario
          </button>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-5 py-2.5 border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-600 font-semibold rounded-lg text-sm uppercase tracking-widest transition-all duration-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualizar
          </button>
        </div>

        {/* Tabla */}
        <UserTable
          members={filteredMembers}
          loading={loading}
          roleColors={ROLE_COLORS}
          statusColors={STATUS_COLORS}
          onView={openViewModal}
          onEdit={openEditModal}
        />

        {/* Modales */}
        {activeModal === 'view' && selectedMember && (
          <UserViewModal member={selectedMember} onClose={closeModal} onEdit={() => openEditModal(selectedMember)} />
        )}

        {activeModal === 'edit' && selectedMember && (
          <UserEditModal member={selectedMember} onClose={closeModal} onRefresh={handleRefresh} ministries={ministries} />
        )}

        {activeModal === 'create' && <UserCreateModal onClose={closeModal} onRefresh={handleRefresh} ministries={ministries} />}
      </div>
    </div>
  );
}
