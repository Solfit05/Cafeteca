import React from 'react';
import { X, Star, Calendar, Store, Plus, Trash2, Clock, Thermometer, Droplets, Scale, Timer, Flame, MapPin, Pencil } from 'lucide-react';
import { CoffeeItem, BrewLog, BUSINESS_TYPE_LABELS, ROAST_LABELS, METHOD_LABELS } from '../types/coffee';
import { calculateLatestPerMethodSensory } from '../services/coffeeStorage';
import { direccionDeFoto } from '../services/fotos';

interface CoffeeDetailModalProps {
  coffee: CoffeeItem | null;
  brews: BrewLog[];
  onClose: () => void;
  onEditCoffee: (coffee: CoffeeItem) => void;
  onAddBrew: (coffee: CoffeeItem) => void;
  onEditBrew: (brew: BrewLog) => void;
  onDeleteCoffee: (coffeeId: string) => void;
  onDeleteBrew: (brewId: string) => void;
  onToggleFavoriteBrew: (brewId: string) => void;
}

export const CoffeeDetailModal: React.FC<CoffeeDetailModalProps> = ({
  coffee,
  brews,
  onClose,
  onEditCoffee,
  onAddBrew,
  onEditBrew,
  onDeleteCoffee,
  onDeleteBrew,
  onToggleFavoriteBrew,
}) => {
  if (!coffee) return null;

  const coffeeBrews = brews.filter((b) => b.coffeeId === coffee.id);

  // Ordenar preparaciones: Favoritas arriba del todo, luego por fecha más reciente
  const sortedCoffeeBrews = [...coffeeBrews].sort((a, b) => {
    const aFav = a.isFavorite ? 1 : 0;
    const bFav = b.isFavorite ? 1 : 0;
    if (aFav !== bFav) return bFav - aFav; // 1 (favorita) antes que 0
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  // Notas medias: media de la ÚLTIMA preparación hecha de cada tipo con este café
  const latestSensory = calculateLatestPerMethodSensory(coffeeBrews);
  const avgAcidity = latestSensory.acidity.toFixed(1);
  const avgBitterness = latestSensory.bitterness.toFixed(1);
  const avgSweetness = latestSensory.sweetness.toFixed(1);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-xl max-h-[92vh] flex flex-col bg-[#FBF9F5] rounded-t-3xl sm:rounded-3xl border border-[#E9E3D8] shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-250">
        {/* iOS Drag Handle on Mobile */}
        <div className="w-12 h-1.5 bg-[#D5C6B5] rounded-full mx-auto my-2.5 sm:hidden" />

        {/* Header Bar */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-[#E9E3D8] bg-white sticky top-0 z-10">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-[#261710] tracking-tight truncate max-w-[200px] sm:max-w-md">
              {coffee.name}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {/* Edit Coffee Button */}
            <button
              onClick={() => onEditCoffee(coffee)}
              className="flex items-center gap-1 h-8 px-2.5 rounded-xl bg-[#F4ECE1] hover:bg-[#EBDDCF] active:scale-95 text-[#261710] text-xs font-semibold transition-all"
              title="Editar información del café"
            >
              <Pencil className="w-3.5 h-3.5 text-[#C57D3E]" />
              <span>Editar café</span>
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#F4ECE1] hover:bg-[#EBDDCF] active:scale-95 flex items-center justify-center text-[#261710] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Main Info Card */}
          <div className="bg-white rounded-2xl p-4 border border-[#E9E3D8] shadow-xs flex flex-col sm:flex-row gap-4 items-start">
            {/* Image or fallback */}
            <div className="w-full sm:w-36 h-44 sm:h-36 rounded-xl overflow-hidden bg-[#F4ECE1] shrink-0 relative">
              {coffee.imageUrl ? (
                <img
                  src={direccionDeFoto(coffee.imageUrl)}
                  alt={coffee.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-[#735443]">
                  <Flame className="w-8 h-8 text-[#C57D3E] mb-1" />
                  <span className="text-[10px] uppercase font-bold">{coffee.roastLevel}</span>
                </div>
              )}
            </div>

            {/* Details Column */}
            <div className="flex-1 w-full space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#C57D3E] uppercase tracking-wider">
                  {ROAST_LABELS[coffee.roastLevel]}
                </span>
                <div className="flex text-[#C57D3E] items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-3.5 h-3.5 ${
                        star <= coffee.rating ? 'fill-[#C57D3E] text-[#C57D3E]' : 'text-stone-300'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-1 text-xs text-[#5C4D44]">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C57D3E] shrink-0" />
                  <span className="font-medium text-[#261710]">{coffee.origin}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-[#C57D3E] shrink-0" />
                  <span>Proceso: <strong className="text-[#261710]">{coffee.process}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#C57D3E] shrink-0" />
                  <span>
                    Comprado en: <strong className="text-[#261710]">{coffee.businessName}</strong> ({BUSINESS_TYPE_LABELS[coffee.businessType]})
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[#8A7970]">
                  <Calendar className="w-3.5 h-3.5 text-[#8A7970] shrink-0" />
                  <span>
                    Tueste: {new Date(coffee.roastDate).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>
              </div>

              {/* Sensory Average Bar */}
              {coffeeBrews.length > 0 && (
                <div className="mt-2.5 pt-2.5 border-t border-[#F0E8DD] space-y-1">
                  <div className="text-[10px] text-[#8A7970] flex items-center justify-between px-0.5 font-medium">
                    <span>Notas medias del café</span>
                    <span className="text-[#C57D3E] text-[9px] font-semibold">Media de última preparación por tipo</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center bg-[#FBF9F5] p-2 rounded-xl border border-[#EDE5DA]">
                    <div>
                      <span className="text-[9px] text-[#8A7970] block uppercase">Acidez</span>
                      <span className="text-xs font-bold text-[#261710] tabular-nums">{avgAcidity}/5</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-[#8A7970] block uppercase">Amargor</span>
                      <span className="text-xs font-bold text-[#261710] tabular-nums">{avgBitterness}/5</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-[#8A7970] block uppercase">Dulzor</span>
                      <span className="text-xs font-bold text-[#261710] tabular-nums">{avgSweetness}/5</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Preparations Section Header */}
          <div className="flex items-center justify-between pt-1">
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-[#261710] uppercase tracking-wide">
                Registros de Preparación
              </h3>
              <p className="text-[11px] text-[#7A6B63]">
                {sortedCoffeeBrews.length} {sortedCoffeeBrews.length === 1 ? 'extracción guardada' : 'extracciones guardadas'}
                {sortedCoffeeBrews.some((b) => b.isFavorite) && (
                  <span className="text-[#C57D3E] font-medium ml-1">· Favoritas primero</span>
                )}
              </p>
            </div>
            <button
              onClick={() => onAddBrew(coffee)}
              className="flex items-center gap-1 h-8 sm:h-9 px-3 rounded-xl bg-[#261710] text-[#FBF9F5] text-xs font-semibold hover:bg-[#3D261C] active:scale-95 transition-all shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 text-[#E6A868]" />
              <span>Nueva preparación</span>
            </button>
          </div>

          {/* List of Registered Brews (Favoritas arriba del todo) */}
          {sortedCoffeeBrews.length === 0 ? (
            <div className="bg-white rounded-2xl p-7 border border-dashed border-[#D5C6B5] text-center space-y-2.5">
              <div className="w-10 h-10 rounded-full bg-[#F4ECE1] text-[#C57D3E] mx-auto flex items-center justify-center">
                <Flame className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-semibold text-[#261710]">Aún no has registrado preparaciones con este café</h4>
              <p className="text-[11px] text-[#7A6B63] max-w-sm mx-auto">
                Registra tu primera extracción en Espresso, V60 o Cold brew con los gramos exactos y perfil de sabor.
              </p>
              <button
                onClick={() => onAddBrew(coffee)}
                className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#261710] text-[#FBF9F5] text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5 text-[#E6A868]" />
                <span>Registrar preparación</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedCoffeeBrews.map((brew) => (
                <div
                  key={brew.id}
                  className={`bg-white rounded-2xl p-3.5 sm:p-4 border shadow-xs space-y-2.5 transition-all ${
                    brew.isFavorite
                      ? 'border-[#E8C28A] bg-gradient-to-b from-[#FFFDF9] to-white shadow-xs ring-1 ring-[#F4ECE1]'
                      : 'border-[#E9E3D8]'
                  }`}
                >
                  {/* Brew Card Header with Favorite, Rating, Edit & Delete */}
                  <div className="flex items-center justify-between border-b border-[#F4ECE1] pb-2 gap-2">
                    <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#261710] text-[#FBF9F5]">
                        {METHOD_LABELS[brew.method]}
                      </span>

                      {/* Favorite Badge */}
                      {brew.isFavorite && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#FFF2DF] text-[#C57D3E] border border-[#F5DCB7] flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-[#C57D3E]" />
                          <span>Favorita</span>
                        </span>
                      )}

                      <span className="text-[11px] text-[#8A7970]">
                        {new Date(brew.date).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {/* Interactive Favorite Star Button */}
                      <button
                        onClick={() => onToggleFavoriteBrew(brew.id)}
                        className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${
                          brew.isFavorite
                            ? 'text-[#C57D3E] bg-[#FFF2DF] hover:bg-[#FBE4C8]'
                            : 'text-[#B8A89C] hover:text-[#C57D3E] hover:bg-[#F4ECE1]'
                        }`}
                        title={brew.isFavorite ? 'Quitar de favoritas' : 'Marcar como preparación favorita'}
                      >
                        <Star className={`w-4 h-4 ${brew.isFavorite ? 'fill-[#C57D3E]' : ''}`} />
                      </button>

                      {/* Edit Brew Button */}
                      <button
                        onClick={() => onEditBrew(brew)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4ECE1] hover:bg-[#EBDDCF] text-[#261710] text-xs font-semibold transition-colors"
                        title="Editar preparación"
                      >
                        <Pencil className="w-3 h-3 text-[#C57D3E]" />
                        <span>Editar</span>
                      </button>

                      {/* Delete Brew Button */}
                      <button
                        onClick={() => onDeleteBrew(brew.id)}
                        className="text-[#B3A094] hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                        title="Eliminar registro"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Valoración personal (1 al 5) si existe */}
                  <div className="flex items-center justify-between text-xs bg-[#FAF7F2] px-2.5 py-1 rounded-xl border border-[#EFE7DC]">
                    <span className="text-[11px] text-[#7A6B63] font-medium">Valoración de esta preparación:</span>
                    <div className="flex items-center gap-1.5">
                      <div className="flex text-[#C57D3E]">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= (brew.rating ?? 0) ? 'fill-[#C57D3E] text-[#C57D3E]' : 'text-stone-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-[#261710] tabular-nums">
                        {brew.rating ? `${brew.rating}/5` : 'Sin valorar'}
                      </span>
                    </div>
                  </div>

                  {/* Specific Method Metrics */}
                  {brew.method === 'espresso' && brew.espressoDetails && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-[#FBF9F5] p-2.5 sm:p-3 rounded-xl border border-[#ECE5DB]">
                      <div>
                        <span className="text-[9px] text-[#8A7970] uppercase flex items-center gap-1">
                          <Scale className="w-3 h-3 text-[#C57D3E]" /> Café
                        </span>
                        <strong className="text-[#261710] tabular-nums">
                          {brew.espressoDetails.coffeeGrams} g
                        </strong>
                      </div>

                      <div>
                        <span className="text-[9px] text-[#8A7970] uppercase flex items-center gap-1">
                          <Droplets className="w-3 h-3 text-[#C57D3E]" /> Extraído
                        </span>
                        <strong className="text-[#261710] tabular-nums">
                          {brew.espressoDetails.yieldGrams} g
                        </strong>
                      </div>

                      <div>
                        <span className="text-[9px] text-[#8A7970] uppercase flex items-center gap-1">
                          <Timer className="w-3 h-3 text-[#C57D3E]" /> Tiempo
                        </span>
                        <strong className="text-[#261710] tabular-nums">
                          {brew.espressoDetails.extractionTimeSeconds} s
                        </strong>
                      </div>

                      <div>
                        <span className="text-[9px] text-[#8A7970] uppercase flex items-center gap-1">
                          <Thermometer className="w-3 h-3 text-[#C57D3E]" /> PID
                        </span>
                        <strong className="text-[#261710] tabular-nums">
                          {brew.espressoDetails.pidTemperatureCelsius} °C
                        </strong>
                      </div>

                      <div className="col-span-2 sm:col-span-4 text-[10px] sm:text-[11px] text-[#7A6B63] pt-1 border-t border-[#ECE5DB]">
                        Molienda: <strong className="text-[#261710]">{brew.espressoDetails.grindSize}</strong> · Ratio: 1:{(brew.espressoDetails.yieldGrams / brew.espressoDetails.coffeeGrams).toFixed(1)}
                      </div>
                    </div>
                  )}

                  {brew.method === 'v60' && brew.v60Details && (
                    <div className="space-y-1.5 bg-[#FBF9F5] p-2.5 sm:p-3 rounded-xl border border-[#ECE5DB] text-xs">
                      {(() => {
                        const v60 = brew.v60Details;
                        const has5Pours = v60.pour1Ml !== undefined;
                        const totalWater = v60.totalWaterMl ?? (
                          has5Pours 
                            ? ((v60.pour1Ml ?? 0) + (v60.pour2Ml ?? 0) + (v60.pour3Ml ?? 0) + (v60.pour4Ml ?? 0) + (v60.pour5Ml ?? 0))
                            : ((v60.firstPour?.amountGrams ?? 0) + (v60.secondPour?.amountGrams ?? 0) + (v60.thirdPour?.amountGrams ?? 0))
                        );
                        const ratio = (totalWater / (v60.coffeeGrams || 1)).toFixed(1);

                        return (
                          <>
                            <div className="flex items-center justify-between pb-1 border-b border-[#ECE5DB] text-[11px]">
                              <span className="text-[#7A6B63]">
                                Dosis: <strong className="text-[#261710]">{v60.coffeeGrams} g</strong> · {v60.grindSize}
                              </span>
                              <span className="font-semibold text-[#C57D3E]">
                                Total: {totalWater} ml (1:{ratio})
                              </span>
                            </div>

                            {has5Pours ? (
                              <div className="space-y-1.5 pt-0.5">
                                <div className="text-[10px] text-[#8A7970] font-medium flex items-center justify-between">
                                  <span>Guía fija (0 a 3:00 min)</span>
                                  <span className="text-[#A25A24] font-semibold">5 vertidos</span>
                                </div>
                                <div className="grid grid-cols-5 gap-1 text-center text-[10px]">
                                  <div className="bg-white p-1 rounded border border-[#E9E3D8]">
                                    <span className="text-[8px] text-[#8A7970] block leading-tight">0:00-0:10</span>
                                    <strong className="text-[#261710]">{v60.pour1Ml}ml</strong>
                                  </div>
                                  <div className="bg-white p-1 rounded border border-[#E9E3D8]">
                                    <span className="text-[8px] text-[#8A7970] block leading-tight">0:45-1:00</span>
                                    <strong className="text-[#261710]">{v60.pour2Ml}ml</strong>
                                  </div>
                                  <div className="bg-white p-1 rounded border border-[#E9E3D8]">
                                    <span className="text-[8px] text-[#8A7970] block leading-tight">1:10-1:20</span>
                                    <strong className="text-[#261710]">{v60.pour3Ml}ml</strong>
                                  </div>
                                  <div className="bg-white p-1 rounded border border-[#E9E3D8]">
                                    <span className="text-[8px] text-[#8A7970] block leading-tight">1:30-1:40</span>
                                    <strong className="text-[#261710]">{v60.pour4Ml}ml</strong>
                                  </div>
                                  <div className="bg-white p-1 rounded border border-[#E9E3D8]">
                                    <span className="text-[8px] text-[#8A7970] block leading-tight">1:50-2:00</span>
                                    <strong className="text-[#261710]">{v60.pour5Ml}ml</strong>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] sm:text-[11px]">
                                <div className="bg-white p-1.5 rounded-lg border border-[#E9E3D8]">
                                  <span className="text-[8px] sm:text-[9px] text-[#8A7970] block uppercase">1er Vertido</span>
                                  <strong className="text-[#261710]">{v60.firstPour?.amountGrams ?? 0}g</strong> ({v60.firstPour?.timeSeconds ?? 0}s)
                                </div>

                                <div className="bg-white p-1.5 rounded-lg border border-[#E9E3D8]">
                                  <span className="text-[8px] sm:text-[9px] text-[#8A7970] block uppercase">2º Vertido</span>
                                  <strong className="text-[#261710]">{v60.secondPour?.amountGrams ?? 0}g</strong> ({v60.secondPour?.timeSeconds ?? 0}s)
                                </div>

                                <div className="bg-white p-1.5 rounded-lg border border-[#E9E3D8]">
                                  <span className="text-[8px] sm:text-[9px] text-[#8A7970] block uppercase">3er Vertido</span>
                                  <strong className="text-[#261710]">{v60.thirdPour?.amountGrams ?? 0}g</strong> ({v60.thirdPour?.timeSeconds ?? 0}s)
                                </div>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  )}

                  {brew.method === 'cold_brew' && brew.coldBrewDetails && (
                    <div className="grid grid-cols-3 gap-2 text-xs bg-[#FBF9F5] p-2.5 sm:p-3 rounded-xl border border-[#ECE5DB]">
                      <div>
                        <span className="text-[9px] text-[#8A7970] uppercase">Café</span>
                        <strong className="text-[#261710] tabular-nums block">{brew.coldBrewDetails.coffeeGrams} g</strong>
                      </div>
                      <div>
                        <span className="text-[9px] text-[#8A7970] uppercase">Frigo</span>
                        <strong className="text-[#261710] tabular-nums block">{brew.coldBrewDetails.fridgeHours} h</strong>
                      </div>
                      <div>
                        <span className="text-[9px] text-[#8A7970] uppercase">Molienda</span>
                        <strong className="text-[#261710] truncate block">{brew.coldBrewDetails.grindSize}</strong>
                      </div>
                    </div>
                  )}

                  {/* Sensory Profile Indicators */}
                  <div className="grid grid-cols-3 gap-1.5 text-xs">
                    <div className="flex items-center justify-between bg-[#F8F5EE] px-2 py-1 rounded-lg border border-[#EDE5DA]">
                      <span className="text-[#7A6B63] text-[10px]">Acidez:</span>
                      <strong className="text-[#261710] tabular-nums">{brew.acidity}/5</strong>
                    </div>
                    <div className="flex items-center justify-between bg-[#F8F5EE] px-2 py-1 rounded-lg border border-[#EDE5DA]">
                      <span className="text-[#7A6B63] text-[10px]">Amargor:</span>
                      <strong className="text-[#261710] tabular-nums">{brew.bitterness}/5</strong>
                    </div>
                    <div className="flex items-center justify-between bg-[#F8F5EE] px-2 py-1 rounded-lg border border-[#EDE5DA]">
                      <span className="text-[#7A6B63] text-[10px]">Dulzor:</span>
                      <strong className="text-[#261710] tabular-nums">{brew.sweetness}/5</strong>
                    </div>
                  </div>

                  {/* Tasting Notes */}
                  {brew.tastingNotes && (
                    <div className="text-[11px] bg-[#FAF7F2] p-2 rounded-xl text-[#4A3B33] italic border border-[#EDE5DA]">
                      "{brew.tastingNotes}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Delete Coffee Button */}
          <div className="pt-3 border-t border-[#E9E3D8] flex justify-end">
            <button
              onClick={() => {
                if (window.confirm(`¿Estás seguro de que deseas eliminar "${coffee.name}" y todas sus preparaciones registradas?`)) {
                  onDeleteCoffee(coffee.id);
                  onClose();
                }
              }}
              className="text-xs text-rose-600 hover:text-rose-800 font-medium flex items-center gap-1.5 p-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Eliminar este café</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
