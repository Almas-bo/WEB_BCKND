// validator.js — checks the body of POST /api/recipes
// Returns { errors: [...] } or { value: cleanRecipe }

export function validateRecipe(body) {
  const errors = [];

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ["Request body must be a JSON object"] };
  }

  const { name, cuisine, cookTimeMin, ingredients, isVegetarian } = body;

  // name
  if (name === undefined) errors.push("Field 'name' is required");
  else if (typeof name !== 'string') errors.push("Field 'name' must be a string");
  else if (name.trim().length < 2 || name.trim().length > 100)
    errors.push("Field 'name' must be 2-100 characters long");

  // cuisine
  if (cuisine === undefined) errors.push("Field 'cuisine' is required");
  else if (typeof cuisine !== 'string') errors.push("Field 'cuisine' must be a string");
  else if (cuisine.trim().length < 2) errors.push("Field 'cuisine' must be at least 2 characters long");

  // cookTimeMin
  if (cookTimeMin === undefined) errors.push("Field 'cookTimeMin' is required");
  else if (typeof cookTimeMin !== 'number' || !Number.isFinite(cookTimeMin))
    errors.push("Field 'cookTimeMin' must be a number");
  else if (!Number.isInteger(cookTimeMin) || cookTimeMin <= 0 || cookTimeMin > 1440)
    errors.push("Field 'cookTimeMin' must be a whole number between 1 and 1440 (minutes in a day)");

  // ingredients
  if (ingredients === undefined) errors.push("Field 'ingredients' is required");
  else if (!Array.isArray(ingredients)) errors.push("Field 'ingredients' must be an array of strings");
  else if (ingredients.length === 0) errors.push("Field 'ingredients' must contain at least one ingredient");
  else if (!ingredients.every((i) => typeof i === 'string' && i.trim() !== ''))
    errors.push("Every ingredient must be a non-empty string");

  // isVegetarian
  if (isVegetarian === undefined) errors.push("Field 'isVegetarian' is required");
  else if (typeof isVegetarian !== 'boolean') errors.push("Field 'isVegetarian' must be true or false");

  if (errors.length > 0) return { errors };

  // Only known fields are saved (an "id" from the client is ignored)
  return {
    value: {
      name: name.trim(),
      cuisine: cuisine.trim(),
      cookTimeMin,
      ingredients: ingredients.map((i) => i.trim()),
      isVegetarian,
    },
  };
}
