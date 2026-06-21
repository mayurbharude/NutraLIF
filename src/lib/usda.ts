const USDA_API_KEY = import.meta.env.VITE_USDA_API_KEY;
const BASE_URL = 'https://api.nal.usda.gov/fdc/v1/foods/search';

export interface FoodNutrient {
  nutrientId: number;
  nutrientName: string;
  unitName: string;
  value: number;
}

export interface FoodItem {
  fdcId: string;
  description: string;
  brandName?: string;
  foodNutrients: FoodNutrient[];
}

export interface SearchResult {
  foods: FoodItem[];
  totalHits: number;
}

interface ApiResponse {
  foods: Array<{
    fdcId: string;
    description: string;
    brandName?: string;
    foodNutrients: Array<{
      nutrientId: number;
      nutrientName: string;
      unitName: string;
      value: number;
    }>;
  }>;
  totalHits: number;
}

export async function searchFoods(query: string): Promise<SearchResult> {
  if (!query.trim()) {
    return { foods: [], totalHits: 0 };
  }

  const params = new URLSearchParams({
    query: query.trim(),
    pageSize: '20',
    api_key: USDA_API_KEY,
  });

  const res = await fetch(`${BASE_URL}?${params}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `USDA API error: ${res.status}`);
  }

  const data: ApiResponse = await res.json();
  return {
    foods: data.foods || [],
    totalHits: data.totalHits || 0,
  };
}

export interface NutritionSummary {
  calories: number;
  protein: number;
  carbohydrates: number;
  fat: number;
  fiber: number;
  sugar: number;
  iron: number;
  calcium: number;
  magnesium: number;
}

export function extractNutrients(food: FoodItem): NutritionSummary {
  const nutrientMap: { [key: string]: number } = {};

  food.foodNutrients.forEach((n) => {
    const name = n.nutrientName.toLowerCase();
    nutrientMap[name] = n.value;
  });

  return {
    calories: nutrientMap['energy'] || nutrientMap['energy (kcal)'] || 0,
    protein: nutrientMap['protein'] || 0,
    carbohydrates: nutrientMap['carbohydrate, by difference'] || nutrientMap['carbohydrate'] || 0,
    fat: nutrientMap['total lipid (fat)'] || nutrientMap['fat, total'] || 0,
    fiber: nutrientMap['fiber, total dietary'] || nutrientMap['dietary fiber'] || 0,
    sugar: nutrientMap['sugars, total'] || nutrientMap['sugars'] || 0,
    iron: nutrientMap['iron, fe'] || nutrientMap['iron'] || 0,
    calcium: nutrientMap['calcium, ca'] || nutrientMap['calcium'] || 0,
    magnesium: nutrientMap['magnesium, mg'] || nutrientMap['magnesium'] || 0,
  };
}

export function generateNutritionTags(nutrients: NutritionSummary): string[] {
  const tags: string[] = [];

  if (nutrients.protein > 15) tags.push('High Protein');
  if (nutrients.fat < 5 && nutrients.calories > 0) tags.push('Low Fat');
  if (nutrients.fiber > 3) tags.push('Good Source of Fiber');
  if (nutrients.iron > 2) tags.push('Rich in Iron');
  if (nutrients.calcium > 100) tags.push('Rich in Calcium');
  if (nutrients.magnesium > 50) tags.push('Rich in Magnesium');
  if (nutrients.calories < 50 && nutrients.calories > 0) tags.push('Very Low Calorie');
  if (nutrients.sugar < 5) tags.push('Low Sugar');

  return tags;
}
