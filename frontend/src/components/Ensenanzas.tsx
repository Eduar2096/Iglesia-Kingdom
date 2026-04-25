import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLatestChannelVideos, type YouTubeVideo } from '../lib/youtube';
import VideoModal from './VideoModal';

interface Props {
  userRole?: string | null;
}

export default function Ensenanzas({ userRole }: Props) {
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  
  // Estado para el modal (video activo para reproducir)
  const [activeVideoMap, setActiveVideoMap] = useState<{id: string, title: string} | null>(null);

  useEffect(() => {
    async function fetchInitialVideos() {
      try {
        setLoading(true);
        setError(null);
        const data = await getLatestChannelVideos('IglesiaKingdom', 12);
        setVideos(data.videos);
        setNextPageToken(data.nextPageToken);
      } catch (err: any) {
        setError(err.message || 'Error desconocido al cargar enseñanzas');
      } finally {
        setLoading(false);
      }
    }

    fetchInitialVideos();
  }, []);

  const handleLoadMore = async () => {
    if (!nextPageToken || loadingMore) return;

    try {
      setLoadingMore(true);
      const data = await getLatestChannelVideos('IglesiaKingdom', 12, nextPageToken);
      
      setVideos(prevVideos => {
        const nuevos = data.videos.filter(
          nuevoVideo => !prevVideos.some(v => v.id === nuevoVideo.id)
        );
        return [...prevVideos, ...nuevos];
      });
      setNextPageToken(data.nextPageToken);
    } catch (err: any) {
      console.error('Error al cargar más:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  };

  const canAccessAdmin = userRole === 'admin' || userRole === 'pastor' || userRole === 'lider';

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-gray-100 font-sans flex flex-col relative">
      
      {/* Navbar Premium */}
      <nav className="fixed top-0 w-full z-40 flex items-center justify-between px-6 lg:px-12 py-5 bg-black/80 backdrop-blur-xl border-b border-zinc-800/50 transition-all duration-300">
        <div 
          className="flex items-center gap-4 cursor-pointer group hover:opacity-80 transition-opacity" 
          onClick={() => navigate('/')}
        >
          <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain" />
          <span className="text-xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#C9A94D] to-amber-400">
            KINGDOM
          </span>
        </div>
        <div className="hidden md:flex items-center gap-10 text-sm uppercase tracking-widest text-zinc-400 font-semibold">
          <button onClick={() => navigate('/')} className="hover:text-[#C9A94D] transition-colors duration-200">Inicio</button>
          <button className="text-white font-bold relative after:absolute after:bottom-[-4px] after:left-0 after:w-full after:h-0.5 after:bg-[#C9A94D]">Enseñanzas</button>
          {canAccessAdmin && (
            <button onClick={() => navigate('/admin')} className="hover:text-[#C9A94D] transition-colors duration-200">Panel Admin</button>
          )}
        </div>
      </nav>

      {/* Hero Header Minimalista */}
      <header className="relative pt-32 pb-16 lg:pt-48 lg:pb-24 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 tracking-tight">
            Videoteca
          </h1>
          <p className="text-zinc-400 max-w-2xl text-lg md:text-xl">
            Explora nuestra colección de predicaciones. Reflexión, fe y estudio de la palabra a un clic.
          </p>
        </div>
      </header>

      {/* Loading Skeleton */}
      {loading && (
        <main className="px-6 lg:px-12 flex-grow bg-[#0A0A0A]">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
            {[1, 2, 3, 4, 5, 6].map((sk) => (
              <div key={sk} className="flex flex-col animate-pulse">
                <div className="w-full pt-[56.25%] bg-zinc-900 rounded-lg mb-3"></div>
                <div className="h-4 bg-zinc-900 w-3/4 rounded mb-2"></div>
                <div className="h-3 bg-zinc-900 w-1/3 rounded"></div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* Main Grid View */}
      {!loading && !error && (
        <main className="px-6 lg:px-12 flex-grow bg-[#0A0A0A]">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
              {videos.map((video) => (
                <div 
                  key={video.id} 
                  className="group relative flex flex-col cursor-pointer" 
                  onClick={() => setActiveVideoMap({id: video.id, title: video.title})}
                >
                  
                  {/* Contenedor del Thumbnail */}
                  <div className="relative w-full pt-[56.25%] rounded-lg overflow-hidden bg-zinc-900 shadow-lg border border-zinc-800 hover:border-[#C9A94D]/30 transition-all">
                    <img 
                      src={video.thumbnailUrl} 
                      alt={video.title} 
                      className="absolute top-0 left-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 z-0"
                    />
                    {/* Overlay Oscuro on Hover */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 text-[#C9A94D] drop-shadow-lg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="mt-3 px-1">
                    <h3 className="text-white font-semibold text-[15px] leading-tight line-clamp-2 transition-colors duration-200 group-hover:text-[#C9A94D]">
                      {video.title}
                    </h3>
                    <p className="text-zinc-500 text-xs font-medium tracking-widest mt-2 uppercase">
                      {formatDate(video.publishedAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Button */}
            {nextPageToken && (
              <div className="mt-20 mb-10 pb-10 text-center">
                <button 
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className={`relative overflow-hidden px-10 py-3 font-semibold tracking-widest text-sm transition-all duration-200 rounded-lg outline-none
                    ${loadingMore 
                      ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed' 
                      : 'bg-[#C9A94D] hover:bg-[#D4B35F] text-black hover:scale-105 shadow-lg'
                    }`}
                >
                  {loadingMore ? 'Cargando más...' : 'Ver más de la biblioteca'}
                </button>
              </div>
            )}

            {!nextPageToken && videos.length > 0 && (
              <div className="mt-20 mb-10 pb-10 text-center flex flex-col items-center">
                <div className="w-16 h-[1px] bg-[#C9A94D]/30 mb-6"></div>
                <p className="text-zinc-600 text-sm tracking-widest uppercase font-medium">Fin del archivo histórico</p>
              </div>
            )}

          </div>
        </main>
      )}

      {/* Footer */}
      <footer className="text-center mt-auto py-10 bg-zinc-950">
        <p className="text-zinc-600 text-xs tracking-widest uppercase">
          &copy; {new Date().getFullYear()} Iglesia Kingdom. Video Network.
        </p>
      </footer>

      {/* Renderizamos el Portal / Modal. Este está fuera del stack del flujo de pantalla. */}
      {activeVideoMap && (
        <VideoModal 
          videoId={activeVideoMap.id} 
          title={activeVideoMap.title} 
          onClose={() => setActiveVideoMap(null)} 
        />
      )}
    </div>
  );
}
