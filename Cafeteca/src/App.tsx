import React, { useState, useEffect, useMemo } from 'react';
import { CoffeeItem, BrewLog, BusinessType, RoastLevel, BrewMethod, BUSINESS_TYPE_LABELS, METHOD_LABELS } from './types/coffee';
import { CoffeeStorage, calculateLatestPerMethodSensory, DatosDanados, mensajeDeError } from './services/coffeeStorage';
import { descargar } from './services/archivos';
import { Header } from './components/Header';
import { BottomNav, TabType } from './components/BottomNav';
import { CoffeeCard } from './components/CoffeeCard';
import { CoffeeDetailModal } from './components/CoffeeDetailModal';
import { NewCoffeeModal } from './components/NewCoffeeModal';
import { NewBrewModal } from './components/NewBrewModal';
import { FlavorRadarMatrix } from './components/FlavorRadarMatrix';
import { BackupDataModal } from './components/BackupDataModal';
import { AvisoActualizacion } from './components/AvisoActualizacion';
import { Search, Plus, Filter, Flame, Coffee, ChevronDown, RotateCcw, Pencil, Trash2, Scale, Droplets, Timer, Thermometer, Clock, Star } from 'lucide-react';

/** Preparaciones que se dibujan de cada vez, para que la lista no se ralentice */
const PREPARACIONES_POR_TRAMO = 50;

export default function App() {
  const [coffees, setCoffees] = useState<CoffeeItem[]>([]);
  const [brews, setBrews] = useState<BrewLog[]>([]);
  const [cargado, setCargado] = useState(false);
  const [errorDeCarga, setErrorDeCarga] = useState<unknown>(null);
  const [activeTab, setActiveTab] = useState<TabType>('biblioteca');

  // Modals state
  const [selectedCoffeeForDetail, setSelectedCoffeeForDetail] = useState<CoffeeItem | null>(null);
  const [isNewCoffeeModalOpen, setIsNewCoffeeModalOpen] = useState(false);
  const [coffeeToEdit, setCoffeeToEdit] = useState<CoffeeItem | null>(null);

  const [isNewBrewModalOpen, setIsNewBrewModalOpen] = useState(false);
  const [brewPreselectedCoffee, setBrewPreselectedCoffee] = useState<CoffeeItem | null>(null);
  const [brewToEdit, setBrewToEdit] = useState<BrewLog | null>(null);

  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  // Filters for Library (Dropdowns)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBusinessType, setSelectedBusinessType] = useState<BusinessType | 'all'>('all');
  const [selectedRoast, setSelectedRoast] = useState<RoastLevel | 'all'>('all');

  // Filters for Preparations (Dropdowns: Coffee Name & Brew Method)
  const [selectedBrewCoffeeId, setSelectedBrewCoffeeId] = useState<string>('all');
  const [selectedBrewMethod, setSelectedBrewMethod] = useState<BrewMethod | 'all'>('all');

  // Load data
  const loadData = async () => {
    try {
      const datos = await CoffeeStorage.cargar();
      setCoffees(datos.coffees);
      setBrews(datos.brews);
      setErrorDeCarga(null);

      // Keep selected coffee updated if open in detail
      setSelectedCoffeeForDetail((actual) =>
        actual ? datos.coffees.find((c) => c.id === actual.id) ?? null : null
      );
    } catch (error) {
      setErrorDeCarga(error);
    } finally {
      setCargado(true);
    }
  };

  useEffect(() => {
    loadData();
    // Pide al dispositivo que no borre los datos si le falta espacio
    navigator.storage?.persist?.().catch(() => {});
  }, []);

  /** Para acciones sin formulario: aplica el cambio y avisa si falla */
  const aplicar = async (cambio: Promise<void>) => {
    try {
      await cambio;
    } catch (error) {
      window.alert(mensajeDeError(error));
    }
    await loadData();
  };

  // Handlers for Coffee
  const handleSaveCoffee = async (coffee: CoffeeItem) => {
    await CoffeeStorage.saveCoffee(coffee);
    await loadData();
  };

  const handleEditCoffee = (coffee: CoffeeItem) => {
    setCoffeeToEdit(coffee);
    setIsNewCoffeeModalOpen(true);
  };

  const handleDeleteCoffee = (coffeeId: string) => {
    aplicar(CoffeeStorage.deleteCoffee(coffeeId));
  };

  // Handlers for Brews
  const handleSaveBrew = async (brew: BrewLog) => {
    await CoffeeStorage.saveBrew(brew);
    await loadData();
  };

  const handleEditBrew = (brew: BrewLog) => {
    setBrewToEdit(brew);
    setIsNewBrewModalOpen(true);
  };

  const handleDeleteBrew = (brewId: string) => {
    if (!window.confirm('¿Eliminar esta preparación? No se puede deshacer.')) return;
    aplicar(CoffeeStorage.deleteBrew(brewId));
  };

  const handleToggleFavoriteBrew = (brewId: string) => {
    aplicar(CoffeeStorage.toggleFavoriteBrew(brewId));
  };

  const handleOpenNewBrewModal = (coffee?: CoffeeItem) => {
    setBrewToEdit(null);
    setBrewPreselectedCoffee(coffee ?? null);
    setIsNewBrewModalOpen(true);
  };

  // Filtered coffees for library
  const filteredCoffees = useMemo(() => {
    return coffees.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.process.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType =
        selectedBusinessType === 'all' || c.businessType === selectedBusinessType;

      const matchesRoast = selectedRoast === 'all' || c.roastLevel === selectedRoast;

      return matchesSearch && matchesType && matchesRoast;
    });
  }, [coffees, searchQuery, selectedBusinessType, selectedRoast]);

  const [brewsVisibles, setBrewsVisibles] = useState(PREPARACIONES_POR_TRAMO);
  useEffect(() => {
    setBrewsVisibles(PREPARACIONES_POR_TRAMO);
  }, [selectedBrewCoffeeId, selectedBrewMethod, activeTab]);

  // Filtered brews for extractions tab (Favoritas arriba del todo)
  const filteredBrews = useMemo(() => {
    return [...brews]
      .filter((b) => {
        const matchesCoffee =
          selectedBrewCoffeeId === 'all' || b.coffeeId === selectedBrewCoffeeId;
        const matchesMethod =
          selectedBrewMethod === 'all' || b.method === selectedBrewMethod;
        return matchesCoffee && matchesMethod;
      })
      .sort((a, b) => {
        const aFav = a.isFavorite ? 1 : 0;
        const bFav = b.isFavorite ? 1 : 0;
        if (aFav !== bFav) return bFav - aFav; // 1 (favorita) primero
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });
  }, [brews, selectedBrewCoffeeId, selectedBrewMethod]);

  const hasActiveLibraryFilters =
    searchQuery !== '' || selectedBusinessType !== 'all' || selectedRoast !== 'all';

  const hasActiveBrewFilters =
    selectedBrewCoffeeId !== 'all' || selectedBrewMethod !== 'all';

  if (!cargado) return null;

  if (errorDeCarga) {
    return (
      <div className="max-w-md mx-auto px-5 pt-safe pb-safe">
        <div className="mt-10 bg-white p-5 rounded-2xl border border-[#E9E3D8] space-y-3">
          <h1 className="text-base font-bold text-[#261710]">No se han podido abrir tus datos</h1>
          <p className="text-sm text-[#5C4D44]">{mensajeDeError(errorDeCarga)}</p>
          <button
            onClick={loadData}
            className="w-full h-11 rounded-xl bg-[#261710] text-[#FBF9F5] text-sm font-semibold"
          >
            Volver a intentarlo
          </button>
          {errorDeCarga instanceof DatosDanados && (
            <>
              <button
                onClick={() => descargar(errorDeCarga.original, 'cafelog_datos_danados.txt')}
                className="w-full h-11 rounded-xl bg-[#F4ECE1] text-[#261710] text-sm font-semibold"
              >
                1. Guardar los datos dañados
              </button>
              <button
                onClick={() => setIsBackupModalOpen(true)}
                className="w-full h-11 rounded-xl bg-[#F4ECE1] text-[#261710] text-sm font-semibold"
              >
                2. Restaurar una copia de seguridad
              </button>
            </>
          )}
        </div>
        <BackupDataModal
          isOpen={isBackupModalOpen}
          coffeeCount={null}
          brewCount={null}
          onClose={() => setIsBackupModalOpen(false)}
          onDataChanged={loadData}
        />
      </div>
    );
  }

  return (
    <div className="min-h-full flex flex-col bg-[#FBF9F5] text-[#261710] selection:bg-[#EBDDCF]">
      <AvisoActualizacion />
      {/* Top Header (Clean, sin iconos ni opciones de instalación) */}
      <Header
        onOpenNewCoffee={() => {
          setCoffeeToEdit(null);
          setIsNewCoffeeModalOpen(true);
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-3.5 sm:px-4 py-4 sm:py-5 pb-28">
        {/* TAB 1: BIBLIOTECA DE CAFÉS */}
        {activeTab === 'biblioteca' && (
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#8A7970] absolute left-3.5 top-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar café por nombre, origen, tostador..."
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#E9E3D8] text-xs text-[#261710] placeholder-[#99877E] focus:outline-none focus:ring-2 focus:ring-[#C57D3E]/30 focus:border-[#C57D3E] shadow-xs"
              />
            </div>

            {/* Dropdown Filters (Desplegables) */}
            <div className="bg-white p-3 rounded-2xl border border-[#E9E3D8] shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A6B63] flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-[#C57D3E]" />
                  <span>Filtros desplegables</span>
                </span>
                {hasActiveLibraryFilters && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedBusinessType('all');
                      setSelectedRoast('all');
                    }}
                    className="text-[11px] text-[#C57D3E] font-semibold flex items-center gap-1 hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Restablecer</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Desplegable 1: Tipo de negocio */}
                <div className="relative">
                  <select
                    value={selectedBusinessType}
                    onChange={(e) => setSelectedBusinessType(e.target.value as any)}
                    className="w-full h-10 pl-3 pr-8 rounded-xl bg-[#FBF9F5] border border-[#E0D5C7] text-xs font-semibold text-[#261710] focus:outline-none focus:ring-2 focus:ring-[#C57D3E]/30 appearance-none cursor-pointer"
                  >
                    <option value="all">Lugar de compra: Todos los tipos</option>
                    <option value="cafeteria">Lugar: Cafetería</option>
                    <option value="tostador">Lugar: Tostador</option>
                    <option value="tienda_cafe">Lugar: Tienda de café</option>
                    <option value="supermercado">Lugar: Supermercado</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8A7970] absolute right-3 top-3.5 pointer-events-none" />
                </div>

                {/* Desplegable 2: Nivel de tueste */}
                <div className="relative">
                  <select
                    value={selectedRoast}
                    onChange={(e) => setSelectedRoast(e.target.value as any)}
                    className="w-full h-10 pl-3 pr-8 rounded-xl bg-[#FBF9F5] border border-[#E0D5C7] text-xs font-semibold text-[#261710] focus:outline-none focus:ring-2 focus:ring-[#C57D3E]/30 appearance-none cursor-pointer"
                  >
                    <option value="all">Nivel de tueste: Todos</option>
                    <option value="ligero">Tueste: Ligero</option>
                    <option value="medio">Tueste: Medio</option>
                    <option value="oscuro">Tueste: Oscuro</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8A7970] absolute right-3 top-3.5 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Coffee Grid */}
            {filteredCoffees.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 border border-dashed border-[#D5C6B5] text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#F4ECE1] text-[#C57D3E] mx-auto flex items-center justify-center">
                  <Coffee className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-[#261710]">No se encontraron cafés</h3>
                <p className="text-xs text-[#7A6B63] max-w-sm mx-auto">
                  {hasActiveLibraryFilters
                    ? 'Ningún café coincide con los filtros seleccionados.'
                    : 'Añade tu primer café comprado para empezar tu colección.'}
                </p>
                <button
                  onClick={() => {
                    setCoffeeToEdit(null);
                    setIsNewCoffeeModalOpen(true);
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#261710] text-[#FBF9F5] text-xs font-semibold shadow-xs"
                >
                  <Plus className="w-4 h-4 text-[#E6A868]" />
                  <span>Añadir primer café</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {filteredCoffees.map((coffee) => {
                  const coffeeBrews = brews.filter((b) => b.coffeeId === coffee.id);
                  const avg = calculateLatestPerMethodSensory(coffeeBrews);

                  return (
                    <CoffeeCard
                      key={coffee.id}
                      coffee={coffee}
                      brewCount={coffeeBrews.length}
                      averageScore={avg.count > 0 ? avg : undefined}
                      onSelect={(c) => setSelectedCoffeeForDetail(c)}
                      onQuickBrew={(c) => handleOpenNewBrewModal(c)}
                      onEdit={(c) => handleEditCoffee(c)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: HISTORIAL DE PREPARACIONES CON FILTROS DESPLEGABLES Y EDICIÓN */}
        {activeTab === 'extracciones' && (
          <div className="space-y-4">
            {/* Header Box for Brews */}
            <div className="bg-white p-4 rounded-2xl sm:rounded-3xl border border-[#E9E3D8] shadow-xs flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#261710] tracking-tight">
                  Registros de Preparación
                </h2>
                <p className="text-[11px] sm:text-xs text-[#7A6B63]">
                  {filteredBrews.length} {filteredBrews.length === 1 ? 'extracción registrada' : 'extracciones registradas'}
                </p>
              </div>

              <button
                onClick={() => handleOpenNewBrewModal()}
                className="h-9 px-3 sm:px-3.5 rounded-xl bg-[#261710] text-[#FBF9F5] text-xs font-semibold hover:bg-[#3D261C] active:scale-95 transition-all flex items-center gap-1.5 shadow-xs shrink-0"
              >
                <Plus className="w-3.5 h-3.5 text-[#E6A868]" />
                <span>Nueva preparación</span>
              </button>
            </div>

            {/* Desplegables de filtro: Café & Método */}
            <div className="bg-white p-3.5 rounded-2xl border border-[#E9E3D8] shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A6B63] flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-[#C57D3E]" />
                  <span>Filtrar extracciones</span>
                </span>
                {hasActiveBrewFilters && (
                  <button
                    onClick={() => {
                      setSelectedBrewCoffeeId('all');
                      setSelectedBrewMethod('all');
                    }}
                    className="text-[11px] text-[#C57D3E] font-semibold flex items-center gap-1 hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Ver todas</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Desplegable 1: Nombre de los cafés subidos */}
                <div className="relative">
                  <select
                    value={selectedBrewCoffeeId}
                    onChange={(e) => setSelectedBrewCoffeeId(e.target.value)}
                    className="w-full h-10 pl-3 pr-8 rounded-xl bg-[#FBF9F5] border border-[#E0D5C7] text-xs font-semibold text-[#261710] focus:outline-none focus:ring-2 focus:ring-[#C57D3E]/30 appearance-none cursor-pointer truncate"
                  >
                    <option value="all">Café: Todos mis cafés ({brews.length})</option>
                    {coffees.map((c) => {
                      const count = brews.filter((b) => b.coffeeId === c.id).length;
                      return (
                        <option key={c.id} value={c.id}>
                          {c.name} ({count} preparaciones)
                        </option>
                      );
                    })}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8A7970] absolute right-3 top-3.5 pointer-events-none" />
                </div>

                {/* Desplegable 2: Método de preparación */}
                <div className="relative">
                  <select
                    value={selectedBrewMethod}
                    onChange={(e) => setSelectedBrewMethod(e.target.value as any)}
                    className="w-full h-10 pl-3 pr-8 rounded-xl bg-[#FBF9F5] border border-[#E0D5C7] text-xs font-semibold text-[#261710] focus:outline-none focus:ring-2 focus:ring-[#C57D3E]/30 appearance-none cursor-pointer"
                  >
                    <option value="all">Método: Todos los métodos</option>
                    <option value="espresso">Método: Espresso</option>
                    <option value="v60">Método: V60 (Pour-over)</option>
                    <option value="cold_brew">Método: Cold brew</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8A7970] absolute right-3 top-3.5 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* List of Brews */}
            {filteredBrews.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 border border-dashed border-[#D5C6B5] text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#F4ECE1] text-[#C57D3E] mx-auto flex items-center justify-center">
                  <Flame className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-[#261710]">No se encontraron preparaciones</h3>
                <p className="text-xs text-[#7A6B63] max-w-sm mx-auto">
                  {hasActiveBrewFilters
                    ? 'No hay registros que coincidan con el café o método seleccionado.'
                    : 'Registra los gramos, molienda, tiempos y notas de cata de tu última taza.'}
                </p>
                <button
                  onClick={() => handleOpenNewBrewModal()}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#261710] text-[#FBF9F5] text-xs font-semibold shadow-xs"
                >
                  <Plus className="w-4 h-4 text-[#E6A868]" />
                  <span>Registrar preparación</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBrews.slice(0, brewsVisibles).map((brew) => {
                  const coffee = coffees.find((c) => c.id === brew.coffeeId);
                  return (
                    <div
                      key={brew.id}
                      className={`bg-white rounded-2xl p-3.5 sm:p-4 border shadow-xs space-y-3 transition-all ${
                        brew.isFavorite
                          ? 'border-[#E8C28A] bg-gradient-to-b from-[#FFFDF9] to-white ring-1 ring-[#F4ECE1]'
                          : 'border-[#E9E3D8]'
                      }`}
                    >
                      {/* Header with favorite star, rating, edit & delete actions */}
                      <div className="flex items-center justify-between border-b border-[#F4ECE1] pb-2 gap-2">
                        <div>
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

                            <span
                              onClick={() => coffee && setSelectedCoffeeForDetail(coffee)}
                              className="text-xs sm:text-sm font-bold text-[#261710] hover:text-[#C57D3E] cursor-pointer"
                            >
                              {coffee ? coffee.name : 'Café desconocido'}
                            </span>
                          </div>
                          {coffee && (
                            <p className="text-[11px] text-[#7A6B63] mt-0.5">
                              {coffee.origin} · {coffee.businessName}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="text-[10px] sm:text-[11px] text-[#8A7970] mr-1">
                            {new Date(brew.date).toLocaleDateString('es-ES', {
                              day: 'numeric',
                              month: 'short',
                            })}
                          </span>

                          {/* Interactive Favorite Star Button */}
                          <button
                            onClick={() => handleToggleFavoriteBrew(brew.id)}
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
                            onClick={() => handleEditBrew(brew)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4ECE1] hover:bg-[#EBDDCF] text-[#261710] text-xs font-semibold transition-colors"
                            title="Editar preparación"
                          >
                            <Pencil className="w-3 h-3 text-[#C57D3E]" />
                            <span>Editar</span>
                          </button>

                          {/* Delete Brew Button */}
                          <button
                            onClick={() => handleDeleteBrew(brew.id)}
                            className="p-1.5 rounded-lg text-[#B3A094] hover:text-rose-600 hover:bg-rose-50 transition-colors"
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

                      {/* Method Specific details */}
                      {brew.method === 'espresso' && brew.espressoDetails && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-[#FBF9F5] p-2.5 sm:p-3 rounded-xl border border-[#ECE5DB]">
                          <div>
                            <span className="text-[9px] text-[#8A7970] uppercase block">Dosis</span>
                            <strong className="text-[#261710] tabular-nums">{brew.espressoDetails.coffeeGrams} g</strong>
                          </div>
                          <div>
                            <span className="text-[9px] text-[#8A7970] uppercase block">Extraído</span>
                            <strong className="text-[#261710] tabular-nums">{brew.espressoDetails.yieldGrams} g</strong>
                          </div>
                          <div>
                            <span className="text-[9px] text-[#8A7970] uppercase block">Tiempo</span>
                            <strong className="text-[#261710] tabular-nums">{brew.espressoDetails.extractionTimeSeconds} s</strong>
                          </div>
                          <div>
                            <span className="text-[9px] text-[#8A7970] uppercase block">PID</span>
                            <strong className="text-[#261710] tabular-nums">{brew.espressoDetails.pidTemperatureCelsius} °C</strong>
                          </div>
                          <div className="col-span-2 sm:col-span-4 text-[10px] sm:text-[11px] text-[#7A6B63] pt-1 border-t border-[#ECE5DB]">
                            Molienda: <strong className="text-[#261710]">{brew.espressoDetails.grindSize}</strong> · Ratio: 1:{(brew.espressoDetails.yieldGrams / brew.espressoDetails.coffeeGrams).toFixed(1)}
                          </div>
                        </div>
                      )}

                      {brew.method === 'v60' && brew.v60Details && (
                        <div className="bg-[#FBF9F5] p-2.5 sm:p-3 rounded-xl border border-[#ECE5DB] space-y-2 text-xs">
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
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-[#7A6B63]">
                                    Café: <strong className="text-[#261710]">{v60.coffeeGrams} g</strong> · {v60.grindSize}
                                  </span>
                                  <span className="font-semibold text-[#C57D3E]">
                                    {totalWater} ml agua (1:{ratio})
                                  </span>
                                </div>
                                {has5Pours ? (
                                  <div className="space-y-1.5 pt-1 border-t border-[#ECE5DB]">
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
                                    <div className="bg-white p-1 rounded-lg border border-[#E9E3D8]">
                                      <span className="text-[8px] sm:text-[9px] text-[#8A7970] block uppercase">1er Vertido</span>
                                      <strong>{v60.firstPour?.amountGrams ?? 0}g</strong> ({v60.firstPour?.timeSeconds ?? 0}s)
                                    </div>
                                    <div className="bg-white p-1 rounded-lg border border-[#E9E3D8]">
                                      <span className="text-[8px] sm:text-[9px] text-[#8A7970] block uppercase">2º Vertido</span>
                                      <strong>{v60.secondPour?.amountGrams ?? 0}g</strong> ({v60.secondPour?.timeSeconds ?? 0}s)
                                    </div>
                                    <div className="bg-white p-1 rounded-lg border border-[#E9E3D8]">
                                      <span className="text-[8px] sm:text-[9px] text-[#8A7970] block uppercase">3er Vertido</span>
                                      <strong>{v60.thirdPour?.amountGrams ?? 0}g</strong> ({v60.thirdPour?.timeSeconds ?? 0}s)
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
                            <span className="text-[9px] text-[#8A7970] uppercase block">Café</span>
                            <strong className="text-[#261710] tabular-nums">{brew.coldBrewDetails.coffeeGrams} g</strong>
                          </div>
                          <div>
                            <span className="text-[9px] text-[#8A7970] uppercase block">Frigorífico</span>
                            <strong className="text-[#261710] tabular-nums">{brew.coldBrewDetails.fridgeHours} h</strong>
                          </div>
                          <div>
                            <span className="text-[9px] text-[#8A7970] uppercase block">Molienda</span>
                            <strong className="text-[#261710] truncate block">{brew.coldBrewDetails.grindSize}</strong>
                          </div>
                        </div>
                      )}

                      {/* Sensory Score Bar */}
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="flex items-center justify-between bg-[#F8F5EE] px-2 py-1 rounded-lg border border-[#EDE5DA]">
                          <span className="text-[#7A6B63] font-medium text-[11px]">Acidez:</span>
                          <span className="font-bold text-[#261710] tabular-nums">{brew.acidity}/5</span>
                        </div>
                        <div className="flex items-center justify-between bg-[#F8F5EE] px-2 py-1 rounded-lg border border-[#EDE5DA]">
                          <span className="text-[#7A6B63] font-medium text-[11px]">Amargor:</span>
                          <span className="font-bold text-[#261710] tabular-nums">{brew.bitterness}/5</span>
                        </div>
                        <div className="flex items-center justify-between bg-[#F8F5EE] px-2 py-1 rounded-lg border border-[#EDE5DA]">
                          <span className="text-[#7A6B63] font-medium text-[11px]">Dulzor:</span>
                          <span className="font-bold text-[#261710] tabular-nums">{brew.sweetness}/5</span>
                        </div>
                      </div>

                      {/* Notes */}
                      {brew.tastingNotes && (
                        <p className="text-xs bg-[#FAF7F2] p-2.5 rounded-xl text-[#4A3B33] italic border border-[#EDE5DA]">
                          "{brew.tastingNotes}"
                        </p>
                      )}
                    </div>
                  );
                })}
                {filteredBrews.length > brewsVisibles && (
                  <button
                    onClick={() => setBrewsVisibles((n) => n + PREPARACIONES_POR_TRAMO)}
                    className="w-full h-11 rounded-xl bg-white border border-[#E0D5C7] text-xs font-semibold text-[#261710] hover:bg-[#F4ECE1] active:scale-[0.98] transition-all"
                  >
                    Ver más ({filteredBrews.length - brewsVisibles} restantes)
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: COMPARATIVA TRIAXIAL */}
        {activeTab === 'comparativa' && (
          <FlavorRadarMatrix
            coffees={coffees}
            brews={brews}
            onOpenCoffeeDetail={(c) => setSelectedCoffeeForDetail(c)}
          />
        )}

        {/* Enlace discreto a gestión de datos locales / respaldo */}
        <div className="pt-6 pb-2 text-center">
          <button
            onClick={() => setIsBackupModalOpen(true)}
            className="text-[11px] text-[#8A7970] hover:text-[#261710] underline decoration-[#D5C6B5] transition-colors"
          >
            Gestión de datos locales y copias de seguridad
          </button>
        </div>
      </main>

      {/* Fixed Bottom Navigation (Ergonomic for iPhone 13) */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={(tab) => setActiveTab(tab)}
        coffeeCount={coffees.length}
        brewCount={brews.length}
      />

      {/* Modals Layer */}
      <NewCoffeeModal
        isOpen={isNewCoffeeModalOpen}
        coffeeToEdit={coffeeToEdit}
        onClose={() => {
          setIsNewCoffeeModalOpen(false);
          setCoffeeToEdit(null);
        }}
        onSave={handleSaveCoffee}
      />

      <CoffeeDetailModal
        coffee={selectedCoffeeForDetail}
        brews={brews}
        onClose={() => setSelectedCoffeeForDetail(null)}
        onEditCoffee={handleEditCoffee}
        onAddBrew={(c) => handleOpenNewBrewModal(c)}
        onEditBrew={handleEditBrew}
        onDeleteCoffee={handleDeleteCoffee}
        onDeleteBrew={handleDeleteBrew}
        onToggleFavoriteBrew={handleToggleFavoriteBrew}
      />

      <NewBrewModal
        isOpen={isNewBrewModalOpen}
        brewToEdit={brewToEdit}
        preselectedCoffee={brewPreselectedCoffee}
        coffees={coffees}
        onClose={() => {
          setIsNewBrewModalOpen(false);
          setBrewToEdit(null);
          setBrewPreselectedCoffee(null);
        }}
        onSave={handleSaveBrew}
      />

      <BackupDataModal
        isOpen={isBackupModalOpen}
        coffeeCount={coffees.length}
        brewCount={brews.length}
        onClose={() => setIsBackupModalOpen(false)}
        onDataChanged={loadData}
      />
    </div>
  );
}
