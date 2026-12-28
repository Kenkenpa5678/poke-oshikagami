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
// 簡易CSVパーサー（引用符対応）
// ==========================================
function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  const headers = lines[0].split(",");
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    const cols = [];
    let cur = "";
    let inQuotes = false;

    for (let j = 0; j < line.length; j++) {
      const ch = line[j];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        cols.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
    cols.push(cur);

    const obj = {};
    for (let k = 0; k < headers.length; k++) {
      obj[headers[k]] = cols[k] ?? "";
    }
    rows.push(obj);
  }
  return rows;
}

// ==========================================
// PokeAPI公式GitHubのCSVから全1,025匹を高速一括取得
// ==========================================
async function loadAllPokemonFromCSV() {
  const startBtn = document.getElementById("btn-start");
  const originalHTML = startBtn.innerHTML;
  startBtn.disabled = true;
  startBtn.innerHTML = `全ポケモンを読み込み中…<span class="btn-en">Loading All Pokémon...</span>`;

  const BASE = "https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv";

  try {
    const [speciesTxt, namesTxt, pokemonTxt, typesTxt, statsTxt] = await Promise.all([
      fetch(`${BASE}/pokemon_species.csv`).then(r => r.text()),
      fetch(`${BASE}/pokemon_species_names.csv`).then(r => r.text()),
      fetch(`${BASE}/pokemon.csv`).then(r => r.text()),
      fetch(`${BASE}/pokemon_types.csv`).then(r => r.text()),
      fetch(`${BASE}/pokemon_stats.csv`).then(r => r.text())
    ]);

    const speciesRows = parseCSV(speciesTxt);
    const nameRows = parseCSV(namesTxt);
    const pokemonRows = parseCSV(pokemonTxt);
    const typeRows = parseCSV(typesTxt);
    const statRows = parseCSV(statsTxt);

    // 名前マップ（11: 日本語, 1: かな, 9: 英語）
    const nameMap = new Map();
    nameRows.forEach(r => {
      const sid = Number(r.pokemon_species_id);
      const lid = Number(r.local_language_id);
      if (lid === 11 || lid === 1 || lid === 9) {
        if (!nameMap.has(sid)) nameMap.set(sid, {});
        nameMap.get(sid)[lid] = r.name;
      }
    });

    // デフォルトフォルムのポケモン情報マップ（species_id -> pokemon）
    const defaultPokeMap = new Map();
    pokemonRows.forEach(r => {
      const sid = Number(r.species_id);
      if (r.is_default === "1" || !defaultPokeMap.has(sid)) {
        defaultPokeMap.set(sid, {
          pokeId: Number(r.id),
          height: Number(r.height),
          weight: Number(r.weight)
        });
      }
    });

    // タイプマップ（pokemon_id -> type_id[]）
    const typeMap = new Map();
    typeRows.forEach(r => {
      const pid = Number(r.pokemon_id);
      if (!typeMap.has(pid)) typeMap.set(pid, []);
      typeMap.get(pid).push(Number(r.type_id));
    });

    // 種族値マップ（pokemon_id -> { stat_id: base_stat }）
    const statMap = new Map();
    statRows.forEach(r => {
      const pid = Number(r.pokemon_id);
      if (!statMap.has(pid)) statMap.set(pid, {});
      statMap.get(pid)[Number(r.stat_id)] = Number(r.base_stat);
    });

    const starterIds = new Set([
      1,2,3,4,5,6,7,8,9, 152,153,154,155,156,157,158,159,160,
      252,253,254,255,256,257,258,259,260, 387,388,389,390,391,392,393,394,395,
      495,496,497,498,499,500,501,502,503, 650,651,652,653,654,655,656,657,658,
      722,723,724,725,726,727,728,729,730, 810,811,812,813,814,815,816,817,818,
      906,907,908,909,910,911,912,913,914
    ]);
    const eeveeIds = new Set([133, 134, 135, 136, 196, 197, 470, 471, 700]);

    // 全ポケモンデータを構築
    allPokemonList = speciesRows.map(sp => {
      const id = Number(sp.id);
      const names = nameMap.get(id) || {};
      const jaName = names[11] || names[1]
