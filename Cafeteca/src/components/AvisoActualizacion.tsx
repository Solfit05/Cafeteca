import React, { useEffect, useState } from 'react';
import { alHaberVersionNueva } from '../services/sinConexion';

/** Barra que aparece cuando hay una versión nueva descargada y lista */
export const AvisoActualizacion: React.FC = () => {
  const [actualizar, setActualizar] = useState<(() => void) | null>(null);

  useEffect(() => alHaberVersionNueva((aplicar) => setActualizar(() => aplicar)), []);

  if (!actualizar) return null;

  return (
    <div role="status" className="bg-[#261710] text-[#FBF9F5] text-xs px-4 pt-safe pb-2 flex items-center justify-between gap-3">
      <span>Hay una versión nueva de CaféLog.</span>
      <button onClick={actualizar} className="h-8 px-3 rounded-lg bg-[#C57D3E] font-semibold shrink-0">
        Actualizar
      </button>
    </div>
  );
};
