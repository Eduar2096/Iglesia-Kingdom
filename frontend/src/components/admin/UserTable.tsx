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

interface Props {
  members: Member[];
  loading: boolean;
  roleColors: Record<string, { bg: string; text: string; label: string }>;
  statusColors: Record<string, { bg: string; text: string; label: string }>;
  onView: (member: Member) => void;
  onEdit: (member: Member) => void;
}

export default function UserTable({ members, loading, roleColors, statusColors, onView, onEdit }: Props) {
  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <svg className="animate-spin h-8 w-8 text-amber-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="text-center py-12 bg-[#111111] border border-zinc-800 rounded-2xl">
        <svg className="w-12 h-12 text-zinc-700 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.856-1.487M15 6a3 3 0 11-6 0 3 3 0 016 0zM6 20a9 9 0 0118 0v-2a9 9 0 00-18 0v2z" />
        </svg>
        <p className="text-zinc-500 text-sm">No se encontraron usuarios</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-800 shadow-xl">
      <table className="w-full">
        <thead>
          <tr className="bg-gradient-to-r from-[#0F0F0F] to-[#0A0A0A] border-b border-zinc-800/80">
            <th className="px-6 py-4 text-left text-xs font-bold text-[#C9A94D] uppercase tracking-widest">Nombre</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-[#C9A94D] uppercase tracking-widest">Correo</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-[#C9A94D] uppercase tracking-widest">Teléfono</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-[#C9A94D] uppercase tracking-widest">Unidad</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-[#C9A94D] uppercase tracking-widest">Rol</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-[#C9A94D] uppercase tracking-widest">Estado</th>
            <th className="px-6 py-4 text-center text-xs font-bold text-[#C9A94D] uppercase tracking-widest">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {members.map((member) => {
            const roleColor = roleColors[member.role];
            const statusColor = statusColors[member.status];

            return (
              <tr key={member.id} className="border-b border-zinc-800/40 hover:bg-zinc-900/20 transition-all duration-200 bg-[#0A0A0A]">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C9A94D] to-amber-400 flex items-center justify-center flex-shrink-0 shadow-md">
                      <span className="text-black font-bold text-sm">{member.first_name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">{member.first_name} {member.last_name}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-zinc-400 text-sm truncate hover:text-zinc-300 transition-colors">{member.email}</p>
                </td>
                <td className="px-6 py-4">
                  <p className="text-zinc-500 text-sm">{member.phone || '—'}</p>
                </td>
                <td className="px-6 py-4">
                  <p className="text-zinc-500 text-sm">{member.ministry?.name || '—'}</p>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold ${roleColor.bg} ${roleColor.text} shadow-sm`}>
                    {roleColor.label}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold ${statusColor.bg} ${statusColor.text} shadow-sm`}>
                    {statusColor.label}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onView(member)}
                      className="p-2 hover:bg-zinc-800/60 hover:border-[#C9A94D]/30 border border-transparent rounded-lg transition-all text-zinc-400 hover:text-[#C9A94D]"
                      title="Ver usuario"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => onEdit(member)}
                      className="p-2 hover:bg-zinc-800/60 hover:border-[#C9A94D]/30 border border-transparent rounded-lg transition-all text-zinc-400 hover:text-[#C9A94D]"
                      title="Editar usuario"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
