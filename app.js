// 状態管理
let allPokemonList = typeof POKEMON_DATA !== "undefined" ? [...POKEMON_DATA] : [];
let selectedWishes = [];
let askedQuestionIds = new Set();
let currentQuestion = null;
let lastResultPokemon = null;
let lastResultMatchedWishes = [];
let lastResultArtUrl = "";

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
const elBtnSaveImage = document.getElementById("btn-save-image");
const elSavedPreview = document.getElementById("saved-image-preview");
const elSavedImage = document.getElementById("saved-image-el");

function showScreen(name) {
  Object.values(screens).forEach(s => {
    if (s) s.classList.remove("active");
  });
  if (screens[name]) screens[name].classList.add("active");
}

function hideSavedPreview() {
  if (elSavedPreview) elSavedPreview.classList.add("hidden");
  if (elSavedImage) elSavedImage.src = "";
}

function setStatusBadge(text, color = "#91302e") {
  const descEl = document.querySelector("#screen-start .description");
  if (!descEl) return;
  let badge = document.getElementById("api-status-badge");
  if (!badge) {
    badge = document.createElement("div");
    badge.id = "api-status-badge";
    badge.style.cssText = "margin-top:8px; font-size:0.75rem; font-weight:bold;";
    descEl.appendChild(badge);
  }
  badge.style.color = color;
  badge.textContent = text;
}

// 質問画面にエラーメッセージを表示する関数
function showChoiceError(msgJa, msgEn) {
  let errEl = document.getElementById("choice-error-msg");
  if (!errEl) {
    errEl = document.createElement("div");
    errEl.id = "choice-error-msg";
    errEl.style.cssText =
      "width:100%; margin:6px 0 4px; padding:8px 10px; border-radius:10px; " +
      "background:rgba(184,37,37,0.1); border:1px solid rgba(184,37,37,0.4); " +
      "color:#b82525; font-size:0.78rem; font-weight:bold; line-height:1.4;";
    elChoices.parentNode.insertBefore(errEl, elChoices.nextSibling);
  }
  errEl.innerHTML = `⚠️ ${msgJa}<span class="en-sub" style="color:#b82525;">${msgEn}</span>`;
  errEl.style.display = "block";
}

function clearChoiceError() {
  const errEl = document.getElementById("choice-error-msg");
  if (errEl) errEl.style.display = "none";
}

// ==========================================
// 簡易CSVパーサー
// ==========================================
function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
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
// リージョンフォーム判定（アローラ・ガラル・ヒスイ・パルデア）
// ==========================================
function getRegionalFormInfo(identifier) {
  const id = (identifier || "").trim().toLowerCase();
  if (!id || id.includes("-totem")) return null;

  if (id.endsWith("-alola")) {
    return { ja: "アローラのすがた", enPrefix: "Alolan", enSuffix: "", gen: 7 };
  }
  if (id.endsWith("-galar") || id.endsWith("-galar-standard")) {
    return { ja: "ガラルのすがた", enPrefix: "Galarian", enSuffix: "", gen: 8 };
  }
  if (id.endsWith("-hisui")) {
    return { ja: "ヒスイのすがた", enPrefix: "Hisuian", enSuffix: "", gen: 8 };
  }
  if (id.endsWith("-paldea")) {
    return { ja: "パルデアのすがた", enPrefix: "Paldean", enSuffix: "", gen: 9 };
  }
  if (id.endsWith("-paldea-combat-breed")) {
    return { ja: "パルデアのすがた・コンバット種", enPrefix: "Paldean", enSuffix: " (Combat Breed)", gen: 9 };
  }
  if (id.endsWith("-paldea-blaze-breed")) {
    return { ja: "パルデアのすがた・ブレイズ種", enPrefix: "Paldean", enSuffix: " (Blaze Breed)", gen: 9 };
  }
  if (id.endsWith("-paldea-aqua-breed")) {
    return { ja: "パルデアのすがた・ウォーター種", enPrefix: "Paldean", enSuffix: " (Aqua Breed)", gen: 9 };
  }
  return null;
}

// ==========================================
// 色の上書きリスト（通常ポケモン・リージョンフォーム共通）
// color_id: 1:黒, 2:青, 3:茶, 4:グレー, 5:緑, 6:ピンク, 7:紫, 8:赤, 9:白, 10:黄
// ==========================================
const COLOR_OVERRIDE = {
  // --- 通常ポケモン（見た目と公式データのズレ補正） ---
  "pawmi": [8, 10],
  "pawmo": [8, 10],
  "pawmot": [8, 10],
  "raichu": [10, 8],
  "dragonite": [10, 8],
  "dedenne": [10, 8],
  "vulpix": [3, 8],
  "growlithe": [3, 8],
  "arcanine": [3, 8],
  "buizel": [3, 8],
  "floatzel": [3, 8],
  "trapinch": [3, 8],
  "mareep": [9, 10],

  // --- アローラ ---
  "rattata-alola": 1,
  "raticate-alola": 1,
  "raichu-alola": [10, 3],
  "sandshrew-alola": [2, 9],
  "sandslash-alola": 2,
  "vulpix-alola": [9, 2],
  "ninetales-alola": [9, 2],
  "diglett-alola": [3, 10],
  "dugtrio-alola": [3, 10],
  "meowth-alola": 4,
  "persian-alola": 4,
  "geodude-alola": 4,
  "graveler-alola": 4,
  "golem-alola": 4,
  "grimer-alola": 5,
  "muk-alola": 5,
  "exeggutor-alola": [5, 3],
  "marowak-alola": 1,

  // --- ガラル ---
  "meowth-galar": 4,
  "ponyta-galar": [9, 6],
  "rapidash-galar": [9, 6],
  "weezing-galar": 4,
  "mr-mime-galar": [2, 9],
  "articuno-galar": 7,
  "zapdos-galar": [8, 1],
  "moltres-galar": [1, 6],
  "corsola-galar": 9,
  "zigzagoon-galar": 1,
  "darumaka-galar": 9,
  "darmanitan-galar-standard": 9,
  "stunfisk-galar": 4,

  // --- ヒスイ ---
  "growlithe-hisui": [8, 9],
  "arcanine-hisui": [8, 4],
  "typhlosion-hisui": [7, 4],
  "qwilfish-hisui": [7, 1],
  "sneasel-hisui": [7, 9],
  "zorua-hisui": [9, 8],
  "zoroark-hisui": [9, 8],
  "braviary-hisui": 9,
  "sliggoo-hisui": [4, 7],
  "goodra-hisui": [4, 7],
  "decidueye-hisui": 8,

  // --- パルデア ---
  "wooper-paldea": 3,
  "tauros-paldea-combat-breed": 1,
  "tauros-paldea-blaze-breed": [1, 8],
  "tauros-paldea-aqua-breed": [1, 2]
};

// ==========================================
// PokeAPI公式GitHubのCSVから全1,025匹＋リージョンフォームを一括取得
// ==========================================
async function loadAllPokemonFromCSV() {
  setStatusBadge("⏳ 全ポケモンを読み込み中… / Loading All Pokémon...", "#6e554b");

  const BASE = "https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv";
  const fetchText = async (file) => {
    const res = await fetch(`${BASE}/${file}`);
    if (!res.ok) throw new Error(`${file} (${res.status})`);
    return res.text();
  };

  try {
    const [speciesTxt, namesTxt, pokemonTxt, typesTxt, statsTxt] = await Promise.all([
      fetchText("pokemon_species.csv"),
      fetchText("pokemon_species_names.csv"),
      fetchText("pokemon.csv"),
      fetchText("pokemon_types.csv"),
      fetchText("pokemon_stats.csv")
    ]);

    const speciesRows = parseCSV(speciesTxt);
    const nameRows = parseCSV(namesTxt);
    const pokemonRows = parseCSV(pokemonTxt);
    const typeRows = parseCSV(typesTxt);
    const statRows = parseCSV(statsTxt);

    const speciesMap = new Map();
    speciesRows.forEach(sp => {
      speciesMap.set(Number(sp.id), sp);
    });

    const nameMap = new Map();
    nameRows.forEach(r => {
      const sid = Number(r.pokemon_species_id);
      const lid = Number(r.local_language_id);
      if (lid === 11 || lid === 1 || lid === 9) {
        if (!nameMap.has(sid)) nameMap.set(sid, {});
        nameMap.get(sid)[lid] = r.name;
      }
    });

    const typeMap = new Map();
    typeRows.forEach(r => {
      const pid = Number(r.pokemon_id);
      if (!typeMap.has(pid)) typeMap.set(pid, []);
      typeMap.get(pid).push(Number(r.type_id));
    });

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

    allPokemonList = [];
    pokemonRows.forEach(r => {
      const identifier = (r.identifier || "").trim().toLowerCase();
      const isDefault = r.is_default === "1";
      const region = isDefault ? null : getRegionalFormInfo(identifier);
      if (!isDefault && !region) return;

      const speciesId = Number(r.species_id);
      const pokeId = Number(r.id);
      const sp = speciesMap.get(speciesId);
      if (!sp) return;

      const names = nameMap.get(speciesId) || {};
      const jaBase = names[11] || names[1] || `No.${speciesId}`;
      const enBase = names[9] || jaBase;

      const jaName = region ? `${jaBase}（${region.ja}）` : jaBase;
      const enName = region ? `${region.enPrefix} ${enBase}${region.enSuffix}` : enBase;

      const height = Number(r.height) || 10;
      const weight = Number(r.weight) || 200;
      const types = typeMap.get(pokeId) || [];
      const stats = statMap.get(pokeId) || {};
      const shapeId = Number(sp.shape_id);
      const gen = region ? region.gen : (Number(sp.generation_id) || 1);

      const spIdentifier = (sp.identifier || "").trim().toLowerCase();
      const overrideColor = Object.prototype.hasOwnProperty.call(COLOR_OVERRIDE, identifier)
        ? COLOR_OVERRIDE[identifier]
        : (isDefault && Object.prototype.hasOwnProperty.call(COLOR_OVERRIDE, spIdentifier)
          ? COLOR_OVERRIDE[spIdentifier]
          : null);
      const baseColorId = Number(sp.color_id);
      const colorIds = overrideColor == null
        ? [baseColorId]
        : (Array.isArray(overrideColor) ? overrideColor : [overrideColor]);

      const tags = new Set();

      // 1. タイプ
      if (types.some(t => [10, 13, 16].includes(t))) tags.add("type_hot");
      if (types.some(t => [11, 12, 15].includes(t))) tags.add("type_nature");
      if (types.some(t => [4, 8, 17].includes(t))) tags.add("type_dark");
      if (types.some(t => [14, 18].includes(t))) tags.add("type_magic");
      if (types.some(t => [2, 6, 9].includes(t))) tags.add("type_steel_fight");
      if (types.some(t => [1, 3, 5, 7].includes(t))) tags.add("type_normal");

      // 2. 色
      colorIds.forEach(cid => {
        if (cid === 8) tags.add("color_red");
        if (cid === 2) tags.add("color_blue");
        if (cid === 10) tags.add("color_yellow");
        if (cid === 5) tags.add("color_green");
        if (cid === 6 || cid === 7) tags.add("color_purple_pink");
        if ([1, 3, 4, 9].includes(cid)) tags.add("color_mono");
      });

      // 3. 大きさ
      if (height <= 7) tags.add("size_small");
      else if (height <= 15) tags.add("size_medium");
      else tags.add("size_large");

      // 4. 体型（公式shape_id全14種を網羅）
      if (shapeId === 8) tags.add("shape_animal");
      if (shapeId === 6 || shapeId === 12) tags.add("shape_humanoid");
      if (shapeId === 9 || shapeId === 13 || types.includes(3)) tags.add("shape_winged");
      if (shapeId === 1 || shapeId === 5 || shapeId === 11) tags.add("shape_round");
      if ([2, 3, 4, 7, 10, 14].includes(shapeId)) tags.add("shape_other");

      // 5. 種族値傾向
      const atk = Math.max(stats[2] || 0, stats[4] || 0);
      const def = Math.max(stats[1] || 0, stats[3] || 0, stats[5] || 0);
      const spd = stats[6] || 0;
      if (atk >= def && atk >= spd) tags.add("stat_atk");
      if (def >= atk && def >= spd) tags.add("stat_def");
      if (spd >= 80 || (spd >= atk && spd >= def)) tags.add("stat_spd");

      // 6. 重さ
      if (weight <= 150) tags.add("weight_light");
      else if (weight <= 600) tags.add("weight_mid");
      else tags.add("weight_heavy");

      // 7. 進化・伝説
      if (sp.is_legendary === "1" || sp.is_mythical === "1") tags.add("evo_legend");
      else if (sp.evolves_from_species_id) tags.add("evo_evolved");
      else tags.add("evo_basic");

      // 8. 世代
      if (gen <= 2) tags.add("gen_1_2");
      else if (gen <= 4) tags.add("gen_3_4");
      else if (gen <= 6) tags.add("gen_5_6");
      else tags.add("gen_7_9");

      // 9. 特別枠
      if (starterIds.has(speciesId)) tags.add("special_starter");
      if (eeveeIds.has(speciesId)) tags.add("special_eevee");

      allPokemonList.push({
        id: speciesId,
        pokeId,
        name: jaName,
        nameEn: enName,
        tags: Array.from(tags)
      });
    });

    setStatusBadge(`✨ 全${allPokemonList.length}匹収録（リージョン込） / ${allPokemonList.length} Pokémon Ready!`, "#91302e");

    if (screens.question && screens.question.classList.contains("active")) {
      loadNextQuestion();
    }
  } catch (err) {
    console.error("CSV読み込みエラー:", err);
    setStatusBadge(`⚠️ 読込失敗(${err.message}) / ローカルデータで動作中`, "#b82525");
  }
}

async function fetchPokemonDescription(poke) {
  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${poke.id}`);
    const data = await res.json();
    const entries = data.flavor_text_entries || [];
    const jaEntry = entries.find(e => e.language.name === "ja") || entries.find(e => e.language.name === "ja-Hrkt");
    const enEntry = entries.find(e => e.language.name === "en");
    const clean = str => str ? str.replace(/[\n\f\r]+/g, " ").trim() : "";
    return {
      desc: clean(jaEntry?.flavor_text) || "あなたのお望みに導かれて現れた運命のパートナー！",
      descEn: clean(enEntry?.flavor_text) || "A destined partner summoned by your wishes!"
    };
  } catch {
    return {
      desc: "あなたのお望みに導かれて現れた運命のパートナー！",
      descEn: "A destined partner summoned by your wishes!"
    };
  }
}

function getExactMatchCount(extraTag = null) {
  const userTags = selectedWishes.map(w => w.tag);
  if (extraTag) userTags.push(extraTag);
  if (userTags.length === 0) return allPokemonList.length;
  return allPokemonList.filter(p => userTags.every(t => p.tags.includes(t))).length;
}

// ==========================================
// 質問・エラー処理ロジック
// ==========================================
function loadNextQuestion() {
  clearChoiceError();
  const remaining = QUESTIONS.filter(q => !askedQuestionIds.has(q.id));
  const matchCount = getExactMatchCount();
  const btnSkip = document.getElementById("btn-skip");

  if (remaining.length === 0) {
    elChoices.innerHTML = "";
    if (btnSkip) btnSkip.style.display = "none";

    if (selectedWishes.length === 0) {
      elQuestionCount.textContent = "⚠️ エラー / Error";
      elQuestionText.innerHTML =
        `<span style="color:#b82525;">お望みが1つも選ばれていません！<br>何かしら1つ以上の質問に答えてください。</span>` +
        `<span class="en-sub" style="color:#b82525;">No wishes selected! Please answer at least one question.</span>`;
      const retryBtn = document.createElement("button");
      retryBtn.className = "btn-primary";
      retryBtn.style.marginTop = "10px";
      retryBtn.innerHTML = `質問をやり直す<span class="btn-en">Try Questions Again</span>`;
      retryBtn.addEventListener("click", () => {
        askedQuestionIds.clear();
        loadNextQuestion();
      });
      elChoices.appendChild(retryBtn);
      return;
    }

    elQuestionCount.textContent = `完了 / Done (完全一致: ${matchCount}匹)`;
    elQuestionText.innerHTML = `十分に思いを伝えました。鏡に聞いてみましょう！<span class="en-sub">You've shared plenty! Ask the mirror now!</span>`;
    return;
  }

  if (btnSkip) btnSkip.style.display = "inline-block";
  currentQuestion = remaining[0];
  const qNum = askedQuestionIds.size + 1;
  elQuestionCount.textContent = `第${qNum}問 / Q${qNum} (候補: ${matchCount}匹 / ${matchCount} matches)`;
  elQuestionText.innerHTML = `${currentQuestion.text}<span class="en-sub">${currentQuestion.textEn}</span>`;

  elChoices.innerHTML = "";
  let availableCount = 0;

  currentQuestion.choices.forEach(choice => {
    const nextCount = getExactMatchCount(choice.tag);
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.type = "button";

    if (nextCount === 0) {
      btn.style.opacity = "0.4";
      btn.style.cursor = "not-allowed";
      btn.style.borderStyle = "dashed";
      btn.innerHTML = `${choice.label}<span class="choice-en">${choice.labelEn} (0)</span>`;
      btn.addEventListener("click", () => {
        showChoiceError(
          `「${choice.label}」に該当するポケモンは存在しません！別の選択肢を選んでください。`,
          `No matching Pokémon exists for "${choice.labelEn}"! Please choose another option.`
        );
      });
    } else {
      availableCount++;
      btn.innerHTML = `${choice.label}<span class="choice-en">${choice.labelEn} (${nextCount})</span>`;
      btn.addEventListener("click", () => {
        clearChoiceError();
        addWish(choice);
        askedQuestionIds.add(currentQuestion.id);
        loadNextQuestion();
      });
    }
    elChoices.appendChild(btn);
  });

  if (availableCount === 0) {
    showChoiceError(
      "この質問で選べる該当ポケモンは存在しません。「スキップ」か「鏡に聞く！」を押してください。",
      "No matching Pokémon for any option here. Please skip or ask the mirror!"
    );
  }
}

function addWish(choice) {
  if (!selectedWishes.some(w => w.tag === choice.tag)) {
    selectedWishes.push(choice);
  }
  renderWishes();
}

function renderWishes(showError = false) {
  elWishesList.innerHTML = "";
  elBtnAsk.disabled = false;

  if (selectedWishes.length === 0) {
    elBtnAsk.style.opacity = "0.55";
    if (showError) {
      elWishesList.innerHTML =
        `<span class="empty-wish" style="color:#b82525; font-weight:bold;">⚠️ 1つ以上のお望みを選んでください！ / Please select at least one wish!</span>`;
    } else {
      elWishesList.innerHTML = `<span class="empty-wish">まだ何も伝えていません / No wishes yet</span>`;
    }
    return;
  }

  elBtnAsk.style.opacity = "1";
  selectedWishes.forEach((wish, index) => {
    const span = document.createElement("span");
    span.className = "wish-tag";
    span.textContent = `${wish.label} / ${wish.labelEn} ×`;
    span.title = "タップして削除 / Tap to remove";
    span.addEventListener("click", () => {
      selectedWishes.splice(index, 1);
      renderWishes();
      loadNextQuestion();
    });
    elWishesList.appendChild(span);
  });
}

// ==========================================
// 高精度マッチング（完全一致 → 色＆タイプ最優先スコア）
// ==========================================
function getTagWeight(tag) {
  if (tag.startsWith("color_")) return 30;
  if (tag.startsWith("type_")) return 25;
  if (tag.startsWith("special_")) return 25;
  if (tag.startsWith("evo_")) return 15;
  return 10;
}

function findBestPokemon() {
  const userTags = selectedWishes.map(w => w.tag);

  const exactMatches = allPokemonList.filter(poke =>
    userTags.every(t => poke.tags.includes(t))
  );

  if (exactMatches.length > 0) {
    const chosen = exactMatches[Math.floor(Math.random() * exactMatches.length)];
    return { poke: chosen, matched: userTags };
  }

  let bestScore = -1;
  let topCandidates = [];

  allPokemonList.forEach(poke => {
    const matched = poke.tags.filter(t => userTags.includes(t));
    const score = matched.reduce((sum, t) => sum + getTagWeight(t), 0);

    if (score > bestScore) {
      bestScore = score;
      topCandidates = [{ poke, matched }];
    } else if (score === bestScore) {
      topCandidates.push({ poke, matched });
    }
  });

  return topCandidates[Math.floor(Math.random() * topCandidates.length)];
}

// ==========================================
// 詠唱・結果表示・シェア
// ==========================================
function buildEnglishSpellList(wishes) {
  return wishes.map((w, idx) => {
    const raw = (w.spellEn || w.labelEn || "").replace(/,\s*$/, "");
    return idx < wishes.length - 1 ? `${raw}, ` : `${raw} `;
  });
}

function startChantAndShowResult() {
  showScreen("chant");

  const chantEl = document.getElementById("chant-text");
  const chantEnEl = document.getElementById("chant-text-en");
  const outroEl = document.getElementById("chant-outro");

  chantEl.textContent = "";
  if (chantEnEl) chantEnEl.textContent = "";
  outroEl.classList.add("hidden");

  const phrasesJa = [
    "この世で一番、",
    ...selectedWishes.map(w => w.spell + " "),
    "ポケモン"
  ];
  const phrasesEn = [
    "The most ",
    ...buildEnglishSpellList(selectedWishes),
    "Pokémon of all"
  ];

  let i = 0;
  const timer = setInterval(() => {
    if (i < phrasesJa.length) {
      chantEl.textContent += phrasesJa[i];
      if (chantEnEl) chantEnEl.textContent += phrasesEn[i];
      i++;
    } else {
      clearInterval(timer);
      outroEl.classList.remove("hidden");
      setTimeout(() => {
        showResult();
      }, 1100);
    }
  }, 450);
}

async function showResult() {
  const { poke, matched } = findBestPokemon();
  lastResultPokemon = poke;
  hideSavedPreview();

  const artId = poke.pokeId || poke.id;
  const primaryArtUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${artId}.png`;
  const fallbackArtUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${poke.id}.png`;
  lastResultArtUrl = primaryArtUrl;

  const imgEl = document.getElementById("result-img");
  imgEl.onerror = () => {
    imgEl.onerror = null;
    lastResultArtUrl = fallbackArtUrl;
    imgEl.src = fallbackArtUrl;
  };
  imgEl.src = primaryArtUrl;
  imgEl.alt = `${poke.name} / ${poke.nameEn}`;

  document.getElementById("result-name").textContent = poke.name;
  document.getElementById("result-name-en").textContent = `No.${poke.id} ${poke.nameEn}`;
  document.getElementById("result-desc").textContent = "図鑑データを読み込み中…";
  document.getElementById("result-desc-en").textContent = "Loading Pokédex entry...";

  const tagsEl = document.getElementById("result-tags");
  tagsEl.innerHTML = "";
  const matchedWishes = selectedWishes.filter(w => matched.includes(w.tag));
  lastResultMatchedWishes = matchedWishes;

  matchedWishes.forEach(w => {
    const span = document.createElement("span");
    span.className = "wish-tag";
    span.textContent = `${w.label} / ${w.labelEn}`;
    tagsEl.appendChild(span);
  });

  const hasMore = QUESTIONS.some(q => !askedQuestionIds.has(q.id));
  document.getElementById("btn-add-more").style.display = hasMore ? "block" : "none";

  showScreen("result");

  const { desc, descEn } = await fetchPokemonDescription(poke);
  document.getElementById("result-desc").textContent = desc;
  document.getElementById("result-desc-en").textContent = descEn;
}

// ==========================================
// 結果カードPNG生成・保存（Canvas 1080×1350）
// ==========================================
function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth, breakByWord = false, maxLines = 3) {
  const paragraphs = String(text || "").split("\n");
  const lines = [];

  for (const para of paragraphs) {
    if (!para) continue;
    let current = "";

    if (breakByWord) {
      const words = para.split(" ");
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (ctx.measureText(candidate).width <= maxWidth) {
          current = candidate;
        } else {
          if (current) lines.push(current);
          if (ctx.measureText(word).width <= maxWidth) {
            current = word;
          } else {
            let chunk = "";
            for (const ch of Array.from(word)) {
              if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
                lines.push(chunk);
                chunk = ch;
              } else {
                chunk += ch;
              }
            }
            current = chunk;
          }
        }
      }
    } else {
      for (const ch of Array.from(para)) {
        if (ctx.measureText(current + ch).width > maxWidth && current) {
          lines.push(current);
          current = ch;
        } else {
          current += ch;
        }
      }
    }
    if (current) lines.push(current);
  }

  if (lines.length > maxLines) {
    const trimmed = lines.slice(0, maxLines);
    let last = trimmed[maxLines - 1];
    while (last.length > 1 && ctx.measureText(last + "…").width > maxWidth) {
      last = last.slice(0, -1);
    }
    trimmed[maxLines - 1] = last + "…";
    return trimmed;
  }
  return lines;
}

async function loadImageForCanvas(url) {
  try {
    const res = await fetch(url, { mode: "cors" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    try {
      const img = await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = objUrl;
      });
      return img;
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  } catch {
    const sep = url.includes("?") ? "&" : "?";
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = `${url}${sep}cors=${Date.now()}`;
    });
  }
}

async function generateResultCardCanvas(poke) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const sansFont = `"Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic", "Meiryo", sans-serif`;
  const serifFont = `"Hiragino Mincho ProN", "Yu Mincho", Georgia, serif`;

  // 1. 背景グラデーション
  const bgGrad = ctx.createRadialGradient(W / 2, 120, 80, W / 2, H / 2, 1100);
  bgGrad.addColorStop(0, "#f7efe4");
  bgGrad.addColorStop(1, "#e7d5be");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. 外枠（モンスターボール風＋木製ボーダー）
  const cardX = 48;
  const cardY = 48;
  const cardW = W - 96;
  const cardH = H - 96;
  const cardR = 64;

  ctx.save();
  ctx.shadowColor = "rgba(64, 39, 22, 0.24)";
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  roundRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.fillStyle = "#fcf7f0";
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.clip();

  const redGrad = ctx.createLinearGradient(0, cardY, 0, 216);
  redGrad.addColorStop(0, "#b5332d");
  redGrad.addColorStop(1, "#8e231e");
  ctx.fillStyle = redGrad;
  ctx.fillRect(cardX, cardY, cardW, 168);

  ctx.fillStyle = "#2e2420";
  ctx.fillRect(cardX, 216, cardW, 18);

  const creamGrad = ctx.createLinearGradient(0, 234, 0, cardY + cardH);
  creamGrad.addColorStop(0, "#fcf7f0");
  creamGrad.addColorStop(1, "#efe3d3");
  ctx.fillStyle = creamGrad;
  ctx.fillRect(cardX, 234, cardW, cardY + cardH - 234);
  ctx.restore();

  roundRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.strokeStyle = "#744c2e";
  ctx.lineWidth = 10;
  ctx.stroke();

  // 内側鏡面
  const mx = 86;
  const my = 258;
  const mw = W - 172;
  const mh = 1004;
  const mr = 46;
  const mirrorGrad = ctx.createRadialGradient(W / 2, 340, 40, W / 2, 760, 740);
  mirrorGrad.addColorStop(0, "#ffffff");
  mirrorGrad.addColorStop(0.6, "#fffdf9");
  mirrorGrad.addColorStop(1, "#f4ece0");
  roundRectPath(ctx, mx, my, mw, mh, mr);
  ctx.fillStyle = mirrorGrad;
  ctx.fill();
  ctx.strokeStyle = "#c9a45c";
  ctx.lineWidth = 4;
  ctx.stroke();

  // ヘッダータイトル
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f5dfb0";
  ctx.font = `bold 20px ${sansFont}`;
  ctx.fillText("DESTINED PARTNER DIAGNOSTIC", W / 2, 86);

  ctx.fillStyle = "#ffffff";
  ctx.font = `bold 46px ${serifFont}`;
  ctx.fillText("運命の推しポケモン鏡", W / 2, 134);

  ctx.fillStyle = "#fbeae5";
  ctx.font = `24px Georgia, serif`;
  ctx.fillText("Pokemon Mirror", W / 2, 174);

  // モンスターボール風留め具
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.beginPath();
  ctx.arc(W / 2, 225, 30, 0, Math.PI * 2);
  const claspGrad = ctx.createRadialGradient(W / 2 - 8, 217, 4, W / 2, 225, 30);
  claspGrad.addColorStop(0, "#ffffff");
  claspGrad.addColorStop(1, "#ebe3d6");
  ctx.fillStyle = claspGrad;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(W / 2, 225, 30, 0, Math.PI * 2);
  ctx.strokeStyle = "#2e2420";
  ctx.lineWidth = 9;
  ctx.stroke();

  // リード文
  ctx.fillStyle = "#745f55";
  ctx.font = `bold 24px ${sansFont}`;
  ctx.fillText("鏡に映し出された運命のポケモンは…", W / 2, 300);

  // 3. ポケモン画像用の丸枠
  const artCX = W / 2;
  const artCY = 505;
  const artR = 178;

  ctx.save();
  ctx.shadowColor = "rgba(84, 58, 36, 0.16)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;
  ctx.beginPath();
  ctx.arc(artCX, artCY, artR, 0, Math.PI * 2);
  const artBg = ctx.createRadialGradient(artCX, artCY, 30, artCX, artCY, artR);
  artBg.addColorStop(0, "#ffffff");
  artBg.addColorStop(1, "#f5ead9");
  ctx.fillStyle = artBg;
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(artCX, artCY, artR, 0, Math.PI * 2);
  ctx.strokeStyle = "#c9a45c";
  ctx.lineWidth = 7;
  ctx.stroke();

  let pokeImg = null;
  try {
    pokeImg = await loadImageForCanvas(lastResultArtUrl);
  } catch {
    const fallbackUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${poke.id}.png`;
    if (fallbackUrl !== lastResultArtUrl) {
      try {
        pokeImg = await loadImageForCanvas(fallbackUrl);
      } catch {
        pokeImg = null;
      }
    }
  }

  if (pokeImg) {
    const maxDraw = 300;
    const scale = Math.min(maxDraw / pokeImg.width, maxDraw / pokeImg.height);
    const dw = pokeImg.width * scale;
    const dh = pokeImg.height * scale;
    ctx.save();
    ctx.beginPath();
    ctx.arc(artCX, artCY, artR - 4, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(pokeImg, artCX - dw / 2, artCY - dh / 2, dw, dh);
    ctx.restore();
  } else {
    ctx.font = `120px ${sansFont}`;
    ctx.fillStyle = "#c9a45c";
    ctx.fillText("🪞", artCX, artCY + 10);
  }

  // 4. ポケモン名（長すぎるリージョン名は自動縮小）
  let nameSize = 52;
  ctx.font = `bold ${nameSize}px ${serifFont}`;
  while (nameSize > 28 && ctx.measureText(poke.name).width > 820) {
    nameSize -= 2;
    ctx.font = `bold ${nameSize}px ${serifFont}`;
  }
  ctx.fillStyle = "#8e231e";
  ctx.fillText(poke.name, W / 2, 738);

  let enNameSize = 26;
  const enFull = `No.${poke.id} ${poke.nameEn}`;
  ctx.font = `${enNameSize}px ${sansFont}`;
  while (enNameSize > 18 && ctx.measureText(enFull).width > 820) {
    enNameSize -= 1;
    ctx.font = `${enNameSize}px ${sansFont}`;
  }
  ctx.fillStyle = "#745f55";
  ctx.fillText(enFull, W / 2, 784);

  // 5. 一致したお望みタグ（最大2行・はみ出し分は +N 表示）
  ctx.font = `bold 19px ${sansFont}`;
  const tagTexts = lastResultMatchedWishes.map(w => w.label);
  const tagRows = [];
  let curRow = [];
  let curW = 0;
  const tagGapX = 10;
  const tagPadX = 24;
  const maxRowW = 830;
  let overflowCount = 0;

  for (let i = 0; i < tagTexts.length; i++) {
    const label = tagTexts[i];
    const tw = ctx.measureText(label).width + tagPadX;
    if (curRow.length > 0 && curW + tagGapX + tw > maxRowW) {
      if (tagRows.length >= 1) {
        overflowCount = tagTexts.length - i;
        break;
      }
      tagRows.push({ items: curRow, width: curW });
      curRow = [{ label, width: tw }];
      curW = tw;
    } else {
      curW += (curRow.length > 0 ? tagGapX : 0) + tw;
      curRow.push({ label, width: tw });
    }
  }
  if (curRow.length > 0) {
    if (overflowCount > 0) {
      while (curRow.length > 0) {
        const plusLabel = `+${overflowCount}`;
        const pw = ctx.measureText(plusLabel).width + tagPadX;
        if (curW + tagGapX + pw <= maxRowW) {
          curW += tagGapX + pw;
          curRow.push({ label: plusLabel, width: pw });
          break;
        }
        const removed = curRow.pop();
        curW -= removed.width + (curRow.length > 0 ? tagGapX : 0);
        overflowCount++;
      }
      if (curRow.length === 0) {
        const plusLabel = `+${overflowCount}`;
        const pw = ctx.measureText(plusLabel).width + tagPadX;
        curRow.push({ label: plusLabel, width: pw });
        curW = pw;
      }
    }
    tagRows.push({ items: curRow, width: curW });
  }

  let rowY = 812;
  const pillH = 36;
  tagRows.forEach(row => {
    let x = W / 2 - row.width / 2;
    row.items.forEach(item => {
      roundRectPath(ctx, x, rowY, item.width, pillH, 18);
      ctx.fillStyle = "#f3e4e1";
      ctx.fill();
      ctx.strokeStyle = "#d9b4ae";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#852b27";
      ctx.fillText(item.label, x + item.width / 2, rowY + pillH / 2 + 1);
      x += item.width + tagGapX;
    });
    rowY += pillH + 10;
  });

  // 6. 詠唱フレーズ枠
  const boxX = 126;
  const boxY = 918;
  const boxW = W - 252;
  const boxH = 278;
  roundRectPath(ctx, boxX, boxY, boxW, boxH, 28);
  ctx.fillStyle = "#f9f3ea";
  ctx.fill();
  ctx.strokeStyle = "#dfd0ba";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#9c7b43";
  ctx.font = `bold 18px ${sansFont}`;
  ctx.fillText("✦ 鏡に唱えたお望み / Wish Chant ✦", W / 2, boxY + 30);

  const spellJa = selectedWishes.map(w => w.spell).join("、");
  const spellEn = buildEnglishSpellList(selectedWishes).join("").trim();
  const chantJaText = `「鏡よ鏡よ鏡さん、この世で一番${spellJa}ポケモンはだーれ？」`;
  const chantEnText = `"Mirror, mirror, who is the most ${spellEn} Pokémon of all?"`;

  ctx.font = `bold 24px ${serifFont}`;
  const jaLines = wrapText(ctx, chantJaText, boxW - 56, false, 3);
  ctx.font = `italic 19px Georgia, ${sansFont}`;
  const enLines = wrapText(ctx, chantEnText, boxW - 56, true, 3);

  const jaLH = 34;
  const enLH = 26;
  const midGap = 14;
  const totalTextH = jaLines.length * jaLH + midGap + enLines.length * enLH;
  const areaTop = boxY + 52;
  const areaBottom = boxY + boxH - 16;
  let textY = areaTop + (areaBottom - areaTop - totalTextH) / 2 + jaLH / 2;

  ctx.fillStyle = "#382a23";
  ctx.font = `bold 24px ${serifFont}`;
  jaLines.forEach(line => {
    ctx.fillText(line, W / 2, textY);
    textY += jaLH;
  });

  textY += midGap - jaLH / 2 + enLH / 2;
  ctx.fillStyle = "#745f55";
  ctx.font = `italic 19px Georgia, ${sansFont}`;
  enLines.forEach(line => {
    ctx.fillText(line, W / 2, textY);
    textY += enLH;
  });

  // 7. フッターハッシュタグ
  ctx.fillStyle = "#852b27";
  ctx.font = `bold 21px ${sansFont}`;
  ctx.fillText("#運命の推しポケモン鏡   #PokemonMirror", W / 2, 1230);

  if (window.location.protocol.startsWith("http") && window.location.hostname !== "localhost") {
    ctx.fillStyle = "#745f55";
    ctx.font = `17px ${sansFont}`;
    const hostPath = `${window.location.hostname}${window.location.pathname}`.replace(/\/$/, "");
    ctx.fillText(hostPath, W / 2, 1280);
  }

  return canvas;
}

async function saveResultCardAsPNG() {
  if (!lastResultPokemon || !elBtnSaveImage) return;

  const originalHTML = elBtnSaveImage.innerHTML;
  elBtnSaveImage.disabled = true;
  elBtnSaveImage.innerHTML = `画像を生成中…<span class="btn-en">Generating PNG...</span>`;

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const canvas = await generateResultCardCanvas(lastResultPokemon);
    const dataUrl = canvas.toDataURL("image/png");
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));

    const safeName = (lastResultPokemon.nameEn || "pokemon")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const fileName = `pokemon-mirror-${lastResultPokemon.id}-${safeName || "result"}.png`;

    if (elSavedImage && elSavedPreview) {
      elSavedImage.src = dataUrl;
      elSavedPreview.classList.remove("hidden");
    }

    if (blob) {
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = dlUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(dlUrl), 10000);
    }

    if (elSavedPreview) {
      elSavedPreview.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  } catch (err) {
    console.error("PNG生成エラー:", err);
    alert("画像の生成に失敗しました。もう一度お試しください。\nFailed to generate PNG image. Please try again.");
  } finally {
    elBtnSaveImage.disabled = false;
    elBtnSaveImage.innerHTML = originalHTML;
  }
}

// ==========================================
// イベントリスナー登録
// ==========================================
document.getElementById("btn-start").addEventListener("click", () => {
  renderWishes();
  showScreen("question");
  loadNextQuestion();
});

document.getElementById("btn-skip").addEventListener("click", () => {
  if (currentQuestion) {
    clearChoiceError();
    askedQuestionIds.add(currentQuestion.id);
    loadNextQuestion();
  }
});

elBtnAsk.addEventListener("click", () => {
  if (selectedWishes.length === 0) {
    renderWishes(true);
    return;
  }
  startChantAndShowResult();
});

document.getElementById("btn-add-more").addEventListener("click", () => {
  hideSavedPreview();
  showScreen("question");
  loadNextQuestion();
});

document.getElementById("btn-reset").addEventListener("click", () => {
  selectedWishes = [];
  askedQuestionIds.clear();
  lastResultMatchedWishes = [];
  hideSavedPreview();
  clearChoiceError();
  renderWishes();
  showScreen("start");
});

document.getElementById("btn-share").addEventListener("click", () => {
  if (!lastResultPokemon) return;
  const spellJa = selectedWishes.map(w => w.spell).join("");
  const spellEn = buildEnglishSpellList(selectedWishes).join("").trim();
  const text =
    `鏡よ鏡よ鏡さん、この世で一番${spellJa}ポケモンはだーれ？\n` +
    `Mirror, mirror, who is the most ${spellEn} Pokémon of all?\n\n` +
    `🪞鏡の答え / Answer：【${lastResultPokemon.name} / ${lastResultPokemon.nameEn}】\n` +
    `#運命の推しポケモン鏡 #PokemonMirror`;
  const url = window.location.href;
  const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  window.open(shareUrl, "_blank");
});

if (elBtnSaveImage) {
  elBtnSaveImage.addEventListener("click", saveResultCardAsPNG);
}

const elBtnClosePreview = document.getElementById("btn-close-preview");
if (elBtnClosePreview) {
  elBtnClosePreview.addEventListener("click", hideSavedPreview);
}

// バックグラウンドで全ポケモンを読み込む
loadAllPokemonFromCSV();
