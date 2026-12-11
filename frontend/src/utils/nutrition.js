export const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export function scaleNutrient(perServingValue, quantity, servingSize) {
  const value = Number(perServingValue) || 0;
  const qty = Number(quantity) || 0;
  const baseServing = Number(servingSize) > 0 ? Number(servingSize) : 1;
  return (value * qty) / baseServing;
}

export function roundMetric(value, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round((Number(value) || 0) * factor) / factor;
}

export function calculateFoodForQuantity(food, quantity) {
  if (!food) {
    return {
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0,
      sugar: 0,
      saturatedFat: 0,
      cholesterol: 0,
      sodium: 0,
      potassium: 0,
      vitaminC: 0,
      calcium: 0,
      iron: 0,
    };
  }
  const s = food.servingSize;
  return {
    calories: scaleNutrient(food.calories, quantity, s),
    protein: scaleNutrient(food.protein, quantity, s),
    carbs: scaleNutrient(food.carbs, quantity, s),
    fats: scaleNutrient(food.fats, quantity, s),
    fiber: scaleNutrient(food.fiber, quantity, s),
    sugar: scaleNutrient(food.sugar, quantity, s),
    saturatedFat: scaleNutrient(food.saturatedFat, quantity, s),
    cholesterol: scaleNutrient(food.cholesterol, quantity, s),
    sodium: scaleNutrient(food.sodium, quantity, s),
    potassium: scaleNutrient(food.potassium, quantity, s),
    vitaminC: scaleNutrient(food.vitaminC, quantity, s),
    calcium: scaleNutrient(food.calcium, quantity, s),
    iron: scaleNutrient(food.iron, quantity, s),
  };
}

export function summarizeTracks(tracks = []) {
  const byMeal = {
    Breakfast: [],
    Lunch: [],
    Dinner: [],
    Snacks: [],
  };

  const mealCalories = {
    Breakfast: 0,
    Lunch: 0,
    Dinner: 0,
    Snacks: 0,
  };

  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    fiber: 0,
    sugar: 0,
  };

  for (const track of tracks) {
    const food = track.foodId && typeof track.foodId === 'object' ? track.foodId : null;
    if (!food) continue;

    const meal = MEAL_TYPES.includes(track.mealType) ? track.mealType : 'Snacks';
    const scaled = calculateFoodForQuantity(food, track.quantity);

    byMeal[meal].push({
      ...track,
      food,
      scaled,
    });

    mealCalories[meal] += scaled.calories;
    totals.calories += scaled.calories;
    totals.protein += scaled.protein;
    totals.carbs += scaled.carbs;
    totals.fats += scaled.fats;
    totals.fiber += scaled.fiber;
    totals.sugar += scaled.sugar;
  }

  return {
    byMeal,
    mealCalories,
    totals,
  };
}

export function calculateBMI(weightKg, heightCm) {
  const weight = Number(weightKg);
  const rawHeight = Number(heightCm);
  if (!Number.isFinite(weight) || !Number.isFinite(rawHeight) || weight <= 0 || rawHeight <= 0) {
    return null;
  }

  // User height is stored in cm (e.g., 172), though values < 3 are treated as metres safely.
  const heightMeters = rawHeight > 3 ? rawHeight / 100 : rawHeight;
  const bmi = weight / (heightMeters * heightMeters);
  const rounded = Math.round(bmi * 10) / 10;

  let category = 'Normal weight';
  let tone = 'normal';
  if (rounded < 18.5) {
    category = 'Underweight';
    tone = 'underweight';
  } else if (rounded >= 18.5 && rounded < 25) {
    category = 'Normal weight';
    tone = 'normal';
  } else if (rounded >= 25 && rounded < 30) {
    category = 'Overweight';
    tone = 'overweight';
  } else {
    category = 'Obesity';
    tone = 'obesity';
  }

  // Clamp visual gauge position between BMI 14 and 38
  const clamped = Math.min(38, Math.max(14, rounded));
  const positionPct = ((clamped - 14) / (38 - 14)) * 100;

  return {
    value: rounded,
    category,
    tone,
    positionPct,
    heightMeters: Math.round(heightMeters * 100) / 100,
  };
}

export function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftIsoDate(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function formatJournalDate(isoDate) {
  const today = getTodayIsoDate();
  const yesterday = shiftIsoDate(today, -1);
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const formatted = dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (isoDate === today) return { label: 'Today', full: formatted };
  if (isoDate === yesterday) return { label: 'Yesterday', full: formatted };
  return { label: dt.toLocaleDateString('en-US', { weekday: 'long' }), full: formatted };
}

export function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function buildImageUrl(url, width = 600) {
  if (!url) return '';
  if (url.includes('images.unsplash.com') && !url.includes('?')) {
    return `${url}?auto=format&fit=crop&w=${width}&q=80`;
  }
  return url;
}
