import React, { useState, useEffect } from 'react';
import { X, Flame, Scale, Timer, Thermometer, Clock, Play, Pause, RotateCcw, Droplets, Star, Check } from 'lucide-react';
import { CoffeeItem, BrewLog, BrewMethod, METHOD_LABELS } from '../types/coffee';
import { mensajeDeError } from '../services/coffeeStorage';

interface NewBrewModalProps {
  isOpen: boolean;
  brewToEdit?: BrewLog | null;
  preselectedCoffee: CoffeeItem | null;
  coffees: CoffeeItem[];
  onClose: () => void;
  onSave: (brew: BrewLog) => Promise<void>;
}

export const NewBrewModal: React.FC<NewBrewModalProps> = ({
  isOpen,
  brewToEdit,
  preselectedCoffee,
  coffees,
  onClose,
  onSave,
}) => {
  const [selectedCoffeeId, setSelectedCoffeeId] = useState<string>('');
  const [method, setMethod] = useState<BrewMethod>('espresso');

  // Valoración general (1 al 5) y preparación favorita
  const [rating, setRating] = useState<number | null>(5); // null = sin valorar
  const [isFavorite, setIsFavorite] = useState<boolean>(false);

  // Espresso fields
  const [espressoCoffeeGrams, setEspressoCoffeeGrams] = useState<number>(18.0);
  const [espressoGrindSize, setEspressoGrindSize] = useState<string>('Fino 1.8');
  const [espressoExtractionTime, setEspressoExtractionTime] = useState<number>(28);
  const [espressoYieldGrams, setEspressoYieldGrams] = useState<number>(36.0);
  const [espressoPidTemp, setEspressoPidTemp] = useState<number>(93.0);

  // V60 fields (Guía estática de segundos con vertidos variables)
  const [v60CoffeeGrams, setV60CoffeeGrams] = useState<number>(18.0);
  const [v60GrindSize, setV60GrindSize] = useState<string>('Comandante 24 clicks (Medio)');
  const [v60Pour1, setV60Pour1] = useState<number>(50); // 0:00 - 0:10 (50ml)
  const [v60Pour2, setV60Pour2] = useState<number>(60); // 0:45 - 1:00 (60ml)
  const [v60Pour3, setV60Pour3] = useState<number>(60); // 1:10 - 1:20 (60ml)
  const [v60Pour4, setV60Pour4] = useState<number>(60); // 1:30 - 1:40 (60ml)
  const [v60Pour5, setV60Pour5] = useState<number>(40); // 1:50 - 2:00 (40ml)

  // Cold Brew fields
  const [coldBrewCoffeeGrams, setColdBrewCoffeeGrams] = useState<number>(60.0);
  const [coldBrewGrindSize, setColdBrewGrindSize] = useState<string>('Grueso 32 clicks');
  const [coldBrewFridgeHours, setColdBrewFridgeHours] = useState<number>(18);

  // Sensory notes (1 to 5)
  const [acidity, setAcidity] = useState<number>(3);
  const [bitterness, setBitterness] = useState<number>(2);
  const [sweetness, setSweetness] = useState<number>(4);
  const [tastingNotes, setTastingNotes] = useState<string>('');

  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live Timer Helper
  const [showLiveTimer, setShowLiveTimer] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning]);

  useEffect(() => {
    setError(null);
    const existe = (id: string) => coffees.some((c) => c.id === id);
    if (brewToEdit) {
      setSelectedCoffeeId(existe(brewToEdit.coffeeId) ? brewToEdit.coffeeId : '');
      setMethod(brewToEdit.method);
      setRating(brewToEdit.rating ?? null);
      setIsFavorite(Boolean(brewToEdit.isFavorite));
      setAcidity(brewToEdit.acidity);
      setBitterness(brewToEdit.bitterness);
      setSweetness(brewToEdit.sweetness);
      setTastingNotes(brewToEdit.tastingNotes || '');

      if (brewToEdit.espressoDetails) {
        setEspressoCoffeeGrams(brewToEdit.espressoDetails.coffeeGrams);
        setEspressoGrindSize(brewToEdit.espressoDetails.grindSize);
        setEspressoExtractionTime(brewToEdit.espressoDetails.extractionTimeSeconds);
        setEspressoYieldGrams(brewToEdit.espressoDetails.yieldGrams);
        setEspressoPidTemp(brewToEdit.espressoDetails.pidTemperatureCelsius);
      }
      if (brewToEdit.v60Details) {
        setV60CoffeeGrams(brewToEdit.v60Details.coffeeGrams ?? 18);
        setV60GrindSize(brewToEdit.v60Details.grindSize ?? 'Comandante 24 clicks (Medio)');
        setV60Pour1(brewToEdit.v60Details.pour1Ml ?? brewToEdit.v60Details.firstPour?.amountGrams ?? 50);
        setV60Pour2(brewToEdit.v60Details.pour2Ml ?? brewToEdit.v60Details.secondPour?.amountGrams ?? 60);
        setV60Pour3(brewToEdit.v60Details.pour3Ml ?? 60);
        setV60Pour4(brewToEdit.v60Details.pour4Ml ?? 60);
        setV60Pour5(brewToEdit.v60Details.pour5Ml ?? brewToEdit.v60Details.thirdPour?.amountGrams ?? 40);
      }
      if (brewToEdit.coldBrewDetails) {
        setColdBrewCoffeeGrams(brewToEdit.coldBrewDetails.coffeeGrams);
        setColdBrewGrindSize(brewToEdit.coldBrewDetails.grindSize);
        setColdBrewFridgeHours(brewToEdit.coldBrewDetails.fridgeHours);
      }
    } else {
      if (preselectedCoffee) {
        setSelectedCoffeeId(preselectedCoffee.id);
      } else if (!existe(selectedCoffeeId)) {
        // El último café usado puede haberse borrado o sustituido al importar
        setSelectedCoffeeId(coffees[0]?.id ?? '');
      }
      setMethod('espresso');
      setRating(5);
      setIsFavorite(false);
      setAcidity(3);
      setBitterness(2);
      setSweetness(4);
      setTastingNotes('');
      setV60CoffeeGrams(18.0);
      setV60GrindSize('Comandante 24 clicks (Medio)');
      setV60Pour1(50);
      setV60Pour2(60);
      setV60Pour3(60);
      setV60Pour4(60);
      setV60Pour5(40);
    }
  }, [brewToEdit, preselectedCoffee, coffees, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCoffeeId) return;

    const brew: BrewLog = {
      id: brewToEdit ? brewToEdit.id : `brew-${Date.now()}`,
      coffeeId: selectedCoffeeId,
      date: brewToEdit ? brewToEdit.date : new Date().toISOString(),
      method,
      rating: rating ?? undefined,
      isFavorite: Boolean(isFavorite),
      acidity,
      bitterness,
      sweetness,
      tastingNotes: tastingNotes.trim(),
    };

    if (method === 'espresso') {
      brew.espressoDetails = {
        coffeeGrams: Number(espressoCoffeeGrams),
        grindSize: espressoGrindSize.trim() || 'No especificada',
        extractionTimeSeconds: Number(espressoExtractionTime),
        yieldGrams: Number(espressoYieldGrams),
        pidTemperatureCelsius: Number(espressoPidTemp),
      };
    } else if (method === 'v60') {
      const totalWater = Number(v60Pour1) + Number(v60Pour2) + Number(v60Pour3) + Number(v60Pour4) + Number(v60Pour5);
      brew.v60Details = {
        coffeeGrams: Number(v60CoffeeGrams),
        grindSize: v60GrindSize.trim() || 'No especificada',
        totalWaterMl: totalWater,
        pour1Ml: Number(v60Pour1),
        pour2Ml: Number(v60Pour2),
        pour3Ml: Number(v60Pour3),
        pour4Ml: Number(v60Pour4),
        pour5Ml: Number(v60Pour5),
        // Retrocompatibilidad con el esquema de 3 vertidos:
        firstPour: { timeSeconds: 10, amountGrams: Number(v60Pour1) },
        secondPour: { timeSeconds: 60, amountGrams: Number(v60Pour2) },
        thirdPour: { timeSeconds: 90, amountGrams: Number(v60Pour3) + Number(v60Pour4) + Number(v60Pour5) },
      };
    } else if (method === 'cold_brew') {
      brew.coldBrewDetails = {
        coffeeGrams: Number(coldBrewCoffeeGrams),
        grindSize: coldBrewGrindSize.trim() || 'No especificada',
        fridgeHours: Number(coldBrewFridgeHours),
      };
    }

    setGuardando(true);
    setError(null);
    try {
      await onSave(brew);
      onClose();
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  };

  const currentCoffee = coffees.find((c) => c.id === selectedCoffeeId);

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-xl max-h-[92vh] flex flex-col bg-[#FBF9F5] rounded-t-3xl sm:rounded-3xl border border-[#E9E3D8] shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-250">
        {/* iOS Drag Handle on Mobile */}
        <div className="w-12 h-1.5 bg-[#D5C6B5] rounded-full mx-auto my-2.5 sm:hidden" />

        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E9E3D8] bg-white sticky top-0 z-10">
          <div>
            <h2 className="text-base font-bold text-[#261710] tracking-tight">
              {brewToEdit ? 'Editar Preparación' : 'Registrar Preparación'}
            </h2>
            {currentCoffee && (
              <p className="text-xs text-[#7A6B63] truncate max-w-[260px]">
                {currentCoffee.name}
              </p>
            )}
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
          {/* Seleccionar Café si no venía preseleccionado o en edición */}
          {(!preselectedCoffee || brewToEdit) && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#7A6B63]">
                Café utilizado *
              </label>
              <select
                required
                value={selectedCoffeeId}
                onChange={(e) => setSelectedCoffeeId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D5C6B5] text-xs font-semibold text-[#261710] focus:outline-none focus:ring-2 focus:ring-[#C57D3E]/30"
              >
                {!selectedCoffeeId && (
                  <option value="">
                    {coffees.length > 0 ? 'Elige un café' : 'Añade antes un café a la biblioteca'}
                  </option>
                )}
                {coffees.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.businessName} - {c.roastLevel})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Método de Preparación */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#7A6B63]">
              Tipo de Preparación
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(METHOD_LABELS) as BrewMethod[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`h-10 px-2 text-xs font-semibold rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all ${
                    method === m
                      ? 'bg-[#261710] text-[#FBF9F5] border-[#261710] shadow-xs'
                      : 'bg-white text-[#5C4D44] border-[#E0D5C7] hover:bg-[#F4ECE1]'
                  }`}
                >
                  <span>{METHOD_LABELS[m]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Cronómetro en Vivo Opcional (solo en nueva preparación) */}
          {!brewToEdit && (
            <div className="bg-[#F3ECE1] p-3 rounded-2xl border border-[#E3D7C8] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-[#C57D3E]" />
                <div>
                  <span className="text-xs font-bold text-[#261710] block">Cronómetro de extracción</span>
                  <span className="text-[10px] text-[#7A6B63]">
                    {showLiveTimer ? `${Math.floor(timerSeconds / 60)}m ${timerSeconds % 60}s transcurridos` : 'Úsalo si estás preparando el café ahora'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowLiveTimer(!showLiveTimer)}
                className="text-xs font-semibold text-[#261710] underline"
              >
                {showLiveTimer ? 'Ocultar' : 'Abrir'}
              </button>
            </div>
          )}

          {showLiveTimer && !brewToEdit && (
            <div className="bg-[#261710] text-[#FBF9F5] p-4 rounded-2xl flex flex-col items-center justify-center gap-3">
              <span className="text-3xl font-mono font-bold tracking-wider tabular-nums text-[#E6A868]">
                {String(Math.floor(timerSeconds / 60)).padStart(2, '0')}:
                {String(timerSeconds % 60).padStart(2, '0')}
              </span>

              {/* V60 Live Active Step Indicator */}
              {method === 'v60' && (
                <div className="w-full text-center py-1.5 px-3 rounded-xl bg-white/10 text-xs font-medium text-[#FBF9F5] border border-white/10">
                  {timerSeconds < 10 && (
                    <span className="text-[#E6A868] font-bold">
                      0:00 - 0:10 · 1er Vertido: {v60Pour1} ml (Bloom)
                    </span>
                  )}
                  {timerSeconds >= 10 && timerSeconds < 45 && (
                    <span className="text-amber-200">
                      0:10 - 0:45 · Remover filtro un poco y esperar
                    </span>
                  )}
                  {timerSeconds >= 45 && timerSeconds < 60 && (
                    <span className="text-[#E6A868] font-bold">
                      0:45 - 1:00 · 2º Vertido: {v60Pour2} ml (hasta {v60Pour1 + v60Pour2} ml)
                    </span>
                  )}
                  {timerSeconds >= 60 && timerSeconds < 70 && (
                    <span className="text-stone-300">
                      1:00 - 1:10 seg · Pausa
                    </span>
                  )}
                  {timerSeconds >= 70 && timerSeconds < 80 && (
                    <span className="text-[#E6A868] font-bold">
                      1:10 - 1:20 · 3er Vertido: {v60Pour3} ml (hasta {v60Pour1 + v60Pour2 + v60Pour3} ml)
                    </span>
                  )}
                  {timerSeconds >= 80 && timerSeconds < 90 && (
                    <span className="text-stone-300">
                      1:20 - 1:30 · Pausa
                    </span>
                  )}
                  {timerSeconds >= 90 && timerSeconds < 100 && (
                    <span className="text-[#E6A868] font-bold">
                      1:30 - 1:40 · 4º Vertido: {v60Pour4} ml (hasta {v60Pour1 + v60Pour2 + v60Pour3 + v60Pour4} ml)
                    </span>
                  )}
                  {timerSeconds >= 100 && timerSeconds < 110 && (
                    <span className="text-stone-300">
                      1:40 - 1:50 · Pausa
                    </span>
                  )}
                  {timerSeconds >= 110 && timerSeconds < 120 && (
                    <span className="text-[#E6A868] font-bold">
                      1:50 - 2:00 · 5º Vertido: {v60Pour5} ml (hasta {v60Pour1 + v60Pour2 + v60Pour3 + v60Pour4 + v60Pour5} ml)
                    </span>
                  )}
                  {timerSeconds >= 120 && timerSeconds <= 180 && (
                    <span className="text-emerald-300 font-semibold">
                      2:00 - 3:00 · Dejar que filtre todo el agua
                    </span>
                  )}
                  {timerSeconds > 180 && (
                    <span className="text-emerald-400 font-bold">
                      ✓ ¡Extracción V60 completada a los 3:00 min!
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                  className="px-4 py-2 rounded-xl bg-[#C57D3E] text-white text-xs font-bold flex items-center gap-1.5 active:scale-95"
                >
                  {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isTimerRunning ? 'Pausar' : 'Iniciar'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsTimerRunning(false);
                    setTimerSeconds(0);
                  }}
                  className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 active:scale-95"
                  title="Reiniciar"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                {method === 'espresso' && (
                  <button
                    type="button"
                    onClick={() => setEspressoExtractionTime(timerSeconds)}
                    className="text-xs text-[#E6A868] underline ml-2"
                  >
                    Usar tiempo
                  </button>
                )}
              </div>
            </div>
          )}

          {/* CAMPOS ESPECÍFICOS SEGÚN EL MÉTODO */}

          {/* 1. ESPRESSO */}
          {method === 'espresso' && (
            <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E9E3D8] space-y-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7A6B63]">
                <Flame className="w-3.5 h-3.5 text-[#C57D3E]" />
                <span>Parámetros de Espresso</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs text-[#5C4D44] font-medium flex items-center gap-1">
                    <Scale className="w-3 h-3 text-[#C57D3E]" /> Café
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={espressoCoffeeGrams}
                      onChange={(e) => setEspressoCoffeeGrams(parseFloat(e.target.value) || 0)}
                      className="w-full h-10 px-3 pr-8 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs font-semibold tabular-nums text-[#261710] focus:ring-2 focus:ring-[#C57D3E]/30"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-[#8A7970]">g</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs text-[#5C4D44] font-medium flex items-center gap-1">
                    <Droplets className="w-3 h-3 text-[#C57D3E]" /> Extraído
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={espressoYieldGrams}
                      onChange={(e) => setEspressoYieldGrams(parseFloat(e.target.value) || 0)}
                      className="w-full h-10 px-3 pr-8 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs font-semibold tabular-nums text-[#261710] focus:ring-2 focus:ring-[#C57D3E]/30"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-[#8A7970]">g</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs text-[#5C4D44] font-medium flex items-center gap-1">
                    <Timer className="w-3 h-3 text-[#C57D3E]" /> Tiempo
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="1"
                      required
                      value={espressoExtractionTime}
                      onChange={(e) => setEspressoExtractionTime(parseInt(e.target.value) || 0)}
                      className="w-full h-10 px-3 pr-8 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs font-semibold tabular-nums text-[#261710] focus:ring-2 focus:ring-[#C57D3E]/30"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-[#8A7970]">s</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs text-[#5C4D44] font-medium flex items-center gap-1">
                    <Thermometer className="w-3 h-3 text-[#C57D3E]" /> Temp. PID
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.5"
                      required
                      value={espressoPidTemp}
                      onChange={(e) => setEspressoPidTemp(parseFloat(e.target.value) || 0)}
                      className="w-full h-10 px-3 pr-8 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs font-semibold tabular-nums text-[#261710] focus:ring-2 focus:ring-[#C57D3E]/30"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-[#8A7970]">°C</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs text-[#5C4D44] font-medium">
                  Molienda (molino y punto)
                </label>
                <input
                  type="text"
                  required
                  value={espressoGrindSize}
                  onChange={(e) => setEspressoGrindSize(e.target.value)}
                  placeholder="Ej. Eureka Mignon 1.8"
                  className="w-full h-10 px-3 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs text-[#261710] focus:ring-2 focus:ring-[#C57D3E]/30"
                />
              </div>

              <div className="text-[11px] text-[#7A6B63] bg-[#FBF9F5] p-2 rounded-xl border border-[#ECE5DB] flex justify-between">
                <span>Ratio de extracción:</span>
                <strong className="text-[#261710]">
                  1:{espressoCoffeeGrams > 0 ? (espressoYieldGrams / espressoCoffeeGrams).toFixed(2) : '0'}
                </strong>
              </div>
            </div>
          )}

          {/* 2. V60 - GUÍA ESTÁTICA DE SEGUNDOS CON VERTIDOS VARIABLES */}
          {method === 'v60' && (
            <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E9E3D8] space-y-4">
              {/* Header Box: Dosis & Ratio total */}
              <div className="bg-[#FAF7F2] p-3 rounded-2xl border border-[#E8DFC8] space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-[#C57D3E]" />
                    <span className="text-xs sm:text-sm font-bold text-[#261710]">
                      {v60CoffeeGrams} gramos con un total de {v60Pour1 + v60Pour2 + v60Pour3 + v60Pour4 + v60Pour5}ml:
                    </span>
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#C57D3E] bg-[#F4ECE1] px-2 py-0.5 rounded-full border border-[#E5DACD]">
                    Ratio 1:{v60CoffeeGrams > 0 ? ((v60Pour1 + v60Pour2 + v60Pour3 + v60Pour4 + v60Pour5) / v60CoffeeGrams).toFixed(1) : '15.0'}
                  </span>
                </div>
                <p className="text-[10px] text-[#7A6B63] leading-relaxed">
                  Guía estática de segundos fijos. Ajusta la cantidad de cada vertido si cambias la receta.
                </p>
              </div>

              {/* Dosis de Café & Molienda */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs text-[#5C4D44] font-medium flex items-center gap-1">
                    <Scale className="w-3 h-3 text-[#C57D3E]" /> Dosis de Café
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.5"
                      required
                      value={v60CoffeeGrams}
                      onChange={(e) => setV60CoffeeGrams(parseFloat(e.target.value) || 0)}
                      className="w-full h-10 px-3 pr-8 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs font-semibold tabular-nums text-[#261710] focus:ring-2 focus:ring-[#C57D3E]/30"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-[#8A7970]">g</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs text-[#5C4D44] font-medium">
                    Molienda
                  </label>
                  <input
                    type="text"
                    required
                    value={v60GrindSize}
                    onChange={(e) => setV60GrindSize(e.target.value)}
                    placeholder="Ej. Comandante 24 clicks"
                    className="w-full h-10 px-3 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs text-[#261710] focus:ring-2 focus:ring-[#C57D3E]/30"
                  />
                </div>
              </div>

              {/* LISTA ESTÁTICA DE SEGUNDOS (10 INTERVALOS FIJOS) */}
              <div className="space-y-2 pt-1 border-t border-[#F0E8DD]">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#7A6B63] uppercase tracking-wider">
                  <span>Guía cronológica de vertidos</span>
                  <span className="text-[10px] lowercase font-normal text-[#8A7970]">
                    Total agua: {v60Pour1 + v60Pour2 + v60Pour3 + v60Pour4 + v60Pour5} ml
                  </span>
                </div>

                {/* Paso 1: 0:00 - 0:10 (Vertido 1) */}
                <div className={`p-2.5 rounded-xl border transition-all ${
                  timerSeconds >= 0 && timerSeconds < 10 && isTimerRunning
                    ? 'bg-[#FFF9EE] border-[#E8C28A] ring-2 ring-[#C57D3E]/30'
                    : 'bg-[#FBF9F5] border-[#E9E3D8]'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#261710] text-[#FBF9F5]">
                        0:00 - 0:10
                      </span>
                      <span className="text-xs font-bold text-[#261710]">
                        1er Vertido (Bloom)
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <div className="relative w-20">
                        <input
                          type="number"
                          required
                          step="1"
                          value={v60Pour1}
                          onChange={(e) => setV60Pour1(parseFloat(e.target.value) || 0)}
                          className="w-full h-8 pl-2 pr-6 rounded-lg bg-white border border-[#D5C6B5] text-xs font-bold tabular-nums text-right focus:ring-2 focus:ring-[#C57D3E]/30"
                        />
                        <span className="absolute right-2 top-1.5 text-[10px] text-[#8A7970]">ml</span>
                      </div>
                      <span className="text-[10px] text-[#8A7970] tabular-nums hidden sm:inline">
                        (hasta {v60Pour1}ml)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Paso 2: 0:10 - 0:45 seg (Remover y esperar) */}
                <div className={`p-2.5 rounded-xl border transition-all ${
                  timerSeconds >= 10 && timerSeconds < 45 && isTimerRunning
                    ? 'bg-[#FFF9EE] border-[#E8C28A] ring-2 ring-[#C57D3E]/30'
                    : 'bg-[#F8F5EE] border-[#E5DACD]'
                }`}>
                  <div className="flex items-start sm:items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#5C4D44] text-[#FBF9F5] shrink-0">
                      0:10 - 0:45 seg
                    </span>
                    <span className="text-xs text-[#4A3B33] font-medium leading-tight">
                      Remover el filtro un poco para mojar todo y esperar
                    </span>
                  </div>
                </div>

                {/* Paso 3: 0:45 - 1:00 (Vertido 2) */}
                <div className={`p-2.5 rounded-xl border transition-all ${
                  timerSeconds >= 45 && timerSeconds < 60 && isTimerRunning
                    ? 'bg-[#FFF9EE] border-[#E8C28A] ring-2 ring-[#C57D3E]/30'
                    : 'bg-[#FBF9F5] border-[#E9E3D8]'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#261710] text-[#FBF9F5]">
                        0:45 - 1:00
                      </span>
                      <span className="text-xs font-bold text-[#261710]">
                        2º Vertido
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <div className="relative w-20">
                        <input
                          type="number"
                          required
                          step="1"
                          value={v60Pour2}
                          onChange={(e) => setV60Pour2(parseFloat(e.target.value) || 0)}
                          className="w-full h-8 pl-2 pr-6 rounded-lg bg-white border border-[#D5C6B5] text-xs font-bold tabular-nums text-right focus:ring-2 focus:ring-[#C57D3E]/30"
                        />
                        <span className="absolute right-2 top-1.5 text-[10px] text-[#8A7970]">ml</span>
                      </div>
                      <span className="text-[10px] text-[#8A7970] tabular-nums hidden sm:inline">
                        (hasta {v60Pour1 + v60Pour2}ml)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Paso 4: 1:00 - 1:10 seg (Pausa) */}
                <div className={`p-2.5 rounded-xl border transition-all ${
                  timerSeconds >= 60 && timerSeconds < 70 && isTimerRunning
                    ? 'bg-[#FFF9EE] border-[#E8C28A] ring-2 ring-[#C57D3E]/30'
                    : 'bg-[#F8F5EE] border-[#E5DACD]'
                }`}>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#7A6B63] text-[#FBF9F5]">
                      1:00 - 1:10 seg
                    </span>
                    <span className="text-xs text-[#5C4D44] font-medium">
                      Pausa
                    </span>
                  </div>
                </div>

                {/* Paso 5: 1:10 - 1:20 (Vertido 3) */}
                <div className={`p-2.5 rounded-xl border transition-all ${
                  timerSeconds >= 70 && timerSeconds < 80 && isTimerRunning
                    ? 'bg-[#FFF9EE] border-[#E8C28A] ring-2 ring-[#C57D3E]/30'
                    : 'bg-[#FBF9F5] border-[#E9E3D8]'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#261710] text-[#FBF9F5]">
                        1:10 - 1:20
                      </span>
                      <span className="text-xs font-bold text-[#261710]">
                        3er Vertido
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <div className="relative w-20">
                        <input
                          type="number"
                          required
                          step="1"
                          value={v60Pour3}
                          onChange={(e) => setV60Pour3(parseFloat(e.target.value) || 0)}
                          className="w-full h-8 pl-2 pr-6 rounded-lg bg-white border border-[#D5C6B5] text-xs font-bold tabular-nums text-right focus:ring-2 focus:ring-[#C57D3E]/30"
                        />
                        <span className="absolute right-2 top-1.5 text-[10px] text-[#8A7970]">ml</span>
                      </div>
                      <span className="text-[10px] text-[#8A7970] tabular-nums hidden sm:inline">
                        (hasta {v60Pour1 + v60Pour2 + v60Pour3}ml)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Paso 6: 1:20 - 1:30 (Pausa) */}
                <div className={`p-2.5 rounded-xl border transition-all ${
                  timerSeconds >= 80 && timerSeconds < 90 && isTimerRunning
                    ? 'bg-[#FFF9EE] border-[#E8C28A] ring-2 ring-[#C57D3E]/30'
                    : 'bg-[#F8F5EE] border-[#E5DACD]'
                }`}>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#7A6B63] text-[#FBF9F5]">
                      1:20 - 1:30
                    </span>
                    <span className="text-xs text-[#5C4D44] font-medium">
                      Pausa
                    </span>
                  </div>
                </div>

                {/* Paso 7: 1:30 - 1:40 (Vertido 4) */}
                <div className={`p-2.5 rounded-xl border transition-all ${
                  timerSeconds >= 90 && timerSeconds < 100 && isTimerRunning
                    ? 'bg-[#FFF9EE] border-[#E8C28A] ring-2 ring-[#C57D3E]/30'
                    : 'bg-[#FBF9F5] border-[#E9E3D8]'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#261710] text-[#FBF9F5]">
                        1:30 - 1:40
                      </span>
                      <span className="text-xs font-bold text-[#261710]">
                        4º Vertido
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <div className="relative w-20">
                        <input
                          type="number"
                          required
                          step="1"
                          value={v60Pour4}
                          onChange={(e) => setV60Pour4(parseFloat(e.target.value) || 0)}
                          className="w-full h-8 pl-2 pr-6 rounded-lg bg-white border border-[#D5C6B5] text-xs font-bold tabular-nums text-right focus:ring-2 focus:ring-[#C57D3E]/30"
                        />
                        <span className="absolute right-2 top-1.5 text-[10px] text-[#8A7970]">ml</span>
                      </div>
                      <span className="text-[10px] text-[#8A7970] tabular-nums hidden sm:inline">
                        (hasta {v60Pour1 + v60Pour2 + v60Pour3 + v60Pour4}ml)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Paso 8: 1:40 - 1:50 (Pausa) */}
                <div className={`p-2.5 rounded-xl border transition-all ${
                  timerSeconds >= 100 && timerSeconds < 110 && isTimerRunning
                    ? 'bg-[#FFF9EE] border-[#E8C28A] ring-2 ring-[#C57D3E]/30'
                    : 'bg-[#F8F5EE] border-[#E5DACD]'
                }`}>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#7A6B63] text-[#FBF9F5]">
                      1:40 - 1:50
                    </span>
                    <span className="text-xs text-[#5C4D44] font-medium">
                      Pausa
                    </span>
                  </div>
                </div>

                {/* Paso 9: 1:50 - 2:00 (Vertido 5) */}
                <div className={`p-2.5 rounded-xl border transition-all ${
                  timerSeconds >= 110 && timerSeconds < 120 && isTimerRunning
                    ? 'bg-[#FFF9EE] border-[#E8C28A] ring-2 ring-[#C57D3E]/30'
                    : 'bg-[#FBF9F5] border-[#E9E3D8]'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#261710] text-[#FBF9F5]">
                        1:50 - 2:00
                      </span>
                      <span className="text-xs font-bold text-[#261710]">
                        5º Vertido
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <div className="relative w-20">
                        <input
                          type="number"
                          required
                          step="1"
                          value={v60Pour5}
                          onChange={(e) => setV60Pour5(parseFloat(e.target.value) || 0)}
                          className="w-full h-8 pl-2 pr-6 rounded-lg bg-white border border-[#D5C6B5] text-xs font-bold tabular-nums text-right focus:ring-2 focus:ring-[#C57D3E]/30"
                        />
                        <span className="absolute right-2 top-1.5 text-[10px] text-[#8A7970]">ml</span>
                      </div>
                      <span className="text-[10px] text-[#8A7970] tabular-nums hidden sm:inline">
                        (hasta {v60Pour1 + v60Pour2 + v60Pour3 + v60Pour4 + v60Pour5}ml)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Paso 10: 2:00 - 3:00 (Filtrado final) */}
                <div className={`p-2.5 rounded-xl border transition-all ${
                  timerSeconds >= 120 && timerSeconds <= 180 && isTimerRunning
                    ? 'bg-[#FFF9EE] border-[#E8C28A] ring-2 ring-[#C57D3E]/30'
                    : 'bg-[#F8F5EE] border-[#E5DACD]'
                }`}>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#261710] text-[#FBF9F5]">
                      2:00 - 3:00
                    </span>
                    <span className="text-xs text-[#261710] font-bold">
                      Dejar que filtre todo el agua.
                    </span>
                  </div>
                </div>
              </div>

              {/* Total Summary Footer */}
              <div className="text-xs text-[#5C4D44] bg-[#FAF7F2] p-2.5 rounded-xl border border-[#E8DFC8] flex items-center justify-between font-semibold">
                <span>Agua total: <strong className="text-[#261710]">{v60Pour1 + v60Pour2 + v60Pour3 + v60Pour4 + v60Pour5} ml</strong></span>
                <span>Tiempo de extracción: <strong className="text-[#261710]">3:00 min</strong></span>
              </div>
            </div>
          )}

          {/* 3. COLD BREW */}
          {method === 'cold_brew' && (
            <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E9E3D8] space-y-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7A6B63]">
                <Clock className="w-3.5 h-3.5 text-[#C57D3E]" />
                <span>Parámetros de Cold Brew</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs text-[#5C4D44] font-medium flex items-center gap-1">
                    <Scale className="w-3 h-3 text-[#C57D3E]" /> Café
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="1"
                      required
                      value={coldBrewCoffeeGrams}
                      onChange={(e) => setColdBrewCoffeeGrams(parseFloat(e.target.value) || 0)}
                      className="w-full h-10 px-3 pr-8 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs font-semibold tabular-nums text-[#261710] focus:ring-2 focus:ring-[#C57D3E]/30"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-[#8A7970]">g</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs text-[#5C4D44] font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#C57D3E]" /> Horas frigo
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="1"
                      required
                      value={coldBrewFridgeHours}
                      onChange={(e) => setColdBrewFridgeHours(parseInt(e.target.value) || 0)}
                      className="w-full h-10 px-3 pr-8 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs font-semibold tabular-nums text-[#261710] focus:ring-2 focus:ring-[#C57D3E]/30"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-[#8A7970]">h</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs text-[#5C4D44] font-medium">
                  Molienda (gruesa)
                </label>
                <input
                  type="text"
                  required
                  value={coldBrewGrindSize}
                  onChange={(e) => setColdBrewGrindSize(e.target.value)}
                  placeholder="Ej. Gruesa (Comandante 32 clicks)"
                  className="w-full h-10 px-3 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs text-[#261710] focus:ring-2 focus:ring-[#C57D3E]/30"
                />
              </div>
            </div>
          )}

          {/* SENSORIAL: ACIDEZ, AMARGOR, DULZOR */}
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E9E3D8] space-y-3.5">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#7A6B63]">
                Perfil Sensorial de la Taza
              </div>
              <p className="text-[10px] text-[#8A7970] mt-0.5">
                Valoraciones del 1 (poco) al 5 (mucho)
              </p>
            </div>

            {/* Acidez */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#261710]">Acidez</span>
                <span className="font-bold text-[#C57D3E] tabular-nums">{acidity} / 5</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={`acid-${val}`}
                    type="button"
                    onClick={() => setAcidity(val)}
                    className={`h-8 sm:h-9 rounded-xl text-xs font-bold transition-all ${
                      acidity === val
                        ? 'bg-[#261710] text-[#FBF9F5]'
                        : 'bg-[#FBF9F5] text-[#5C4D44] hover:bg-[#F4ECE1] border border-[#E0D5C7]'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Amargor */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#261710]">Amargor</span>
                <span className="font-bold text-[#C57D3E] tabular-nums">{bitterness} / 5</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={`bitter-${val}`}
                    type="button"
                    onClick={() => setBitterness(val)}
                    className={`h-8 sm:h-9 rounded-xl text-xs font-bold transition-all ${
                      bitterness === val
                        ? 'bg-[#261710] text-[#FBF9F5]'
                        : 'bg-[#FBF9F5] text-[#5C4D44] hover:bg-[#F4ECE1] border border-[#E0D5C7]'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Dulzor */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#261710]">Dulzor</span>
                <span className="font-bold text-[#C57D3E] tabular-nums">{sweetness} / 5</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={`sweet-${val}`}
                    type="button"
                    onClick={() => setSweetness(val)}
                    className={`h-8 sm:h-9 rounded-xl text-xs font-bold transition-all ${
                      sweetness === val
                        ? 'bg-[#261710] text-[#FBF9F5]'
                        : 'bg-[#FBF9F5] text-[#5C4D44] hover:bg-[#F4ECE1] border border-[#E0D5C7]'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Notas abiertas */}
            <div className="space-y-1 pt-1.5 border-t border-[#F0E8DD]">
              <label className="block text-xs font-semibold text-[#261710]">
                Notas personales de cata
              </label>
              <textarea
                rows={2}
                value={tastingNotes}
                onChange={(e) => setTastingNotes(e.target.value)}
                placeholder="Ej. Jazmín brillante, melocotón blanco, final dulce..."
                className="w-full p-2.5 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] text-xs text-[#261710] focus:ring-2 focus:ring-[#C57D3E]/30 resize-none"
              />
            </div>
          </div>

          {/* VALORACIÓN GENERAL & PREPARACIÓN FAVORITA */}
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E9E3D8] space-y-3.5">
            {/* Puntuación de cuánto gustó esta preparación (1 al 5) */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#7A6B63] block">
                  Valoración de la preparación (1 al 5) *
                </label>
                <span className="text-xs font-bold text-[#C57D3E] tabular-nums">
                  {rating ? `${rating} de 5 estrellas` : 'Sin valorar'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1.5 bg-[#FBF9F5] p-2.5 rounded-xl border border-[#E9E3D8]">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={`prep-rating-${val}`}
                    type="button"
                    onClick={() => setRating(val)}
                    className={`flex-1 h-10 rounded-lg flex items-center justify-center transition-all ${
                      val <= (rating ?? 0)
                        ? 'text-[#C57D3E] bg-[#F4ECE1]'
                        : 'text-stone-300 hover:text-stone-400 bg-white'
                    }`}
                    title={`Puntuar ${val} estrellas`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        val <= (rating ?? 0) ? 'fill-[#C57D3E]' : 'fill-transparent'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="flex justify-between text-[10px] text-[#8A7970] px-1 mt-1 font-medium">
                <span>1 - Regular</span>
                <span>3 - Buena</span>
                <span>5 - ¡Excepcional!</span>
              </div>
            </div>

            {/* Marcador de Preparación Favorita */}
            <div className="pt-2 border-t border-[#F0E8DD]">
              <button
                type="button"
                onClick={() => setIsFavorite(!isFavorite)}
                className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                  isFavorite
                    ? 'bg-[#FFF9EE] border-[#E8C28A] shadow-xs'
                    : 'bg-[#FBF9F5] border-[#E0D5C7] hover:bg-[#F4ECE1]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                      isFavorite ? 'bg-[#FBE4C8] text-[#C57D3E]' : 'bg-[#EFE7DC] text-[#8A7970]'
                    }`}
                  >
                    <Star className={`w-4 h-4 ${isFavorite ? 'fill-[#C57D3E]' : ''}`} />
                  </div>
                  <div>
                    <span
                      className={`text-xs font-bold block leading-tight ${
                        isFavorite ? 'text-[#261710]' : 'text-[#5C4D44]'
                      }`}
                    >
                      {isFavorite ? '⭐ Preparación Favorita' : 'Marcar como Preparación Favorita'}
                    </span>
                    <span className="text-[10px] text-[#7A6B63] block">
                      Aparecerá en lo más alto de la lista para este café
                    </span>
                  </div>
                </div>

                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                    isFavorite
                      ? 'bg-[#261710] border-[#261710] text-[#FBF9F5]'
                      : 'border-[#C8BCB3] bg-white'
                  }`}
                >
                  {isFavorite && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </button>
            </div>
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
              <span>{brewToEdit ? 'Guardar Cambios de la Preparación' : 'Guardar Preparación'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
