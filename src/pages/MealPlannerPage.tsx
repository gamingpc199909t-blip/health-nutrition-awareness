import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  CalendarDays,
  Check,
  GripVertical,
  Info,
  Plus,
  Printer,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  DAYS_OF_WEEK,
  DEFAULT_WEEKLY_PLAN,
  INDIAN_MEALS,
  type IndianMeal,
  type MealSlot,
  type MealTag,
} from '../data/meals';
import { MediaImage } from '../components/MediaImage';
import { saveMealPlanToServer } from '../services/api';
import { useApp } from '../context/AppContext';

const SLOTS: Array<{ id: MealSlot; label: string; timeHint: string }> = [
  { id: 'breakfast', label: 'Breakfast', timeHint: '7:30 – 9:00 AM' },
  { id: 'lunch', label: 'Lunch', timeHint: '12:30 – 2:00 PM' },
  { id: 'snacks', label: 'Evening Snacks', timeHint: '4:30 – 5:30 PM' },
  { id: 'dinner', label: 'Dinner', timeHint: '7:30 – 8:30 PM' },
];

const FILTERS: Array<'All' | MealTag> = [
  'All',
  'Vegetarian',
  'Non-Vegetarian',
  'Affordable',
  'South Indian',
  'North Indian',
  'Healthy Snack',
  'Traditional',
];

export function MealPlannerPage() {
  const { language, reloadDataset, addNotification } = useApp();
  const [viewMode, setViewMode] = useState<'daily' | 'weekly'>('daily');
  const [activeDay, setActiveDay] = useState<string>('Monday');
  const [slotFilter, setSlotFilter] = useState<'all' | MealSlot>('all');
  const [tagFilter, setTagFilter] = useState<'All' | MealTag>('All');
  const [planName, setPlanName] = useState('Balanced Indian Family Plan');
  const [recipeModal, setRecipeModal] = useState<IndianMeal | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const [weeklyPlan, setWeeklyPlan] = useState<typeof DEFAULT_WEEKLY_PLAN>(() => {
    try {
      const raw = localStorage.getItem('hl_meal_plan');
      if (raw) return JSON.parse(raw) as typeof DEFAULT_WEEKLY_PLAN;
    } catch {
      // ignore
    }
    return DEFAULT_WEEKLY_PLAN;
  });

  const mealById = useMemo(
    () => new Map(INDIAN_MEALS.map((m) => [m.id, m])),
    []
  );

  const filteredMeals = useMemo(() => {
    return INDIAN_MEALS.filter((m) => {
      if (slotFilter !== 'all' && m.slot !== slotFilter) return false;
      if (tagFilter !== 'All' && !m.tags.includes(tagFilter)) return false;
      return true;
    });
  }, [slotFilter, tagFilter]);

  const addMealToDay = (day: string, slot: MealSlot, mealId: string) => {
    setWeeklyPlan((prev) => {
      const dayPlan = prev[day] || { breakfast: [], lunch: [], snacks: [], dinner: [] };
      const existing = dayPlan[slot];
      if (existing.includes(mealId)) return prev;
      const next = {
        ...prev,
        [day]: { ...dayPlan, [slot]: [...existing, mealId] },
      };
      localStorage.setItem('hl_meal_plan', JSON.stringify(next));
      return next;
    });
  };

  const removeMealFromDay = (day: string, slot: MealSlot, mealId: string) => {
    setWeeklyPlan((prev) => {
      const dayPlan = prev[day];
      if (!dayPlan) return prev;
      const next = {
        ...prev,
        [day]: { ...dayPlan, [slot]: dayPlan[slot].filter((id) => id !== mealId) },
      };
      localStorage.setItem('hl_meal_plan', JSON.stringify(next));
      return next;
    });
  };

  const dayNutrition = useMemo(() => {
    const d = weeklyPlan[activeDay];
    if (!d) return { kcal: 0, protein: 0, carbs: 0, fibre: 0 };
    const ids = [...d.breakfast, ...d.lunch, ...d.snacks, ...d.dinner];
    return ids.reduce(
      (acc, id) => {
        const m = mealById.get(id);
        if (!m) return acc;
        return {
          kcal: acc.kcal + m.calories,
          protein: acc.protein + m.proteinG,
          carbs: acc.carbs + m.carbsG,
          fibre: acc.fibre + m.fibreG,
        };
      },
      { kcal: 0, protein: 0, carbs: 0, fibre: 0 }
    );
  }, [weeklyPlan, activeDay, mealById]);

  const handleSavePlan = async () => {
    setSaving(true);
    setSavedToast(null);
    try {
      localStorage.setItem('hl_meal_plan', JSON.stringify(weeklyPlan));
      await saveMealPlanToServer({
        planName,
        mode: viewMode,
        days: weeklyPlan,
        totalCaloriesPerDay: dayNutrition.kcal,
      });
      await reloadDataset();
      setSavedToast('Meal plan saved locally and synced to HealthyLife database.');
      addNotification('Meal Plan Saved', `${planName} (${dayNutrition.kcal} kcal/day) saved.`, 'meal-planner');
    } catch {
      setSavedToast('Saved locally on this device.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F7F9F5] dark:bg-[#0D1512] text-[#202B25] dark:text-[#EDF4F0] pb-20 md:pb-12 px-4 md:px-10 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header & Actions */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
              08. Affordable Indian Meal Planning Studio
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-bold mt-1">
              Healthy Indian Meal Planner
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-1">
              Drag meals onto slots on desktop or tap &ldquo;Add&rdquo; on mobile to plan balanced Indian meals across the week.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <div className="flex bg-white dark:bg-[#131E1A] p-1 rounded-xl border border-[#DCE7DF] dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setViewMode('daily')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                  viewMode === 'daily' ? 'bg-[#1B6B4A] text-white' : 'text-neutral-600 dark:text-neutral-300'
                }`}
              >
                Daily View
              </button>
              <button
                type="button"
                onClick={() => setViewMode('weekly')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                  viewMode === 'weekly' ? 'bg-[#1B6B4A] text-white' : 'text-neutral-600 dark:text-neutral-300'
                }`}
              >
                Weekly Overview
              </button>
            </div>
            <button
              type="button"
              onClick={() => void handleSavePlan()}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Plan'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl border border-[#DCE7DF] dark:border-neutral-700 bg-white dark:bg-[#131E1A] text-xs font-semibold flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Print Plan
            </button>
          </div>
        </div>

        {/* General Nutrition Awareness Disclaimer */}
        <div className="rounded-2xl bg-[#E5F5EA]/70 dark:bg-[#1B6B4A]/20 border border-[#55B77A]/40 px-4 py-3 text-xs text-[#164E37] dark:text-[#AEE8C3] flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong>General Awareness Guidance:</strong> These balanced Indian meal combinations support everyday household nutrition education and are not medically personalized therapeutic diets. Consult a registered dietitian or physician for clinical conditions such as diabetes, kidney disease, or pregnancy nutrition.
          </span>
        </div>

        {savedToast && (
          <div className="rounded-xl bg-[#1B6B4A] text-white px-4 py-2.5 text-xs font-medium flex items-center gap-2">
            <Check className="w-4 h-4" /> {savedToast}
          </div>
        )}

        {/* Day Selector + Live Daily Nutrition Summary */}
        <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {DAYS_OF_WEEK.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setActiveDay(day)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeDay === day
                      ? 'bg-[#1B6B4A] text-white'
                      : 'bg-[#F5F7F5] dark:bg-[#192620] text-neutral-700 dark:text-neutral-300 hover:bg-[#E5F5EA]'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              aria-label="Meal plan name"
              className="px-3 py-1.5 rounded-lg bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 text-xs font-medium w-56"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="p-3.5 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620]">
              <div className="text-xs text-neutral-500">{activeDay} Energy</div>
              <div className="font-mono text-xl font-bold text-[#1B6B4A] dark:text-[#79D49A]">
                {dayNutrition.kcal} kcal
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620]">
              <div className="text-xs text-neutral-500">Protein</div>
              <div className="font-mono text-xl font-bold">{dayNutrition.protein} g</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620]">
              <div className="text-xs text-neutral-500">Complex Carbs</div>
              <div className="font-mono text-xl font-bold">{dayNutrition.carbs} g</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620]">
              <div className="text-xs text-neutral-500">Dietary Fibre</div>
              <div className="font-mono text-xl font-bold">{dayNutrition.fibre} g</div>
            </div>
          </div>
        </div>

        {viewMode === 'daily' ? (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Active Day 4 Meal Drop Zones */}
            <div className="lg:col-span-5 space-y-4">
              {SLOTS.map((slot) => {
                const items = (weeklyPlan[activeDay]?.[slot.id] || [])
                  .map((id) => mealById.get(id))
                  .filter((x): x is IndianMeal => Boolean(x));
                return (
                  <div
                    key={slot.id}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const mealId = e.dataTransfer.getData('text/plain');
                      if (mealId) addMealToDay(activeDay, slot.id, mealId);
                    }}
                    className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="font-display text-base font-bold">{slot.label}</h2>
                        <span className="text-[11px] text-neutral-500">{slot.timeHint}</span>
                      </div>
                      <span className="font-mono text-xs text-neutral-500">{items.length} selected</span>
                    </div>

                    {items.length === 0 ? (
                      <div className="p-4 rounded-xl border border-dashed border-[#C7DBD0] dark:border-neutral-700 text-xs text-neutral-500 text-center">
                        Drop a meal card here or click &ldquo;Add to {activeDay}&rdquo; from the catalog.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {items.map((m) => (
                          <div
                            key={m.id}
                            className="p-3 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] flex items-center justify-between gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => setRecipeModal(m)}
                              className="text-left min-w-0 flex-1"
                            >
                              <div className="text-sm font-semibold truncate">
                                {language === 'kn' ? m.kannadaName : m.name}
                              </div>
                              <div className="text-xs font-mono text-neutral-500">
                                {m.calories} kcal · {m.proteinG}g protein · {m.costEstimate}
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => removeMealFromDay(activeDay, slot.id, m.id)}
                              aria-label={`Remove ${m.name} from ${activeDay} ${slot.label}`}
                              className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Filterable Indian Meal Catalog */}
            <div className="lg:col-span-7 space-y-4 no-print">
              <div className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-4 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {(['all', 'breakfast', 'lunch', 'snacks', 'dinner'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSlotFilter(s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                        slotFilter === s
                          ? 'bg-[#1B6B4A] text-white'
                          : 'bg-[#F5F7F5] dark:bg-[#192620] text-neutral-600 dark:text-neutral-300'
                      }`}
                    >
                      {s === 'all' ? 'All Meal Times' : s}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {FILTERS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setTagFilter(f)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                        tagFilter === f
                          ? 'border-[#1B6B4A] bg-[#E5F5EA] text-[#1B6B4A] dark:bg-[#1B6B4A]/30 dark:text-[#79D49A]'
                          : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {filteredMeals.map((meal) => (
                  <motion.article
                    key={meal.id}
                    layout
                    draggable
                    onDragStart={(e: any) => {
                      e.dataTransfer?.setData('text/plain', meal.id);
                    }}
                    className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {meal.image ? (
                        <div className="h-36 overflow-hidden">
                          <MediaImage
                            src={meal.image}
                            alt={meal.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div
                          className={`h-24 bg-gradient-to-br ${meal.accentBg} dark:from-[#172B22] dark:to-[#13201B] p-4 flex items-end justify-between`}
                        >
                          <span className="font-mono text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A] capitalize">
                            {meal.slot} · {meal.costEstimate}
                          </span>
                          <GripVertical className="w-4 h-4 text-neutral-400" aria-hidden="true" />
                        </div>
                      )}
                      <div className="p-4 space-y-2">
                        <div className="text-xs text-neutral-500">
                          {meal.tags.slice(0, 3).join(' · ')}
                        </div>
                        <h3 className="font-display text-base font-bold leading-snug">
                          {language === 'kn' ? meal.kannadaName : meal.name}
                        </h3>
                        <p className="text-xs text-neutral-600 dark:text-neutral-300 line-clamp-2">
                          {meal.summary}
                        </p>
                        <div className="font-mono text-xs text-[#1B6B4A] dark:text-[#79D49A] pt-1">
                          {meal.calories} kcal · P {meal.proteinG}g · C {meal.carbsG}g · Fibre {meal.fibreG}g
                        </div>
                      </div>
                    </div>

                    <div className="px-4 pb-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => addMealToDay(activeDay, meal.slot, meal.id)}
                        className="flex-1 py-2 px-3 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-xs font-semibold flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add to {activeDay}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRecipeModal(meal)}
                        className="py-2 px-3 rounded-xl border border-[#DCE7DF] dark:border-neutral-700 text-xs font-semibold flex items-center gap-1"
                      >
                        <BookOpen className="w-3.5 h-3.5" /> Recipe
                      </button>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Weekly Calendar Overview */
          <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-5 overflow-x-auto">
            <div className="flex items-center gap-2 mb-4">
              <CalendarDays className="w-5 h-5 text-[#1B6B4A]" />
              <h2 className="font-display text-lg font-bold">7-Day Balanced Indian Meal Schedule</h2>
            </div>
            <table className="w-full min-w-[780px] text-xs">
              <thead>
                <tr className="text-left border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                  <th className="py-2.5 pr-3">Day</th>
                  {SLOTS.map((s) => (
                    <th key={s.id} className="py-2.5 px-2">
                      {s.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {DAYS_OF_WEEK.map((day) => (
                  <tr key={day}>
                    <td className="py-3 pr-3 font-display font-bold text-sm text-[#1B6B4A] dark:text-[#79D49A]">
                      {day}
                    </td>
                    {SLOTS.map((s) => (
                      <td key={s.id} className="py-3 px-2 align-top space-y-1">
                        {(weeklyPlan[day]?.[s.id] || []).map((id) => {
                          const m = mealById.get(id);
                          return m ? (
                            <button
                              key={id}
                              type="button"
                              onClick={() => setRecipeModal(m)}
                              className="block w-full text-left p-2 rounded-lg bg-[#F5F7F5] dark:bg-[#192620] hover:bg-[#E5F5EA] transition-colors"
                            >
                              <div className="font-medium text-[#202B25] dark:text-[#EDF4F0]">
                                {m.name}
                              </div>
                              <div className="font-mono text-[11px] text-neutral-500">
                                {m.calories} kcal
                              </div>
                            </button>
                          ) : null;
                        })}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recipe Preview Modal */}
      {recipeModal && (
        <div
          className="fixed inset-0 z-[85] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={recipeModal.name}
        >
          <div className="w-full max-w-lg bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 space-y-4 max-h-[88vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#1B6B4A] dark:text-[#79D49A]">
                  {recipeModal.prepMinutes} mins · {recipeModal.costEstimate}
                </p>
                <h2 className="font-display text-2xl font-bold mt-0.5">{recipeModal.name}</h2>
                <p className="text-xs text-neutral-500">{recipeModal.kannadaName}</p>
              </div>
              <button
                type="button"
                onClick={() => setRecipeModal(null)}
                aria-label="Close recipe dialog"
                className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-300">{recipeModal.summary}</p>
            <div className="grid grid-cols-4 gap-2 text-center font-mono text-xs">
              <div className="p-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620]">
                <div className="font-bold text-[#1B6B4A]">{recipeModal.calories}</div>
                <div className="text-neutral-500">kcal</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620]">
                <div className="font-bold">{recipeModal.proteinG}g</div>
                <div className="text-neutral-500">Protein</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620]">
                <div className="font-bold">{recipeModal.carbsG}g</div>
                <div className="text-neutral-500">Carbs</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F5F7F5] dark:bg-[#192620]">
                <div className="font-bold">{recipeModal.fibreG}g</div>
                <div className="text-neutral-500">Fibre</div>
              </div>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-neutral-500 mb-1.5">Ingredients</h3>
              <ul className="space-y-1 text-sm">
                {recipeModal.ingredients.map((ing) => (
                  <li key={ing}>• {ing}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-neutral-500 mb-1.5">Preparation Steps</h3>
              <ol className="space-y-1.5 text-sm">
                {recipeModal.steps.map((st, i) => (
                  <li key={i}>
                    <strong>{i + 1}.</strong> {st}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
