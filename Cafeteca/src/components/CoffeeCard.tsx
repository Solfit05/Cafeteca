import React from 'react';
import { Star, Coffee, Store, Calendar, ArrowRight, Flame, Pencil } from 'lucide-react';
import { CoffeeItem, BUSINESS_TYPE_LABELS, ROAST_LABELS } from '../types/coffee';
import { direccionDeFoto } from '../services/fotos';

interface CoffeeCardProps {
  coffee: CoffeeItem;
  brewCount: number;
  averageScore?: { acidity: number; bitterness: number; sweetness: number };
  onSelect: (coffee: CoffeeItem) => void;
  onQuickBrew: (coffee: CoffeeItem) => void;
  onEdit: (coffee: CoffeeItem) => void;
}

export const CoffeeCard: React.FC<CoffeeCardProps> = ({
  coffee,
  brewCount,
  averageScore,
  onSelect,
  onQuickBrew,
  onEdit,
}) => {
  return (
    <div
      onClick={() => onSelect(coffee)}
      className="group bg-white rounded-2xl border border-[#E9E3D8] hover:border-[#D5C6B5] shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col cursor-pointer active:scale-[0.99]"
    >
      {/* Top Banner / Image Area */}
      <div className="relative aspect-16/10 sm:aspect-4/3 w-full bg-[#F4ECE1] overflow-hidden">
        {coffee.imageUrl ? (
          <img
            src={direccionDeFoto(coffee.imageUrl)}
            alt={coffee.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.currentTarget as HTMLElement).style.display = 'none';
              const parent = e.currentTarget.parentElement;
              if (parent) {
                const fallback = parent.querySelector('.image-fallback');
                if (fallback) fallback.classList.remove('hidden');
              }
            }}
          />
        ) : null}

        {/* Fallback container if image fails or doesn't exist */}
        <div
          className={`image-fallback absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#EFE5D8] to-[#DFCBB7] text-[#5C453A] ${
            coffee.imageUrl ? 'hidden' : ''
          }`}
        >
          <Coffee className="w-10 h-10 text-[#9A7458] mb-1 opacity-70" />
          <span className="text-[11px] font-semibold tracking-wide uppercase text-[#735443]">
            {coffee.roastLevel} roast
          </span>
        </div>

        {/* Roast Level Label overlay */}
        <div className="absolute top-2.5 left-2.5 bg-[#261710]/85 backdrop-blur-md text-[#FBF9F5] text-[10px] sm:text-[11px] font-medium px-2 py-0.5 rounded-md">
          {ROAST_LABELS[coffee.roastLevel]}
        </div>

        {/* Star Rating Badge overlay */}
        <div className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur-md px-1.5 py-0.5 rounded-md shadow-xs flex items-center gap-1">
          <div className="flex text-[#C57D3E]">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-3 h-3 ${
                  star <= coffee.rating ? 'fill-[#C57D3E] text-[#C57D3E]' : 'text-stone-300'
                }`}
              />
            ))}
          </div>
          <span className="text-[10px] sm:text-[11px] font-bold text-[#261710] ml-0.5">{coffee.rating}.0</span>
        </div>

        {/* Number of logged preparations badge */}
        <div className="absolute bottom-2.5 left-2.5 bg-white/90 backdrop-blur-md text-[#261710] text-[9px] sm:text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-xs">
          <Flame className="w-3 h-3 text-[#C57D3E]" />
          <span>{brewCount} {brewCount === 1 ? 'preparación' : 'preparaciones'}</span>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Coffee Title */}
          <h3 className="text-sm sm:text-base font-bold text-[#261710] tracking-tight group-hover:text-[#C57D3E] transition-colors leading-snug">
            {coffee.name}
          </h3>

          {/* Origin & Process metadata */}
          <div className="flex items-center flex-wrap gap-1.5 text-[11px] sm:text-xs text-[#7A6B63] mt-1">
            <span className="font-medium text-[#4D3E37]">{coffee.origin}</span>
            <span aria-hidden="true" className="text-[#C8BCB3]">·</span>
            <span>{coffee.process}</span>
          </div>

          {/* Place of Purchase */}
          <div className="mt-2.5 pt-2 border-t border-[#F2ECE3] flex items-center justify-between text-[11px] sm:text-xs text-[#7A6B63]">
            <div className="flex items-center gap-1.5 truncate">
              <Store className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#C57D3E] shrink-0" />
              <span className="font-medium text-[#261710] truncate">{coffee.businessName}</span>
              <span className="text-[#99877E] text-[10px] sm:text-[11px]">({BUSINESS_TYPE_LABELS[coffee.businessType]})</span>
            </div>
          </div>

          {/* Roast Date */}
          <div className="mt-1 flex items-center gap-1.5 text-[10px] sm:text-[11px] text-[#99877E]">
            <Calendar className="w-3 h-3 text-[#99877E] shrink-0" />
            <span>Tostado: {new Date(coffee.roastDate).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>

          {/* Sensory summary snippet if available */}
          {averageScore && averageScore.acidity > 0 && (
            <div className="mt-2.5 bg-[#FBF9F5] rounded-xl p-2 border border-[#ECE5DB] space-y-1">
              <div className="text-[9px] text-[#8A7970] font-medium flex justify-between px-0.5">
                <span>Perfil de sabor</span>
                <span className="text-[#C57D3E] font-semibold text-[8px]">Última por método</span>
              </div>
              <div className="grid grid-cols-3 gap-1 text-center">
                <div>
                  <span className="block text-[8px] sm:text-[9px] uppercase tracking-wider text-[#99877E]">Acidez</span>
                  <span className="text-xs font-bold text-[#261710] tabular-nums">{averageScore.acidity}/5</span>
                </div>
                <div className="border-x border-[#E6DED4]">
                  <span className="block text-[8px] sm:text-[9px] uppercase tracking-wider text-[#99877E]">Amargor</span>
                  <span className="text-xs font-bold text-[#261710] tabular-nums">{averageScore.bitterness}/5</span>
                </div>
                <div>
                  <span className="block text-[8px] sm:text-[9px] uppercase tracking-wider text-[#99877E]">Dulzor</span>
                  <span className="text-xs font-bold text-[#261710] tabular-nums">{averageScore.sweetness}/5</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Card Actions */}
        <div className="mt-3.5 pt-2.5 border-t border-[#F2ECE3] flex items-center justify-between gap-2">
          {/* Direct Edit Button in Biblioteca */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(coffee);
            }}
            className="h-9 px-2.5 sm:px-3 rounded-xl bg-[#FAF6F0] hover:bg-[#F0E6D8] active:scale-95 border border-[#E8DDCF] text-[#4A3B33] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shrink-0"
            title="Editar información de este café"
          >
            <Pencil className="w-3.5 h-3.5 text-[#C57D3E]" />
            <span>Editar</span>
          </button>

          {/* Quick Brew Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickBrew(coffee);
            }}
            className="flex-1 h-9 px-3 rounded-xl bg-[#F4ECE1] hover:bg-[#EBDDCF] active:scale-95 text-[#261710] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
          >
            <Flame className="w-3.5 h-3.5 text-[#C57D3E]" />
            <span className="sm:hidden">Preparar</span>
            <span className="hidden sm:inline">Registrar preparación</span>
          </button>

          {/* Arrow / Detail */}
          <button
            type="button"
            onClick={() => onSelect(coffee)}
            className="w-9 h-9 rounded-xl bg-white hover:bg-[#F4ECE1] border border-[#E8DDCF] flex items-center justify-center text-[#261710] shrink-0 transition-colors"
            title="Ver detalle del café"
          >
            <ArrowRight className="w-4 h-4 text-[#7A6B63]" />
          </button>
        </div>
      </div>
    </div>
  );
};
