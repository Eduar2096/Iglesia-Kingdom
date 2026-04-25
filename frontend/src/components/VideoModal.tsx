import { useEffect, useState } from 'react';

interface Props {
  videoId: string | null;
  title: string | null;
  onClose: () => void;
}

export default function VideoModal({ videoId, title, onClose }: Props) {
  const [isVisible, setIsVisible] = useState(false);

  // Efecto montado para iniciar la animacion y escuchar el ESC
  useEffect(() => {
    if (videoId) {
      // Pequeño timeout para permitir que la animación CSS actúe tras montar el DOM
      setTimeout(() => setIsVisible(true), 10);
      
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') handleClose();
      };
      
      document.body.style.overflow = 'hidden'; // Evita scrollear la pagina detras
      window.addEventListener('keydown', handleKeyDown);
      
      return () => {
        document.body.style.overflow = 'auto';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      setIsVisible(false);
    }
  }, [videoId]);

  const handleClose = () => {
    setIsVisible(false);
    // Timeout sincronizado con la duración de la transición Tailwind (300ms)
    setTimeout(() => {
      onClose();
    }, 300);
  };

  if (!videoId) return null;

  return (
    <div 
      className={`fixed inset-0 z-[9999] flex items-center justify-center transition-all duration-300 ease-in-out ${isVisible ? 'bg-black/90 backdrop-blur-xl opacity-100' : 'bg-black/0 backdrop-blur-none opacity-0'}`}
      onClick={handleClose}
    >
      {/* Botón Cerrar */}
      <button 
        onClick={handleClose}
        className="absolute top-6 right-6 text-zinc-400 hover:text-[#C9A94D] transition-colors z-50 p-2"
        aria-label="Cerrar video"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 drop-shadow-lg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Contenedor del IFrame */}
      <div 
        className={`relative w-full max-w-5xl mx-auto px-4 sm:px-6 transition-all duration-300 ease-out transform ${isVisible ? 'scale-100 translate-y-0 opacity-100' : 'scale-95 translate-y-10 opacity-0'}`}
        onClick={(e) => e.stopPropagation()} // Evitamos que al dar click dentro del video se cierre el modal
      >
        {/* Borde dorado sutil tipo cine */}
        <div className="w-full bg-black rounded-lg overflow-hidden border border-zinc-800 shadow-xl ring-1 ring-[#C9A94D]/30 hover:ring-[#C9A94D]/50 transition-all">
          <div className="relative w-full pt-[56.25%]">
            <iframe
              className="absolute top-0 left-0 w-full h-full"
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
              title={title || "YouTube video player"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </div>
        {title && (
          <div className="mt-4 text-center px-4">
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide">
              {title}
            </h2>
          </div>
        )}
      </div>
    </div>
  );
}
