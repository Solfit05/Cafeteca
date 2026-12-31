import React, { useState } from 'react';
import { CoffeeItem, BrewLog, BrewMethod, METHOD_LABELS } from '../types/coffee';
import { calculateLatestPerMethodSensory } from '../services/coffeeStorage';
import { BookOpen, Eye, EyeOff, ChevronDown, Activity } from 'lucide-react';

interface FlavorRadarMatrixProps {
  coffees: CoffeeItem[];
  brews: BrewLog[];
  onOpenCoffeeDetail: (coffee: CoffeeItem) => void;
}

const PALETTE = [
  { stroke: '#C57D3E', fill: 'rgba(197, 125, 62, 0.25)', bg: 'bg-[#C57D3E]', text: 'text-[#C57D3E]' },
  { stroke: '#4B7355', fill: 'rgba(75, 115, 85, 0.25)', bg: 'bg-[#4B7355]', text: 'text-[#4B7355]' },
  { stroke: '#9E4747', fill: 'rgba(158, 71, 71, 0.25)', bg: 'bg-[#9E4747]', text: 'text-[#9E4747]' },
  { stroke: '#566496', fill: 'rgba(86, 100, 150, 0.25)', bg: 'bg-[#566496]', text: 'text-[#566496]' },
  { stroke: '#A66B24', fill: 'rgba(166, 107, 36, 0.25)', bg: 'bg-[#A66B24]', text: 'text-[#A66B24]' },
];

export const FlavorRadarMatrix: React.FC<FlavorRadarMatrixProps> = ({
  coffees,
  brews,
  onOpenCoffeeDetail,
}) => {
  // Multiselect state: which coffees are active in the comparison
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    coffees.slice(0, 3).map((c) => c.id)
  );

  // Method filter
  const [methodFilter, setMethodFilter] = useState<BrewMethod | 'all'>('all');

  // Toggle selection
  const toggleCoffee = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => setSelectedIds(coffees.map((c) => c.id));
  const clearSelection = () => setSelectedIds([]);

  // Filter brews based on method filter
  const getFilteredBrews = (coffeeId: string) => {
    let list = brews.filter((b) => b.coffeeId === coffeeId);
    if (methodFilter !== 'all') {
      list = list.filter((b) => b.method === methodFilter);
    }
    return list;
  };

  // Calculate scores for a coffee
  const getCoffeeFlavor = (coffeeId: string) => {
    const list = getFilteredBrews(coffeeId);
    if (list.length === 0) {
      return { acidity: 0, bitterness: 0, sweetness: 0, count: 0 };
    }

    if (methodFilter === 'all') {
      // Media de la última preparación de cada tipo para este café
      const res = calculateLatestPerMethodSensory(list);
      return {
        acidity: res.acidity,
        bitterness: res.bitterness,
        sweetness: res.sweetness,
        count: res.count,
      };
    }

    // Si se filtra por un método concreto, tomamos la última preparación de ese método
    const sorted = [...list].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const latest = sorted[0];
    return {
      acidity: latest.acidity,
      bitterness: latest.bitterness,
      sweetness: latest.sweetness,
      count: 1,
    };
  };

  // Math for 3-axis radar chart
  const CX = 160;
  const CY = 160;
  const MAX_RADIUS = 105;
  const MAX_VAL = 5;

  const getPoint = (val: number, angleDeg: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    const r = (Math.max(0, Math.min(MAX_VAL, val)) / MAX_VAL) * MAX_RADIUS;
    return {
      x: CX + r * Math.cos(rad),
      y: CY + r * Math.sin(rad),
    };
  };

  const axisAngles = {
    acidity: -90, // Top
    sweetness: 30, // Bottom-right
    bitterness: 150, // Bottom-left
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Title & Controls Card */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-[#E9E3D8] shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#C57D3E]" />
            <h2 className="text-sm sm:text-base font-bold text-[#261710] tracking-tight">
              Matriz Triaxial de Sabor
            </h2>
          </div>
          <span className="text-[10px] font-semibold text-[#7A6B63] bg-[#F4ECE1] px-2 py-0.5 rounded-md">
            Acidez · Amargor · Dulzor
          </span>
        </div>
        <p className="text-xs text-[#7A6B63] leading-relaxed">
          Compara simultáneamente tus cafés en los tres ejes de sabor y superpone sus perfiles de taza.
        </p>

        {/* Method Filter as a clean Dropdown */}
        <div className="pt-1">
          <label className="block text-[11px] font-semibold text-[#7A6B63] mb-1">
            Filtrar por técnica de extracción:
          </label>
          <div className="relative">
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value as any)}
              className="w-full h-10 pl-3 pr-8 rounded-xl bg-[#FBF9F5] border border-[#E9E3D8] text-xs font-semibold text-[#261710] focus:ring-2 focus:ring-[#C57D3E]/30 appearance-none"
            >
              <option value="all">Todos los métodos combinados</option>
              <option value="espresso">Solo preparaciones de Espresso</option>
              <option value="v60">Solo preparaciones de V60 (Filtrado)</option>
              <option value="cold_brew">Solo preparaciones de Cold brew</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#8A7970] absolute right-3 top-3.5 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Coffee Toggle Selector */}
      <div className="bg-white p-4 rounded-2xl border border-[#E9E3D8] shadow-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A6B63]">
            Cafés en el radar ({selectedIds.length})
          </span>
          <div className="flex gap-2">
            <button
              onClick={selectAll}
              className="text-[11px] font-semibold text-[#C57D3E] hover:underline"
            >
              Todos
            </button>
            <span className="text-[#D5C6B5]">·</span>
            <button
              onClick={clearSelection}
              className="text-[11px] font-medium text-[#8A7970] hover:underline"
            >
              Limpiar
            </button>
          </div>
        </div>

        {/* Chips */}
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {coffees.map((coffee, idx) => {
            const isSelected = selectedIds.includes(coffee.id);
            const palette = PALETTE[idx % PALETTE.length];
            return (
              <button
                key={coffee.id}
                onClick={() => toggleCoffee(coffee.id)}
                className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 border transition-all ${
                  isSelected
                    ? 'bg-white shadow-xs'
                    : 'bg-[#FBF9F5] text-[#8A7970] border-[#E9E3D8] opacity-60'
                }`}
                style={{
                  borderColor: isSelected ? palette.stroke : '#E9E3D8',
                  color: isSelected ? '#261710' : undefined,
                }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: isSelected ? palette.stroke : '#B8A89E' }}
                />
                <span className="truncate max-w-[130px]">{coffee.name}</span>
                {isSelected ? (
                  <Eye className="w-3 h-3 text-[#C57D3E]" />
                ) : (
                  <EyeOff className="w-3 h-3 text-[#B8A89E]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Radar SVG Box */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#E9E3D8] shadow-xs flex flex-col items-center">
        <div className="relative w-full max-w-[320px] aspect-square flex items-center justify-center">
          <svg
            viewBox="0 0 320 320"
            className="w-full h-full drop-shadow-xs overflow-visible"
          >
            {/* Concentric Guide Triangles */}
            {[1, 2, 3, 4, 5].map((level) => {
              const pA = getPoint(level, axisAngles.acidity);
              const pB = getPoint(level, axisAngles.sweetness);
              const pC = getPoint(level, axisAngles.bitterness);
              return (
                <g key={`grid-${level}`}>
                  <polygon
                    points={`${pA.x},${pA.y} ${pB.x},${pB.y} ${pC.x},${pC.y}`}
                    fill={level % 2 === 0 ? '#FAF7F2' : '#FFFFFF'}
                    stroke="#E6DFD5"
                    strokeWidth="1"
                    strokeDasharray={level === 5 ? 'none' : '3,3'}
                  />
                  <text
                    x={pA.x + 6}
                    y={pA.y + 3}
                    fontSize="9"
                    fontWeight="600"
                    fill="#A89A8F"
                    className="font-mono tabular-nums select-none"
                  >
                    {level}
                  </text>
                </g>
              );
            })}

            {/* 3 Axis Radial Lines */}
            {Object.entries(axisAngles).map(([key, angle]) => {
              const endPoint = getPoint(MAX_VAL, angle);
              return (
                <line
                  key={`line-${key}`}
                  x1={CX}
                  y1={CY}
                  x2={endPoint.x}
                  y2={endPoint.y}
                  stroke="#D5CBBF"
                  strokeWidth="1.5"
                />
              );
            })}

            {/* Coffee Overlay Polygons */}
            {coffees.map((coffee, idx) => {
              if (!selectedIds.includes(coffee.id)) return null;
              const scores = getCoffeeFlavor(coffee.id);
              if (scores.count === 0) return null;

              const pAcidity = getPoint(scores.acidity, axisAngles.acidity);
              const pSweetness = getPoint(scores.sweetness, axisAngles.sweetness);
              const pBitterness = getPoint(scores.bitterness, axisAngles.bitterness);

              const palette = PALETTE[idx % PALETTE.length];

              return (
                <g key={`polygon-${coffee.id}`}>
                  <polygon
                    points={`${pAcidity.x},${pAcidity.y} ${pSweetness.x},${pSweetness.y} ${pBitterness.x},${pBitterness.y}`}
                    fill={palette.fill}
                    stroke={palette.stroke}
                    strokeWidth="2.5"
                  />
                  <circle cx={pAcidity.x} cy={pAcidity.y} r="4" fill={palette.stroke} stroke="#FFF" strokeWidth="1.5" />
                  <circle cx={pSweetness.x} cy={pSweetness.y} r="4" fill={palette.stroke} stroke="#FFF" strokeWidth="1.5" />
                  <circle cx={pBitterness.x} cy={pBitterness.y} r="4" fill={palette.stroke} stroke="#FFF" strokeWidth="1.5" />
                </g>
              );
            })}

            {/* Axis Labels */}
            {/* 1. Acidez (Top) */}
            <g transform={`translate(${CX}, 20)`}>
              <rect x="-38" y="-12" width="76" height="20" rx="10" fill="#261710" />
              <text
                x="0"
                y="1"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#FBF9F5"
                dominantBaseline="middle"
              >
                ACIDEZ
              </text>
            </g>

            {/* 2. Dulzor (Bottom Right) */}
            <g transform={`translate(${CX + 105}, ${CY + 75})`}>
              <rect x="-38" y="-12" width="76" height="20" rx="10" fill="#261710" />
              <text
                x="0"
                y="1"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#FBF9F5"
                dominantBaseline="middle"
              >
                DULZOR
              </text>
            </g>

            {/* 3. Amargor (Bottom Left) */}
            <g transform={`translate(${CX - 105}, ${CY + 75})`}>
              <rect x="-40" y="-12" width="80" height="20" rx="10" fill="#261710" />
              <text
                x="0"
                y="1"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#FBF9F5"
                dominantBaseline="middle"
              >
                AMARGOR
              </text>
            </g>
          </svg>
        </div>

        {/* Legend */}
        <div className="w-full mt-5 pt-4 border-t border-[#F0E8DD] space-y-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A6B63] block">
            Detalle por café
          </span>

          <div className="space-y-2">
            {coffees.map((coffee, idx) => {
              if (!selectedIds.includes(coffee.id)) return null;
              const scores = getCoffeeFlavor(coffee.id);
              const palette = PALETTE[idx % PALETTE.length];
              const recentBrew = getFilteredBrews(coffee.id)[0];

              return (
                <div
                  key={`detail-${coffee.id}`}
                  onClick={() => onOpenCoffeeDetail(coffee)}
                  className="p-3 rounded-xl bg-[#FBF9F5] hover:bg-[#F4ECE1] border border-[#E9E3D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0 shadow-xs"
                      style={{ backgroundColor: palette.stroke }}
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-[#261710] truncate">
                        {coffee.name}
                      </h4>
                      <p className="text-[10px] text-[#7A6B63] truncate">
                        {coffee.origin} · {coffee.process}
                      </p>
                      {recentBrew?.tastingNotes && (
                        <p className="text-[10px] text-[#C57D3E] italic truncate mt-0.5">
                          "{recentBrew.tastingNotes}"
                        </p>
                      )}
                    </div>
                  </div>

                  {scores.count > 0 ? (
                    <div className="flex items-center gap-1.5 text-center text-xs self-end sm:self-center shrink-0">
                      <div className="bg-white px-2 py-0.5 rounded-lg border border-[#E0D5C7]">
                        <span className="text-[8px] text-[#8A7970] block uppercase">Acidez</span>
                        <strong className="text-[#261710] tabular-nums text-xs">{scores.acidity.toFixed(1)}</strong>
                      </div>
                      <div className="bg-white px-2 py-0.5 rounded-lg border border-[#E0D5C7]">
                        <span className="text-[8px] text-[#8A7970] block uppercase">Amargor</span>
                        <strong className="text-[#261710] tabular-nums text-xs">{scores.bitterness.toFixed(1)}</strong>
                      </div>
                      <div className="bg-white px-2 py-0.5 rounded-lg border border-[#E0D5C7]">
                        <span className="text-[8px] text-[#8A7970] block uppercase">Dulzor</span>
                        <strong className="text-[#261710] tabular-nums text-xs">{scores.sweetness.toFixed(1)}</strong>
                      </div>
                    </div>
                  ) : (
                    <span className="text-[10px] text-[#99877E] italic self-end sm:self-center">
                      Sin datos para este método
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Barista Guide Card */}
      <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#EAE3D6] space-y-1.5 text-xs text-[#5C4D44]">
        <div className="flex items-center gap-1.5 font-bold text-[#261710]">
          <BookOpen className="w-3.5 h-3.5 text-[#C57D3E]" />
          <span>Guía de Interpretación Barista</span>
        </div>
        <p className="text-[11px] leading-relaxed text-[#7A6B63]">
          • <strong>Alta acidez + alto dulzor</strong> indica cafés de altura y procesos lavados o honey de alta puntuación.
        </p>
        <p className="text-[11px] leading-relaxed text-[#7A6B63]">
          • <strong>Cold brew</strong> extrae mayor dulzor y disminuye notablemente el amargor por la extracción en frío.
        </p>
      </div>
    </div>
  );
};
