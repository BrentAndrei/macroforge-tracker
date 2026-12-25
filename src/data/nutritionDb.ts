import type { NutritionEstimate } from '../types';

export interface FoodItemPer100g {
  id: string;
  name: string;
  aliases: string[];
  category:
    | 'Grains & Carbs'
    | 'Protein & Meat'
    | 'Eggs & Dairy'
    | 'Fruits & Veggies'
    | 'Fats & Sauces'
    | 'Filipino Dishes'
    | 'Supplements & Drinks';
  calories: number; // per 100g
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  unitGrams?: Record<string, number>; // e.g., { cup: 158, piece: 50 }
}

export const NUTRITION_DB: FoodItemPer100g[] = [
  // Grains & Carbs
  {
    id: 'white-rice-cooked',
    name: 'White Rice (cooked)',
    aliases: ['white rice', 'steamed rice', 'rice', 'kanin', 'jasmine rice', 'plain rice'],
    category: 'Grains & Carbs',
    calories: 130,
    protein: 2.7,
    carbs: 28.2,
    fat: 0.3,
    fiber: 0.4,
    unitGrams: { cup: 158, cups: 158, bowl: 220, serving: 150 },
  },
  {
    id: 'white-rice-raw',
    name: 'White Rice (uncooked/raw)',
    aliases: ['raw white rice', 'uncooked rice', 'dry rice', 'bigas'],
    category: 'Grains & Carbs',
    calories: 365,
    protein: 7.1,
    carbs: 80.0,
    fat: 0.7,
    fiber: 1.3,
    unitGrams: { cup: 185, cups: 185 },
  },
  {
    id: 'brown-rice-cooked',
    name: 'Brown Rice (cooked)',
    aliases: ['brown rice', 'red rice', 'whole grain rice'],
    category: 'Grains & Carbs',
    calories: 112,
    protein: 2.6,
    carbs: 23.5,
    fat: 0.9,
    fiber: 1.8,
    unitGrams: { cup: 195, cups: 195, bowl: 220 },
  },
  {
    id: 'garlic-fried-rice',
    name: 'Garlic Fried Rice (Sinangag)',
    aliases: ['sinangag', 'fried rice', 'garlic rice'],
    category: 'Filipino Dishes',
    calories: 174,
    protein: 3.1,
    carbs: 30.8,
    fat: 4.1,
    fiber: 0.6,
    unitGrams: { cup: 165, cups: 165 },
  },
  {
    id: 'oats-rolled',
    name: 'Rolled Oats (dry)',
    aliases: ['oats', 'oatmeal', 'rolled oats', 'quaker oats', 'instant oats'],
    category: 'Grains & Carbs',
    calories: 389,
    protein: 16.9,
    carbs: 66.3,
    fat: 6.9,
    fiber: 10.6,
    unitGrams: { cup: 80, cups: 80, scoop: 40, tbsp: 10 },
  },
  {
    id: 'sweet-potato-cooked',
    name: 'Sweet Potato / Kamote (boiled/baked)',
    aliases: ['sweet potato', 'kamote', 'camote', 'yam'],
    category: 'Grains & Carbs',
    calories: 86,
    protein: 1.6,
    carbs: 20.1,
    fat: 0.1,
    fiber: 3.0,
    unitGrams: { piece: 130, pcs: 130, medium: 130 },
  },
  {
    id: 'potato-boiled',
    name: 'White Potato (boiled/baked)',
    aliases: ['potato', 'patatas', 'baked potato', 'boiled potato'],
    category: 'Grains & Carbs',
    calories: 87,
    protein: 1.9,
    carbs: 20.1,
    fat: 0.1,
    fiber: 1.8,
    unitGrams: { piece: 150, pcs: 150, medium: 150 },
  },
  {
    id: 'pasta-cooked',
    name: 'Pasta / Spaghetti (cooked)',
    aliases: ['pasta', 'spaghetti', 'macaroni', 'penne', 'noodles'],
    category: 'Grains & Carbs',
    calories: 158,
    protein: 5.8,
    carbs: 30.9,
    fat: 0.9,
    fiber: 1.8,
    unitGrams: { cup: 140, cups: 140 },
  },
  {
    id: 'whole-wheat-bread',
    name: 'Whole Wheat Bread',
    aliases: ['wheat bread', 'whole wheat bread', 'brown bread', 'gardenia wheat'],
    category: 'Grains & Carbs',
    calories: 247,
    protein: 13.0,
    carbs: 41.3,
    fat: 3.4,
    fiber: 6.8,
    unitGrams: { slice: 32, slices: 32, piece: 32, pcs: 32 },
  },
  {
    id: 'white-bread',
    name: 'White Loaf Bread',
    aliases: ['white bread', 'bread', 'loaf bread', 'tasty bread', 'toast'],
    category: 'Grains & Carbs',
    calories: 265,
    protein: 9.0,
    carbs: 49.0,
    fat: 3.2,
    fiber: 2.7,
    unitGrams: { slice: 30, slices: 30, piece: 30, pcs: 30 },
  },
  {
    id: 'pandesal',
    name: 'Pandesal',
    aliases: ['pandesal', 'pan de sal'],
    category: 'Filipino Dishes',
    calories: 295,
    protein: 8.8,
    carbs: 54.0,
    fat: 4.8,
    fiber: 2.2,
    unitGrams: { piece: 35, pcs: 35, pc: 35 },
  },
  {
    id: 'quinoa-cooked',
    name: 'Quinoa (cooked)',
    aliases: ['quinoa'],
    category: 'Grains & Carbs',
    calories: 120,
    protein: 4.4,
    carbs: 21.3,
    fat: 1.9,
    fiber: 2.8,
    unitGrams: { cup: 185, cups: 185 },
  },
  {
    id: 'tortilla-flour',
    name: 'Flour Tortilla Wrap',
    aliases: ['tortilla', 'wrap', 'pita'],
    category: 'Grains & Carbs',
    calories: 312,
    protein: 8.2,
    carbs: 51.6,
    fat: 8.0,
    fiber: 2.5,
    unitGrams: { piece: 45, pcs: 45, wrap: 45 },
  },

  // Protein & Meat
  {
    id: 'chicken-breast-cooked',
    name: 'Chicken Breast (cooked, skinless)',
    aliases: ['chicken breast', 'grilled chicken', 'boiled chicken', 'air fried chicken', 'chicken fillet', 'chicken'],
    category: 'Protein & Meat',
    calories: 165,
    protein: 31.0,
    carbs: 0,
    fat: 3.6,
    fiber: 0,
    unitGrams: { piece: 170, pcs: 170, fillet: 170, breast: 170 },
  },
  {
    id: 'chicken-breast-raw',
    name: 'Chicken Breast (raw, skinless)',
    aliases: ['raw chicken breast', 'uncooked chicken breast'],
    category: 'Protein & Meat',
    calories: 120,
    protein: 22.5,
    carbs: 0,
    fat: 2.6,
    fiber: 0,
    unitGrams: { piece: 200, pcs: 200, breast: 200 },
  },
  {
    id: 'chicken-thigh-cooked',
    name: 'Chicken Thigh (cooked, skinless)',
    aliases: ['chicken thigh', 'chicken thighs', 'dark meat chicken', 'chicken leg'],
    category: 'Protein & Meat',
    calories: 195,
    protein: 25.0,
    carbs: 0,
    fat: 10.0,
    fiber: 0,
    unitGrams: { piece: 115, pcs: 115, thigh: 115 },
  },
  {
    id: 'chicken-thigh-raw',
    name: 'Chicken Thigh (raw, skinless)',
    aliases: ['raw chicken thigh'],
    category: 'Protein & Meat',
    calories: 145,
    protein: 19.6,
    carbs: 0,
    fat: 7.4,
    fiber: 0,
    unitGrams: { piece: 140, pcs: 140 },
  },
  {
    id: 'chicken-wings-cooked',
    name: 'Chicken Wings (cooked, skin-on)',
    aliases: ['chicken wings', 'wings', 'buffalo wings'],
    category: 'Protein & Meat',
    calories: 254,
    protein: 23.8,
    carbs: 0,
    fat: 17.0,
    fiber: 0,
    unitGrams: { piece: 38, pcs: 38, wing: 38 },
  },
  {
    id: 'ground-beef-lean',
    name: 'Lean Ground Beef (90/10, cooked)',
    aliases: ['ground beef', 'lean beef', 'beef mince', 'giniling', 'beef'],
    category: 'Protein & Meat',
    calories: 217,
    protein: 26.1,
    carbs: 0,
    fat: 11.8,
    fiber: 0,
  },
  {
    id: 'beef-sirloin',
    name: 'Beef Sirloin Steak (grilled)',
    aliases: ['steak', 'sirloin', 'beef steak', 'ribeye'],
    category: 'Protein & Meat',
    calories: 206,
    protein: 29.4,
    carbs: 0,
    fat: 9.0,
    fiber: 0,
  },
  {
    id: 'pork-loin',
    name: 'Pork Tenderloin / Loin (cooked, lean)',
    aliases: ['pork loin', 'pork tenderloin', 'lean pork', 'pork chop', 'pork'],
    category: 'Protein & Meat',
    calories: 195,
    protein: 27.3,
    carbs: 0,
    fat: 8.6,
    fiber: 0,
  },
  {
    id: 'pork-belly',
    name: 'Pork Belly / Liempo (grilled)',
    aliases: ['pork belly', 'liempo', 'samgyupsal', 'lechon kawali'],
    category: 'Protein & Meat',
    calories: 395,
    protein: 18.5,
    carbs: 0,
    fat: 35.0,
    fiber: 0,
  },
  {
    id: 'salmon-cooked',
    name: 'Salmon Fillet (cooked)',
    aliases: ['salmon', 'grilled salmon', 'baked salmon'],
    category: 'Protein & Meat',
    calories: 208,
    protein: 20.4,
    carbs: 0,
    fat: 13.4,
    fiber: 0,
    unitGrams: { fillet: 150, piece: 150 },
  },
  {
    id: 'tilapia-cooked',
    name: 'Tilapia (cooked)',
    aliases: ['tilapia', 'white fish', 'fish fillet'],
    category: 'Protein & Meat',
    calories: 128,
    protein: 26.2,
    carbs: 0,
    fat: 2.7,
    fiber: 0,
    unitGrams: { fillet: 120, piece: 120 },
  },
  {
    id: 'bangus-cooked',
    name: 'Bangus / Milkfish (grilled/pan-fried)',
    aliases: ['bangus', 'milkfish', 'daing na bangus'],
    category: 'Filipino Dishes',
    calories: 190,
    protein: 24.5,
    carbs: 0,
    fat: 9.8,
    fiber: 0,
    unitGrams: { piece: 150, pcs: 150 },
  },
  {
    id: 'tuna-water',
    name: 'Canned Tuna in Water (drained)',
    aliases: ['tuna', 'canned tuna', 'century tuna', 'tuna flakes'],
    category: 'Protein & Meat',
    calories: 116,
    protein: 25.5,
    carbs: 0,
    fat: 0.8,
    fiber: 0,
    unitGrams: { can: 130, cans: 130 },
  },
  {
    id: 'shrimp-cooked',
    name: 'Shrimp / Prawns (cooked)',
    aliases: ['shrimp', 'prawns', 'hipon'],
    category: 'Protein & Meat',
    calories: 99,
    protein: 24.0,
    carbs: 0.2,
    fat: 0.3,
    fiber: 0,
  },
  {
    id: 'tofu-firm',
    name: 'Firm Tofu (Tokwa)',
    aliases: ['tofu', 'tokwa', 'firm tofu'],
    category: 'Protein & Meat',
    calories: 144,
    protein: 15.8,
    carbs: 3.5,
    fat: 8.0,
    fiber: 2.3,
    unitGrams: { block: 150, piece: 75, pcs: 75 },
  },

  // Filipino Dishes
  {
    id: 'chicken-adobo',
    name: 'Chicken Adobo',
    aliases: ['chicken adobo', 'adobo', 'adobong manok'],
    category: 'Filipino Dishes',
    calories: 195,
    protein: 20.5,
    carbs: 4.2,
    fat: 10.6,
    fiber: 0.3,
    unitGrams: { serving: 180, cup: 200 },
  },
  {
    id: 'pork-sinigang',
    name: 'Pork Sinigang (with veggies & broth)',
    aliases: ['sinigang', 'pork sinigang', 'sinigang na baboy'],
    category: 'Filipino Dishes',
    calories: 118,
    protein: 9.8,
    carbs: 4.5,
    fat: 6.7,
    fiber: 1.4,
    unitGrams: { bowl: 300, cup: 240, serving: 280 },
  },
  {
    id: 'beef-tapa',
    name: 'Beef Tapa (pan-fried)',
    aliases: ['tapa', 'beef tapa', 'tapsilog'],
    category: 'Filipino Dishes',
    calories: 245,
    protein: 24.0,
    carbs: 5.5,
    fat: 14.0,
    fiber: 0,
    unitGrams: { serving: 120 },
  },
  {
    id: 'pork-tocino',
    name: 'Pork Tocino',
    aliases: ['tocino', 'pork tocino', 'tosilog'],
    category: 'Filipino Dishes',
    calories: 270,
    protein: 17.5,
    carbs: 15.0,
    fat: 15.5,
    fiber: 0,
    unitGrams: { serving: 100, piece: 50 },
  },
  {
    id: 'longganisa',
    name: 'Longganisa (Filipino Sausage)',
    aliases: ['longganisa', 'longanisa', 'longsilog'],
    category: 'Filipino Dishes',
    calories: 315,
    protein: 14.0,
    carbs: 12.5,
    fat: 23.0,
    fiber: 0,
    unitGrams: { piece: 45, pcs: 45 },
  },
  {
    id: 'chicken-inasal',
    name: 'Chicken Inasal (grilled quarter)',
    aliases: ['inasal', 'chicken inasal', 'mang inasal'],
    category: 'Filipino Dishes',
    calories: 205,
    protein: 26.0,
    carbs: 3.5,
    fat: 9.5,
    fiber: 0,
    unitGrams: { piece: 180, serving: 180 },
  },
  {
    id: 'pancit-canton',
    name: 'Pancit Canton (cooked)',
    aliases: ['pancit', 'pancit canton', 'canton'],
    category: 'Filipino Dishes',
    calories: 215,
    protein: 6.5,
    carbs: 29.0,
    fat: 8.2,
    fiber: 1.8,
    unitGrams: { pack: 145, cup: 160, serving: 150 },
  },

  // Eggs & Dairy
  {
    id: 'whole-egg',
    name: 'Whole Egg (boiled/poached)',
    aliases: ['egg', 'eggs', 'boiled egg', 'hard boiled egg', 'itlog', 'scrambled egg', 'fried egg'],
    category: 'Eggs & Dairy',
    calories: 143,
    protein: 12.6,
    carbs: 0.7,
    fat: 9.5,
    fiber: 0,
    unitGrams: { piece: 50, pcs: 50, pc: 50, egg: 50, eggs: 50, large: 50 },
  },
  {
    id: 'egg-whites',
    name: 'Egg Whites',
    aliases: ['egg white', 'egg whites', 'liquid egg whites'],
    category: 'Eggs & Dairy',
    calories: 52,
    protein: 10.9,
    carbs: 0.7,
    fat: 0.2,
    fiber: 0,
    unitGrams: { piece: 33, pcs: 33, cup: 243 },
  },
  {
    id: 'greek-yogurt',
    name: 'Greek Yogurt (plain, low-fat)',
    aliases: ['greek yogurt', 'yogurt'],
    category: 'Eggs & Dairy',
    calories: 73,
    protein: 10.0,
    carbs: 3.9,
    fat: 1.9,
    fiber: 0,
    unitGrams: { cup: 245, serving: 170, tbsp: 15 },
  },
  {
    id: 'whole-milk',
    name: 'Whole Milk (Fresh Milk)',
    aliases: ['milk', 'whole milk', 'fresh milk'],
    category: 'Eggs & Dairy',
    calories: 61,
    protein: 3.2,
    carbs: 4.8,
    fat: 3.3,
    fiber: 0,
    unitGrams: { cup: 244, ml: 1, glass: 250 },
  },
  {
    id: 'skim-milk',
    name: 'Non-Fat / Skim Milk',
    aliases: ['skim milk', 'nonfat milk', 'low fat milk'],
    category: 'Eggs & Dairy',
    calories: 35,
    protein: 3.4,
    carbs: 5.0,
    fat: 0.1,
    fiber: 0,
    unitGrams: { cup: 245, ml: 1, glass: 250 },
  },
  {
    id: 'cheddar-cheese',
    name: 'Cheddar Cheese',
    aliases: ['cheese', 'cheddar', 'cheese slice'],
    category: 'Eggs & Dairy',
    calories: 403,
    protein: 24.9,
    carbs: 1.3,
    fat: 33.1,
    fiber: 0,
    unitGrams: { slice: 22, slices: 22, tbsp: 10 },
  },
  {
    id: 'cottage-cheese',
    name: 'Cottage Cheese (low-fat)',
    aliases: ['cottage cheese'],
    category: 'Eggs & Dairy',
    calories: 82,
    protein: 11.1,
    carbs: 4.3,
    fat: 2.3,
    fiber: 0,
    unitGrams: { cup: 226 },
  },

  // Fruits & Veggies
  {
    id: 'banana',
    name: 'Banana (Lakatan / Cavendish)',
    aliases: ['banana', 'saging', 'lakatan', 'saba'],
    category: 'Fruits & Veggies',
    calories: 89,
    protein: 1.1,
    carbs: 22.8,
    fat: 0.3,
    fiber: 2.6,
    unitGrams: { piece: 118, pcs: 118, pc: 118, medium: 118 },
  },
  {
    id: 'apple',
    name: 'Apple',
    aliases: ['apple', 'mansanas'],
    category: 'Fruits & Veggies',
    calories: 52,
    protein: 0.3,
    carbs: 13.8,
    fat: 0.2,
    fiber: 2.4,
    unitGrams: { piece: 182, pcs: 182, medium: 182 },
  },
  {
    id: 'mango',
    name: 'Ripe Mango',
    aliases: ['mango', 'mangga'],
    category: 'Fruits & Veggies',
    calories: 60,
    protein: 0.8,
    carbs: 15.0,
    fat: 0.4,
    fiber: 1.6,
    unitGrams: { piece: 200, cup: 165 },
  },
  {
    id: 'avocado',
    name: 'Avocado',
    aliases: ['avocado'],
    category: 'Fruits & Veggies',
    calories: 160,
    protein: 2.0,
    carbs: 8.5,
    fat: 14.7,
    fiber: 6.7,
    unitGrams: { piece: 150, half: 75 },
  },
  {
    id: 'broccoli',
    name: 'Broccoli (steamed/raw)',
    aliases: ['broccoli'],
    category: 'Fruits & Veggies',
    calories: 34,
    protein: 2.8,
    carbs: 6.6,
    fat: 0.4,
    fiber: 2.6,
    unitGrams: { cup: 91, cups: 91 },
  },
  {
    id: 'spinach',
    name: 'Spinach / Kangkong',
    aliases: ['spinach', 'kangkong', 'greens', 'pechay'],
    category: 'Fruits & Veggies',
    calories: 23,
    protein: 2.9,
    carbs: 3.6,
    fat: 0.4,
    fiber: 2.2,
    unitGrams: { cup: 30, cups: 30 },
  },
  {
    id: 'mixed-veggies',
    name: 'Mixed Vegetables (carrots, peas, corn)',
    aliases: ['mixed vegetables', 'mixed veggies', 'veggies', 'vegetables'],
    category: 'Fruits & Veggies',
    calories: 65,
    protein: 2.9,
    carbs: 13.1,
    fat: 0.4,
    fiber: 4.0,
    unitGrams: { cup: 160 },
  },
  {
    id: 'cucumber',
    name: 'Cucumber',
    aliases: ['cucumber', 'pipino'],
    category: 'Fruits & Veggies',
    calories: 15,
    protein: 0.7,
    carbs: 3.6,
    fat: 0.1,
    fiber: 0.5,
    unitGrams: { piece: 200, cup: 104 },
  },
  {
    id: 'tomato',
    name: 'Tomato',
    aliases: ['tomato', 'tomatoes', 'kamatis'],
    category: 'Fruits & Veggies',
    calories: 18,
    protein: 0.9,
    carbs: 3.9,
    fat: 0.2,
    fiber: 1.2,
    unitGrams: { piece: 123, pcs: 123 },
  },
  {
    id: 'onion',
    name: 'Onion',
    aliases: ['onion', 'sibuyas'],
    category: 'Fruits & Veggies',
    calories: 40,
    protein: 1.1,
    carbs: 9.3,
    fat: 0.1,
    fiber: 1.7,
    unitGrams: { piece: 110, medium: 110 },
  },
  {
    id: 'garlic',
    name: 'Garlic',
    aliases: ['garlic', 'bawang'],
    category: 'Fruits & Veggies',
    calories: 149,
    protein: 6.4,
    carbs: 33.1,
    fat: 0.5,
    fiber: 2.1,
    unitGrams: { clove: 5, cloves: 5, tbsp: 9 },
  },
  {
    id: 'bell-pepper',
    name: 'Bell Pepper',
    aliases: ['bell pepper', 'capsicum', 'pepper'],
    category: 'Fruits & Veggies',
    calories: 31,
    protein: 1.0,
    carbs: 6.0,
    fat: 0.3,
    fiber: 2.1,
    unitGrams: { piece: 120 },
  },

  // Fats, Nuts & Sauces
  {
    id: 'olive-oil',
    name: 'Olive Oil',
    aliases: ['olive oil', 'cooking oil', 'vegetable oil', 'canola oil', 'oil'],
    category: 'Fats & Sauces',
    calories: 884,
    protein: 0,
    carbs: 0,
    fat: 100,
    fiber: 0,
    unitGrams: { tbsp: 13.5, tablespoon: 13.5, tsp: 4.5, teaspoon: 4.5 },
  },
  {
    id: 'butter',
    name: 'Butter',
    aliases: ['butter', 'salted butter', 'unsalted butter'],
    category: 'Fats & Sauces',
    calories: 717,
    protein: 0.9,
    carbs: 0.1,
    fat: 81.1,
    fiber: 0,
    unitGrams: { tbsp: 14, tsp: 5 },
  },
  {
    id: 'peanut-butter',
    name: 'Peanut Butter',
    aliases: ['peanut butter', 'pb'],
    category: 'Fats & Sauces',
    calories: 588,
    protein: 25.1,
    carbs: 20.0,
    fat: 50.4,
    fiber: 6.0,
    unitGrams: { tbsp: 16, tablespoon: 16, tsp: 5.5 },
  },
  {
    id: 'almonds',
    name: 'Almonds (roasted)',
    aliases: ['almonds', 'almond'],
    category: 'Fats & Sauces',
    calories: 579,
    protein: 21.2,
    carbs: 21.6,
    fat: 49.9,
    fiber: 12.5,
    unitGrams: { handful: 28, oz: 28, cup: 143 },
  },
  {
    id: 'peanuts',
    name: 'Roasted Peanuts',
    aliases: ['peanuts', 'mani'],
    category: 'Fats & Sauces',
    calories: 567,
    protein: 25.8,
    carbs: 16.1,
    fat: 49.2,
    fiber: 8.5,
    unitGrams: { handful: 28, oz: 28 },
  },
  {
    id: 'soy-sauce',
    name: 'Soy Sauce',
    aliases: ['soy sauce', 'toyo'],
    category: 'Fats & Sauces',
    calories: 53,
    protein: 8.1,
    carbs: 4.9,
    fat: 0.6,
    fiber: 0.8,
    unitGrams: { tbsp: 16, tsp: 5 },
  },
  {
    id: 'oyster-sauce',
    name: 'Oyster Sauce',
    aliases: ['oyster sauce'],
    category: 'Fats & Sauces',
    calories: 51,
    protein: 1.4,
    carbs: 11.0,
    fat: 0.2,
    fiber: 0.1,
    unitGrams: { tbsp: 18, tsp: 6 },
  },
  {
    id: 'honey',
    name: 'Honey',
    aliases: ['honey'],
    category: 'Fats & Sauces',
    calories: 304,
    protein: 0.3,
    carbs: 82.4,
    fat: 0,
    fiber: 0.2,
    unitGrams: { tbsp: 21, tsp: 7 },
  },
  {
    id: 'mayonnaise',
    name: 'Mayonnaise',
    aliases: ['mayo', 'mayonnaise'],
    category: 'Fats & Sauces',
    calories: 680,
    protein: 1.0,
    carbs: 0.6,
    fat: 75.0,
    fiber: 0,
    unitGrams: { tbsp: 14, tsp: 5 },
  },

  // Supplements & Drinks
  {
    id: 'whey-protein',
    name: 'Whey Protein Powder',
    aliases: ['whey', 'whey protein', 'protein shake', 'protein powder', 'whey isolate'],
    category: 'Supplements & Drinks',
    calories: 375,
    protein: 75.0,
    carbs: 9.4,
    fat: 3.8,
    fiber: 1.0,
    unitGrams: { scoop: 32, scoops: 32, serving: 32 },
  },
  {
    id: 'mass-gainer',
    name: 'Mass Gainer Powder',
    aliases: ['mass gainer', 'weight gainer'],
    category: 'Supplements & Drinks',
    calories: 380,
    protein: 16.0,
    carbs: 75.0,
    fat: 2.0,
    fiber: 2.0,
    unitGrams: { scoop: 125, scoops: 125, serving: 165 },
  },
  {
    id: 'soy-milk-unsweetened',
    name: 'Soy Milk (unsweetened)',
    aliases: ['soy milk', 'soymilk', 'taho'],
    category: 'Supplements & Drinks',
    calories: 33,
    protein: 3.3,
    carbs: 1.6,
    fat: 1.6,
    fiber: 0.6,
    unitGrams: { cup: 240, ml: 1, glass: 250 },
  },
  {
    id: 'black-coffee',
    name: 'Black Coffee (unsweetened)',
    aliases: ['coffee', 'black coffee', 'americano', 'espresso'],
    category: 'Supplements & Drinks',
    calories: 2,
    protein: 0.3,
    carbs: 0,
    fat: 0,
    fiber: 0,
    unitGrams: { cup: 240, mug: 250, ml: 1 },
  },
];

export interface CookingMethodMeta {
  id: string;
  label: string;
  oilFatPerServingG: number;
  oilCaloriesPerServing: number;
  description: string;
}

export const COOKING_METHODS: CookingMethodMeta[] = [
  {
    id: 'Air-Fried',
    label: 'Air-Fried',
    oilFatPerServingG: 1.5,
    oilCaloriesPerServing: 14,
    description: 'Crispy finish using light oil spray (~1.5g fat/serving)',
  },
  {
    id: 'Grilled',
    label: 'Grilled',
    oilFatPerServingG: 1.0,
    oilCaloriesPerServing: 9,
    description: 'High-heat sear with minimal fat (~1g fat/serving)',
  },
  {
    id: 'Baked / Roasted',
    label: 'Baked / Roasted',
    oilFatPerServingG: 2.0,
    oilCaloriesPerServing: 18,
    description: 'Oven-baked with light brushing (~2g fat/serving)',
  },
  {
    id: 'Steamed',
    label: 'Steamed',
    oilFatPerServingG: 0,
    oilCaloriesPerServing: 0,
    description: 'Zero added cooking oil — pure ingredient macros',
  },
  {
    id: 'Boiled / Poached',
    label: 'Boiled / Poached',
    oilFatPerServingG: 0,
    oilCaloriesPerServing: 0,
    description: 'Zero added cooking oil — lean & clean prep',
  },
  {
    id: 'Pan-Seared',
    label: 'Pan-Seared',
    oilFatPerServingG: 5.5,
    oilCaloriesPerServing: 50,
    description: 'Skillet cooked with oil/butter (~5.5g fat/serving)',
  },
  {
    id: 'Stir-Fried',
    label: 'Stir-Fried',
    oilFatPerServingG: 6.5,
    oilCaloriesPerServing: 58,
    description: 'Wok tossed with oil & aromatics (~6.5g fat/serving)',
  },
  {
    id: 'Deep-Fried',
    label: 'Deep-Fried',
    oilFatPerServingG: 14.0,
    oilCaloriesPerServing: 126,
    description: 'High oil absorption (~14g fat/serving added)',
  },
];

export const SPICE_BLEND_PRESETS: string[] = [
  'Garlic, Paprika & Black Pepper',
  'Cajun & Smoked Paprika',
  'Lemon Herb & Rosemary',
  'Soy-Garlic Adobo (Bay Leaf & Peppercorn)',
  'Honey Garlic & Chili Flakes',
  'Teriyaki Ginger & Sesame',
  'Cumin, Coriander & Turmeric Curry',
  'Peri-Peri Spicy Garlic',
  'Classic Sea Salt & Cracked Pepper',
];

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function scaleFoodItem(
  item: FoodItemPer100g,
  grams: number,
  quantityLabel?: string
): NutritionEstimate {
  const factor = grams / 100;
  return {
    name: item.name,
    grams: round1(grams),
    quantityLabel: quantityLabel || `${round1(grams)} g`,
    calories: Math.round(item.calories * factor),
    protein: round1(item.protein * factor),
    carbs: round1(item.carbs * factor),
    fat: round1(item.fat * factor),
    fiber: round1(item.fiber * factor),
    source: 'database',
  };
}

export interface ParsedQueryResult {
  primary: NutritionEstimate | null;
  alternatives: NutritionEstimate[];
  detectedGrams: number;
  detectedUnitLabel: string;
}

/**
 * Natural-language parser supporting queries like:
 * - "white rice 250 g"
 * - "250g white rice"
 * - "200g chicken breast"
 * - "3 eggs"
 * - "2 scoops whey"
 * - "1.5 cups brown rice"
 */
export function parseFoodQuery(rawInput: string): ParsedQueryResult {
  const input = rawInput.trim().toLowerCase();
  if (!input) {
    return {
      primary: null,
      alternatives: [],
      detectedGrams: 100,
      detectedUnitLabel: '100 g',
    };
  }

  let amount = 100;
  let unit = 'g';
  let hasExplicitAmount = false;
  let cleanedFood = input;

  // Match patterns like "250 g", "250g", "1.5 cups", "2 scoops", "3 eggs", "1 tbsp"
  const unitRegex =
    /(\d+(?:\.\d+)?)\s*(grams?|g|kg|oz|ml|cups?|tbsp|tablespoons?|tsp|teaspoons?|scoops?|slices?|pieces?|pcs?|pc|cans?|bowls?|servings?|fillets?|breasts?|thighs?|wings?|handfuls?|cloves?|packs?|wraps?|mugs?|glasses?)?\b/i;

  const matches = [...input.matchAll(new RegExp(unitRegex.source, 'gi'))];
  if (matches.length > 0) {
    const first = matches[0];
    const parsedNum = parseFloat(first[1]);
    const parsedUnit = (first[2] || '').toLowerCase();

    if (!Number.isNaN(parsedNum) && parsedNum > 0) {
      hasExplicitAmount = true;
      amount = parsedNum;
      unit = parsedUnit || 'piece';
      cleanedFood = input.replace(first[0], ' ').replace(/\s+/g, ' ').trim();
    }
  }

  // Score every food item in the database
  const tokens = cleanedFood.split(/\s+/).filter((t) => t.length > 1);
  const scored: { item: FoodItemPer100g; score: number }[] = [];

  for (const item of NUTRITION_DB) {
    const nameLower = item.name.toLowerCase();
    let score = 0;

    if (cleanedFood && (nameLower === cleanedFood || item.aliases.includes(cleanedFood))) {
      score += 100;
    } else if (
      cleanedFood &&
      (nameLower.includes(cleanedFood) ||
        item.aliases.some((a) => a.includes(cleanedFood) || cleanedFood.includes(a)))
    ) {
      score += 65;
    }

    for (const tok of tokens) {
      if (nameLower.includes(tok)) score += 20;
      if (item.aliases.some((a) => a.includes(tok))) score += 15;
    }

    // Prefer raw if user asked for raw/uncooked
    if (input.includes('raw') || input.includes('uncooked')) {
      if (nameLower.includes('raw') || nameLower.includes('uncooked')) score += 30;
    } else if (nameLower.includes('cooked')) {
      score += 5;
    }

    if (score > 0) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const computeGramsForItem = (item: FoodItemPer100g): { grams: number; label: string } => {
    if (!hasExplicitAmount) {
      return { grams: 100, label: '100 g' };
    }
    if (unit === 'g' || unit === 'gram' || unit === 'grams') {
      return { grams: amount, label: `${round1(amount)} g` };
    }
    if (unit === 'kg') {
      return { grams: amount * 1000, label: `${amount} kg (${Math.round(amount * 1000)} g)` };
    }
    if (unit === 'oz') {
      return { grams: amount * 28.35, label: `${amount} oz (${Math.round(amount * 28.35)} g)` };
    }
    if (unit === 'ml') {
      return { grams: amount, label: `${round1(amount)} ml` };
    }

    // Check item-specific units (cup, scoop, piece, slice, tbsp, etc.)
    const singularUnit = unit.endsWith('s') && unit !== 'pcs' ? unit.slice(0, -1) : unit;
    const perUnit =
      item.unitGrams?.[unit] ??
      item.unitGrams?.[singularUnit] ??
      (unit === 'piece' || unit === 'pcs' || unit === 'pc'
        ? item.unitGrams?.piece ?? item.unitGrams?.serving ?? 100
        : unit === 'cup' || unit === 'cups'
        ? 160
        : unit === 'tbsp' || unit === 'tablespoon' || unit === 'tablespoons'
        ? 15
        : unit === 'tsp' || unit === 'teaspoon' || unit === 'teaspoons'
        ? 5
        : unit === 'scoop' || unit === 'scoops'
        ? 32
        : 100);

    // If user typed just "white rice 250" (a big number with no unit), treat >= 15 as grams!
    if (unit === 'piece' && amount >= 15 && !input.includes('pc') && !input.includes('piece')) {
      return { grams: amount, label: `${round1(amount)} g` };
    }

    const totalG = amount * perUnit;
    const displayUnit = amount === 1 ? singularUnit : `${singularUnit}s`;
    return {
      grams: totalG,
      label: `${amount} ${displayUnit} (${Math.round(totalG)} g)`,
    };
  };

  if (scored.length === 0) {
    return {
      primary: null,
      alternatives: [],
      detectedGrams: hasExplicitAmount ? amount : 100,
      detectedUnitLabel: hasExplicitAmount ? `${amount} ${unit}` : '100 g',
    };
  }

  const results = scored.slice(0, 6).map(({ item }) => {
    const { grams, label } = computeGramsForItem(item);
    return scaleFoodItem(item, grams, label);
  });

  return {
    primary: results[0] || null,
    alternatives: results.slice(1),
    detectedGrams: results[0]?.grams ?? 100,
    detectedUnitLabel: results[0]?.quantityLabel ?? '100 g',
  };
}
