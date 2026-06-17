const API_BASE = 'https://pokeapi.co/api/v2';
const SEARCH_INPUT = document.getElementById('searchInput');
const SEARCH_BUTTON = document.getElementById('searchButton');
const DETAILS = document.getElementById('details');
const POKEMON_LIST = document.getElementById('pokemonList');
const LOAD_MORE_BUTTON = document.getElementById('loadMore');
const POKEMON_COUNT = document.getElementById('pokemonCount');

let allPokemon = [];
let visibleCount = 20;
let isLoading = false;

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }
  return await response.json();
}

function getPokemonId(url) {
  const parts = url.split('/').filter(Boolean);
  return parts[parts.length - 1];
}

function renderType(type) {
  return `<span class="type-pill">${type.type.name}</span>`;
}

function renderAbility(ability) {
  return `<span class="ability-pill">${ability.ability.name}</span>`;
}

function renderMove(move) {
  return `<span class="move-pill">${move.move.name}</span>`;
}

function buildDetails(pokemon) {
  const types = pokemon.types.map(renderType).join(' ');
  const abilities = pokemon.abilities.map(renderAbility).join(' ');
  const topMoves = pokemon.moves.slice(0, 8).map(renderMove).join(' ');
  const stats = pokemon.stats.map(stat => `
    <div class="stat-item">
      <strong>${stat.stat.name}</strong>
      <span>${stat.base_stat}</span>
    </div>
  `).join('');

  const species = pokemon.species.name;
  const id = String(pokemon.id).padStart(3, '0');
  const sprite = pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default;

  return `
    <article class="card">
      <div class="pokemon-header">
        <div class="pokemon-sprite">
          <img src="${sprite}" alt="${pokemon.name} sprite" loading="lazy" />
        </div>
        <div class="pokemon-info">
          <h3>#${id} ${pokemon.name.toUpperCase()}</h3>
          <dl>
            <dt>Species</dt><dd>${species}</dd>
            <dt>Height</dt><dd>${pokemon.height / 10} m</dd>
            <dt>Weight</dt><dd>${pokemon.weight / 10} kg</dd>
            <dt>Base experience</dt><dd>${pokemon.base_experience}</dd>
          </dl>
          <div class="pokemon-types">
            <strong>Types</strong>
            <div>${types}</div>
          </div>
          <div class="pokemon-abilities">
            <strong>Abilities</strong>
            <div>${abilities}</div>
          </div>
        </div>
      </div>
      <div class="pokemon-stats">
        <h3>Stats</h3>
        <div class="stats-grid">${stats}</div>
      </div>
      <div class="pokemon-moves">
        <h3>Moves</h3>
        <div>${topMoves}</div>
      </div>
    </article>
  `;
}

function renderDetailsHtml(html) {
  DETAILS.innerHTML = html;
}

function renderLoading() {
  renderDetailsHtml('<div class="loader">Loading Pokémon data…</div>');
}

function renderError(message) {
  renderDetailsHtml(`<div class="error-message">${message}</div>`);
}

function renderPokemonItem(pokemon) {
  const id = String(getPokemonId(pokemon.url)).padStart(3, '0');
  return `
    <button class="pokemon-item" type="button" data-url="${pokemon.url}">
      <div>#${id}</div>
      <div>${pokemon.name}</div>
      <span>View</span>
    </button>
  `;
}

function updateList() {
  POKEMON_LIST.innerHTML = allPokemon.slice(0, visibleCount).map(renderPokemonItem).join('');
  POKEMON_COUNT.textContent = `${allPokemon.length.toLocaleString()} total`;
  LOAD_MORE_BUTTON.disabled = visibleCount >= allPokemon.length;
  LOAD_MORE_BUTTON.textContent = LOAD_MORE_BUTTON.disabled ? 'All Pokémon loaded' : 'Load more';
}

async function loadPokemonList() {
  renderLoading();
  try {
    const listData = await fetchJson(`${API_BASE}/pokemon?limit=100000`);
    allPokemon = listData.results;
    updateList();
    if (allPokemon.length > 0) {
      await loadPokemonDetails(allPokemon[0].name);
    }
  } catch (error) {
    renderError('Could not load the Pokémon list. Check your connection and try again.');
    console.error(error);
  }
}

async function loadPokemonDetails(nameOrId) {
  if (!nameOrId) return;
  renderLoading();
  try {
    const pokemon = await fetchJson(`${API_BASE}/pokemon/${nameOrId.toString().toLowerCase()}`);
    renderDetailsHtml(buildDetails(pokemon));
  } catch (error) {
    renderError('Pokémon not found. Search by a valid name or ID.');
    console.error(error);
  }
}

function attachListEvents() {
  POKEMON_LIST.addEventListener('click', event => {
    const button = event.target.closest('[data-url]');
    if (!button) return;
    const url = button.dataset.url;
    const name = url.split('/').filter(Boolean).pop();
    loadPokemonDetails(name);
  });
}

function attachSearchEvents() {
  SEARCH_BUTTON.addEventListener('click', () => {
    const value = SEARCH_INPUT.value.trim();
    if (value) loadPokemonDetails(value);
  });

  SEARCH_INPUT.addEventListener('keypress', event => {
    if (event.key === 'Enter') {
      const value = SEARCH_INPUT.value.trim();
      if (value) loadPokemonDetails(value);
    }
  });
}

LOAD_MORE_BUTTON.addEventListener('click', () => {
  visibleCount = Math.min(allPokemon.length, visibleCount + 20);
  updateList();
});

async function init() {
  attachListEvents();
  attachSearchEvents();
  await loadPokemonList();
}

init();
