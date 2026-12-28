// 状態管理
let allPokemonList = typeof POKEMON_DATA !== "undefined" ? [...POKEMON_DATA] : [];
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
  Object.values(screens).forEach(s => {
    if (s) s.classList.remove("active");
  });
  if (screens[name]) screens[name].classList.add("active");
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
// PokeAPI公式GitHubのCSVから全1,025匹を一括取得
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

    const nameMap = new Map();
    nameRows.forEach(r => {
      const sid = Number(r.pokemon_species_id);
      const lid = Number(r.local_language_id);
      if (lid === 11 || lid === 1 || lid === 9) {
        if (!nameMap.has(sid)) nameMap.set(sid, {});
        nameMap.get(sid)[lid] = r.name;
      }
    });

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

    allPokemonList = speciesRows.map(sp => {
      const id = Number(sp.id);
      const names = nameMap.get(id) || {};
      const jaName = names[11] || names[1] || `No.${id}`;
      const enName = names[9] || jaName;

      const pInfo = defaultPokeMap.get(id) || { pokeId: id, height: 10, weight: 200 };
      const types = typeMap.get(pInfo.pokeId) || [];
      const stats = statMap.get(pInfo.pokeId) || {};
      const colorId = Number(sp.color_id);
      const shapeId = Number(sp.shape_id);
      const gen = Number(sp.generation_id) || 1;

      const tags = new Set();

      if (types.some(t => [10, 13, 16].includes(t))) tags.add("type_hot");
      if (types.some(t => [11, 12, 15].includes(t))) tags.add("type_nature");
      if (types.some(t => [4, 8, 17].includes(t))) tags.add("type_dark");
      if (types.some(t => [14, 18].includes(t))) tags.add("type_magic");
      if (types.some(t => [2, 6, 9].includes(t))) tags.add("type_steel_fight");
      if (types.some(t => [1, 3, 5, 7].includes(t))) tags.add("type_normal");

      if (colorId === 8) tags.add("color_red");
      if (colorId === 2) tags.add("color_blue");
      if (colorId === 10) tags.add("color_yellow");
      if (colorId === 5) tags.add("color_green");
      if (colorId === 6 || colorId === 7) tags.add("color_purple_pink");
      if ([1, 3, 4, 9].includes(colorId)) tags.add("color_mono");

      if (pInfo.height <= 7) tags.add("size_small");
      else if (pInfo.height <= 15) tags.add("size_medium");
      else tags.add("size_large");

      if (shapeId === 8) tags.add("shape_animal");
      if (shapeId === 6 || shapeId === 12) tags.add("shape_humanoid");
      if (shapeId === 9 || shapeId === 13 || types.includes(3)) tags.add("shape_winged");
      if (shapeId === 1 || shapeId === 5 || shapeId === 11) tags.add("shape_round");

      const atk = Math.max(stats[2] || 0, stats[4] || 0);
      const def = Math.max(stats[1] || 0, stats[3] || 0, stats[5] || 0);
      const spd = stats[6] || 0;
      if (atk >= def && atk >= spd) tags.add("stat_atk");
      if (def >= atk && def >= spd) tags.add("stat_def");
      if (spd >= 80 || (spd >= atk && spd >= def)) tags.add("stat_spd");

      if (pInfo.weight <= 150) tags.add("weight_light");
      else if (pInfo.weight <= 600) tags.add("weight_mid");
      else tags.add("weight_heavy");

      if (sp.is_legendary === "1" || sp.is_mythical === "1") tags.add("evo_legend");
      else if (sp.evolves_from_species_id) tags.add("evo_evolved");
      else tags.add("evo_basic");

      if (gen <= 2) tags.add("gen_1_2");
      else if (gen <= 4) tags.add("gen_3_4");
      else if (gen <= 6) tags.add("gen_5_6");
      else tags.add("gen_7_9");

      if (starterIds.has(id)) tags.add("special_starter");
      if (eeveeIds.has(id)) tags.add("special_eevee");

      return { id, name: jaName, nameEn: enName, tags: Array.from(tags) };
    });

    setStatusBadge(`✨ 全${allPokemonList.length}匹収録 / ${allPokemonList.length} Pokémon Ready!`, "#91302e");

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

  if (remaining.length === 0) {
    elChoices.innerHTML = "";
    document.getElementById("btn-skip").style.display = "none";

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

  document.getElementById("btn-skip").style.display = "inline-block";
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

    if (nextCount === 0) {
      // 0匹になる選択肢はグレーアウトし、押しても選べずエラー表示にする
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

  // この質問の選択肢がすべて0匹だった場合は自動でエラー表示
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

  const imgUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${poke.id}.png`;
  const imgEl = document.getElementById("result-img");
  imgEl.src = imgUrl;
  imgEl.alt = `${poke.name} / ${poke.nameEn}`;

  document.getElementById("result-name").textContent = poke.name;
  document.getElementById("result-name-en").textContent = `No.${poke.id} ${poke.nameEn}`;
  document.getElementById("result-desc").textContent = "図鑑データを読み込み中…";
  document.getElementById("result-desc-en").textContent = "Loading Pokédex entry...";

  const tagsEl = document.getElementById("result-tags");
  tagsEl.innerHTML = "";
  const matchedWishes = selectedWishes.filter(w => matched.includes(w.tag));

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

// イベントリスナー登録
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
  showScreen("question");
  loadNextQuestion();
});

document.getElementById("btn-reset").addEventListener("click", () => {
  selectedWishes = [];
  askedQuestionIds.clear();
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

// バックグラウンドで全ポケモンを読み込む
loadAllPokemonFromCSV();
