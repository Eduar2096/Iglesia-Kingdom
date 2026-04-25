import { useState, useEffect } from 'react';
import { getLatestChannelVideos, type YouTubeVideo } from '../lib/youtube';

export default function YouTubeTest() {
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTestVideos() {
      try {
        setLoading(true);
        setError(null);
        
        // Obtenemos explícitamente los últimos 5 videos de la API real
        const data = await getLatestChannelVideos('IglesiaKingdom', 5);
        setVideos(data.videos);
      } catch (err: any) {
        console.error('Error atrapado en componente:', err);
        setError(err.message || 'Ocurrió un error desconocido');
      } finally {
        setLoading(false);
      }
    }

    fetchTestVideos();
  }, []);

  return (
    <div className="p-8 max-w-4xl mx-auto text-white bg-black min-h-screen">
      <h2 className="text-3xl font-bold mb-6 text-[#C9A94D]">Prueba de Conexión a YouTube API</h2>
      
      {/* Estado: Cargando */}
      {loading && (
        <div className="flex justify-center items-center p-12 border border-zinc-800 rounded bg-zinc-950">
          <div className="animate-pulse text-[#C9A94D] font-bold tracking-widest uppercase\">
            Conectando a YouTube...
          </div>
        </div>
      )}

      {/* Estado: Error (Ej. API key inválida) */}
      {!loading && error && (
        <div className="bg-red-950/40 border border-red-500 p-6 rounded-md shadow-lg">
          <h3 className="text-red-400 font-bold text-xl mb-2">Error de Configuración</h3>
          <p className="text-red-200">{error}</p>
          <p className="text-sm mt-4 text-red-300/60">
            * Asegúrate de reiniciar el servidor Vite después de modificar .env.local
          </p>
        </div>
      )}

      {/* Estado: Sin datos */}
      {!loading && !error && videos.length === 0 && (
        <div className="p-6 bg-zinc-900 text-gray-400 rounded-md border border-zinc-700">
          No se encontraron videos para el canal especificado.
        </div>
      )}

      {/* Estado: Éxito con datos */}
      {!loading && !error && videos.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (
            <div key={video.id} className="bg-zinc-950 border border-zinc-800 rounded-lg overflow-hidden flex flex-col">
              <div className="relative w-full pt-[56.25%]">
                <img 
                  src={video.thumbnailUrl} 
                  alt={video.title} 
                  className="absolute top-0 left-0 w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-grow">
                <h3 className="font-bold text-sm line-clamp-2 text-white mb-2">{video.title}</h3>
                <span className="text-xs text-zinc-500 inline-block bg-zinc-900 px-2 py-1 rounded">
                  ID: {video.id}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
