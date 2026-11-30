import type { Language, PageId } from '../types/healthylife';
import { HEALTHYLIFE_IMAGES } from './assets';

export interface PageMeta {
  id: PageId;
  path: string;
  number: string;
  label: { en: string; kn: string };
  shortLabel: { en: string; kn: string };
  description: string;
  keywords: string[];
}

export const PAGES: PageMeta[] = [
  { id: 'home', path: '/', number: '01', label: { en: 'Home', kn: 'ಮುಖಪುಟ' }, shortLabel: { en: 'Home', kn: 'ಮುಖಪುಟ' }, description: 'Visual community health awareness slideshow', keywords: ['home', 'slideshow', 'healthy food', 'balanced diet', 'awareness'] },
  { id: 'nutrition', path: '/nutrition', number: '02', label: { en: 'Nutrition Education', kn: 'ಪೌಷ್ಟಿಕಾಂಶ ಶಿಕ್ಷಣ' }, shortLabel: { en: 'Nutrition', kn: 'ಪೌಷ್ಟಿಕಾಂಶ' }, description: 'Balanced Indian plate, nutrients, vegetarian & age-wise diets', keywords: ['nutrition', 'balanced diet', 'protein', 'vitamins', 'minerals', 'fibre', 'carbohydrates', 'indian plate', 'ragi', 'children', 'seniors'] },
  { id: 'yoga', path: '/yoga', number: '03', label: { en: 'Yoga & Fitness', kn: 'ಯೋಗ ಮತ್ತು ಫಿಟ್‌ನೆಸ್' }, shortLabel: { en: 'Yoga', kn: 'ಯೋಗ' }, description: 'Surya Namaskar, beginner yoga poses, pranayama, workouts & timer', keywords: ['yoga', 'surya namaskar', 'tadasana', 'vrikshasana', 'bhujangasana', 'vajrasana', 'pranayama', 'meditation', 'walking', 'running', 'stretching', 'timer', 'challenges'] },
  { id: 'hygiene', path: '/hygiene', number: '04', label: { en: 'Hygiene & Lifestyle', kn: 'ಸ್ವಚ್ಛತೆ ಮತ್ತು ಜೀವನಶೈಲಿ' }, shortLabel: { en: 'Hygiene', kn: 'ಸ್ವಚ್ಛತೆ' }, description: 'Step-by-step handwashing, dental, food safety, sleep & stress care', keywords: ['hygiene', 'handwashing', 'dental', 'clean water', 'food safety', 'sanitation', 'menstrual', 'sleep', 'stress', 'screen time', 'tobacco'] },
  { id: 'pre-survey', path: '/pre-survey', number: '05', label: { en: 'Pre-Program Survey', kn: 'ಪೂರ್ವ-ಕಾರ್ಯಕ್ರಮ ಸಮೀಕ್ಷೆ' }, shortLabel: { en: 'Pre-Survey', kn: 'ಪೂರ್ವ ಸಮೀಕ್ಷೆ' }, description: 'Baseline awareness assessment & unique Participant ID generator', keywords: ['pre survey', 'baseline', 'participant id', 'assessment', 'awareness score'] },
  { id: 'post-survey', path: '/post-survey', number: '06', label: { en: 'Post-Program Survey', kn: 'ನಂತರದ ಸಮೀಕ್ಷೆ' }, shortLabel: { en: 'Post-Survey', kn: 'ನಂತರದ ಸಮೀಕ್ಷೆ' }, description: 'Post-program reassessment, before-and-after comparison & certificate', keywords: ['post survey', 'comparison', 'improvement', 'certificate', 'before after', 'habit adoption'] },
  { id: 'quiz', path: '/quiz', number: '07', label: { en: 'Health Quiz', kn: 'ಆರೋಗ್ಯ ರಸಪ್ರಶ್ನೆ' }, shortLabel: { en: 'Quiz', kn: 'ರಸಪ್ರಶ್ನೆ' }, description: 'Gamified multi-category health quiz with instant feedback & badges', keywords: ['quiz', 'trivia', 'badges', 'test', 'nutrition quiz', 'yoga quiz'] },
  { id: 'meal-planner', path: '/meal-planner', number: '08', label: { en: 'Healthy Meal Planner', kn: 'ಆರೋಗ್ಯಕರ ಆಹಾರ ಯೋಜನೆ' }, shortLabel: { en: 'Meals', kn: 'ಆಹಾರ ಯೋಜನೆ' }, description: 'Daily & weekly affordable Indian meal planner with recipes', keywords: ['meal planner', 'indian meals', 'idli', 'sambar', 'ragi', 'chapati', 'dal', 'recipes', 'breakfast', 'lunch', 'dinner', 'snacks'] },
  { id: 'wellness', path: '/wellness', number: '09', label: { en: 'Wellness Tracker', kn: 'ದೈನಂದಿನ ಆರೋಗ್ಯ ಟ್ರ್ಯಾಕರ್' }, shortLabel: { en: 'Tracker', kn: 'ಟ್ರ್ಯಾಕರ್' }, description: 'Daily water, exercise, sleep, yoga, fruit/veg & streak tracker', keywords: ['wellness', 'tracker', 'water', 'sleep', 'streak', 'habits', 'goals'] },
  { id: 'dashboard', path: '/dashboard', number: '10', label: { en: 'Community Dashboard', kn: 'ಸಮುದಾಯ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್' }, shortLabel: { en: 'Dashboard', kn: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್' }, description: 'Real impact charts, pre vs post improvement, CSV & Google Slides export', keywords: ['dashboard', 'statistics', 'analytics', 'charts', 'report', 'csv', 'google slides', 'google sheets', 'impact'] },
  { id: 'resources', path: '/resources', number: '11', label: { en: 'Health Resources', kn: 'ಆರೋಗ್ಯ ಸಂಪನ್ಮೂಲಗಳು' }, shortLabel: { en: 'Resources', kn: 'ಸಂಪನ್ಮೂಲ' }, description: 'Digital library of posters, guides, official links & Slides decks', keywords: ['resources', 'library', 'posters', 'pdf', 'videos', 'who', 'icmr', 'fssai', 'ayush', 'google slides'] },
  { id: 'admin', path: '/admin', number: '12', label: { en: 'Admin Panel', kn: 'ಆಡಳಿತ ಫಲಕ' }, shortLabel: { en: 'Admin', kn: 'ಆಡಳಿತ' }, description: 'Secure participant management, Google Sheets/Slides setup & exports', keywords: ['admin', 'login', 'participants', 'manage', 'apps script', 'google sheets', 'settings', 'export'] },
];

export function getPageByPath(pathname: string, hash = ''): PageId {
  // Check hash route first (used automatically on GitHub Pages / static subpaths)
  if (hash && hash.startsWith('#')) {
    const hashClean = hash.slice(1).split('?')[0].replace(/\/+$/, '') || '/';
    const normalizedHash = hashClean.startsWith('/') ? hashClean : `/${hashClean}`;
    const byHash = PAGES.find((p) => p.path === normalizedHash);
    if (byHash) return byHash.id;
  }

  const clean = pathname.split('?')[0].replace(/\/+$/, '') || '/';
  const direct = PAGES.find((p) => p.path === clean);
  if (direct) return direct.id;

  // Support GitHub Pages project subpaths like /<repo-name>/nutrition
  const segments = clean.split('/').filter(Boolean);
  if (segments.length > 0) {
    const lastSegment = `/${segments[segments.length - 1]}`;
    const bySegment = PAGES.find((p) => p.path !== '/' && p.path === lastSegment);
    if (bySegment) return bySegment.id;
  }

  return 'home';
}

export function shouldUseHashRouting(): boolean {
  if (typeof window === 'undefined') return false;
  const { hostname, protocol, pathname } = window.location;
  if (protocol === 'file:' || hostname.endsWith('.github.io')) return true;
  // Also use hash routing if deployed under an unknown repo subpath like /my-repo/
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean !== '/' && !PAGES.some((p) => p.path === clean)) {
    return true;
  }
  return false;
}

export function getPathByPage(id: PageId): string {
  return PAGES.find((p) => p.id === id)?.path ?? '/';
}

export interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  category: 'Page' | 'Nutrition' | 'Yoga & Fitness' | 'Meal & Recipe' | 'Resource' | 'Settings';
  targetPage: PageId;
  action?: 'open-settings';
}

export const GLOBAL_SEARCH_INDEX: SearchEntry[] = [
  ...PAGES.map((p) => ({
    id: `page-${p.id}`,
    title: `${p.number}. ${p.label.en}`,
    subtitle: p.description,
    category: 'Page' as const,
    targetPage: p.id,
  })),
  { id: 'nut-plate', title: 'Balanced Indian Food Plate', subtitle: '50% vegetables/fruits, 25% whole grains, 25% dal & proteins', category: 'Nutrition', targetPage: 'nutrition' },
  { id: 'nut-protein', title: 'Vegetarian & Non-Vegetarian Proteins', subtitle: 'Dal-rice pairing, sprouts, curd, eggs & coastal fish', category: 'Nutrition', targetPage: 'nutrition' },
  { id: 'nut-ragi', title: 'Affordable Nutritious Foods (Ragi & Millets)', subtitle: 'Calcium-rich finger millet, leafy greens & seasonal fruits', category: 'Nutrition', targetPage: 'nutrition' },
  { id: 'nut-age', title: 'Age-Wise Nutrition (Children, Adults & Seniors)', subtitle: 'Tailored daily nutritional guidance across life stages', category: 'Nutrition', targetPage: 'nutrition' },
  { id: 'yoga-surya', title: 'Surya Namaskar (Sun Salutation)', subtitle: '12-posture flowing morning yoga sequence with timer', category: 'Yoga & Fitness', targetPage: 'yoga' },
  { id: 'yoga-pranayama', title: 'Pranayama & Mindful Breathing', subtitle: 'Anulom Vilom and deep relaxation timer', category: 'Yoga & Fitness', targetPage: 'yoga' },
  { id: 'yoga-tadasana', title: 'Tadasana, Vrikshasana, Bhujangasana & Vajrasana', subtitle: 'Beginner posture guide with safety notes', category: 'Yoga & Fitness', targetPage: 'yoga' },
  { id: 'fit-walk', title: 'Brisk Walking & 21-Day Habit Challenge', subtitle: 'Daily step goals, warm-up, cool-down & community challenges', category: 'Yoga & Fitness', targetPage: 'yoga' },
  { id: 'hyg-wash', title: '6-Step Handwashing Tutorial', subtitle: 'Interactive 20-second soap & water hygiene guide', category: 'Resource', targetPage: 'hygiene' },
  { id: 'hyg-sleep', title: 'Sleep Awareness, Stress & Screen-Time Care', subtitle: '7–9 hour sleep routines and 20-20-20 digital hygiene', category: 'Resource', targetPage: 'hygiene' },
  { id: 'meal-idli', title: 'Steamed Idli & Vegetable Sambar', subtitle: 'South Indian fermented breakfast recipe (340 kcal)', category: 'Meal & Recipe', targetPage: 'meal-planner' },
  { id: 'meal-ragi', title: 'Ragi Malt / Finger Millet Porridge', subtitle: 'Affordable calcium-rich traditional breakfast', category: 'Meal & Recipe', targetPage: 'meal-planner' },
  { id: 'meal-thali', title: 'Balanced Indian Lunch Thali', subtitle: 'Rice, dal, sabzi, curd, chapati & fresh salad', category: 'Meal & Recipe', targetPage: 'meal-planner' },
  { id: 'meal-chana', title: 'Roasted Chana & Sprouts Evening Snack', subtitle: 'High-protein, low-cost traditional snack', category: 'Meal & Recipe', targetPage: 'meal-planner' },
  { id: 'res-slides', title: 'Google Slides Community Workshop Deck', subtitle: 'Create or preview HealthyLife educational slides', category: 'Resource', targetPage: 'resources' },
  { id: 'res-icmr', title: 'ICMR-NIN Dietary Guidelines for Indians', subtitle: 'Official Indian nutrition recommendations & posters', category: 'Resource', targetPage: 'resources' },
  { id: 'set-lang', title: 'Language Switch (English / ಕನ್ನಡ)', subtitle: 'Toggle bilingual English and Kannada interface', category: 'Settings', targetPage: 'home', action: 'open-settings' },
  { id: 'set-a11y', title: 'Accessibility Settings (Text Size, Contrast, Motion)', subtitle: 'Customize readability, dark mode, and reduced motion', category: 'Settings', targetPage: 'home', action: 'open-settings' },
  { id: 'set-sheets', title: 'Google Sheets & Slides Connection Status', subtitle: 'Connect Google Workspace account & view QR code', category: 'Settings', targetPage: 'home', action: 'open-settings' },
];

export interface HomeSlide {
  id: string;
  image: string;
  kicker: { en: string; kn: string };
  headline: { en: string; kn: string };
  message: { en: string; kn: string };
  habitCue: { en: string; kn: string };
  transitionStyle: 'zoom' | 'parallax' | 'fade';
}

export const HOME_SLIDES: HomeSlide[] = [
  {
    id: 'slide-balanced-diet',
    image: HEALTHYLIFE_IMAGES.balancedThali,
    kicker: { en: 'Balanced Indian Nutrition', kn: 'ಸಮತೋಲಿತ ಭಾರತೀಯ ಆಹಾರ' },
    headline: { en: 'Eat a balanced diet every day.', kn: 'ಪ್ರತಿದಿನ ಸಮತೋಲಿತ ಆಹಾರ ಸೇವಿಸಿ.' },
    message: {
      en: 'Fill half your plate with seasonal vegetables and fruits, pair whole grains or millets with protein-rich dal, and include fresh homemade curd.',
      kn: 'ನಿಮ್ಮ ತಟ್ಟೆಯ ಅರ್ಧ ಭಾಗವನ್ನು ತಾಜಾ ತರಕಾರಿ ಮತ್ತು ಹಣ್ಣುಗಳಿಂದ ತುಂಬಿಸಿ; ಧಾನ್ಯಗಳು, ಬೇಳೆಕಾಳು ಮತ್ತು ಮೊಸರನ್ನು ಸಮತೋಲನದಲ್ಲಿ ಸೇವಿಸಿ.',
    },
    habitCue: { en: 'Half Plate Produce · Whole Grains · Dal & Curd', kn: 'ಅರ್ಧ ತಟ್ಟೆ ತರಕಾರಿ · ಧಾನ್ಯಗಳು · ಬೇಳೆ ಮತ್ತು ಮೊಸರು' },
    transitionStyle: 'zoom',
  },
  {
    id: 'slide-fruits-hydration',
    image: HEALTHYLIFE_IMAGES.freshProduce,
    kicker: { en: 'Fruits, Vegetables & Hydration', kn: 'ಹಣ್ಣುಗಳು, ತರಕಾರಿಗಳು ಮತ್ತು ನೀರು' },
    headline: { en: 'Make fresh produce and clean water part of every day.', kn: 'ತಾಜಾ ಹಣ್ಣು, ತರಕಾರಿ ಮತ್ತು ಶುದ್ಧ ನೀರನ್ನು ದಿನಚರಿಯಾಗಿಸಿ.' },
    message: {
      en: 'Seasonal leafy greens, sprouted pulses, guava, and pomegranate nourish immunity, while regular sips of clean water sustain focus and digestion.',
      kn: 'ಹಸಿರು ಸೊಪ್ಪು, ಮೊಳಕೆ ಕಾಳು ಮತ್ತು ಕಾಲೋಚಿತ ಹಣ್ಣುಗಳು ರೋಗನಿರೋಧಕ ಶಕ್ತಿಯನ್ನು ಹೆಚ್ಚಿಸುತ್ತವೆ. ದಿನವಿಡೀ ಶುದ್ಧ ನೀರು ಕುಡಿಯಿರಿ.',
    },
    habitCue: { en: '5 Servings of Produce · 8 Glasses of Clean Water', kn: '೫ ಬಗೆಯ ಹಣ್ಣು-ತರಕಾರಿ · ೮ ಲೋಟ ಶುದ್ಧ ನೀರು' },
    transitionStyle: 'parallax',
  },
  {
    id: 'slide-yoga-active',
    image: HEALTHYLIFE_IMAGES.morningYoga,
    kicker: { en: 'Yoga, Meditation & Active Living', kn: 'ಯೋಗ, ಧ್ಯಾನ ಮತ್ತು ವ್ಯಾಯಾಮ' },
    headline: { en: 'Practice yoga and daily movement for body and mind.', kn: 'ದೇಹ ಮತ್ತು ಮನಸ್ಸಿನ ಆರೋಗ್ಯಕ್ಕೆ ಪ್ರತಿದಿನ ಯೋಗ ಮತ್ತು ವ್ಯಾಯಾಮ ಮಾಡಿ.' },
    message: {
      en: 'Thirty minutes of brisk walking, gentle Surya Namaskar, and mindful Pranayama unite every generation in strength, flexibility, and calm.',
      kn: 'ಪ್ರತಿದಿನ ೩೦ ನಿಮಿಷ ನಡಿಗೆ, ಸೂರ್ಯ ನಮಸ್ಕಾರ ಮತ್ತು ಪ್ರಾಣಾಯಾಮವು ಎಲ್ಲಾ ವಯಸ್ಸಿನವರಿಗೂ ಶಕ್ತಿ ಮತ್ತು ಶಾಂತಿಯನ್ನು ನೀಡುತ್ತದೆ.',
    },
    habitCue: { en: '30 Min Daily Movement · Breath & Mindfulness', kn: '೩೦ ನಿಮಿಷ ವ್ಯಾಯಾಮ · ಪ್ರಾಣಾಯಾಮ ಮತ್ತು ಧ್ಯಾನ' },
    transitionStyle: 'fade',
  },
  {
    id: 'slide-hygiene-sleep',
    image: HEALTHYLIFE_IMAGES.hygieneLifestyle,
    kicker: { en: 'Personal Hygiene & Restful Sleep', kn: 'ವೈಯಕ್ತಿಕ ಸ್ವಚ್ಛತೆ ಮತ್ತು ಉತ್ತಮ ನಿದ್ರೆ' },
    headline: { en: 'Keep hands clean, water safe, and sleep restorative.', kn: 'ಕೈಗಳನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಿ, ಶುದ್ಧ ನೀರು ಬಳಸಿ ಮತ್ತು ಚೆನ್ನಾಗಿ ನಿದ್ರಿಸಿ.' },
    message: {
      en: 'Twenty-second soap handwashing, clean surroundings, screen-free evenings, and 7–9 hours of restful sleep protect families year-round.',
      kn: '೨೦ ಸೆಕೆಂಡು ಸಾಬೂನಿನಿಂದ ಕೈ ತೊಳೆಯುವುದು, ಸ್ವಚ್ಛ ಪರಿಸರ ಮತ್ತು ೭–೯ ಗಂಟೆಗಳ ಶಾಂತ ನಿದ್ರೆ ಕುಟುಂಬವನ್ನು ರಕ್ಷಿಸುತ್ತದೆ.',
    },
    habitCue: { en: '20-Second Handwash · Clean Surroundings · 7–9h Sleep', kn: '೨೦ ಸೆಕೆಂಡು ಕೈ ತೊಳೆಯಿರಿ · ಸ್ವಚ್ಛತೆ · ಉತ್ತಮ ನಿದ್ರೆ' },
    transitionStyle: 'zoom',
  },
  {
    id: 'slide-traditional-breakfast',
    image: HEALTHYLIFE_IMAGES.southIndianBreakfast,
    kicker: { en: 'Wholesome Traditional Meals', kn: 'ಸಾಂಪ್ರದಾಯಿಕ ಪೌಷ್ಟಿಕ ಉಪಾಹಾರ' },
    headline: { en: 'Start every morning with nourishing home-cooked food.', kn: 'ಪ್ರತಿ ಮುಂಜಾನೆಯನ್ನು ಪೌಷ್ಟಿಕ ಮನೆ ಆಹಾರದಿಂದ ಪ್ರಾರಂಭಿಸಿ.' },
    message: {
      en: 'Steamed ragi and rice idlis, lentil sambar, and fresh seasonal fruit deliver affordable, sustained energy for students and working families.',
      kn: 'ರಾಗಿ ಇಡ್ಲಿ, ತರಕಾರಿ ಸಾಂಬಾರ್ ಮತ್ತು ತಾಜಾ ಹಣ್ಣುಗಳು ವಿದ್ಯಾರ್ಥಿಗಳು ಮತ್ತು ಕುಟುಂಬಗಳಿಗೆ ದಿನವಿಡೀ ಶಕ್ತಿ ನೀಡುತ್ತವೆ.',
    },
    habitCue: { en: 'Fermented Whole Foods · Low Oil · Affordable Nutrition', kn: 'ಮಿತ ಎಣ್ಣೆ · ಕೈಗೆಟಕುವ ಪೌಷ್ಟಿಕ ಆಹಾರ' },
    transitionStyle: 'parallax',
  },
  {
    id: 'slide-portion-awareness',
    image: HEALTHYLIFE_IMAGES.healthyIndianLunch,
    kicker: { en: 'Mindful Everyday Habits', kn: 'ಜಾಗೃತ ಆಹಾರ ಪದ್ಧತಿ' },
    headline: { en: 'Choose mindful portions and active routines together.', kn: 'ಸರಿಯಾದ ಪ್ರಮಾಣದ ಆಹಾರ ಮತ್ತು ಚುರುಕಾದ ಜೀವನಶೈಲಿ ಆರಿಸಿ.' },
    message: {
      en: 'Small daily choices—eating without screens, sharing balanced home meals, and staying tobacco-free—build resilient, healthier communities.',
      kn: 'ಮೊಬೈಲ್ ರಹಿತ ಊಟ, ಸಮತೋಲಿತ ಮನೆ ಆಹಾರ ಮತ್ತು ದುಶ್ಚಟಗಳಿಂದ ದೂರವಿರುವುದು ಆರೋಗ್ಯಕರ ಸಮಾಜವನ್ನು ನಿರ್ಮಿಸುತ್ತದೆ.',
    },
    habitCue: { en: 'Eat Healthy · Stay Active · Live Better', kn: 'ಆರೋಗ್ಯವಾಗಿ ತಿನ್ನಿ · ಚುರುಕಾಗಿರಿ · ಚೆನ್ನಾಗಿ ಬದುಕಿ' },
    transitionStyle: 'fade',
  },
];

export const UI_COPY: Record<
  Language,
  {
    tagline: string;
    searchPlaceholder: string;
    allModules: string;
    settings: string;
    notifications: string;
    more: string;
    readAloud: string;
    stopReading: string;
  }
> = {
  en: {
    tagline: 'Eat Healthy • Stay Active • Live Better',
    searchPlaceholder: 'Search pages, nutrition, yoga poses, recipes, resources, settings...',
    allModules: 'All 12 Modules',
    settings: 'Settings',
    notifications: 'Notifications',
    more: 'More',
    readAloud: 'Listen',
    stopReading: 'Stop Audio',
  },
  kn: {
    tagline: 'ಆರೋಗ್ಯವಾಗಿ ತಿನ್ನಿ • ಚುರುಕಾಗಿರಿ • ಚೆನ್ನಾಗಿ ಬದುಕಿ',
    searchPlaceholder: 'ಪುಟಗಳು, ಪೌಷ್ಟಿಕಾಂಶ, ಯೋಗ, ಪಾಕವಿಧಾನ, ಸಂಪನ್ಮೂಲ ಹುಡುಕಿ...',
    allModules: 'ಎಲ್ಲಾ ೧೨ ವಿಭಾಗಗಳು',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    notifications: 'ಸೂಚನೆಗಳು',
    more: 'ಇನ್ನಷ್ಟು',
    readAloud: 'ಆಲಿಸಿ',
    stopReading: 'ನಿಲ್ಲಿಸಿ',
  },
};

export interface HealthResourceItem {
  id: string;
  title: string;
  category:
    | 'Nutrition Guides'
    | 'Balanced Diet Posters'
    | 'Yoga Guides'
    | 'Exercise Guides'
    | 'Hygiene Posters'
    | 'Healthy Lifestyle Tips'
    | 'Educational Videos'
    | 'Government Health Resources'
    | 'Downloadable PDFs';
  source: string;
  format: 'Printable Guide' | 'Official Portal' | 'Video Lesson' | 'Slide Deck' | 'Poster';
  readMinutes: string;
  summary: string;
  externalUrl?: string;
  keyPoints: string[];
}

export const HEALTH_RESOURCES: HealthResourceItem[] = [
  {
    id: 'res-icmr-diet',
    title: 'ICMR-NIN Dietary Guidelines for Indians (My Plate for the Day)',
    category: 'Government Health Resources',
    source: 'ICMR – National Institute of Nutrition',
    format: 'Official Portal',
    readMinutes: 'Official Reference',
    summary: 'Evidence-based Indian balanced diet recommendations covering food groups, millets, salt/sugar limits, and life-stage nutrition.',
    externalUrl: 'https://www.nin.res.in/dietaryguidelines/index.html',
    keyPoints: [
      'Fill 50% of daily food volume with vegetables, greens, and seasonal fruits.',
      'Combine whole cereals/millets with pulses/dal for quality plant protein.',
      'Limit salt below 5g/day and avoid ultra-processed high-sugar packaged foods.',
    ],
  },
  {
    id: 'res-fssai-eatright',
    title: 'FSSAI Eat Right India — Safe & Nutritious Food Handbook',
    category: 'Government Health Resources',
    source: 'Food Safety and Standards Authority of India',
    format: 'Official Portal',
    readMinutes: 'Official Reference',
    summary: 'National public health resources on food safety at home, reading nutrition labels, fortifying diets, and reducing trans fats.',
    externalUrl: 'https://eatrightindia.gov.in/',
    keyPoints: [
      'Wash produce thoroughly under clean running water before cutting.',
      'Keep raw and cooked foods strictly separated during preparation.',
      'Choose fresh seasonal foods over reused deep-fried street snacks.',
    ],
  },
  {
    id: 'res-ayush-yoga',
    title: 'Ministry of AYUSH — Common Yoga Protocol',
    category: 'Yoga Guides',
    source: 'Ministry of AYUSH, Govt. of India',
    format: 'Official Portal',
    readMinutes: '45-Min Protocol',
    summary: 'Standardized beginner-friendly yoga sequence including loosening practices, Tadasana, Vrikshasana, Bhujangasana, Vajrasana, and Pranayama.',
    externalUrl: 'https://yoga.ayush.gov.in/',
    keyPoints: [
      'Begin with 5 minutes of gentle neck, shoulder, trunk, and knee loosening.',
      'Maintain steady, calm nasal breathing without straining joints.',
      'Conclude with Pranayama and 5 minutes of quiet relaxation.',
    ],
  },
  {
    id: 'res-who-activity',
    title: 'WHO Guidelines on Physical Activity & Sedentary Behaviour',
    category: 'Exercise Guides',
    source: 'World Health Organization',
    format: 'Official Portal',
    readMinutes: 'Global Standard',
    summary: 'Age-specific weekly movement benchmarks for children (60 min/day), adults (150–300 min/week), and older adults (balance & strength).',
    externalUrl: 'https://www.who.int/health-topics/physical-activity',
    keyPoints: [
      'Adults: 150–300 minutes of moderate aerobic activity plus 2 strength days weekly.',
      'Children & youth: 60 minutes of active play or sport daily.',
      'Break up prolonged sitting every hour with light standing or walking.',
    ],
  },
  {
    id: 'res-who-handwash',
    title: 'WHO 6-Step Hand Hygiene Awareness Poster',
    category: 'Hygiene Posters',
    source: 'World Health Organization / HealthyLife',
    format: 'Poster',
    readMinutes: 'Printable Poster',
    summary: 'Clean printable step-by-step soap and water handwashing poster designed for schools, college hostels, and household kitchens.',
    externalUrl: 'https://www.who.int/campaigns/world-hand-hygiene-day',
    keyPoints: [
      'Rub palms together, then interlacing fingers, backs of hands, thumbs, and fingertips.',
      'Scrub thoroughly with soap for at least 20 seconds before rinsing clean.',
      'Essential before meals, before cooking, after toilet use, and after travel.',
    ],
  },
  {
    id: 'res-plate-poster',
    title: 'HealthyLife Balanced Indian Plate Community Poster',
    category: 'Balanced Diet Posters',
    source: 'HealthyLife Community Project',
    format: 'Printable Guide',
    readMinutes: '1-Page Printable',
    summary: 'Bilingual-ready visual handout showing affordable Indian breakfast, lunch, snack, and dinner swaps for families and students.',
    keyPoints: [
      'Swap sugary biscuits with roasted chana, sprouts, or seasonal fruit.',
      'Include one calcium-rich millet (ragi) or curd serving every day.',
      'Keep meals colorful—green leafy, orange carrot/papaya, red beetroot/pomegranate.',
    ],
  },
  {
    id: 'res-nutrition-guide',
    title: 'Budget-Friendly Nutritious Indian Grocery Guide',
    category: 'Nutrition Guides',
    source: 'HealthyLife Editorial Team',
    format: 'Downloadable PDFs' === 'Downloadable PDFs' ? 'Printable Guide' : 'Printable Guide',
    readMinutes: '4 min read',
    summary: 'How families and hostel students can get maximum protein, iron, calcium, and fibre on a modest weekly budget.',
    keyPoints: [
      'Whole moong, chana, groundnuts, and ragi cost far less per gram of protein than packaged snacks.',
      'Local seasonal vegetables (spinach, drumstick leaves, carrots, pumpkin) pack peak micronutrients.',
      'Home-fermented curd and idli/dosa batter support gut health naturally.',
    ],
  },
  {
    id: 'res-sleep-stress',
    title: 'Student & Family Sleep, Stress & Screen-Time Toolkit',
    category: 'Healthy Lifestyle Tips',
    source: 'HealthyLife Wellness Desk',
    format: 'Printable Guide',
    readMinutes: '5 min read',
    summary: 'Practical daily checklist for 7–9 hour sleep hygiene, 20-20-20 eye care, box breathing, and staying tobacco-free.',
    keyPoints: [
      'Set a consistent wind-down alarm 45 minutes before bed with phones away.',
      'Follow the 20-20-20 visual break rule during study or office screen hours.',
      'Use 4-4-4-4 box breathing during exam or workplace stress spikes.',
    ],
  },
  {
    id: 'res-video-nutrition',
    title: 'Educational Video Guide: Building Your Balanced Thali & 20s Handwash',
    category: 'Educational Videos',
    source: 'WHO & Eat Right India Public Channels',
    format: 'Video Lesson',
    readMinutes: 'Official Video Hub',
    summary: 'Curated official public health video lessons from WHO and Eat Right India demonstrating safe kitchen habits and balanced plates.',
    externalUrl: 'https://www.who.int/health-topics/healthy-diet',
    keyPoints: [
      'Visual portion demonstrations for rice, roti, dal, vegetables, and healthy oils.',
      'Family-friendly visual walkthroughs suitable for school and community screenings.',
      'Use alongside the HealthyLife Google Slides Workshop Deck for live sessions.',
    ],
  },
  {
    id: 'res-pdf-report-kit',
    title: 'Downloadable Community Project Handbook & Google Apps Script Guide',
    category: 'Downloadable PDFs',
    source: 'HealthyLife Project Documentation',
    format: 'Printable Guide',
    readMinutes: 'Complete Kit',
    summary: 'Printable survey facilitation guide, 7-tab Google Sheets schema reference, and ethical participant privacy checklist for demonstrations.',
    keyPoints: [
      'Collect only minimal demographics and pair responses via unique Participant IDs.',
      'Exclude incomplete pre-only participants from paired before-and-after calculations.',
      'Export both Percentage-Point and Relative Improvement metrics for academic review.',
    ],
  },
];

export const COMMUNITY_CHALLENGES = [
  { id: 'ch-eat7', title: '7-Day Healthy Eating Challenge', duration: '7 Days', focus: 'Include 2 colorful vegetables & 1 whole fruit daily with zero sugary sodas.', target: 7 },
  { id: 'ch-hydro7', title: '7-Day Hydration Challenge', duration: '7 Days', focus: 'Drink at least 8 glasses of clean water every day for a full week.', target: 7 },
  { id: 'ch-habit21', title: '21-Day Healthy Habit Challenge', duration: '21 Days', focus: 'Combine 7+ hours sleep, screen-free meals, and 30 minutes of active movement.', target: 21 },
  { id: 'ch-yoga', title: 'Daily Morning Yoga Challenge', duration: '14 Days', focus: 'Practice 15 minutes of Surya Namaskar, beginner poses, and Pranayama.', target: 14 },
  { id: 'ch-walk', title: 'Community Walking Challenge', duration: '14 Days', focus: 'Walk briskly for 30 minutes (or 7,500+ steps) every day with family or peers.', target: 14 },
];
