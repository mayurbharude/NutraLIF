import { useState, useMemo } from 'react';
import { Search, Loader2, AlertCircle, Droplets, Zap, Beef, Bone, Wheat, GlassWater } from 'lucide-react';
import { searchFoods, extractNutrients, generateNutritionTags, type FoodItem, type NutritionSummary } from '../lib/usda';
import { calculateBMI, getBMICategory, generateNutritionInsights, type UserProfile, type NutritionInsight } from '../utils/wellness';

interface NutritionSearchProps {
  profile: UserProfile | null;
}

export default function NutritionSearch({ profile }: NutritionSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  // Nutrition insights
  const bmiCategory = useMemo(() => {
    if (!profile || !profile.heightCm || !profile.weightKg) return 'Normal';
    const bmi = calculateBMI(profile.weightKg, profile.heightCm);
    return getBMICategory(bmi);
  }, [profile]);

  const nutritionInsights = useMemo(() => {
    return generateNutritionInsights(profile, bmiCategory);
  }, [profile, bmiCategory]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    setSearched(true);

    try {
      const data = await searchFoods(query);
      setResults(data.foods.slice(0, 12));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search foods');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  const shouldShowVegetarian = profile?.diet === 'veg' || profile?.diet === 'vegan';
  const shouldShowProtein = profile?.fitnessGoal === 'muscle_gain' || profile?.fitnessGoal === 'weight_gain';
  const shouldShowLowCalorie = profile?.fitnessGoal === 'weight_loss';

  return (
    <main className="flex-1 flex flex-col px-4 sm:px-6 py-8">
      <div className="max-w-3xl mx-auto w-full">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 dark:text-slate-50 mb-2">
            Nutrition & Food Search
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Discover detailed nutrition information for thousands of foods.
          </p>
        </div>

        {/* Nutrition Insights */}
        {profile && nutritionInsights.length > 0 && (
          <div className="mb-6 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-teal-500" />
              <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                Nutrition Insights for You
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
              {nutritionInsights.map((insight) => (
                <NutritionInsightCard key={insight.id} insight={insight} />
              ))}
            </div>
          </div>
        )}

        {!profile && (
          <div className="mb-6 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                <Zap className="w-5 h-5 text-slate-400 dark:text-slate-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Sign in for personalized nutrition insights
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Get food suggestions based on your diet and fitness goals.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Search bar */}
        <div className="mb-8">
          <div className="relative flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg transition-all duration-300 p-4">
            <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search foods, nutrients (e.g., 'apple', 'spinach', 'protein')..."
              className="flex-1 bg-transparent text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 text-sm sm:text-base outline-none"
            />
            <button
              disabled={!query.trim() || loading}
              onClick={handleSearch}
              className={`flex-shrink-0 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                query.trim() && !loading
                  ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-200 dark:shadow-teal-900/40 hover:opacity-90 active:scale-[0.98]'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {!loading && 'Search'}
            </button>
          </div>
        </div>

        {/* Personalized context */}
        {profile && (shouldShowVegetarian || shouldShowProtein || shouldShowLowCalorie) && (
          <div className="mb-6 p-4 rounded-xl border border-teal-200 dark:border-teal-800/50 bg-teal-50 dark:bg-teal-900/20">
            <p className="text-sm text-teal-700 dark:text-teal-400">
              <span className="font-medium">Personalized for you:</span>{' '}
              {shouldShowVegetarian && 'Showing vegetarian options. '}
              {shouldShowProtein && 'Highlighting high-protein foods. '}
              {shouldShowLowCalorie && 'Focusing on lower-calorie options. '}
            </p>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/20 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Empty state */}
        {searched && results.length === 0 && !loading && !error && (
          <div className="text-center py-12">
            <Search className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              No results found for "{query}". Try a different search term.
            </p>
          </div>
        )}

        {/* Results */}
        {results.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {results.map((food) => (
              <FoodCard key={food.fdcId} food={food} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function FoodCard({ food }: { food: FoodItem }) {
  const nutrients = extractNutrients(food);
  const tags = generateNutritionTags(nutrients);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm hover:shadow-md transition-shadow duration-200">
      {/* Food title */}
      <div className="mb-4">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm leading-snug">
          {food.description}
        </h3>
        {food.brandName && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {food.brandName}
          </p>
        )}
      </div>

      {/* Nutrition tags */}
      {tags.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-700/50"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Main nutrients grid */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-2.5 text-center">
          <p className="text-2xl font-bold text-teal-600 dark:text-teal-400">
            {Math.round(nutrients.calories)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">kcal</p>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-2.5 text-center">
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {nutrients.protein.toFixed(1)}g
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Protein</p>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-2.5 text-center">
          <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {nutrients.carbohydrates.toFixed(1)}g
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Carbs</p>
        </div>
      </div>

      {/* Secondary nutrients */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-2">
          <p className="font-medium text-slate-600 dark:text-slate-300">
            {nutrients.fat.toFixed(1)}g
          </p>
          <p className="text-slate-500 dark:text-slate-400 mt-0.5">Fat</p>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-2">
          <p className="font-medium text-slate-600 dark:text-slate-300">
            {nutrients.fiber.toFixed(1)}g
          </p>
          <p className="text-slate-500 dark:text-slate-400 mt-0.5">Fiber</p>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-2">
          <p className="font-medium text-slate-600 dark:text-slate-300">
            {nutrients.iron.toFixed(2)}mg
          </p>
          <p className="text-slate-500 dark:text-slate-400 mt-0.5">Iron</p>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-2">
          <p className="font-medium text-slate-600 dark:text-slate-300">
            {nutrients.calcium.toFixed(0)}mg
          </p>
          <p className="text-slate-500 dark:text-slate-400 mt-0.5">Calcium</p>
        </div>
      </div>

      {/* Per 100g note */}
      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-3 text-center">
        Per 100g
      </p>
    </div>
  );
}

function NutritionInsightCard({ insight }: { insight: NutritionInsight }) {
  const iconMap = {
    protein: <Beef className="w-4 h-4 text-purple-500" />,
    iron: <Zap className="w-4 h-4 text-orange-500" />,
    calcium: <Bone className="w-4 h-4 text-blue-500" />,
    fiber: <Wheat className="w-4 h-4 text-amber-500" />,
    hydration: <GlassWater className="w-4 h-4 text-cyan-500" />,
  };

  const bgMap = {
    protein: 'bg-purple-50 dark:bg-purple-900/20',
    iron: 'bg-orange-50 dark:bg-orange-900/20',
    calcium: 'bg-blue-50 dark:bg-blue-900/20',
    fiber: 'bg-amber-50 dark:bg-amber-900/20',
    hydration: 'bg-cyan-50 dark:bg-cyan-900/20',
  };

  return (
    <div className={`rounded-xl p-3 ${bgMap[insight.icon]}`}>
      <div className="flex items-center gap-2 mb-2">
        {iconMap[insight.icon]}
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{insight.title}</span>
      </div>
      <div className="flex flex-wrap gap-1 mb-2">
        {insight.foods.map((food, idx) => (
          <span
            key={idx}
            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-white/60 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 capitalize"
          >
            {food}
          </span>
        ))}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">{insight.tip}</p>
    </div>
  );
}
