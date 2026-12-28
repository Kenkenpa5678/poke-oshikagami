// 状態管理
let allPokemonList = [...POKEMON_DATA];
let selectedWishes = [];
let askedQuestionIds = new Set();
let currentQuestion = null;
let lastResultPokemon = null;

// DOM要素
const screens = {
  start: document.getElementById("screen-start"),
  question: document.getElementById("screen-question"),
  chant: document.getElementById("screen-chant"),
  result: document.getElementById("screen-result")
};

const elQuestionCount = document.getElementById("question-count");
const elQuestionText = document.getElementById("question-text");
const elChoices = document.getElementById("choices-container");
const elWishesList = document.getElementById("wishes-list");
const elBtnAsk = document.getElementById("btn-ask");

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[name].classList.add("active");
}

// ==========================================
// PokeAPI（現行GraphQLエンドポイント）から全1,025匹を一括取得
// ==========================================
async function fetchGraphQLWithFallback(query) {
  const endpoints = [
    "https://graphql.pokeapi.co/v1beta2",
    "https://beta.pokeapi.co/graphql/v1beta"
  ];

  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query })
      });
      if (!res.ok) continue;
      const json = await res.json();
      if (json?.data?.pokemon_v2_pokemonspecies?.length > 0) {
        return json.data.pokemon_v2_pokemonspecies;
      }
    } catch (e) {
      console.warn(`Endpoint failed: ${url}`, e);
    }
  }
  return null;
}

async function loadAllPokemonFromAPI() {
  const startBtn = document.getElementById("btn-start");
  const originalHTML = startBtn.innerHTML;
  startBtn.disabled = true;
  startBtn.innerHTML = `全ポケモンを読み込み中…<span class="btn-en">Loading All Pokémon...</span>`;

  const query = `
    query {
      pokemon_v2_pokemonspecies(order_by: {id: asc}) {
        id
        generation_id
        is_legendary
        is_mythical
        evolves_from_species_id
        pokemon_v2_pokemoncolor { name }
        pokemon_v2_pokemonshape { name }
        pokemon_v2_pokemonspeciesnames(where: {language_id: {_in: [1, 9, 11]}}) {
          language_id
          name
        }
        pokemon_v2_pokemons(limit: 1) {
          height
          weight
          pokemon_v2_pokemontypes {
            pokemon_v2_type { name }
          }
          pokemon_v2_pokemonstats {
            base_stat
            pokemon_v2_stat { name }
          }
        }
      }
    }
  `;

  try {
    const speciesList = await fetchGraphQLWithFallback(query);

    if (speciesList && speciesList.length > 0) {
      const starterIds = new Set([
        1,2,3,4,5,6,7,8,9, 152,153,154,155,156,157,158,159,160,
        252,253,254,255,256,257,258,259,260, 387,388,389,390,391,392,393,394,395,
        495,496,497,498,499,500,501,502,503, 650,651,652,653,654,655,656,657,658,
        722,723,724,725,726,727,728,729,730, 810,811,812,813,814,815,816,817,818,
        906,907,908,909,910,911,912,913,914
      ]);
      const eeveeIds = new Set([133, 134, 135, 136, 196, 197, 470, 471, 700]);

      allPokemonList = speciesList.map(sp => {
        const names = sp.pokemon_v2_pokemonspeciesnames || [];
        const jaName = (names.find(n => n.language_id === 11) || names.find(n => n.language_id === 1))?.name || `No.${sp.id}`;
        const enName = names.find(n => n.language_id === 9)?.name || jaName;

        const pokeInfo = sp.pokemon_v2_pokemons?.[0];
        const height = pokeInfo?.height ?? 10;
        const weight = pokeInfo?.weight ?? 200;
        const types = (pokeInfo?.pokemon_v2_pokemontypes || []).map(t => t.pokemon_v2_type.name);
        const color = sp.pokemon_v2_pokemoncolor?.name || "";
        const shape = sp.pokemon_v2_pokemonshape?.name || "";
        const gen = sp.generation_id || 1;

        const stats = {};
        (pokeInfo?.pokemon_v2_pokemonstats || []).forEach(s => {
          stats[s.pokemon_v2_stat.name] = s.base_stat;
        });

        const tags = new Set();

        // 1. タイプ
        if (types.some(t => ["fire", "electric", "dragon"].includes(t))) tags.add("type_hot");
        if (types.some(t => ["water", "ice", "grass"].includes(t))) tags.add("type_nature");
        if (types.some(t => ["ghost", "dark", "poison"].includes(t))) tags.add("type_dark");
        if (types.some(t => ["fairy", "psychic"].includes(t))) tags.add("type_magic");
        if (types.some(t => ["fighting", "steel", "rock"].includes(t))) tags.add("type_steel_fight");
        if (types.some(t => ["normal", "ground", "bug", "flying"].includes(t))) tags.add("type_normal");

        // 2. 色
        if (color === "red") tags.add("color_red");
        if (color === "blue") tags.add("color_blue");
        if (color === "yellow") tags.add("color_yellow");
        if (color === "green") tags.add("color_green");
        if (color === "purple" || color === "pink") tags.add("color_purple_pink");
        if (["white", "black", "brown", "gray"].includes(color)) tags.add("color_mono");

        // 3. 大きさ
        if (height <= 7) tags.add("size_small");
        else if (height <= 15) tags.add("size_medium");
        else tags.add("size_large");

        // 4. 体型
        if (shape === "quadruped") tags.add("shape_animal");
        if (shape === "humanoid" || shape === "upright") tags.add("shape_humanoid");
        if (shape === "wings" || shape === "bug-wings" || types.includes("flying")) tags.add("shape_winged");
        if (shape === "ball" || shape === "blob" || shape === "heads") tags.add("shape_round");

        // 5. 種族値傾向
        const atk = Math.max(stats["attack"] || 0, stats["special-attack"] || 0);
        const def = Math.max(stats["hp"] || 0, stats["defense"] || 0, stats["special-defense"] || 0);
        const spd = stats["speed"] || 0;
        if (atk >= def && atk >= spd) tags.add("stat_atk");
        if (def >= atk && def >= spd) tags.add("stat_def");
        if (spd >= 80 || (spd >= atk && spd >= def)) tags.add("stat_spd");

        // 6. 重さ
        if (weight <= 150) tags.add("weight_light");
        else if (weight <= 600) tags.add("weight_mid");
        else tags.add("weight_heavy");

        // 7. 進化・伝説
        if (sp.is_legendary || sp.is_mythical) tags.add("evo_legend");
        else if (sp.evolves_from_species_id) tags.add("evo_evolved");
        else tags.add("evo_basic");

        // 8. 世代
        if (gen <= 2) tags.add("gen_1_2");
        else if (gen <= 4) tags.add("gen
