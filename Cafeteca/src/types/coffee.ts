/**
 * Tipos de datos para el Catálogo de Cafés y Registros de Preparación
 */

export type BusinessType = 'cafeteria' | 'tostador' | 'tienda_cafe' | 'supermercado';

export type RoastLevel = 'ligero' | 'medio' | 'oscuro';

export type BrewMethod = 'espresso' | 'v60' | 'cold_brew';

export interface CoffeeItem {
  id: string;
  name: string;
  roastLevel: RoastLevel;
  origin: string;
  process: string;
  roastDate: string;
  businessName: string;
  businessType: BusinessType;
  rating: number; // 1-5
  imageUrl?: string;
  createdAt: string;
}

export interface EspressoDetails {
  coffeeGrams: number;
  grindSize: string;
  extractionTimeSeconds: number;
  yieldGrams: number;
  pidTemperatureCelsius: number;
}

export interface V60Pour {
  timeSeconds: number;
  amountGrams: number;
}

export interface V60Details {
  coffeeGrams: number;
  grindSize: string;
  totalWaterMl?: number;
  pour1Ml?: number; // 0:00 - 0:10 (def 50ml)
  pour2Ml?: number; // 0:45 - 1:00 (def 60ml)
  pour3Ml?: number; // 1:10 - 1:20 (def 60ml)
  pour4Ml?: number; // 1:30 - 1:40 (def 60ml)
  pour5Ml?: number; // 1:50 - 2:00 (def 40ml)
  firstPour?: V60Pour;
  secondPour?: V60Pour;
  thirdPour?: V60Pour;
}

export interface ColdBrewDetails {
  coffeeGrams: number;
  grindSize: string;
  fridgeHours: number;
}

export interface BrewLog {
  id: string;
  coffeeId: string;
  date: string;
  method: BrewMethod;
  rating?: number; // 1-5 valoración de cuánto gusta esta preparación
  isFavorite?: boolean; // Marca si es una preparación favorita para este café (aparece arriba)
  espressoDetails?: EspressoDetails;
  v60Details?: V60Details;
  coldBrewDetails?: ColdBrewDetails;
  acidity: number; // 1-5
  bitterness: number; // 1-5
  sweetness: number; // 1-5
  tastingNotes?: string;
}

export const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  cafeteria: 'Cafetería',
  tostador: 'Tostador',
  tienda_cafe: 'Tienda de café',
  supermercado: 'Supermercado',
};

export const ROAST_LABELS: Record<RoastLevel, string> = {
  ligero: 'Tueste Ligero',
  medio: 'Tueste Medio',
  oscuro: 'Tueste Oscuro',
};

export const METHOD_LABELS: Record<BrewMethod, string> = {
  espresso: 'Espresso',
  v60: 'V60 (Pour-over)',
  cold_brew: 'Cold Brew',
};
