import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Volume2, VolumeX } from 'lucide-react';
import { HEALTHYLIFE_IMAGES } from '../data/assets';
import { MediaImage } from '../components/MediaImage';
import { useApp } from '../context/AppContext';

type PlateZone = 'veg' | 'grains' | 'protein' | 'dairy';
type DietFilter = 'all' | 'vegetarian' | 'nonveg' | 'affordable' | 'children' | 'adults' | 'seniors';

const PLATE_ZONES: Record<
  PlateZone,
  {
    title: string;
    share: string;
    color: string;
    foods: string[];
    why: string;
    indianTip: string;
  }
> = {
  veg: {
    title: 'Seasonal Vegetables & Whole Fruits',
    share: '50% of Your Plate',
    color: '#1B6B4A',
    foods: ['Spinach & drumstick leaves (palak/nugge soppu)', 'Carrots, beetroot, beans, pumpkin', 'Guava, papaya, amla, pomegranate, banana'],
    why: 'Delivers dietary fibre, Vitamin A, Vitamin C, potassium, folate, and protective plant antioxidants.',
    indianTip: 'Combine one dark green leafy sabzi with a raw koshambari or cucumber-carrot salad at lunch.',
  },
  grains: {
    title: 'Whole Grains & Indian Millets',
    share: '25% of Your Plate',
    color: '#D97706',
    foods: ['Ragi (finger millet), jowar, bajra', 'Whole-wheat phulkas & broken wheat (dalia)', 'Hand-pounded / parboiled rice & oats'],
    why: 'Supplies steady complex carbohydrates, B-vitamins, iron, and calcium (especially in ragi).',
    indianTip: 'Swap one refined white-rice meal per day with ragi mudde, millet khichdi, or two whole-wheat rotis.',
  },
  protein: {
    title: 'Dal, Pulses, Nuts & Lean Proteins',
    share: '25% of Your Plate',
    color: '#0E7490',
    foods: ['Toor, moong, masoor dal, rajma & chana', 'Moong sprouts, roasted groundnuts, paneer/tofu', 'Eggs, coastal fish, or lean poultry (non-veg)'],
    why: 'Builds and repairs muscles, supports immune antibodies, and keeps you full without sugar spikes.',
    indianTip: 'Pair pulses with cereals (dal + roti/rice) and squeeze fresh lemon to enhance plant iron absorption.',
  },
  dairy: {
    title: 'Homemade Curd, Buttermilk & Clean Water',
    share: 'Daily Side & Hydration',
    color: '#55B77A',
    foods: ['Fresh homemade curd / spiced buttermilk (chaas)', 'Toned milk or calcium-set tofu', '8+ glasses of clean drinking water daily'],
    why: 'Adds gut-friendly probiotics, bone-building calcium, and essential cellular hydration.',
    indianTip: 'Choose unsweetened chaas or plain water instead of packaged sugary fruit drinks.',
  },
};

const NUTRIENTS = [
  { id: 'carbs', name: 'Complex Carbohydrates', role: 'Sustained brain & muscle fuel', sources: 'Ragi, jowar, whole wheat, brown rice, oats, sweet potato', target: '45–55% daily energy' },
  { id: 'protein', name: 'Proteins', role: 'Muscle repair, enzymes & immunity', sources: 'Moong/toor dal, chana, sprouts, curd, paneer, eggs, fish', target: '~0.8–1.0g per kg body weight' },
  { id: 'fats', name: 'Healthy Fats', role: 'Hormone health & Vitamin A/D/E/K absorption', sources: 'Almonds, walnuts, groundnuts, sesame, moderate mustard/groundnut oil', target: '20–25% daily energy (zero trans fat)' },
  { id: 'vitamins', name: 'Vitamins (A, B, C, D)', role: 'Vision, energy metabolism, immunity & bones', sources: 'Amla, guava, carrots, leafy greens, dairy, safe morning sunlight', target: 'Colorful daily produce' },
  { id: 'minerals', name: 'Minerals (Iron, Calcium, Zinc)', role: 'Hemoglobin oxygen transport & bone density', sources: 'Ragi, spinach, sesame seeds, lentils, curd, dates', target: 'Pair iron with Vitamin C' },
  { id: 'fibre', name: 'Dietary Fibre', role: 'Gut microbiome, smooth digestion & steady glucose', sources: 'Whole vegetables, unpeeled fruits, millets, pulses, flaxseeds', target: '25–40g per day' },
  { id: 'water', name: 'Clean Water', role: 'Temperature control, kidney health & mental focus', sources: 'Clean drinking water, buttermilk, coconut water, soups', target: '8–10 glasses / day' },
];

const GUIDANCE_CARDS: Array<{
  id: string;
  tag: Exclude<DietFilter, 'all'>;
  categoryLabel: string;
  title: string;
  summary: string;
  highlights: string[];
}> = [
  {
    id: 'g-veg',
    tag: 'vegetarian',
    categoryLabel: 'Vegetarian Nutrition',
    title: 'Complete Plant Proteins Every Day',
    summary: 'Indian vegetarian kitchens naturally combine grains and pulses for complete amino-acid balance.',
    highlights: ['Combine dal/sambar with rice, ragi, or wheat rotis', 'Add sprouted moong, roasted chana, or curd daily', 'Monitor Vitamin B12 and Vitamin D periodically'],
  },
  {
    id: 'g-nonveg',
    tag: 'nonveg',
    categoryLabel: 'Non-Vegetarian Nutrition',
    title: 'Lean, Lightly Spiced Preparations',
    summary: 'Boiled eggs, steamed or curry fish, and pan-grilled lean poultry offer high-bioavailability protein and Omega-3s.',
    highlights: ['Prefer simmering, grilling, or boiling over deep frying', 'Always balance meat/eggs with half-plate vegetables and salad', 'Keep salt and heavy cream gravies modest'],
  },
  {
    id: 'g-afford',
    tag: 'affordable',
    categoryLabel: 'Affordable Nutrition',
    title: 'High Nutrition Per Rupee',
    summary: 'Nutritious eating does not require imported superfoods—local Indian staples outperform packaged snacks.',
    highlights: ['Amla & guava beat imported berries for Vitamin C', 'Ragi, groundnuts, and roasted chana give budget calcium & protein', 'Buy seasonal local greens for peak freshness'],
  },
  {
    id: 'g-kids',
    tag: 'children',
    categoryLabel: 'Children & Students',
    title: 'Growth, Focus & Tiffin Energy',
    summary: 'Growing bodies and exam-focused minds need iron, calcium, protein, and reliable morning breakfasts.',
    highlights: ['Never skip breakfast: idli-sambar, ragi malt, or vegetable upma', 'Pack fruit & roasted chana instead of sugary biscuits', 'Encourage 60 minutes of outdoor play daily'],
  },
  {
    id: 'g-adults',
    tag: 'adults',
    categoryLabel: 'Working Adults',
    title: 'Portion Balance & Metabolic Protection',
    summary: 'Consistent meal timings, high-fibre lunches, and salt/sugar moderation protect long-term heart health.',
    highlights: ['Keep salt under 5g/day and avoid sugary sodas', 'Eat dinner at least 2 hours before bedtime', 'Break up desk sitting with walking & hydration'],
  },
  {
    id: 'g-seniors',
    tag: 'seniors',
    categoryLabel: 'Senior Citizens',
    title: 'Gentle Digestion, Strength & Bone Care',
    summary: 'Easy-to-chew, nutrient-dense meals preserve muscle strength, immunity, and hydration in older age.',
    highlights: ['Soft khichdi, ragi porridge, dal soups, and steamed vegetables', 'Steady protein & calcium from curd, dals, and millets', 'Sip water regularly even before feeling thirsty'],
  },
];

const SWAPS = [
  { everyday: 'Packaged fried chips + cola (410 kcal, high sodium & sugar)', smarter: 'Roasted chana + seasonal guava + buttermilk (210 kcal, 11g protein, high fibre)' },
  { everyday: 'Refined white bread & jam breakfast (rapid glucose spike)', smarter: 'Steamed ragi/rice idlis + vegetable sambar (sustained energy & probiotics)' },
  { everyday: 'Large mound of plain white rice + oily pickle', smarter: 'Half-plate greens & salad + moderate brown rice/roti + rich moong dal & curd' },
];

export function NutritionPage() {
  const { navigate, isSpeaking, speakText, stopSpeaking } = useApp();
  const [activeZone, setActiveZone] = useState<PlateZone>('veg');
  const [activeNutrient, setActiveNutrient] = useState(NUTRIENTS[0]);
  const [dietFilter, setDietFilter] = useState<DietFilter>('all');

  const zone = PLATE_ZONES[activeZone];
  const filteredCards =
    dietFilter === 'all' ? GUIDANCE_CARDS : GUIDANCE_CARDS.filter((c) => c.tag === dietFilter);

  const handleVoiceRead = () => {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    speakText(
      `Balanced Indian Food Plate. ${zone.title}: ${zone.share}. ${zone.why} Tip: ${zone.indianTip}`
    );
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAFBF7] dark:bg-[#0D1512] text-[#202B25] dark:text-[#EDF4F0] pb-20 md:pb-12">
      {/* Editorial Magazine Header */}
      <div className="max-w-7xl mx-auto px-5 md:px-10 pt-8 md:pt-10">
        <div className="grid lg:grid-cols-12 gap-8 items-stretch border-b border-[#DCE7DF] dark:border-neutral-800 pb-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#1B6B4A] dark:text-[#79D49A]">
                02. Editorial Nutrition Guide · ICMR-NIN Balanced Indian Diet
              </p>
              <h1 className="font-display text-3xl md:text-5xl font-bold leading-[1.1] tracking-tight">
                Nourish Every Generation with a Balanced Indian Plate
              </h1>
              <p className="text-base text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-2xl">
                Explore interactive food plate proportions, essential macro and micronutrients, affordable traditional staples, and life-stage diet guidance designed for Indian households.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleVoiceRead}
                className="px-4 py-2.5 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-sm font-semibold flex items-center gap-2 transition-colors"
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isSpeaking ? 'Stop Audio Guide' : 'Listen to Plate Guide'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('meal-planner')}
                className="px-4 py-2.5 rounded-xl border border-[#1B6B4A]/30 text-[#1B6B4A] dark:text-[#79D49A] hover:bg-[#E5F5EA] dark:hover:bg-[#1B6B4A]/20 text-sm font-semibold flex items-center gap-2 transition-colors"
              >
                <span>Open Indian Meal Planner</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#DCE7DF] dark:border-neutral-800 min-h-[240px]"
          >
            <MediaImage
              src={HEALTHYLIFE_IMAGES.balancedThali}
              alt="Balanced Indian nutritious thali with dal, greens, whole grains, curd, and salad"
              className="w-full h-full object-cover"
            />
          </motion.div>
        </div>

        {/* Interactive Balanced Indian Food Plate Diagram */}
        <section className="py-10 border-b border-[#DCE7DF] dark:border-neutral-800">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-bold">
                Interactive Balanced Food Plate
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                Select any wedge of the plate or side bowl to inspect ideal Indian meal portions.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 bg-[#EDF3EE] dark:bg-[#16231D] p-1 rounded-xl">
              {(
                [
                  ['veg', '50% Produce'],
                  ['grains', '25% Grains'],
                  ['protein', '25% Proteins'],
                  ['dairy', 'Curd & Water'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveZone(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    activeZone === id
                      ? 'bg-white dark:bg-[#1B6B4A] text-[#1B6B4A] dark:text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Animated Interactive SVG Plate */}
            <div className="lg:col-span-5 flex justify-center">
              <svg
                viewBox="0 0 360 300"
                className="w-full max-w-[360px] h-auto"
                role="img"
                aria-label="Interactive Balanced Indian Food Plate diagram"
              >
                {/* Outer ceramic rim */}
                <circle cx="150" cy="150" r="134" fill="#FFFFFF" stroke="#DCE7DF" strokeWidth="3" />
                {/* Left Half: 50% Vegetables & Fruits */}
                <g
                  onClick={() => setActiveZone('veg')}
                  className="cursor-pointer transition-transform duration-300 origin-[150px_150px]"
                  style={{ transform: activeZone === 'veg' ? 'scale(1.03)' : 'scale(1)' }}
                >
                  <path
                    d="M150 26 A124 124 0 0 0 150 274 Z"
                    fill={activeZone === 'veg' ? '#1B6B4A' : '#328962'}
                    stroke="#FFFFFF"
                    strokeWidth="4"
                  />
                  <text x="88" y="138" fill="#FFFFFF" fontSize="14" fontWeight="700" textAnchor="middle">
                    Vegetables
                  </text>
                  <text x="88" y="156" fill="#E5F5EA" fontSize="13" fontWeight="600" textAnchor="middle">
                    &amp; Fruits
                  </text>
                  <text x="88" y="178" fill="#AEE8C3" fontSize="12" fontWeight="700" textAnchor="middle">
                    50%
                  </text>
                </g>

                {/* Top Right Quarter: 25% Whole Grains & Millets */}
                <g
                  onClick={() => setActiveZone('grains')}
                  className="cursor-pointer transition-transform duration-300 origin-[150px_150px]"
                  style={{ transform: activeZone === 'grains' ? 'scale(1.03)' : 'scale(1)' }}
                >
                  <path
                    d="M150 26 A124 124 0 0 1 274 150 L150 150 Z"
                    fill={activeZone === 'grains' ? '#D97706' : '#E59A38'}
                    stroke="#FFFFFF"
                    strokeWidth="4"
                  />
                  <text x="206" y="96" fill="#FFFFFF" fontSize="13" fontWeight="700" textAnchor="middle">
                    Grains &amp;
                  </text>
                  <text x="206" y="113" fill="#FFFBEB" fontSize="13" fontWeight="700" textAnchor="middle">
                    Millets
                  </text>
                  <text x="206" y="133" fill="#FEF3C7" fontSize="12" fontWeight="700" textAnchor="middle">
                    25%
                  </text>
                </g>

                {/* Bottom Right Quarter: 25% Dal & Proteins */}
                <g
                  onClick={() => setActiveZone('protein')}
                  className="cursor-pointer transition-transform duration-300 origin-[150px_150px]"
                  style={{ transform: activeZone === 'protein' ? 'scale(1.03)' : 'scale(1)' }}
                >
                  <path
                    d="M274 150 A124 124 0 0 1 150 274 L150 150 Z"
                    fill={activeZone === 'protein' ? '#0E7490' : '#2A8FA8'}
                    stroke="#FFFFFF"
                    strokeWidth="4"
                  />
                  <text x="206" y="192" fill="#FFFFFF" fontSize="13" fontWeight="700" textAnchor="middle">
                    Dal &amp;
                  </text>
                  <text x="206" y="209" fill="#ECFEFF" fontSize="13" fontWeight="700" textAnchor="middle">
                    Proteins
                  </text>
                  <text x="206" y="229" fill="#CFFAFE" fontSize="12" fontWeight="700" textAnchor="middle">
                    25%
                  </text>
                </g>

                {/* Side Bowl: Curd & Clean Water */}
                <g
                  onClick={() => setActiveZone('dairy')}
                  className="cursor-pointer transition-transform duration-300 origin-[312px_92px]"
                  style={{ transform: activeZone === 'dairy' ? 'scale(1.08)' : 'scale(1)' }}
                >
                  <circle
                    cx="312"
                    cy="92"
                    r="38"
                    fill={activeZone === 'dairy' ? '#55B77A' : '#7BC999'}
                    stroke="#FFFFFF"
                    strokeWidth="4"
                  />
                  <text x="312" y="88" fill="#FFFFFF" fontSize="11" fontWeight="700" textAnchor="middle">
                    Curd &amp;
                  </text>
                  <text x="312" y="103" fill="#FFFFFF" fontSize="11" fontWeight="700" textAnchor="middle">
                    Water
                  </text>
                </g>
              </svg>
            </div>

            {/* Active Plate Zone Detail Card */}
            <motion.div
              key={activeZone}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-7 bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 md:p-8 space-y-5"
            >
              <div className="flex items-center justify-between gap-4 border-b border-neutral-100 dark:border-neutral-800 pb-4">
                <div>
                  <span className="text-xs font-mono font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                    {zone.share}
                  </span>
                  <h3 className="font-display text-2xl font-bold mt-1">{zone.title}</h3>
                </div>
                <div
                  className="w-10 h-10 rounded-full shrink-0"
                  style={{ backgroundColor: zone.color }}
                  aria-hidden="true"
                />
              </div>

              <p className="text-sm md:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {zone.why}
              </p>

              <div>
                <h4 className="text-xs font-semibold text-neutral-500 mb-2">Recommended Indian Staples</h4>
                <ul className="space-y-1.5 text-sm">
                  {zone.foods.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#1B6B4A] dark:text-[#55B77A] font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-[#E5F5EA]/70 dark:bg-[#1B6B4A]/20 text-sm text-[#164E37] dark:text-[#AEE8C3]">
                <strong>Everyday Kitchen Tip:</strong> {zone.indianTip}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Clickable Essential Nutrients Explorer */}
        <section className="py-10 border-b border-[#DCE7DF] dark:border-neutral-800">
          <h2 className="font-display text-2xl md:text-3xl font-bold">Essential Nutrients Explorer</h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 mb-6">
            Click any nutrient to see its biological function, Indian food sources, and daily guidance.
          </p>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {NUTRIENTS.map((nut) => {
                const selected = nut.id === activeNutrient.id;
                return (
                  <button
                    key={nut.id}
                    type="button"
                    onClick={() => setActiveNutrient(nut)}
                    className={`text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between ${
                      selected
                        ? 'bg-[#1B6B4A] text-white border-[#1B6B4A]'
                        : 'bg-white dark:bg-[#131E1A] border-[#DCE7DF] dark:border-neutral-800 hover:border-[#55B77A]'
                    }`}
                  >
                    <span className="text-sm font-semibold">{nut.name}</span>
                    <span className={`text-xs font-mono ${selected ? 'text-[#E5F5EA]' : 'text-neutral-500'}`}>
                      Inspect →
                    </span>
                  </button>
                );
              })}
            </div>

            <motion.div
              key={activeNutrient.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-7 bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-6 md:p-8 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="text-xs font-mono text-[#1B6B4A] dark:text-[#79D49A]">
                  Daily Guideline · {activeNutrient.target}
                </div>
                <h3 className="font-display text-2xl md:text-3xl font-bold">{activeNutrient.name}</h3>
                <p className="text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  <strong>Primary Role:</strong> {activeNutrient.role}
                </p>
                <div className="p-4 rounded-2xl bg-[#F5F7F5] dark:bg-[#182520]">
                  <div className="text-xs font-semibold text-neutral-500 mb-1">Rich Everyday Indian Sources</div>
                  <p className="text-sm font-medium">{activeNutrient.sources}</p>
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden h-44 border border-[#DCE7DF] dark:border-neutral-800">
                <MediaImage
                  src={HEALTHYLIFE_IMAGES.freshProduce}
                  alt="Fresh Indian fruits, greens, sprouts, and clean water"
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Filtered Diet & Age-Group Guidance */}
        <section className="py-10 border-b border-[#DCE7DF] dark:border-neutral-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-bold">
                Nutrition Across Lifestyles &amp; Age Groups
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                Filter guidance for vegetarian, non-vegetarian, budget-friendly, children, adults, and seniors.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'All Guides'],
                  ['vegetarian', 'Vegetarian'],
                  ['nonveg', 'Non-Veg'],
                  ['affordable', 'Affordable'],
                  ['children', 'Children'],
                  ['adults', 'Adults'],
                  ['seniors', 'Seniors'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDietFilter(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    dietFilter === id
                      ? 'bg-[#1B6B4A] text-white'
                      : 'bg-white dark:bg-[#131E1A] border border-[#DCE7DF] dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCards.map((card) => (
              <article
                key={card.id}
                className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                    {card.categoryLabel}
                  </div>
                  <h3 className="font-display text-lg font-bold">{card.title}</h3>
                  <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    {card.summary}
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-300 border-t border-neutral-100 dark:border-neutral-800 pt-3">
                  {card.highlights.map((h) => (
                    <li key={h}>• {h}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Smart Indian Food Swaps Comparison */}
        <section className="pt-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold">Smart Everyday Food Comparisons</h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Simple, practical swaps that improve nutrition without inflating household grocery costs.
              </p>
            </div>
            <BookOpen className="w-6 h-6 text-[#1B6B4A] hidden sm:block" aria-hidden="true" />
          </div>
          <div className="space-y-3">
            {SWAPS.map((s, idx) => (
              <div
                key={idx}
                className="grid md:grid-cols-2 gap-4 bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-5"
              >
                <div>
                  <div className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">
                    Common Less-Balanced Habit
                  </div>
                  <p className="text-sm text-neutral-700 dark:text-neutral-300">{s.everyday}</p>
                </div>
                <div className="md:border-l md:border-[#E3ECE6] dark:md:border-neutral-800 md:pl-5">
                  <div className="text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A] mb-1">
                    Balanced HealthyLife Swap
                  </div>
                  <p className="text-sm font-medium text-[#202B25] dark:text-[#EDF4F0]">{s.smarter}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
