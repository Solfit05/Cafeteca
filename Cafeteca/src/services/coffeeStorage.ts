import { CoffeeItem, BrewLog, BrewMethod } from '../types/coffee';

const STORAGE_KEY_COFFEES = 'cafelog_coffees_v1';
const STORAGE_KEY_BREWS = 'cafelog_brews_v1';

const INITIAL_COFFEES: CoffeeItem[] = [
  {
    id: 'coffee-ethiopia-1',
    name: 'Ethiopia Yirgacheffe Floral',
    roastLevel: 'ligero',
    origin: 'Yirgacheffe, Etiopía (1.950 msnm)',
    process: 'Lavado (Washed Heirloom)',
    roastDate: '2026-10-04',
    businessName: 'Nomad Coffee Roasters',
    businessType: 'tostador',
    rating: 5,
    imageUrl: '/src/assets/images/coffee_bag_ethiopia_1792337004316.jpg',
    createdAt: new Date('2026-10-05T09:30:00Z').toISOString(),
  },
  {
    id: 'coffee-colombia-2',
    name: 'Colombia Huila Geisha Honey',
    roastLevel: 'ligero',
    origin: 'Pitalito, Huila, Colombia (1.850 msnm)',
    process: 'Honey Process',
    roastDate: '2026-10-10',
    businessName: 'D*Origen Specialty Bar',
    businessType: 'cafeteria',
    rating: 5,
    imageUrl: '/src/assets/images/coffee_bag_colombia_1792337023489.jpg',
    createdAt: new Date('2026-10-11T14:15:00Z').toISOString(),
  },
  {
    id: 'coffee-kenya-3',
    name: 'Kenya Nyeri Hill SL28/34',
    roastLevel: 'medio',
    origin: 'Nyeri Hill, Kenia (1.800 msnm)',
    process: 'Doble Fermentación',
    roastDate: '2026-09-28',
    businessName: 'Hola Coffee Tienda',
    businessType: 'tienda_cafe',
    rating: 4,
    imageUrl: '/src/assets/images/coffee_bag_kenya_1792337022971.jpg',
    createdAt: new Date('2026-09-30T11:00:00Z').toISOString(),
  },
];

const INITIAL_BREWS: BrewLog[] = [
  {
    id: 'brew-1',
    coffeeId: 'coffee-ethiopia-1',
    date: new Date('2026-10-06T08:30:00Z').toISOString(),
    method: 'v60',
    rating: 5,
    isFavorite: true,
    v60Details: {
      coffeeGrams: 18,
      grindSize: 'Comandante 24 clicks (Medio-fino)',
      totalWaterMl: 270,
      pour1Ml: 50,
      pour2Ml: 60,
      pour3Ml: 60,
      pour4Ml: 60,
      pour5Ml: 40,
      firstPour: { timeSeconds: 10, amountGrams: 50 },
      secondPour: { timeSeconds: 60, amountGrams: 60 },
      thirdPour: { timeSeconds: 90, amountGrams: 160 },
    },
    acidity: 5,
    bitterness: 1,
    sweetness: 4,
    tastingNotes: 'Jazmín muy brillante, bergamota, té negro fino y final dulce a melocotón de viña.',
  },
  {
    id: 'brew-2',
    coffeeId: 'coffee-ethiopia-1',
    date: new Date('2026-10-08T09:15:00Z').toISOString(),
    method: 'espresso',
    rating: 4,
    isFavorite: false,
    espressoDetails: {
      coffeeGrams: 18.5,
      grindSize: 'Eureka Mignon 1.8',
      extractionTimeSeconds: 28,
      yieldGrams: 38,
      pidTemperatureCelsius: 93.0,
    },
    acidity: 4,
    bitterness: 2,
    sweetness: 4,
    tastingNotes: 'Acidez cítrica vibrante y balanceada, textura sedosa con retrogusto floral prolongado.',
  },
  {
    id: 'brew-3',
    coffeeId: 'coffee-colombia-2',
    date: new Date('2026-10-12T10:00:00Z').toISOString(),
    method: 'espresso',
    rating: 5,
    isFavorite: true,
    espressoDetails: {
      coffeeGrams: 19,
      grindSize: 'Niche Zero 14',
      extractionTimeSeconds: 30,
      yieldGrams: 42,
      pidTemperatureCelsius: 92.5,
    },
    acidity: 3,
    bitterness: 1,
    sweetness: 5,
    tastingNotes: 'Increíble dulzor a miel de azahar y mango maduro. Textura cremosa espectacular.',
  },
  {
    id: 'brew-4',
    coffeeId: 'coffee-colombia-2',
    date: new Date('2026-10-14T16:30:00Z').toISOString(),
    method: 'v60',
    rating: 5,
    isFavorite: false,
    v60Details: {
      coffeeGrams: 15,
      grindSize: 'Timemore C3 18 clicks',
      totalWaterMl: 250,
      pour1Ml: 50,
      pour2Ml: 50,
      pour3Ml: 50,
      pour4Ml: 50,
      pour5Ml: 50,
      firstPour: { timeSeconds: 10, amountGrams: 50 },
      secondPour: { timeSeconds: 60, amountGrams: 50 },
      thirdPour: { timeSeconds: 90, amountGrams: 150 },
    },
    acidity: 4,
    bitterness: 1,
    sweetness: 5,
    tastingNotes: 'Taza limpia y elegante. Notas a flor de jazmín, miel cruda y melocotón blanco.',
  },
  {
    id: 'brew-5',
    coffeeId: 'coffee-kenya-3',
    date: new Date('2026-10-02T12:00:00Z').toISOString(),
    method: 'cold_brew',
    rating: 4,
    isFavorite: false,
    coldBrewDetails: {
      coffeeGrams: 60,
      grindSize: 'Gruesa (Comandante 32 clicks)',
      fridgeHours: 18,
    },
    acidity: 4,
    bitterness: 2,
    sweetness: 4,
    tastingNotes: 'Explosión de grosella negra y mora silvestre, final avainillado muy refrescante con hielo.',
  },
  {
    id: 'brew-6',
    coffeeId: 'coffee-kenya-3',
    date: new Date('2026-10-05T17:15:00Z').toISOString(),
    method: 'v60',
    rating: 4,
    isFavorite: true,
    v60Details: {
      coffeeGrams: 18,
      grindSize: 'Comandante 22 clicks',
      totalWaterMl: 270,
      pour1Ml: 50,
      pour2Ml: 60,
      pour3Ml: 60,
      pour4Ml: 60,
      pour5Ml: 40,
      firstPour: { timeSeconds: 10, amountGrams: 50 },
      secondPour: { timeSeconds: 60, amountGrams: 60 },
      thirdPour: { timeSeconds: 90, amountGrams: 160 },
    },
    acidity: 5,
    bitterness: 2,
    sweetness: 3,
    tastingNotes: 'Muy jugoso, acidez fosfórica marcada como pomelo rosado y grosellas.',
  },
];

export const CoffeeStorage = {
  getCoffees(): CoffeeItem[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_COFFEES);
      if (!stored) {
        localStorage.setItem(STORAGE_KEY_COFFEES, JSON.stringify(INITIAL_COFFEES));
        return INITIAL_COFFEES;
      }
      return JSON.parse(stored);
    } catch {
      return INITIAL_COFFEES;
    }
  },

  saveCoffee(coffee: CoffeeItem): void {
    const coffees = this.getCoffees();
    const existingIndex = coffees.findIndex((c) => c.id === coffee.id);
    if (existingIndex >= 0) {
      coffees[existingIndex] = coffee;
    } else {
      coffees.unshift(coffee);
    }
    localStorage.setItem(STORAGE_KEY_COFFEES, JSON.stringify(coffees));
  },

  deleteCoffee(id: string): void {
    const coffees = this.getCoffees().filter((c) => c.id !== id);
    localStorage.setItem(STORAGE_KEY_COFFEES, JSON.stringify(coffees));
    // Also remove linked brews
    const brews = this.getBrews().filter((b) => b.coffeeId !== id);
    localStorage.setItem(STORAGE_KEY_BREWS, JSON.stringify(brews));
  },

  getBrews(coffeeId?: string): BrewLog[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_BREWS);
      let brews: BrewLog[] = [];
      if (!stored) {
        localStorage.setItem(STORAGE_KEY_BREWS, JSON.stringify(INITIAL_BREWS));
        brews = INITIAL_BREWS;
      } else {
        brews = JSON.parse(stored);
      }
      if (coffeeId) {
        return brews.filter((b) => b.coffeeId === coffeeId);
      }
      return brews;
    } catch {
      return INITIAL_BREWS;
    }
  },

  saveBrew(brew: BrewLog): void {
    const brews = this.getBrews();
    const existingIndex = brews.findIndex((b) => b.id === brew.id);
    if (existingIndex >= 0) {
      brews[existingIndex] = brew;
    } else {
      brews.unshift(brew);
    }
    localStorage.setItem(STORAGE_KEY_BREWS, JSON.stringify(brews));
  },

  deleteBrew(id: string): void {
    const brews = this.getBrews().filter((b) => b.id !== id);
    localStorage.setItem(STORAGE_KEY_BREWS, JSON.stringify(brews));
  },

  toggleFavoriteBrew(id: string): BrewLog | null {
    const brews = this.getBrews();
    const index = brews.findIndex((b) => b.id === id);
    if (index === -1) return null;
    brews[index] = {
      ...brews[index],
      isFavorite: !brews[index].isFavorite,
    };
    localStorage.setItem(STORAGE_KEY_BREWS, JSON.stringify(brews));
    return brews[index];
  },

  getAverageSensory(coffeeId: string): { acidity: number; bitterness: number; sweetness: number; count: number } {
    const brews = this.getBrews(coffeeId);
    return calculateLatestPerMethodSensory(brews);
  },

  exportData(): string {
    const coffees = this.getCoffees();
    const brews = this.getBrews();
    return JSON.stringify({ coffees, brews, exportedAt: new Date().toISOString() }, null, 2);
  },

  importData(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed.coffees) && Array.isArray(parsed.brews)) {
        localStorage.setItem(STORAGE_KEY_COFFEES, JSON.stringify(parsed.coffees));
        localStorage.setItem(STORAGE_KEY_BREWS, JSON.stringify(parsed.brews));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  resetToDefaults(): void {
    localStorage.setItem(STORAGE_KEY_COFFEES, JSON.stringify(INITIAL_COFFEES));
    localStorage.setItem(STORAGE_KEY_BREWS, JSON.stringify(INITIAL_BREWS));
  },
};

/**
 * Calcula las notas medias de acidez, amargor y dulzor como la media
 * de la ÚLTIMA preparación realizada de cada tipo/método para este café.
 */
export function calculateLatestPerMethodSensory(brews: BrewLog[]): {
  acidity: number;
  bitterness: number;
  sweetness: number;
  count: number;
} {
  if (!brews || brews.length === 0) {
    return { acidity: 0, bitterness: 0, sweetness: 0, count: 0 };
  }

  // Agrupar por método y obtener la preparación más reciente de cada método
  const latestByMethod = new Map<BrewMethod, BrewLog>();
  for (const b of brews) {
    const existing = latestByMethod.get(b.method);
    if (!existing || new Date(b.date).getTime() > new Date(existing.date).getTime()) {
      latestByMethod.set(b.method, b);
    }
  }

  const latestBrews = Array.from(latestByMethod.values());
  if (latestBrews.length === 0) {
    return { acidity: 0, bitterness: 0, sweetness: 0, count: 0 };
  }

  const sum = latestBrews.reduce(
    (acc, curr) => ({
      acidity: acc.acidity + curr.acidity,
      bitterness: acc.bitterness + curr.bitterness,
      sweetness: acc.sweetness + curr.sweetness,
    }),
    { acidity: 0, bitterness: 0, sweetness: 0 }
  );

  return {
    acidity: Number((sum.acidity / latestBrews.length).toFixed(1)),
    bitterness: Number((sum.bitterness / latestBrews.length).toFixed(1)),
    sweetness: Number((sum.sweetness / latestBrews.length).toFixed(1)),
    count: latestBrews.length,
  };
}
