import React, { useState, useEffect } from 'react';
import { X, Star, Store, Camera, Coffee } from 'lucide-react';
import { CoffeeItem, BusinessType, RoastLevel, BUSINESS_TYPE_LABELS, ROAST_LABELS } from '../types/coffee';
import { mensajeDeError } from '../services/coffeeStorage';

interface NewCoffeeModalProps {
  isOpen: boolean;
  coffeeToEdit?: CoffeeItem | null;
  onClose: () => void;
  onSave: (coffee: CoffeeItem) => Promise<void>;
}

const PRESET_IMAGES = [
  { label: 'Etiopía (Kraft)', url: '/src/assets/images/coffee_bag_ethiopia_1792337004316.jpg' },
  { label: 'Colombia (Blanco)', url: '/src/assets/images/coffee_bag_colombia_1792337023489.jpg' },
  { label: 'Kenia (Terracota)', url: '/src/assets/images/coffee_bag_kenya_1792337022971.jpg' },
];

export const NewCoffeeModal: React.FC<NewCoffeeModalProps> = ({
  isOpen,
  coffeeToEdit,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState<BusinessType>('cafeteria');
  const [roastLevel, setRoastLevel] = useState<RoastLevel>('medio');
  const [origin, setOrigin] = useState('');
  const [process, setProcess] = useState('');
  const [roastDate, setRoastDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    if (coffeeToEdit) {
      setName(coffeeToEdit.name);
      setBusinessName(coffeeToEdit.businessName);
      setBusinessType(coffeeToEdit.businessType);
      setRoastLevel(coffeeToEdit.roastLevel);
      setOrigin(coffeeToEdit.origin);
      setProcess(coffeeToEdit.process);
      setRoastDate(coffeeToEdit.roastDate || new Date().toISOString().split('T')[0]);
      setRating(coffeeToEdit.rating || 5);
      setImageUrl(coffeeToEdit.imageUrl || '');
    } else {
      setName('');
      setBusinessName('');
      setBusinessType('cafeteria');
      setRoastLevel('medio');
      setOrigin('');
      setProcess('');
      setRoastDate(new Date().toISOString().split('T')[0]);
      setRating(5);
      setImageUrl('');
    }
  }, [coffeeToEdit, isOpen]);

  if (!isOpen) return null;

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          // Compresión y redimensionado automático en Canvas para ahorrar 98% de espacio
          const img = new Image();
          img.onload = () => {
            const MAX_SIZE = 800;
            let width = img.width;
            let height = img.height;
            if (width > height) {
              if (width > MAX_SIZE) {
                height = Math.round((height * MAX_SIZE) / width);
                width = MAX_SIZE;
              }
            } else {
              if (height > MAX_SIZE) {
                width = Math.round((width * MAX_SIZE) / height);
                height = MAX_SIZE;
              }
            }

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, width, height);
              const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
              setImageUrl(compressedDataUrl);
            } else {
              setImageUrl(reader.result as string);
            }
          };
          img.src = reader.result;
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const savedCoffee: CoffeeItem = {
      id: coffeeToEdit ? coffeeToEdit.id : `coffee-${Date.now()}`,
      name: name.trim(),
      businessName: businessName.trim() || 'Desconocido',
      businessType,
      roastLevel,
      origin: origin.trim() || 'Origen no especificado',
      process: process.trim() || 'Lavado',
      roastDate,
      rating,
      imageUrl: imageUrl.trim() || undefined,
      createdAt: coffeeToEdit ? coffeeToEdit.createdAt : new Date().toISOString(),
    };

    setGuardando(true);
    setError(null);
    try {
      await onSave(savedCoffee);
      onClose();
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-xl max-h-[92vh] flex flex-col bg-[#FBF9F5] rounded-t-3xl sm:rounded-3xl border border-[#E9E3D8] shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-250">
        {/* iOS Drag Handle on Mobile */}
        <div className="w-12 h-1.5 bg-[#D5C6B5] rounded-full mx-auto my-2.5 sm:hidden" />

        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E9E3D8] bg-white sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-[#261710] tracking-tight">
              {coffeeToEdit ? 'Editar Información del Café' : 'Añadir Nuevo Café'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#F4ECE1] hover:bg-[#EBDDCF] active:scale-95 flex items-center justify-center text-[#261710] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-4 sm:space-y-5">
          {/* Nombre del café */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#7A6B63]">
              Nombre del café *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Ethiopia Yirgacheffe, Colombia Geisha..."
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D5C6B5] text-sm text-[#261710] focus:outline-none focus:ring-2 focus:ring-[#C57D3E]/30 focus:border-[#C57D3E]"
            />
          </div>

          {/* Lugar de compra */}
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E9E3D8] space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7A6B63]">
              <Store className="w-3.5 h-3.5 text-[#C57D3E]" />
              <span>Lugar donde compraste el café</span>
            </div>

            <div className="space-y-1">
              <label className="block text-xs text-[#5C4D44] font-medium">
                Nombre del negocio
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Ej. Nomad Coffee, San Agustín, Toma Café..."
                className="w-full h-10 px-3 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs text-[#261710] focus:outline-none focus:ring-2 focus:ring-[#C57D3E]/30"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs text-[#5C4D44] font-medium">
                Tipo de negocio
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(Object.keys(BUSINESS_TYPE_LABELS) as BusinessType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setBusinessType(type)}
                    className={`h-9 px-2 text-xs font-semibold rounded-xl border transition-all ${
                      businessType === type
                        ? 'bg-[#261710] text-[#FBF9F5] border-[#261710] shadow-xs'
                        : 'bg-[#FBF9F5] text-[#5C4D44] border-[#E0D5C7] hover:bg-[#F4ECE1]'
                    }`}
                  >
                    {BUSINESS_TYPE_LABELS[type]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Parámetros del grano */}
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E9E3D8] space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#7A6B63]">
              Parámetros del Grano
            </div>

            {/* Tueste */}
            <div className="space-y-1">
              <label className="block text-xs text-[#5C4D44] font-medium">
                Nivel de tueste
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(ROAST_LABELS) as RoastLevel[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setRoastLevel(level)}
                    className={`h-9 text-xs font-semibold rounded-xl border transition-all ${
                      roastLevel === level
                        ? 'bg-[#261710] text-[#FBF9F5] border-[#261710]'
                        : 'bg-[#FBF9F5] text-[#5C4D44] border-[#E0D5C7] hover:bg-[#F4ECE1]'
                    }`}
                  >
                    {ROAST_LABELS[level]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Origen */}
              <div className="space-y-1">
                <label className="block text-xs text-[#5C4D44] font-medium">
                  Origen / Región
                </label>
                <input
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="Ej. Huila, Colombia"
                  className="w-full h-10 px-3 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs text-[#261710] focus:outline-none focus:ring-2 focus:ring-[#C57D3E]/30"
                />
              </div>

              {/* Proceso */}
              <div className="space-y-1">
                <label className="block text-xs text-[#5C4D44] font-medium">
                  Proceso
                </label>
                <input
                  type="text"
                  value={process}
                  onChange={(e) => setProcess(e.target.value)}
                  placeholder="Ej. Lavado, Natural, Honey"
                  className="w-full h-10 px-3 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs text-[#261710] focus:outline-none focus:ring-2 focus:ring-[#C57D3E]/30"
                />
              </div>
            </div>

            {/* Fecha de tueste */}
            <div className="space-y-1">
              <label className="block text-xs text-[#5C4D44] font-medium">
                Fecha de tueste
              </label>
              <input
                type="date"
                required
                value={roastDate}
                onChange={(e) => setRoastDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs text-[#261710] focus:outline-none focus:ring-2 focus:ring-[#C57D3E]/30"
              />
            </div>
          </div>

          {/* Calificación por estrellas */}
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E9E3D8] space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#7A6B63]">
                Calificación del Café
              </label>
              <span className="text-xs font-bold text-[#C57D3E]">{rating} de 5 estrellas</span>
            </div>
            <div className="flex items-center gap-2 pt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(null)}
                  className="p-1 hover:scale-115 active:scale-95 transition-transform"
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= (hoverRating ?? rating)
                        ? 'fill-[#C57D3E] text-[#C57D3E]'
                        : 'text-stone-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Foto del empaque */}
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E9E3D8] space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#7A6B63]">
                Fotografía del Empaque
              </label>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="text-[11px] text-rose-600 hover:underline"
                >
                  Quitar foto
                </button>
              )}
            </div>

            {imageUrl ? (
              <div className="relative w-full h-36 sm:h-40 rounded-xl overflow-hidden bg-[#F4ECE1] border border-[#D5C6B5]">
                <img
                  src={imageUrl}
                  alt="Vista previa del empaque"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            ) : (
              <div className="space-y-2.5">
                <label className="w-full h-20 rounded-xl border-2 border-dashed border-[#D5C6B5] hover:border-[#C57D3E] bg-[#FBF9F5] flex flex-col items-center justify-center cursor-pointer transition-colors p-2.5 text-center">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#261710]">
                    <Camera className="w-4 h-4 text-[#C57D3E]" />
                    <span>Hacer foto con iPhone o elegir del carrete</span>
                  </div>
                  <span className="text-[10px] text-[#7A6B63] mt-0.5">Comprime automáticamente a peso pluma</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                </label>

                <div>
                  <div className="text-[10px] text-[#7A6B63] mb-1 flex items-center gap-1 font-medium">
                    <Coffee className="w-3 h-3 text-[#C57D3E]" />
                    <span>O selecciona un empaque preconfigurado:</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {PRESET_IMAGES.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setImageUrl(preset.url)}
                        className="text-[10px] sm:text-[11px] py-1.5 px-2 rounded-lg bg-[#F4ECE1] hover:bg-[#EBDDCF] text-[#261710] font-medium truncate border border-[#E0D5C7]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2 sticky bottom-0 bg-[#FBF9F5] pb-safe">
            {error && (
              <p role="alert" className="mb-2 p-3 rounded-xl border bg-rose-50 text-rose-800 border-rose-200 text-xs font-medium">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={guardando}
              className="w-full h-11 sm:h-12 rounded-xl bg-[#261710] hover:bg-[#3D261C] disabled:opacity-50 active:scale-[0.98] text-[#FBF9F5] font-semibold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>{coffeeToEdit ? 'Guardar Cambios del Café' : 'Guardar Café en la Biblioteca'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
