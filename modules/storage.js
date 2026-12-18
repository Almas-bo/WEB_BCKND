// storage.js — reading and writing the data file (data/recipes.json)
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const DATA_DIR = path.join(import.meta.dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'recipes.json');

// Reads the whole file and returns an array of recipes
async function readAll() {
  let text;
  try {
    text = await readFile(DATA_FILE, 'utf-8');
  } catch (err) {
    if (err.code === 'ENOENT') {
      // File does not exist: start with an empty array and create the file
      await mkdir(DATA_DIR, { recursive: true });
      await writeAll([]);
      return [];
    }
    throw err;
  }

  try {
    const data = JSON.parse(text);
    if (!Array.isArray(data)) throw new Error('Data file must contain an array');
    return data;
  } catch (err) {
    // Invalid JSON -> error goes up to server.js and becomes 500
    throw new Error(`Data file contains invalid JSON: ${err.message}`);
  }
}

async function writeAll(recipes) {
  await writeFile(DATA_FILE, JSON.stringify(recipes, null, 2), 'utf-8');
}

// Returns all recipes, or only those of one cuisine (case-insensitive)
export async function getAll(filter = {}) {
  const recipes = await readAll();
  if (filter.cuisine) {
    const wanted = filter.cuisine.trim().toLowerCase();
    return recipes.filter((r) => r.cuisine.toLowerCase() === wanted);
  }
  return recipes;
}

export async function getById(id) {
  const recipes = await readAll();
  return recipes.find((r) => r.id === id) || null;
}

export async function create(data) {
  const recipes = await readAll();
  const recipe = {
    id: crypto.randomUUID(), // id is always generated on the server
    ...data,
    createdAt: new Date().toISOString(),
  };
  recipes.push(recipe);
  await writeAll(recipes);
  return recipe;
}
