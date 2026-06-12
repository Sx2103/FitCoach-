import { Allergen, DietPreference, FoodCategory, MealItem, MealSlot } from "../types";

const DIET_ALLOWED: Record<DietPreference, FoodCategory[]> = {
  vegan: ["vegan"],
  vegetarian: ["vegan", "vegetarian"],
  eggetarian: ["vegan", "vegetarian", "egg"],
  pescatarian: ["vegan", "vegetarian", "egg", "fish"],
  non_vegetarian: ["vegan", "vegetarian", "egg", "fish", "meat"],
};

export function dietAllows(pref: DietPreference, cat: FoodCategory): boolean {
  return DIET_ALLOWED[pref].includes(cat);
}

function m(
  id: string,
  name: string,
  slot: MealSlot[],
  category: FoodCategory,
  allergens: Allergen[],
  kcal: number,
  p: number,
  c: number,
  f: number,
  servingDesc: string,
  cuisine: string,
  recipe: string[]
): MealItem {
  return {
    id,
    name,
    slot,
    category,
    allergens,
    kcalPerServing: kcal,
    proteinG: p,
    carbsG: c,
    fatG: f,
    servingDesc,
    cuisine,
    recipe,
    ytQuery: `${name} recipe how to make`,
  };
}

const B: MealSlot[] = ["breakfast"];
const LD: MealSlot[] = ["lunch", "dinner"];
const S: MealSlot[] = ["snack1", "snack2", "snack3"];

export const MEALS: MealItem[] = [
  // ---------- BREAKFAST ----------
  m("oats-pb", "Peanut Butter Banana Oatmeal", B, "vegan", ["nuts", "gluten"], 420, 14, 62, 14, "80g oats + 1 banana + 1 tbsp peanut butter", "Global", [
    "Cook 80g rolled oats with 300ml water or plant milk for 4–5 min.",
    "Stir in 1 tbsp peanut butter and a pinch of cinnamon.",
    "Top with sliced banana and a drizzle of maple syrup (optional).",
  ]),
  m("greek-parfait", "Greek Yogurt Berry Parfait", B, "vegetarian", ["dairy"], 320, 24, 38, 8, "200g Greek yogurt + 100g berries + 30g granola", "Mediterranean", [
    "Layer 200g Greek yogurt in a glass or bowl.",
    "Add 100g mixed berries and 30g granola in layers.",
    "Finish with a drizzle of honey.",
  ]),
  m("veg-omelette", "3-Egg Vegetable Omelette with Toast", B, "egg", ["eggs", "gluten"], 410, 26, 28, 21, "3 eggs + veggies + 1 slice whole-grain toast", "Continental", [
    "Whisk 3 eggs with salt and pepper.",
    "Sauté chopped onion, tomato, spinach and bell pepper for 2 min.",
    "Pour eggs over veggies, cook 2–3 min per side.",
    "Serve with 1 slice of toasted whole-grain bread.",
  ]),
  m("poha", "Vegetable Poha with Peanuts", B, "vegan", ["nuts"], 350, 9, 58, 10, "1.5 cups cooked poha", "Indian", [
    "Rinse 80g flattened rice (poha) and drain.",
    "Temper mustard seeds, curry leaves, turmeric and peanuts in 1 tsp oil.",
    "Add onion, peas and the poha; steam 3–4 min.",
    "Finish with lemon juice and coriander.",
  ]),
  m("tofu-scramble", "Tofu Scramble with Whole-Grain Toast", B, "vegan", ["soy", "gluten"], 380, 25, 32, 16, "200g firm tofu + 1 slice toast", "Global", [
    "Crumble 200g firm tofu into a hot pan with 1 tsp olive oil.",
    "Season with turmeric, garlic powder, salt and nutritional yeast.",
    "Add spinach and cherry tomatoes; cook 4–5 min.",
    "Serve over toasted whole-grain bread.",
  ]),
  m("besan-chilla", "Besan Chilla with Mint Chutney", B, "vegan", [], 330, 14, 44, 11, "3 medium chillas", "Indian", [
    "Mix 100g chickpea flour with water, onion, tomato, green chilli and spices into a batter.",
    "Spread thin on a hot non-stick pan with a few drops of oil.",
    "Cook 2 min per side until golden. Serve with mint chutney.",
  ]),
  m("protein-smoothie", "Protein Berry Smoothie Bowl", B, "vegetarian", ["dairy"], 360, 30, 45, 7, "1 scoop whey + banana + berries + milk", "Global", [
    "Blend 1 scoop whey protein, 1 banana, 100g frozen berries and 200ml milk.",
    "Pour into a bowl and top with chia seeds and sliced fruit.",
  ]),
  m("avocado-egg-toast", "Avocado & Poached Egg Toast", B, "egg", ["eggs", "gluten"], 390, 18, 33, 21, "2 slices toast + 1/2 avocado + 2 eggs", "Continental", [
    "Toast 2 slices of whole-grain bread.",
    "Mash 1/2 avocado with lemon, salt and chilli flakes; spread on toast.",
    "Top each slice with a poached egg.",
  ]),
  m("idli-sambar", "Idli with Sambar", B, "vegan", [], 340, 12, 64, 4, "3 idlis + 1 cup sambar", "Indian", [
    "Steam 3 idlis from fermented rice-lentil batter (8–10 min).",
    "Simmer sambar with toor dal, tamarind, vegetables and sambar powder.",
    "Serve hot with coconut chutney (optional).",
  ]),
  m("overnight-oats", "Chocolate Chia Overnight Oats", B, "vegan", ["gluten"], 380, 13, 55, 12, "70g oats + chia + cocoa + plant milk", "Global", [
    "Mix 70g oats, 1 tbsp chia seeds, 1 tbsp cocoa and 250ml plant milk.",
    "Sweeten with maple syrup; refrigerate overnight.",
    "Top with banana slices before eating.",
  ]),
  m("paneer-paratha", "Paneer Stuffed Paratha with Curd", B, "vegetarian", ["dairy", "gluten"], 450, 20, 52, 18, "2 parathas + 100g curd", "Indian", [
    "Knead whole-wheat dough; stuff with spiced crumbled paneer (100g).",
    "Roll and cook on a tawa with minimal ghee until golden.",
    "Serve with 100g plain curd.",
  ]),
  m("smoked-salmon-bagel", "Smoked Salmon Bagel", B, "fish", ["gluten", "dairy"], 430, 28, 45, 14, "1 bagel + 80g smoked salmon + light cream cheese", "Continental", [
    "Halve and toast 1 whole-grain bagel.",
    "Spread 2 tbsp light cream cheese.",
    "Top with 80g smoked salmon, capers, red onion and dill.",
  ]),

  // ---------- LUNCH / DINNER ----------
  m("chicken-rice-bowl", "Grilled Chicken & Rice Bowl", LD, "meat", [], 520, 42, 55, 12, "150g chicken breast + 150g cooked rice + veggies", "Global", [
    "Marinate 150g chicken breast in yogurt-free spice mix (paprika, garlic, lemon).",
    "Grill or pan-sear 6–7 min per side until cooked through.",
    "Serve over 150g cooked rice with sautéed broccoli and carrots.",
  ]),
  m("dal-roti-sabzi", "Dal Tadka, Roti & Seasonal Sabzi", LD, "vegan", ["gluten"], 480, 20, 72, 12, "1 cup dal + 2 rotis + 1 cup sabzi", "Indian", [
    "Pressure-cook 1 cup toor dal with turmeric; temper with cumin, garlic and chilli.",
    "Stir-fry seasonal vegetables with basic spices.",
    "Serve with 2 whole-wheat rotis.",
  ]),
  m("salmon-quinoa", "Baked Salmon with Quinoa & Greens", LD, "fish", [], 540, 40, 42, 22, "150g salmon + 150g cooked quinoa + salad", "Continental", [
    "Season 150g salmon with lemon, garlic and herbs; bake at 200°C for 12–14 min.",
    "Cook 60g (dry) quinoa in stock.",
    "Plate with a large handful of dressed leafy greens.",
  ]),
  m("paneer-tikka-bowl", "Paneer Tikka Bowl with Brown Rice", LD, "vegetarian", ["dairy"], 530, 28, 55, 21, "150g paneer + 150g brown rice + peppers", "Indian", [
    "Marinate 150g paneer cubes in yogurt, tandoori masala and lemon for 20 min.",
    "Grill with bell peppers and onion until charred.",
    "Serve over 150g cooked brown rice with mint chutney.",
  ]),
  m("chickpea-buddha", "Chickpea Buddha Bowl with Tahini", LD, "vegan", [], 510, 19, 68, 18, "1 cup chickpeas + sweet potato + greens + tahini", "Mediterranean", [
    "Roast 1 cup cooked chickpeas and cubed sweet potato with paprika at 200°C for 25 min.",
    "Assemble over greens with cucumber and red cabbage.",
    "Drizzle with 1.5 tbsp lemon-tahini dressing.",
  ]),
  m("turkey-wrap", "Turkey & Hummus Whole-Wheat Wrap", LD, "meat", ["gluten"], 450, 32, 44, 15, "1 large wrap + 120g turkey + hummus + salad", "Continental", [
    "Spread 2 tbsp hummus on a large whole-wheat tortilla.",
    "Layer 120g sliced turkey breast, lettuce, tomato and cucumber.",
    "Roll tightly, halve and serve.",
  ]),
  m("rajma-chawal", "Rajma Chawal", LD, "vegan", [], 500, 18, 82, 9, "1 cup rajma curry + 180g cooked rice", "Indian", [
    "Pressure-cook soaked kidney beans until soft.",
    "Simmer in onion-tomato masala with garam masala for 15 min.",
    "Serve over 180g steamed rice with onion rings.",
  ]),
  m("shrimp-stirfry", "Garlic Shrimp Stir-Fry with Noodles", LD, "fish", ["shellfish", "gluten", "soy"], 490, 34, 58, 12, "150g shrimp + noodles + vegetables", "Asian", [
    "Sear 150g shrimp with garlic in 1 tsp sesame oil; set aside.",
    "Stir-fry broccoli, peppers and carrots; add cooked noodles.",
    "Toss with soy sauce, return shrimp, finish with spring onion.",
  ]),
  m("egg-fried-rice", "Veggie Egg Fried Rice", LD, "egg", ["eggs", "soy"], 470, 21, 64, 14, "2 eggs + 180g rice + mixed vegetables", "Asian", [
    "Scramble 2 eggs in a hot wok; set aside.",
    "Stir-fry peas, carrots and beans; add 180g cold cooked rice.",
    "Season with soy sauce and pepper; fold eggs back in.",
  ]),
  m("lentil-soup-bread", "Hearty Lentil Soup with Sourdough", LD, "vegan", ["gluten"], 430, 22, 64, 9, "Large bowl + 1 slice sourdough", "Mediterranean", [
    "Sauté onion, carrot, celery and garlic; add 1 cup red lentils.",
    "Add vegetable stock, cumin and tomatoes; simmer 25 min.",
    "Blend half for creaminess; serve with toasted sourdough.",
  ]),
  m("chicken-tikka-salad", "Chicken Tikka Salad", LD, "meat", ["dairy"], 420, 40, 18, 21, "150g chicken tikka + large salad + raita dressing", "Indian", [
    "Marinate 150g chicken in yogurt and tikka spices; grill until charred.",
    "Toss greens, cucumber, onion and tomato.",
    "Slice chicken on top; dress with whisked spiced yogurt.",
  ]),
  m("tofu-curry-rice", "Thai Tofu Green Curry with Rice", LD, "vegan", ["soy"], 520, 22, 62, 20, "200g tofu curry + 160g jasmine rice", "Asian", [
    "Simmer green curry paste in light coconut milk.",
    "Add 200g tofu cubes, bamboo shoots and green beans; cook 10 min.",
    "Serve with 160g steamed jasmine rice and basil.",
  ]),
  m("beef-burrito-bowl", "Lean Beef Burrito Bowl", LD, "meat", ["dairy"], 560, 38, 52, 21, "120g lean beef + rice + beans + salsa", "Mexican", [
    "Brown 120g lean ground beef with taco seasoning.",
    "Layer 140g rice, 1/2 cup black beans, beef, salsa and lettuce.",
    "Top with 2 tbsp Greek yogurt and coriander.",
  ]),
  m("palak-tofu", "Palak Tofu with Jeera Rice", LD, "vegan", ["soy"], 460, 24, 52, 16, "1.5 cups palak tofu + 150g jeera rice", "Indian", [
    "Blanch and blend 300g spinach into a smooth purée.",
    "Simmer with sautéed onion-tomato masala; add 180g tofu cubes.",
    "Serve with cumin-tempered rice.",
  ]),
  m("tuna-pasta", "Tuna & Tomato Whole-Wheat Pasta", LD, "fish", ["gluten"], 510, 35, 62, 12, "80g (dry) pasta + 1 can tuna + tomato sauce", "Italian", [
    "Cook 80g whole-wheat pasta al dente.",
    "Simmer garlic, chilli and canned tomatoes 8 min; fold in drained tuna.",
    "Toss with pasta, finish with parsley and lemon zest.",
  ]),
  m("veg-khichdi", "Vegetable Khichdi with Ghee", LD, "vegetarian", ["dairy"], 440, 16, 68, 12, "Large bowl + 1 tsp ghee", "Indian", [
    "Pressure-cook 50g rice + 50g moong dal with mixed vegetables and turmeric.",
    "Temper with cumin, ginger and 1 tsp ghee.",
    "Serve hot with pickle and papad (optional).",
  ]),
  m("greek-chicken-pita", "Greek Chicken Pita with Tzatziki", LD, "meat", ["gluten", "dairy"], 480, 36, 48, 16, "1 pita + 130g chicken + tzatziki + salad", "Mediterranean", [
    "Grill 130g chicken thigh with oregano, lemon and garlic.",
    "Warm a whole-wheat pita; spread 2 tbsp tzatziki.",
    "Fill with chicken, tomato, cucumber and red onion.",
  ]),
  m("soy-chunk-pulao", "Soya Chunk Pulao", LD, "vegan", ["soy"], 470, 28, 64, 10, "Large bowl (60g dry soya + 150g rice)", "Indian", [
    "Boil and squeeze 60g soya chunks.",
    "Sauté whole spices, onion and ginger-garlic; add chunks and 150g rice.",
    "Cook with stock until fluffy; garnish with mint.",
  ]),
  m("cottage-cheese-bowl", "Mediterranean Cottage Cheese Bowl", LD, "vegetarian", ["dairy"], 400, 30, 32, 16, "250g cottage cheese + olives + veg + pita chips", "Mediterranean", [
    "Spoon 250g cottage cheese into a bowl.",
    "Top with cherry tomatoes, cucumber, olives and za'atar.",
    "Drizzle olive oil; serve with a small handful of pita chips.",
  ]),
  m("fish-curry-rice", "Goan Fish Curry with Rice", LD, "fish", [], 520, 36, 58, 15, "150g fish curry + 160g rice", "Indian", [
    "Blend coconut, red chillies, tamarind and spices into a paste.",
    "Simmer paste with water 10 min; add 150g white fish pieces.",
    "Cook 6–8 min; serve with 160g steamed rice.",
  ]),

  // ---------- SNACKS ----------
  m("apple-pb", "Apple with Peanut Butter", S, "vegan", ["nuts"], 200, 5, 25, 10, "1 apple + 1 tbsp peanut butter", "Global", [
    "Slice 1 apple.",
    "Serve with 1 tbsp peanut butter for dipping.",
  ]),
  m("roasted-chana", "Roasted Chana & Spiced Nuts Mix", S, "vegan", ["nuts"], 180, 9, 18, 8, "40g mix", "Indian", [
    "Mix 25g roasted chickpeas with 15g roasted almonds.",
    "Toss with chaat masala.",
  ]),
  m("protein-shake", "Whey Protein Shake", S, "vegetarian", ["dairy"], 160, 25, 8, 3, "1 scoop whey + water/milk", "Global", [
    "Shake 1 scoop whey protein with 250ml cold water or milk.",
  ]),
  m("boiled-eggs", "2 Boiled Eggs with Pepper", S, "egg", ["eggs"], 155, 13, 1, 11, "2 large eggs", "Global", [
    "Boil eggs 9–10 min, cool in cold water, peel.",
    "Season with salt, pepper and chilli flakes.",
  ]),
  m("hummus-carrots", "Hummus with Carrot & Cucumber Sticks", S, "vegan", [], 170, 6, 18, 9, "3 tbsp hummus + veg sticks", "Mediterranean", [
    "Slice carrots and cucumber into sticks.",
    "Serve with 3 tbsp hummus.",
  ]),
  m("greek-yogurt-honey", "Greek Yogurt with Honey & Walnuts", S, "vegetarian", ["dairy", "nuts"], 220, 16, 20, 9, "170g Greek yogurt + honey + 5 walnuts", "Mediterranean", [
    "Top 170g Greek yogurt with 1 tsp honey and 5 walnut halves.",
  ]),
  m("banana-almonds", "Banana & 10 Almonds", S, "vegan", ["nuts"], 175, 4, 28, 6, "1 banana + 10 almonds", "Global", [
    "Pair 1 medium banana with 10 raw almonds.",
  ]),
  m("sprout-chaat", "Moong Sprout Chaat", S, "vegan", [], 150, 10, 24, 2, "1 cup sprouts + onion + tomato + lemon", "Indian", [
    "Toss 1 cup boiled moong sprouts with chopped onion, tomato and coriander.",
    "Season with chaat masala and lemon juice.",
  ]),
  m("cottage-cheese-fruit", "Cottage Cheese with Pineapple", S, "vegetarian", ["dairy"], 190, 20, 18, 4, "150g cottage cheese + 80g pineapple", "Global", [
    "Top 150g cottage cheese with diced pineapple.",
  ]),
  m("trail-bar", "Homemade Oat-Date Energy Bar", S, "vegan", ["nuts", "gluten"], 210, 6, 30, 9, "1 bar (45g)", "Global", [
    "Blend 10 dates, 80g oats, 30g almonds and a pinch of salt.",
    "Press into a tray, chill 2 hours, slice into bars.",
  ]),
  m("edamame", "Steamed Edamame with Sea Salt", S, "vegan", ["soy"], 140, 12, 11, 5, "1 cup in pods", "Asian", [
    "Steam edamame pods 5 min; toss with flaky salt.",
  ]),
  m("tuna-crackers", "Tuna on Whole-Grain Crackers", S, "fish", ["gluten"], 200, 18, 16, 7, "1/2 can tuna + 4 crackers", "Global", [
    "Mix drained tuna with lemon, pepper and 1 tsp olive oil.",
    "Spoon over 4 whole-grain crackers.",
  ]),
];

export function mealSearchUrl(item: MealItem): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(item.ytQuery)}`;
}

export function recipeSearchUrl(item: MealItem): string {
  return (
    item.recipeUrl ??
    `https://www.allrecipes.com/search?q=${encodeURIComponent(item.name)}`
  );
}
