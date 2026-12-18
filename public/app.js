// app.js — frontend: loads, shows, filters and adds recipes using our own API
const API_URL = '/api/recipes';

const list = document.getElementById('recipe-list');
const listMessage = document.getElementById('list-message');
const countEl = document.getElementById('count');
const filterSelect = document.getElementById('cuisine-filter');
const cuisineDatalist = document.getElementById('cuisine-list');
const form = document.getElementById('recipe-form');
const formMessage = document.getElementById('form-message');

// Load recipes (optionally filtered by cuisine via query parameter)
async function loadRecipes(cuisine = '') {
  const url = cuisine ? `${API_URL}?cuisine=${encodeURIComponent(cuisine)}` : API_URL;
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not load recipes');
    renderRecipes(data);
    listMessage.textContent = '';
    listMessage.className = 'message';
    return data;
  } catch (err) {
    listMessage.textContent = err.message;
    listMessage.className = 'message error';
    return [];
  }
}

// Fill the cuisine <select> and <datalist> with the cuisines that exist
async function loadCuisines() {
  const res = await fetch(API_URL);
  const recipes = await res.json();
  const cuisines = [...new Set(recipes.map((r) => r.cuisine))].sort();
  const selected = filterSelect.value;

  filterSelect.innerHTML = '<option value="">All cuisines</option>';
  cuisineDatalist.innerHTML = '';
  for (const c of cuisines) {
    filterSelect.append(new Option(c, c));
    cuisineDatalist.append(new Option(c));
  }
  filterSelect.value = cuisines.includes(selected) ? selected : '';
}

function renderRecipes(recipes, newId = null) {
  countEl.textContent = `(${recipes.length})`;
  list.innerHTML = '';
  if (recipes.length === 0) {
    list.innerHTML = '<p class="empty">No recipes found.</p>';
    return;
  }
  for (const r of recipes) {
    const card = document.createElement('article');
    card.className = 'card recipe' + (r.id === newId ? ' new' : '');

    const title = document.createElement('h3');
    title.textContent = r.name;

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.append(tag(r.cuisine), tag(`⏱ ${r.cookTimeMin} min`));
    if (r.isVegetarian) meta.append(tag('🌱 Vegetarian', 'veg'));

    const ul = document.createElement('ul');
    for (const ing of r.ingredients) {
      const li = document.createElement('li');
      li.textContent = ing;
      ul.append(li);
    }

    card.append(title, meta, ul);
    list.append(card);
  }
}

function tag(text, extraClass = '') {
  const span = document.createElement('span');
  span.className = `tag ${extraClass}`.trim();
  span.textContent = text;
  return span;
}

// Add a new recipe with POST (JSON body)
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const cookTime = fd.get('cookTimeMin');

  const recipe = {
    name: fd.get('name'),
    cuisine: fd.get('cuisine'),
    cookTimeMin: cookTime === '' ? undefined : Number(cookTime),
    ingredients: fd.get('ingredients').split(',').map((s) => s.trim()).filter(Boolean),
    isVegetarian: fd.get('isVegetarian') === 'on',
  };

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(recipe),
    });
    const data = await res.json();

    if (!res.ok) {
      // Show the error message that came from the server (400)
      formMessage.textContent = data.error;
      formMessage.className = 'message error';
      return;
    }

    formMessage.textContent = `"${data.name}" saved!`;
    formMessage.className = 'message success';
    form.reset();

    // Update the page without reloading
    await loadCuisines();
    const recipes = await loadRecipes(filterSelect.value);
    renderRecipes(recipes, data.id);
  } catch (err) {
    formMessage.textContent = 'Network error: ' + err.message;
    formMessage.className = 'message error';
  }
});

filterSelect.addEventListener('change', () => loadRecipes(filterSelect.value));

loadCuisines();
loadRecipes();
