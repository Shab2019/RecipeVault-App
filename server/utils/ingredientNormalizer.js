// =====================================================
// INGREDIENT NORMALIZER
// =====================================================

const aliases = {
  tomatoes: "tomato",
  tomato: "tomato",

  onions: "onion",
  onion: "onion",

  potatoes: "potato",
  potato: "potato",

  carrots: "carrot",
  carrot: "carrot",

  cucumbers: "cucumber",
  cucumber: "cucumber",

  mushrooms: "mushroom",
  mushroom: "mushroom",

  eggs: "egg",
  egg: "egg",

  bananas: "banana",
  banana: "banana",

  apples: "apple",
  apple: "apple",

  lemons: "lemon",
  lemon: "lemon",

  limes: "lime",
  lime: "lime",

  chillies: "chili",
  chilies: "chili",
  chilli: "chili",
  chili: "chili",

  capsicums: "capsicum",
  capsicum: "capsicum",

  prawns: "shrimp",
  prawn: "shrimp",
  shrimp: "shrimp",

  yoghurt: "yogurt",
  curd: "yogurt",
  yogurt: "yogurt",

  coriander: "cilantro",
  "coriander leaves": "cilantro",
  cilantro: "cilantro",

  "chicken breast": "chicken",
  "chicken breasts": "chicken",
  "chicken thigh": "chicken",
  "chicken thighs": "chicken",
  chicken: "chicken",

  "cottage cheese": "paneer",
  paneer: "paneer",

  garammasala: "garam masala",
};

// =====================================================
// NORMALIZE TEXT
// =====================================================

const normalizeText = (value = "") => {
  return String(value)
    .toLowerCase()
    .replace(/[(){}\[\],.:;!?'"`]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

// =====================================================
// NORMALIZE INGREDIENT
// =====================================================

export const normalizeIngredient = (ingredient) => {
  if (
    ingredient &&
    typeof ingredient === "object"
  ) {
    ingredient =
      ingredient.name ||
      ingredient.ingredient ||
      ingredient.title ||
      ingredient.original ||
      "";
  }

  let value = normalizeText(ingredient);

  if (!value) {
    return "";
  }

  // Remove quantity + units
  value = value.replace(
    /^(?:\d+(?:\.\d+)?|\d+\/\d+)\s*(g|kg|mg|ml|l|oz|lb|lbs|cup|cups|tbsp|tsp|teaspoon|teaspoons|tablespoon|tablespoons)\b/i,
    ""
  );

  // Remove preparation words
  value = value
    .replace(
      /\b(chopped|diced|sliced|minced|grated|fresh|frozen|boiled|cooked|large|small|medium)\b/g,
      ""
    )
    .replace(/\s+/g, " ")
    .trim();

  // Alias
  if (aliases[value]) {
    return aliases[value];
  }

  // Plural normalization
  if (
    value.endsWith("ies") &&
    value.length > 4
  ) {
    value = value.slice(0, -3) + "y";
  } else if (
    value.endsWith("es") &&
    value.length > 4
  ) {
    value = value.slice(0, -2);
  } else if (
    value.endsWith("s") &&
    !value.endsWith("ss") &&
    value.length > 3
  ) {
    value = value.slice(0, -1);
  }

  return aliases[value] || value;
};

// =====================================================
// GET INGREDIENT NAME
// =====================================================

export const getIngredientName = (ingredient) => {
  if (
    ingredient &&
    typeof ingredient === "object"
  ) {
    return (
      ingredient.name ||
      ingredient.ingredient ||
      ingredient.title ||
      ingredient.original ||
      ""
    );
  }

  return ingredient || "";
};