import type { HabitAdoptionQuestion, SurveyCategory, SurveyQuestion } from '../types/healthylife';

export const PRE_SURVEY_QUESTIONS: SurveyQuestion[] = [
  // Nutrition Awareness (3)
  {
    id: 'pre-n1',
    category: 'nutrition',
    question: 'According to ICMR-NIN balanced diet guidelines, what portion of a healthy Indian plate should come from vegetables and fruits?',
    options: ['About half the plate (50%)', 'Only a small garnish (5%)', 'None if eating rice and dal', 'Only once a week'],
    correctIndex: 0,
    explanation: 'Filling half your plate with colorful seasonal vegetables and fruits supplies vital fibre, vitamins, and protective antioxidants.',
  },
  {
    id: 'pre-n2',
    category: 'nutrition',
    question: 'Which food combination forms a complete vegetarian protein in everyday Indian meals?',
    options: ['Plain white sugar and tea', 'Dal (lentils) paired with rice or whole wheat roti', 'Deep-fried potato chips and soda', 'White bread with jam'],
    correctIndex: 1,
    explanation: 'Combining pulses (dal/rajma/chana) with cereals (rice/wheat/millets) complements essential amino acids for complete plant protein.',
  },
  {
    id: 'pre-n3',
    category: 'nutrition',
    question: 'Which traditional Indian millet is naturally rich in calcium and dietary fibre?',
    options: ['Refined maida', 'Ragi (Finger Millet)', 'Polished white sugar', 'Instant noodles'],
    correctIndex: 1,
    explanation: 'Ragi (finger millet) is one of the richest affordable plant sources of calcium and iron, ideal for children, adults, and seniors.',
  },
  // Healthy Food Habits (3)
  {
    id: 'pre-f1',
    category: 'foodHabits',
    question: 'What is the healthiest way to stay hydrated throughout a busy day?',
    options: ['Drink sweetened packaged juices', 'Sip clean drinking water regularly across the day', 'Drink water only when feeling dizzy', 'Replace water with energy drinks'],
    correctIndex: 1,
    explanation: 'Regular sips of clean water (roughly 8 glasses or as needed by climate and activity) support digestion, cognition, and temperature regulation.',
  },
  {
    id: 'pre-f2',
    category: 'foodHabits',
    question: 'Why should daily intake of ultra-processed snacks, excess salt, and sugary drinks be limited?',
    options: ['They help build stronger bones', 'They increase long-term risk of hypertension, diabetes, and obesity', 'They improve night-time sleep quality', 'They replace the need for vegetables'],
    correctIndex: 1,
    explanation: 'WHO and ICMR advise limiting free sugars and keeping salt below 5g/day to reduce hypertension and metabolic risk.',
  },
  {
    id: 'pre-f3',
    category: 'foodHabits',
    question: 'Which habit best supports healthy digestion and portion control during meals?',
    options: ['Eating rapidly while watching a screen', 'Skipping breakfast and overeating at midnight', 'Eating mindfully at regular times without screen distractions', 'Drinking very sugary soda with every bite'],
    correctIndex: 2,
    explanation: 'Mindful, screen-free eating helps you notice natural satiety signals and improves digestion.',
  },
  // Yoga Awareness (3)
  {
    id: 'pre-y1',
    category: 'yoga',
    question: 'What does Pranayama primarily focus on in yoga practice?',
    options: ['Lifting heavy weights quickly', 'Conscious breath regulation to calm mind and lungs', 'Skipping meals for several days', 'Running uphill at maximum speed'],
    correctIndex: 1,
    explanation: 'Pranayama involves mindful, controlled breathing techniques that lower stress and improve respiratory efficiency.',
  },
  {
    id: 'pre-y2',
    category: 'yoga',
    question: 'Which gentle seated yoga posture is traditionally practiced right after a meal to aid digestion?',
    options: ['Vajrasana (Thunderbolt Pose)', 'Headstand', 'Intense jumping jacks', 'Lying flat on the stomach immediately'],
    correctIndex: 0,
    explanation: 'Vajrasana is uniquely gentle on the abdomen and supports comfortable post-meal digestion when practiced without knee discomfort.',
  },
  {
    id: 'pre-y3',
    category: 'yoga',
    question: 'What is the most important safety rule for beginners starting yoga?',
    options: ['Force your joints into deep stretches even if it hurts', 'Hold your breath throughout every posture', 'Move gently within comfort and stop immediately if experiencing sharp pain or dizziness', 'Practice only once every six months'],
    correctIndex: 2,
    explanation: 'Safe yoga honors body limits, maintains steady breathing, and stops immediately upon pain or dizziness.',
  },
  // Exercise Awareness (3)
  {
    id: 'pre-e1',
    category: 'exercise',
    question: 'What is the WHO recommended minimum moderate physical activity for adults per week?',
    options: ['15 minutes per month', 'At least 150 minutes per week (about 30 min, 5 days)', 'Only 5 minutes per week', 'Zero activity if under age 40'],
    correctIndex: 1,
    explanation: 'WHO recommends 150–300 minutes of moderate aerobic activity weekly, such as brisk walking, cycling, or home workouts.',
  },
  {
    id: 'pre-e2',
    category: 'exercise',
    question: 'Why are a 5-minute warm-up before exercise and cool-down stretching afterward recommended?',
    options: ['They waste workout energy', 'They prepare joints and heart gradually and reduce muscle stiffness or injury', 'They are only for Olympic athletes', 'They make workouts shorter without movement'],
    correctIndex: 1,
    explanation: 'Warm-ups increase circulation to muscles safely, while cool-downs ease heart rate back down and support flexibility.',
  },
  {
    id: 'pre-e3',
    category: 'exercise',
    question: 'Which accessible daily activity benefits heart health for students, adults, and senior citizens alike?',
    options: ['Sitting continuously for 8 hours', 'Brisk daily walking and gentle mobility stretches', 'Only checking fitness apps without moving', 'Holding a heavy phone in bed'],
    correctIndex: 1,
    explanation: 'Brisk walking is free, joint-friendly, and strongly proven to improve cardiovascular health and mood across all ages.',
  },
  // Personal Hygiene (3)
  {
    id: 'pre-h1',
    category: 'hygiene',
    question: 'How long should you scrub your hands thoroughly with soap and clean water to remove germs effectively?',
    options: ['2 seconds quick splash', 'At least 20 seconds covering palms, backs, fingers, and nails', 'Water only without soap', 'Only when hands look visibly muddy'],
    correctIndex: 1,
    explanation: 'Washing with soap for at least 20 seconds breaks down microbes and prevents respiratory and diarrheal infections.',
  },
  {
    id: 'pre-h2',
    category: 'hygiene',
    question: 'Which practice is essential for home food safety?',
    options: ['Leaving cooked food uncovered overnight at room temperature', 'Washing raw fruits/vegetables thoroughly and keeping cooked food covered', 'Cutting raw meat and fresh salad on the exact same unwashed board', 'Using unclean water to rinse produce'],
    correctIndex: 1,
    explanation: 'Clean produce, separate raw/cooked prep surfaces, proper cooking, and safe storage prevent foodborne illness.',
  },
  {
    id: 'pre-h3',
    category: 'hygiene',
    question: 'How often should teeth be brushed with fluoride toothpaste for strong dental hygiene?',
    options: ['Once every three days', 'Twice daily (morning and before bed) for 2 minutes', 'Only after eating sweets', 'Once a week'],
    correctIndex: 1,
    explanation: 'Brushing twice daily for two minutes removes plaque and protects gums and enamel.',
  },
  // Healthy Lifestyle (3)
  {
    id: 'pre-l1',
    category: 'lifestyle',
    question: 'How many hours of restful sleep do most adults need each night for cognitive and immune health?',
    options: ['3–4 hours', '7–9 hours', '14–16 hours', 'Sleep does not affect health'],
    correctIndex: 1,
    explanation: 'Consistent 7–9 hours of quality sleep supports memory, hormonal balance, immunity, and emotional resilience.',
  },
  {
    id: 'pre-l2',
    category: 'lifestyle',
    question: 'Which evening habit helps improve sleep quality and reduce eye strain?',
    options: ['Scrolling bright phone screens in bed until midnight', 'Turning off screens 30–60 minutes before sleep and keeping a regular bedtime', 'Drinking strong coffee at 10 PM', 'Checking work notifications every 10 minutes'],
    correctIndex: 1,
    explanation: 'Reducing blue-light exposure before sleep allows natural melatonin release and deeper rest.',
  },
  {
    id: 'pre-l3',
    category: 'lifestyle',
    question: 'Which statement about tobacco and alcohol misuse is medically accurate?',
    options: ['Smokeless tobacco is completely harmless', 'Avoiding tobacco in all forms and avoiding alcohol misuse significantly lowers chronic disease risk', 'Tobacco reduces stress permanently', 'Alcohol improves hydration'],
    correctIndex: 1,
    explanation: 'All forms of tobacco and misuse of alcohol sharply raise risks of cancer, heart disease, and liver damage.',
  },
];

export const POST_SURVEY_QUESTIONS: SurveyQuestion[] = [
  // Equivalent Nutrition Awareness (3)
  {
    id: 'post-n1',
    category: 'nutrition',
    question: 'When building a balanced Indian lunch thali, which plate proportion best matches nutrition guidelines?',
    options: ['90% white rice and 10% pickle', '50% vegetables & fruits, 25% whole grains/millets, 25% dal/protein plus curd/water', 'Only fried snacks and sweet tea', 'Skipping all grains and vegetables'],
    correctIndex: 1,
    explanation: 'The balanced Indian food plate balances half vegetables/fruits with quarter whole grains and quarter protein.',
  },
  {
    id: 'post-n2',
    category: 'nutrition',
    question: 'Which affordable Indian foods provide strong plant protein and iron for families?',
    options: ['Sugary biscuits and wafers', 'Moong dal, roasted chana, sprouts, groundnuts, and leafy greens', 'Plain soda water', 'Refined white flour sweets'],
    correctIndex: 1,
    explanation: 'Pulses, sprouted legumes, peanuts, and leafy greens deliver high nutrition at low household cost.',
  },
  {
    id: 'post-n3',
    category: 'nutrition',
    question: 'Why is including dietary fibre from whole grains, millets, vegetables, and fruits vital?',
    options: ['It causes immediate dehydration', 'It supports gut health, steady blood sugar, and heart wellness', 'It replaces drinking water', 'It has zero effect on digestion'],
    correctIndex: 1,
    explanation: 'Dietary fibre feeds beneficial gut flora, slows glucose spikes, and promotes healthy cholesterol levels.',
  },
  // Equivalent Healthy Food Habits (3)
  {
    id: 'post-f1',
    category: 'foodHabits',
    question: 'Which daily hydration choice is best for students and working adults?',
    options: ['Clean water, buttermilk (chaas), or tender coconut over sugary sodas', 'Three cans of sweetened cola daily', 'Avoiding water until dinner', 'Only iced energy drinks'],
    correctIndex: 0,
    explanation: 'Plain water and traditional unsweetened drinks like buttermilk hydrate effectively without excess sugar.',
  },
  {
    id: 'post-f2',
    category: 'foodHabits',
    question: 'How does WHO recommend managing daily household salt intake?',
    options: ['Add extra salt to every raw fruit', 'Keep total salt below 5 grams (about 1 teaspoon) per day using herbs and spices for flavour', 'Double salt intake in summer without medical need', 'Salt has no effect on blood pressure'],
    correctIndex: 1,
    explanation: 'Limiting salt to <5g/day prevents high blood pressure and cardiovascular strain.',
  },
  {
    id: 'post-f3',
    category: 'foodHabits',
    question: 'Which evening snack choice supports steady energy without heavy oil or sugar crashes?',
    options: ['Deep-fried packaged chips', 'Roasted chana, seasonal fruit, or a small handful of nuts', 'Sugar-glazed pastries', 'Instant noodles with double seasoning'],
    correctIndex: 1,
    explanation: 'Whole-food snacks supply fibre, micronutrients, and protein for sustained energy.',
  },
  // Equivalent Yoga Awareness (3)
  {
    id: 'post-y1',
    category: 'yoga',
    question: 'What makes Surya Namaskar a well-rounded morning practice?',
    options: ['It focuses only on blinking the eyes', 'It links breath with flowing full-body stretches that build flexibility and circulation', 'It requires expensive gym machines', 'It must be done immediately after a heavy feast'],
    correctIndex: 1,
    explanation: 'Surya Namaskar coordinates breathing with sequential stretches engaging major muscle groups.',
  },
  {
    id: 'post-y2',
    category: 'yoga',
    question: 'Which standing posture builds focus, leg stability, and upright alignment?',
    options: ['Vrikshasana (Tree Pose) and Tadasana (Mountain Pose)', 'Slouching over a laptop', 'Bouncing aggressively on stiff knees', 'Holding breath while sitting'],
    correctIndex: 0,
    explanation: 'Tadasana and Vrikshasana strengthen posture, core balance, and mindful concentration.',
  },
  {
    id: 'post-y3',
    category: 'yoga',
    question: 'If a beginner feels dizziness or sharp joint pain during a yoga stretch, what should they do?',
    options: ['Push harder for 2 more minutes', 'Ease out of the posture immediately, rest, and breathe normally', 'Close eyes and stand on one foot', 'Skip hydration'],
    correctIndex: 1,
    explanation: 'Stopping immediately upon pain or dizziness protects joints and nervous system safety.',
  },
  // Equivalent Exercise Awareness (3)
  {
    id: 'post-e1',
    category: 'exercise',
    question: 'How can someone with a busy schedule meet the 150-minute weekly moderate activity guideline?',
    options: ['Wait until next year', 'Accumulate 30 minutes of brisk walking, cycling, or home exercise 5 days a week', 'Sit upright while watching sports', 'Exercise for 5 hours once every 2 months'],
    correctIndex: 1,
    explanation: 'Consistent 30-minute daily sessions build sustainable cardiovascular and muscular fitness.',
  },
  {
    id: 'post-e2',
    category: 'exercise',
    question: 'What is the proper sequence for a safe home fitness session?',
    options: ['Maximum sprint first, then stop abruptly', 'Warm-up -> Main activity -> Cool-down stretching & hydration', 'Skip warm-up and avoid water', 'Stretch cold muscles intensely for 1 minute'],
    correctIndex: 1,
    explanation: 'Gradual warm-up and cool-down protect muscles, ligaments, and heart rate recovery.',
  },
  {
    id: 'post-e3',
    category: 'exercise',
    question: 'Why should prolonged sitting be broken up every 45–60 minutes?',
    options: ['Short standing/walking breaks improve circulation, posture, and metabolic health', 'Sitting non-stop strengthens the lower back', 'Breaks reduce concentration permanently', 'Movement only matters for children'],
    correctIndex: 0,
    explanation: 'Light movement breaks counteract sedentary stiffness and improve blood glucose regulation.',
  },
  // Equivalent Personal Hygiene (3)
  {
    id: 'post-h1',
    category: 'hygiene',
    question: 'Which moments are critical for 20-second handwashing with soap?',
    options: ['Only after painting', 'Before eating/cooking, after using the toilet, and after returning home from public places', 'Only once a morning', 'Never needed if using a spoon'],
    correctIndex: 1,
    explanation: 'Handwashing at key transmission moments dramatically cuts communicable infections.',
  },
  {
    id: 'post-h2',
    category: 'hygiene',
    question: 'Which habit ensures safe drinking water and sanitation at home?',
    options: ['Storing drinking water in clean covered containers and keeping surroundings free of stagnant water', 'Leaving water vessels open near waste bins', 'Sharing unwashed cups during illness', 'Ignoring leaks and waste accumulation'],
    correctIndex: 0,
    explanation: 'Covered safe water storage and clean dry surroundings prevent waterborne and vector-borne diseases.',
  },
  {
    id: 'post-h3',
    category: 'hygiene',
    question: 'What supports healthy and dignified menstrual hygiene management?',
    options: ['Using clean sanitary products changed regularly, washing with clean water, and open stigma-free awareness', 'Hiding symptoms and avoiding clean water', 'Reusing damp unwashed cloth', 'Skipping hydration completely'],
    correctIndex: 0,
    explanation: 'Clean absorbent materials, regular changes, gentle hygiene, and open education protect reproductive health.',
  },
  // Equivalent Healthy Lifestyle (3)
  {
    id: 'post-l1',
    category: 'lifestyle',
    question: 'Which practice directly improves both mental wellness and daily stress resilience?',
    options: ['Isolating completely with non-stop doomscrolling', 'Regular sleep, deep breathing/meditation, physical movement, and supportive social connection', 'Skipping meals and staying up all night', 'Using tobacco to relax'],
    correctIndex: 1,
    explanation: 'Restorative sleep, mindful breathing, movement, and community support buffer chronic stress.',
  },
  {
    id: 'post-l2',
    category: 'lifestyle',
    question: 'How does the 20-20-20 rule protect eye health during screen use?',
    options: ['Stare at a screen for 20 hours straight', 'Every 20 minutes, look at something 20 feet away for at least 20 seconds', 'Increase screen brightness by 20% at night', 'Sit 20 centimetres from the monitor'],
    correctIndex: 1,
    explanation: 'The 20-20-20 rule relaxes ciliary eye muscles and reduces digital eye fatigue.',
  },
  {
    id: 'post-l3',
    category: 'lifestyle',
    question: 'What is the safest approach regarding tobacco and alcohol misuse for lifelong health?',
    options: ['Stay completely tobacco-free and avoid alcohol misuse', 'Use smokeless tobacco occasionally', 'Rely on alcohol to fall asleep', 'Start early to build tolerance'],
    correctIndex: 0,
    explanation: 'Remaining tobacco-free and avoiding alcohol misuse preserves cardiovascular, lung, liver, and mental health.',
  },
];

export const HABIT_ADOPTION_QUESTIONS: HabitAdoptionQuestion[] = [
  {
    id: 'adopt-1',
    question: 'Since exploring HealthyLife, have you increased fruits, vegetables, or balanced home meals in your weekly routine?',
    options: ['Yes, daily or almost every day', 'Yes, a few times a week', 'Planning to start this week', 'No change yet'],
  },
  {
    id: 'adopt-2',
    question: 'Have you started or improved a regular physical activity, walking, or yoga habit?',
    options: ['Yes, practicing regularly (3+ days/week)', 'Yes, occasionally (1–2 days/week)', 'Planning to begin soon', 'Not yet'],
  },
  {
    id: 'adopt-3',
    question: 'Have you adopted healthier hydration, 20-second handwashing, or better sleep/screen-time habits?',
    options: ['Yes, consistently practicing multiple habits', 'Yes, adopted at least one new habit', 'Working on building reminders', 'Not yet'],
  },
];

export interface QuizQuestionItem {
  id: string;
  category: 'Nutrition' | 'Balanced Diet' | 'Yoga' | 'Fitness' | 'Personal Hygiene' | 'Healthy Lifestyle';
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_CATEGORIES: QuizQuestionItem['category'][] = [
  'Nutrition',
  'Balanced Diet',
  'Yoga',
  'Fitness',
  'Personal Hygiene',
  'Healthy Lifestyle',
];

export const HEALTH_QUIZ_BANK: QuizQuestionItem[] = [
  // Nutrition (10)
  { id: 'qz-n1', category: 'Nutrition', question: 'Which vitamin helps the body absorb plant-based (non-heme) iron from spinach and dal?', options: ['Vitamin C (lemon/amla)', 'Vitamin K', 'Vitamin B12', 'Vitamin E'], correctIndex: 0, explanation: 'Squeezing fresh lemon on dal or eating amla boosts iron absorption significantly.' },
  { id: 'qz-n2', category: 'Nutrition', question: 'Which mineral is abundant in ragi (finger millet) and curd for strong bones?', options: ['Sodium', 'Calcium', 'Lead', 'Chloride'], correctIndex: 1, explanation: 'Ragi and curd are excellent Indian dietary sources of bioavailable calcium.' },
  { id: 'qz-n3', category: 'Nutrition', question: 'Which nutrient is the primary building block for muscle repair and immunity?', options: ['Protein', 'Refined sugar', 'Trans fat', 'Food colouring'], correctIndex: 0, explanation: 'Proteins supply amino acids required for tissue repair, enzymes, and antibodies.' },
  { id: 'qz-n4', category: 'Nutrition', question: 'Which healthy fat source is rich in heart-friendly unsaturated fats?', options: ['Reused deep-frying oil', 'Nuts, seeds, and cold-pressed mustard/groundnut oil in moderation', 'Hydrogenated vanaspati', 'Deep-fried batter'], correctIndex: 1, explanation: 'Nuts, seeds, and moderate unrefined plant oils supply beneficial unsaturated fatty acids.' },
  { id: 'qz-n5', category: 'Nutrition', question: 'Why is sunlight exposure important for nutrition?', options: ['It creates Vitamin C', 'It helps skin synthesize Vitamin D for bone and immune health', 'It replaces dietary iron', 'It adds fibre'], correctIndex: 1, explanation: 'Safe morning sunlight stimulates Vitamin D production, which aids calcium absorption.' },
  { id: 'qz-n6', category: 'Nutrition', question: 'Sprouting whole moong or chana improves nutrition primarily by:', options: ['Removing all protein', 'Increasing digestibility, Vitamin C, and B-vitamin availability', 'Adding refined sugar', 'Doubling saturated fat'], correctIndex: 1, explanation: 'Germination breaks down anti-nutrients and boosts vitamin content and digestibility.' },
  { id: 'qz-n7', category: 'Nutrition', question: 'Which fruit is an affordable powerhouse of Vitamin C in India?', options: ['Amla (Indian Gooseberry) & Guava', 'Refined candy', 'White bread', 'Instant soup'], correctIndex: 0, explanation: 'Amla and guava contain dramatically more Vitamin C per serving than many expensive imported fruits.' },
  { id: 'qz-n8', category: 'Nutrition', question: 'Which B-vitamin is especially important for vegetarians to monitor with a doctor?', options: ['Vitamin B12', 'Vitamin C', 'Vitamin K', 'Vitamin A'], correctIndex: 0, explanation: 'Vitamin B12 is mainly found in animal foods and dairy/fortified foods, so strict vegetarians should monitor levels.' },
  { id: 'qz-n9', category: 'Nutrition', question: 'What is the main role of complex carbohydrates like oats, millets, and brown rice?', options: ['Instant sugar crash', 'Steady, sustained energy release along with fibre', 'Blocking hydration', 'Replacing calcium'], correctIndex: 1, explanation: 'Complex carbohydrates digest slowly and fuel brain and muscles evenly.' },
  { id: 'qz-n10', category: 'Nutrition', question: 'Carrots, pumpkin, and dark leafy greens supply beta-carotene, which converts into:', options: ['Vitamin A for eye and skin health', 'Sodium', 'Caffeine', 'Cholesterol'], correctIndex: 0, explanation: 'Beta-carotene converts to Vitamin A, vital for vision and immune protection.' },

  // Balanced Diet (10)
  { id: 'qz-b1', category: 'Balanced Diet', question: 'On ICMR-NIN’s "My Plate for the Day", roughly how much space should vegetables and fruits occupy?', options: ['50% (Half the plate)', '10%', '0%', '100%'], correctIndex: 0, explanation: 'Half the plate from vegetables and fruits ensures micronutrients and satiety.' },
  { id: 'qz-b2', category: 'Balanced Diet', question: 'Which traditional South Indian breakfast is naturally fermented and gut-friendly?', options: ['Idli with vegetable sambar', 'Deep-fried sugar doughnuts', 'Packaged potato chips', 'Cola and biscuits'], correctIndex: 0, explanation: 'Steamed fermented idlis paired with lentil-vegetable sambar provide gut-friendly probiotics and complete protein.' },
  { id: 'qz-b3', category: 'Balanced Diet', question: 'For senior citizens, which nutritional focus is especially helpful?', options: ['Adequate easy-to-digest protein, calcium, fibre, and hydration', 'Very salty pickles and fried snacks', 'Skipping all meals after noon', 'Only sugary tea'], correctIndex: 0, explanation: 'Older adults need quality protein to preserve muscle mass, plus calcium, fibre, and regular hydration.' },
  { id: 'qz-b4', category: 'Balanced Diet', question: 'Why should growing children eat regular wholesome breakfasts?', options: ['It supports classroom focus, steady energy, and healthy growth', 'It makes them sleepy', 'It prevents water intake', 'Breakfast is only for adults'], correctIndex: 0, explanation: 'A nutrient-dense breakfast replenishes overnight glucose and aids attention and growth.' },
  { id: 'qz-b5', category: 'Balanced Diet', question: 'Which cooking method preserves the most nutrients with minimal excess oil?', options: ['Steaming, boiling, sautéing lightly, or roasting', 'Deep-frying repeatedly in old oil', 'Charring food black', 'Soaking in sugar syrup'], correctIndex: 0, explanation: 'Steaming and light sautéing retain heat-sensitive vitamins while keeping unhealthy fats low.' },
  { id: 'qz-b6', category: 'Balanced Diet', question: 'What is a smart way to make white rice meals more balanced?', options: ['Double the rice and skip dal', 'Reduce rice portion, add plenty of dal, leafy palya, salad, and curd', 'Add sweet soda', 'Eat rice plain with salt'], correctIndex: 1, explanation: 'Pairing moderate grain portions with pulses, vegetables, and curd lowers glycemic load.' },
  { id: 'qz-b7', category: 'Balanced Diet', question: 'Which food group belongs in the protein quarter of an Indian meal plate?', options: ['Dal, rajma, chana, paneer, eggs, fish, or lean poultry', 'Packaged candy', 'White sugar', 'Deep-fried chips'], correctIndex: 0, explanation: 'Legumes, dairy, eggs, fish, and lean meats fulfill daily protein needs.' },
  { id: 'qz-b8', category: 'Balanced Diet', question: 'Why is eating seasonal, locally grown produce recommended?', options: ['It is fresher, more affordable, nutrient-dense, and eco-friendly', 'It costs ten times more', 'It has fewer vitamins', 'It lasts forever without spoilage'], correctIndex: 0, explanation: 'Seasonal local vegetables and fruits are harvested ripe and offer peak nutrition per rupee.' },
  { id: 'qz-b9', category: 'Balanced Diet', question: 'Which is an example of an affordable, high-nutrition traditional Indian snack?', options: ['Roasted chana with puffed rice, onion, tomato, and lemon', 'Cream-filled packaged biscuits', 'Deep-fried puffs with soda', 'Candy bars'], correctIndex: 0, explanation: 'Roasted chana and fresh veggies deliver fibre, protein, and Vitamin C affordably.' },
  { id: 'qz-b10', category: 'Balanced Diet', question: 'Why should oil never be reheated repeatedly for deep frying?', options: ['It forms harmful oxidized compounds and trans fats', 'It adds extra vitamins', 'It lowers calories', 'It turns into water'], correctIndex: 0, explanation: 'Reheated oils degrade into harmful free radicals and unhealthy fats linked to heart disease.' },

  // Yoga (10)
  { id: 'qz-y1', category: 'Yoga', question: 'How many postures make up one traditional round of Surya Namaskar?', options: ['12 postures', '2 postures', '45 postures', '3 postures'], correctIndex: 0, explanation: 'Surya Namaskar flows gracefully through 12 linked postures synchronized with breath.' },
  { id: 'qz-y2', category: 'Yoga', question: 'What is the English name of Tadasana?', options: ['Mountain Pose', 'Cobra Pose', 'Tree Pose', 'Bridge Pose'], correctIndex: 0, explanation: 'Tadasana (Mountain Pose) establishes balanced standing alignment and mindful posture.' },
  { id: 'qz-y3', category: 'Yoga', question: 'Which posture mimics a cobra and gently opens the chest and upper back?', options: ['Bhujangasana', 'Vajrasana', 'Vrikshasana', 'Shavasana'], correctIndex: 0, explanation: 'Bhujangasana (Cobra Pose) counteracts desk slouching by opening the chest and strengthening the spine.' },
  { id: 'qz-y4', category: 'Yoga', question: 'Which breathing practice alternates gently between left and right nostrils for calm focus?', options: ['Anulom Vilom (Nadi Shodhana)', 'Rapid mouth gasping', 'Breath holding for 3 minutes', 'Sprinting'], correctIndex: 0, explanation: 'Anulom Vilom promotes parasympathetic balance and mental clarity.' },
  { id: 'qz-y5', category: 'Yoga', question: 'What is the purpose of Shavasana at the end of a yoga session?', options: ['Deep physical relaxation and nervous system recovery', 'High-intensity cardio', 'Skipping cooldown', 'Stretching the neck forcefully'], correctIndex: 0, explanation: 'Shavasana allows heart rate, muscles, and mind to integrate the benefits of practice.' },
  { id: 'qz-y6', category: 'Yoga', question: 'Which pose strengthens balance and focus while standing on one leg?', options: ['Vrikshasana (Tree Pose)', 'Bhujangasana', 'Shavasana', 'Vajrasana'], correctIndex: 0, explanation: 'Vrikshasana improves ankle stability, core balance, and concentration.' },
  { id: 'qz-y7', category: 'Yoga', question: 'When is the ideal time to practice vigorous yoga postures?', options: ['On a light or empty stomach (2–3 hours after a full meal)', 'Immediately after a heavy wedding feast', 'While very dizzy and dehydrated', 'Right after consuming energy drinks'], correctIndex: 0, explanation: 'Practicing on a light stomach ensures comfort during twists and forward folds.' },
  { id: 'qz-y8', category: 'Yoga', question: 'Regular mindfulness meditation primarily helps reduce:', options: ['Perceived stress and anxious rumination', 'Lung capacity', 'Bone density', 'Sleep quality'], correctIndex: 0, explanation: 'Even 5–10 minutes of daily mindful meditation supports emotional regulation and calm.' },
  { id: 'qz-y9', category: 'Yoga', question: 'Which posture can safely be done after dinner to assist comfortable digestion?', options: ['Vajrasana (Thunderbolt Pose)', 'Deep inversions', 'Jumping squats', 'Intense backbends'], correctIndex: 0, explanation: 'Sitting gently in Vajrasana for 5–10 minutes after eating is traditionally recommended for digestion.' },
  { id: 'qz-y10', category: 'Yoga', question: 'How should breathing feel during beginner yoga poses?', options: ['Steady, smooth, and unstrained through the nose', 'Tightly held until turning red', 'Sharp and gasping', 'Stopped completely'], correctIndex: 0, explanation: 'Steady breathing signals to the nervous system that the stretch is safe and controlled.' },

  // Fitness (10)
  { id: 'qz-f1', category: 'Fitness', question: 'How many minutes of daily physical activity do WHO guidelines recommend for children and adolescents (5–17)?', options: ['At least 60 minutes of moderate-to-vigorous activity daily', '10 minutes once a week', '5 minutes per month', 'Zero minutes'], correctIndex: 0, explanation: 'Active play, sports, and movement for 60 minutes daily build healthy bones, heart, and mood in youth.' },
  { id: 'qz-f2', category: 'Fitness', question: 'Which simple "talk test" confirms you are walking at a moderate aerobic pace?', options: ['You can talk in short sentences, but cannot sing comfortably', 'You cannot speak a single word', 'You feel zero rise in breathing', 'You feel faint'], correctIndex: 0, explanation: 'The talk test is an easy, equipment-free way to gauge moderate cardio intensity.' },
  { id: 'qz-f3', category: 'Fitness', question: 'How often should adults include muscle-strengthening activities (like squats, wall push-ups, or resistance)?', options: ['At least 2 days per week', 'Never after age 30', 'Only once a year', 'Every single hour'], correctIndex: 0, explanation: 'Two weekly strength sessions maintain muscle mass, joint support, and metabolic health.' },
  { id: 'qz-f4', category: 'Fitness', question: 'What is the best warm-up before a brisk walk or home workout?', options: ['5 minutes of gentle marching, arm circles, and ankle/shoulder mobility', 'Immediately sprinting at 100% effort', 'Holding static extreme splits cold', 'Sitting motionless'], correctIndex: 0, explanation: 'Dynamic low-impact warm-ups lubricate joints and gradually elevate heart rate.' },
  { id: 'qz-f5', category: 'Fitness', question: 'Which footwear habit helps protect knees and ankles during daily walking or running?', options: ['Supportive, comfortable, well-fitted shoes on even surfaces', 'Worn-out slippery flip-flops for fast running', 'Shoes two sizes too tight', 'No warm-up on gravel'], correctIndex: 0, explanation: 'Supportive footwear absorbs impact and promotes healthy gait alignment.' },
  { id: 'qz-f6', category: 'Fitness', question: 'Which bodyweight exercise strengthens legs and glutes safely at home?', options: ['Controlled chair squats or bodyweight squats', 'Sitting on a sofa', 'Scrolling vertically', 'Locking knees rigidly'], correctIndex: 0, explanation: 'Controlled squats build functional lower-body strength needed for stairs and daily mobility.' },
  { id: 'qz-f7', category: 'Fitness', question: 'Why is rest and recovery part of a smart fitness plan?', options: ['Muscles repair and grow stronger during rest and quality sleep', 'Rest erases all fitness immediately', 'Recovery is unnecessary', 'Only professional runners need rest'], correctIndex: 0, explanation: 'Balanced recovery prevents overuse injuries and burnout.' },
  { id: 'qz-f8', category: 'Fitness', question: 'What is a practical daily step target to improve general cardiovascular health from a sedentary baseline?', options: ['Gradually building toward 7,000–10,000 steps per day', 'Staying under 500 steps', 'Walking 40,000 steps on Day 1 only', 'Never counting movement'], correctIndex: 0, explanation: 'Steady daily step increases significantly reduce cardiovascular and metabolic risk.' },
  { id: 'qz-f9', category: 'Fitness', question: 'What should you do if you feel chest tightness or unusual dizziness during exercise?', options: ['Stop immediately, sit calmly, hydrate, and seek medical advice', 'Run faster to push through', 'Ignore it completely', 'Hold your breath'], correctIndex: 0, explanation: 'Warning signs like chest tightness or dizziness always require stopping and medical evaluation.' },
  { id: 'qz-f10', category: 'Fitness', question: 'Stretching gently after a workout helps primarily with:', options: ['Flexibility, relaxation, and easing post-exercise muscle tightness', 'Dehydration', 'Replacing sleep', 'Raising blood pressure'], correctIndex: 0, explanation: 'Cool-down static stretches lengthen warm muscles comfortably.' },

  // Personal Hygiene (10)
  { id: 'qz-h1', category: 'Personal Hygiene', question: 'Which part of the hands is most commonly missed during quick handwashing?', options: ['Thumbs, fingertips, under nails, and between fingers', 'Only the elbows', 'Nothing is ever missed', 'Palms only'], correctIndex: 0, explanation: 'The WHO 6-step technique specifically cleans thumbs, interlacing fingers, backs of hands, and nail tips.' },
  { id: 'qz-h2', category: 'Personal Hygiene', question: 'What is the safest way to cough or sneeze in public when a tissue is not available?', options: ['Into your bent elbow, then wash/sanitize hands', 'Into your open palms and touch doorknobs', 'Directly into the open air', 'Toward nearby food'], correctIndex: 0, explanation: 'Coughing into a bent elbow prevents droplet spread onto hands and shared surfaces.' },
  { id: 'qz-h3', category: 'Personal Hygiene', question: 'How can households prevent dengue and malaria mosquito breeding around the home?', options: ['Empty stagnant water from coolers, trays, and containers weekly and keep surroundings clean', 'Leave uncovered buckets outdoors', 'Store rainwater in open tyres', 'Ignore clogged drains'], correctIndex: 0, explanation: 'Eliminating stagnant water removes mosquito breeding sites cleanly.' },
  { id: 'qz-h4', category: 'Personal Hygiene', question: 'When should a toothbrush generally be replaced?', options: ['Every 3–4 months or sooner if bristles fray or after an illness', 'Every 5 years', 'Never', 'Once a decade'], correctIndex: 0, explanation: 'Worn bristles clean less effectively and can harbor bacteria.' },
  { id: 'qz-h5', category: 'Personal Hygiene', question: 'What is the recommended minimum temperature/practice for safe drinking water if purity is uncertain?', options: ['Bring water to a rolling boil for at least 1 minute or use a certified filter, then store covered', 'Add sugar to hide taste', 'Leave it in direct dust', 'Use cold tap water directly without checking'], correctIndex: 0, explanation: 'Boiling or certified filtration neutralizes harmful waterborne pathogens.' },
  { id: 'qz-h6', category: 'Personal Hygiene', question: 'Why should kitchen cutting boards and dishcloths be washed and dried thoroughly?', options: ['Damp unwashed cloths and boards multiply harmful foodborne bacteria rapidly', 'They look brighter', 'It makes vegetables sweeter', 'Bacteria cannot live on cloths'], correctIndex: 0, explanation: 'Clean, sun-dried or well-washed kitchen cloths prevent cross-contamination.' },
  { id: 'qz-h7', category: 'Personal Hygiene', question: 'Why is keeping fingernails trimmed and clean important for children and adults?', options: ['Dirt and microbes collect easily under long nails and transfer to food', 'It makes fingers shorter', 'It replaces soap', 'Nails never carry germs'], correctIndex: 0, explanation: 'Short, scrubbed fingernails reduce fecal-oral and foodborne germ transmission.' },
  { id: 'qz-h8', category: 'Personal Hygiene', question: 'How often should sanitary pads or menstrual hygiene products typically be changed?', options: ['Every 4–6 hours (or sooner if needed) to prevent irritation and infection', 'Once every two days', 'Only once per cycle', 'Never during school hours'], correctIndex: 0, explanation: 'Regular changing with clean handwashing before and after protects comfort and health.' },
  { id: 'qz-h9', category: 'Personal Hygiene', question: 'What is a key rule for storing leftover cooked food safely?', options: ['Cool promptly, cover cleanly, refrigerate within 2 hours, and reheat thoroughly before eating', 'Leave uncovered on the stove for 2 days', 'Mix fresh hot food into spoiled leftovers', 'Skip washing containers'], correctIndex: 0, explanation: 'Prompt cooling and covered refrigeration keep food out of the bacterial danger zone.' },
  { id: 'qz-h10', category: 'Personal Hygiene', question: 'Daily bathing and wearing clean, breathable cotton clothes in warm weather helps prevent:', options: ['Fungal skin infections, sweat rashes, and body odour', 'Improved circulation', 'Good sleep', 'Hydration'], correctIndex: 0, explanation: 'Clean dry skin and breathable fabrics reduce fungal and bacterial skin irritation.' },

  // Healthy Lifestyle (10)
  { id: 'qz-l1', category: 'Healthy Lifestyle', question: 'Which routine best aligns your body’s circadian rhythm for deep sleep?', options: ['Waking and sleeping at consistent times with morning daylight exposure', 'Sleeping at 3 AM some days and 9 PM other days', 'Drinking caffeine right before bed', 'Bright screens in a dark room'], correctIndex: 0, explanation: 'Consistent sleep/wake anchors and morning light synchronize natural melatonin rhythms.' },
  { id: 'qz-l2', category: 'Healthy Lifestyle', question: 'What is a healthy strategy when feeling overwhelmed by academic or family stress?', options: ['Slow diaphragmatic breathing, a short walk, talking with a trusted person, and prioritizing tasks', 'Skipping sleep for 48 hours', 'Using tobacco or alcohol', 'Bottling everything silently'], correctIndex: 0, explanation: 'Active coping—breathing, movement, and social support—lowers cortisol effectively.' },
  { id: 'qz-l3', category: 'Healthy Lifestyle', question: 'How does excessive late-night smartphone screen time affect teenagers and adults?', options: ['Delays sleep onset, reduces deep sleep, and increases next-day fatigue', 'Doubles melatonin immediately', 'Improves posture automatically', 'Replaces outdoor play'], correctIndex: 0, explanation: 'Bright screens and stimulating feeds suppress melatonin and fragment restorative sleep.' },
  { id: 'qz-l4', category: 'Healthy Lifestyle', question: 'Why are regular preventive health check-ups valuable even when feeling fine?', options: ['Early detection of blood pressure, blood sugar, or anemia makes care simple and effective', 'They are only needed in emergencies', 'They replace healthy eating', 'Check-ups are only for people over 80'], correctIndex: 0, explanation: 'Silent risks like hypertension and iron-deficiency anemia are easiest to manage when caught early.' },
  { id: 'qz-l5', category: 'Healthy Lifestyle', question: 'Which daily habit supports healthy posture for students studying on laptops?', options: ['Screen near eye level, feet supported, shoulders relaxed, and standing stretch breaks every hour', 'Hunching forward on a soft bed for 4 hours', 'Twisting the neck sideways', 'Never moving during study'], correctIndex: 0, explanation: 'Ergonomic setup plus hourly movement prevents neck and lower-back strain.' },
  { id: 'qz-l6', category: 'Healthy Lifestyle', question: 'How do strong family and community relationships influence physical health?', options: ['Supportive social connection lowers stress and improves healthy habit adherence', 'Social isolation improves immunity', 'Community programs have no effect on health', 'Only medicine affects longevity'], correctIndex: 0, explanation: 'Shared meals, walking groups, and supportive communities measurably boost lifelong wellbeing.' },
  { id: 'qz-l7', category: 'Healthy Lifestyle', question: 'Why is quitting tobacco beneficial at ANY age?', options: ['Circulation, lung function, and heart risk begin improving within weeks to months of quitting', 'Quitting only helps under age 20', 'There are no benefits after 5 years', 'Smokeless tobacco is safe'], correctIndex: 0, explanation: 'The human body starts healing cardiovascular and respiratory tissues shortly after stopping tobacco.' },
  { id: 'qz-l8', category: 'Healthy Lifestyle', question: 'What is the most effective way to make a new healthy habit stick for 21+ days?', options: ['Start small, anchor it to an existing daily routine, and track daily streaks', 'Change 15 extreme habits overnight', 'Rely on guilt alone', 'Wait for perfect motivation'], correctIndex: 0, explanation: 'Small, repeatable habit cues paired with gentle tracking create lasting behavioral change.' },
  { id: 'qz-l9', category: 'Healthy Lifestyle', question: 'Spending 15–20 minutes outdoors in natural greenery regularly is linked to:', options: ['Lower stress levels, better mood, and improved attention', 'Higher eye strain', 'Poorer immunity', 'Less oxygen'], correctIndex: 0, explanation: 'Natural daylight and green spaces restore cognitive focus and lower stress hormones.' },
  { id: 'qz-l10', category: 'Healthy Lifestyle', question: 'What does HealthyLife’s tagline "Eat Healthy • Stay Active • Live Better" emphasize?', options: ['Balanced nutrition, daily movement, hygiene, and mindful habits work together for community wellbeing', 'Extreme crash dieting', 'Buying expensive supplements', 'Avoiding all traditional Indian foods'], correctIndex: 0, explanation: 'Sustainable community health combines balanced everyday food, movement, hygiene, and lifestyle care.' },
];

export const SURVEY_CATEGORY_META: Record<SurveyCategory, { label: string; short: string }> = {
  nutrition: { label: 'Nutrition Awareness', short: 'Nutrition' },
  foodHabits: { label: 'Healthy Food Habits', short: 'Food Habits' },
  yoga: { label: 'Yoga Awareness', short: 'Yoga' },
  exercise: { label: 'Exercise Awareness', short: 'Exercise' },
  hygiene: { label: 'Personal Hygiene', short: 'Hygiene' },
  lifestyle: { label: 'Healthy Lifestyle', short: 'Lifestyle' },
};
