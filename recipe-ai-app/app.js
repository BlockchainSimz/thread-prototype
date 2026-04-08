const cuisineProfiles = [
  {
    name: "Indian",
    region: "South Asia",
    keywords: ["curry", "turmeric", "cumin", "garam masala", "lentils", "ginger", "coriander", "chickpeas", "yogurt", "spinach"],
    baseScore: 12,
    flavorProfile: ["warm spice", "earthy depth", "fragrant aromatics", "creamy heat"],
    methods: ["toast the spices", "build an onion-tomato base", "simmer until rich"],
    staples: ["onion", "garlic", "ginger", "tomato", "rice"],
    titleStyle: "Masala Bowl",
    sauce: "spiced tomato gravy",
    tip: "Bloom dry spices in oil for 30 seconds to intensify aroma without burning them."
  },
  {
    name: "Mediterranean",
    region: "Southern Europe",
    keywords: ["olive oil", "tomato", "oregano", "lemon", "feta", "parsley", "basil", "chickpeas", "eggplant", "yogurt"],
    baseScore: 11,
    flavorProfile: ["bright citrus", "herby freshness", "savory depth", "clean finish"],
    methods: ["roast the vegetables", "finish with herbs and lemon", "balance with olive oil"],
    staples: ["olive oil", "garlic", "lemon", "tomato"],
    titleStyle: "Mediterranean Skillet",
    sauce: "herb and lemon pan sauce",
    tip: "Add lemon at the end of cooking to keep the flavor fresh and vivid."
  },
  {
    name: "Mexican",
    region: "North America",
    keywords: ["beans", "corn", "lime", "cilantro", "chili", "avocado", "tomato", "onion", "pepper", "chipotle"],
    baseScore: 10,
    flavorProfile: ["smoky heat", "zesty freshness", "deep savoriness", "toasted sweetness"],
    methods: ["char ingredients for depth", "layer chili and citrus", "finish with herbs"],
    staples: ["onion", "garlic", "tomato", "lime"],
    titleStyle: "Fiesta Plate",
    sauce: "smoky chili tomato sauce",
    tip: "A quick char on onions or peppers adds a fire-roasted note that makes the dish taste fuller."
  },
  {
    name: "Japanese",
    region: "East Asia",
    keywords: ["soy sauce", "miso", "sesame", "rice", "scallion", "tofu", "mushroom", "mirin", "ginger", "nori"],
    baseScore: 10,
    flavorProfile: ["umami richness", "clean savoriness", "gentle sweetness", "light nuttiness"],
    methods: ["build umami with soy and aromatics", "keep textures clean", "finish with sesame or scallion"],
    staples: ["soy sauce", "ginger", "rice", "scallion"],
    titleStyle: "Umami Rice Bowl",
    sauce: "savory soy glaze",
    tip: "Cook vegetables until just tender so the dish keeps its contrast and freshness."
  },
  {
    name: "Thai",
    region: "Southeast Asia",
    keywords: ["coconut milk", "lime", "basil", "chili", "fish sauce", "ginger", "garlic", "rice", "peanut", "coriander"],
    baseScore: 11,
    flavorProfile: ["sweet heat", "citrus lift", "creamy richness", "aromatic spice"],
    methods: ["build aromatics first", "simmer with coconut milk", "balance sweet, salty, sour, spicy"],
    staples: ["garlic", "ginger", "lime", "coconut milk", "rice"],
    titleStyle: "Coconut Curry",
    sauce: "silky coconut chili sauce",
    tip: "Thai-style dishes improve when you balance lime and salt only after the sauce has simmered."
  },
  {
    name: "West African",
    region: "West Africa",
    keywords: ["peanut", "tomato", "pepper", "onion", "ginger", "spinach", "rice", "plantain", "beans", "garlic"],
    baseScore: 9,
    flavorProfile: ["nutty body", "pepper warmth", "slow-cooked savoriness", "rich texture"],
    methods: ["cook onions until sweet", "blend or soften peppers", "simmer to a hearty finish"],
    staples: ["onion", "tomato", "pepper", "ginger", "rice"],
    titleStyle: "Groundnut Pot",
    sauce: "rich pepper-peanut stew base",
    tip: "Let the sauce reduce a little longer than you think; concentrated flavor is key to a hearty result."
  }
];

const form = document.getElementById("recipe-form");
const ingredientsField = document.getElementById("ingredients");
const emptyState = document.getElementById("empty-state");
const recipeOutput = document.getElementById("recipe-output");
const cuisineTag = document.getElementById("cuisine-tag");
const recipeTitle = document.getElementById("recipe-title");
const matchScore = document.getElementById("match-score");
const recipeDescription = document.getElementById("recipe-description");
const patternExplanation = document.getElementById("pattern-explanation");
const cookTime = document.getElementById("cook-time");
const ingredientList = document.getElementById("ingredient-list");
const stepList = document.getElementById("step-list");
const flavorList = document.getElementById("flavor-list");
const chefTip = document.getElementById("chef-tip");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const ingredients = ingredientsField.value
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (!ingredients.length) {
    ingredientsField.focus();
    return;
  }

  const mealType = document.getElementById("mealType").value;
  const skillLevel = document.getElementById("skillLevel").value;

  const recipe = generateRecipe(ingredients, mealType, skillLevel);
  renderRecipe(recipe);
});

function generateRecipe(ingredients, mealType, skillLevel) {
  const rankedProfiles = cuisineProfiles
    .map((profile) => {
      const matchedKeywords = profile.keywords.filter((keyword) =>
        ingredients.some((ingredient) => ingredient.includes(keyword) || keyword.includes(ingredient))
      );

      const stapleMatches = profile.staples.filter((keyword) =>
        ingredients.some((ingredient) => ingredient.includes(keyword) || keyword.includes(ingredient))
      );

      const score =
        profile.baseScore + matchedKeywords.length * 14 + stapleMatches.length * 8;

      return {
        ...profile,
        matchedKeywords,
        stapleMatches,
        score
      };
    })
    .sort((a, b) => b.score - a.score);

  const topProfile = rankedProfiles[0];
  const supportingProfile = rankedProfiles[1];
  const protein = detectProtein(ingredients);
  const vegetable = detectVegetable(ingredients);
  const carb = detectCarb(ingredients);
  const primaryIngredient = protein || vegetable || carb || ingredients[0];
  const skillTime = { easy: 25, medium: 40, advanced: 55 }[skillLevel];
  const mealLabel = mealType.charAt(0).toUpperCase() + mealType.slice(1);
  const recipeName = `${formatIngredient(primaryIngredient)} ${topProfile.titleStyle}`;
  const finalIngredients = buildIngredientList(ingredients, topProfile);
  const steps = buildSteps(finalIngredients, topProfile, mealType, skillLevel, primaryIngredient);
  const patternMatch = Math.min(98, topProfile.score);
  const fusionNote =
    supportingProfile && supportingProfile.score > topProfile.score - 8
      ? ` There is also a secondary ${supportingProfile.name} pattern, which suggests the ingredients can support a mild fusion twist.`
      : "";

  return {
    cuisineLabel: `${topProfile.name} pattern • ${topProfile.region}`,
    title: recipeName,
    matchScore: `${patternMatch}%`,
    description: `${mealLabel} recipe generated from your ingredient list using detected ${topProfile.name.toLowerCase()} flavor structures.${fusionNote}`,
    explanation: `The app detected ${topProfile.matchedKeywords.length} strong cuisine markers (${topProfile.matchedKeywords.join(", ") || "general pantry structure"}) and ${topProfile.stapleMatches.length} staple pairings. That pattern suggests a ${topProfile.name.toLowerCase()}-inspired approach built around ${topProfile.methods.join(", ")}.`,
    cookTime: `${skillTime}-${skillTime + 10} minutes`,
    ingredients: finalIngredients,
    steps,
    flavors: topProfile.flavorProfile,
    chefTip: topProfile.tip
  };
}

function buildIngredientList(ingredients, profile) {
  const pantryBoost = profile.staples.filter((item) => !ingredients.includes(item)).slice(0, 3);
  const allIngredients = [...ingredients, ...pantryBoost];

  return [...new Set(allIngredients)].map((item) => formatIngredient(item));
}

function buildSteps(ingredients, profile, mealType, skillLevel, primaryIngredient) {
  const timeCue =
    skillLevel === "easy"
      ? "Keep the steps simple and use one pan or pot where possible."
      : skillLevel === "medium"
        ? "Take time to layer the aromatics before adding the main ingredients."
        : "Use staged cooking to deepen flavor and improve texture.";

  return [
    `Prepare the ingredients by slicing, draining, or measuring everything needed for the ${formatIngredient(primaryIngredient)}-based ${mealType}. ${timeCue}`,
    `Start with ${profile.staples.slice(0, 3).map(formatIngredient).join(", ")} in a little oil and cook until fragrant.`,
    `Add the main ingredients: ${ingredients.slice(0, 5).join(", ")}. Stir well so the flavors absorb the ${profile.sauce}.`,
    `Use the ${profile.name.toLowerCase()} pattern by following this sequence: ${profile.methods.join(", ")}.`,
    `Simmer or cook until the texture matches the dish style, then taste and adjust seasoning for balance before serving warm.`
  ];
}

function detectProtein(ingredients) {
  const proteins = ["chicken", "beef", "fish", "salmon", "tofu", "beans", "lentils", "egg", "pork", "shrimp"];
  return ingredients.find((ingredient) => proteins.some((protein) => ingredient.includes(protein)));
}

function detectVegetable(ingredients) {
  const vegetables = ["spinach", "broccoli", "tomato", "mushroom", "pepper", "eggplant", "carrot", "onion", "cabbage"];
  return ingredients.find((ingredient) => vegetables.some((vegetable) => ingredient.includes(vegetable)));
}

function detectCarb(ingredients) {
  const carbs = ["rice", "pasta", "bread", "potato", "corn", "noodles", "quinoa"];
  return ingredients.find((ingredient) => carbs.some((carb) => ingredient.includes(carb)));
}

function formatIngredient(value) {
  return value
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function renderRecipe(recipe) {
  emptyState.classList.add("hidden");
  recipeOutput.classList.remove("hidden");

  cuisineTag.textContent = recipe.cuisineLabel;
  recipeTitle.textContent = recipe.title;
  matchScore.textContent = recipe.matchScore;
  recipeDescription.textContent = recipe.description;
  patternExplanation.textContent = recipe.explanation;
  cookTime.textContent = recipe.cookTime;
  chefTip.textContent = recipe.chefTip;

  ingredientList.innerHTML = "";
  stepList.innerHTML = "";
  flavorList.innerHTML = "";

  recipe.ingredients.forEach((ingredient) => {
    const item = document.createElement("li");
    item.textContent = ingredient;
    ingredientList.appendChild(item);
  });

  recipe.steps.forEach((step) => {
    const item = document.createElement("li");
    item.textContent = step;
    stepList.appendChild(item);
  });

  recipe.flavors.forEach((flavor) => {
    const item = document.createElement("li");
    item.textContent = formatIngredient(flavor);
    flavorList.appendChild(item);
  });
}
