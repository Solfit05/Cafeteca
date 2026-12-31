import React from 'react';
import { Plus } from 'lucide-react';

interface HeaderProps {
  onOpenNewCoffee: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenNewCoffee }) => {
  return (
    <header className="sticky top-0 z-30 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-[#E9E3D8] px-3.5 sm:px-4 pt-safe pb-2">
      <div className="max-w-4xl mx-auto flex items-center justify-between h-12 sm:h-13">
        {/* Brand Lockup - Limpio, tipográfico y sin icono */}
        <div className="flex items-center gap-1.5">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#261710] leading-none">
            CaféLog
          </h1>
          <span className="text-[10px] font-semibold tracking-wider uppercase text-[#C57D3E] bg-[#F4ECE1] px-1.5 py-0.5 rounded">
            Barista
          </span>
        </div>

        {/* Top Action */}
        <button
          onClick={onOpenNewCoffee}
          className="flex items-center gap-1.5 h-8 sm:h-9 px-3 sm:px-3.5 rounded-xl bg-[#261710] hover:bg-[#3D261C] active:scale-95 text-[#FBF9F5] text-xs font-semibold shadow-xs transition-all shrink-0"
        >
          <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E6A868]" />
          <span>Nuevo Café</span>
        </button>
      </div>
    </header>
  );
};
