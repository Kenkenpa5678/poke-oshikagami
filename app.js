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
// PokeAPIから全1,025匹の客観データを一括取得
// ==========================================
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
    const res = await fetch("https://beta.pokeapi.co/graphql/v1beta", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query })
    });
    const json = await res.json();
    const speciesList = json?.data?.pokemon_v2_pokemonspecies;

    if (Array.isArray(speciesList) && speciesList.length > 0) {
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
        const height = pokeInfo?.height ?? 10; // 10 = 1.0m
        const weight = pokeInfo?.weight ?? 200; // 200 = 20.0kg
        const types = (pokeInfo?.pokemon_v2_pokemontypes || []).map(t => t.pokemon_v2_type.name);
        const color = sp.pokemon_v2_pokemoncolor?.name || "";
        const shape = sp.pokemon_v2_pokemonshape?.name || "";
        const gen = sp.generation_id || 1;

        // 種族値マップ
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
        else if (gen <= 4) tags.add("gen_3_4");
        else if (gen <= 6) tags.add("gen_5_6");
        else tags.add("gen_7_9");

        // 9. 特別枠
        if (starterIds.has(sp.id)) tags.add("special_starter");
        if (eeveeIds.has(sp.id)) tags.add("special_eevee");

        return {
          id: sp.id,
          name: jaName,
          nameEn: enName,
          tags: Array.from(tags)
        };
      });

      const descEl = document.querySelector("#screen-start .description");
      if (descEl) {
        const badge = document.createElement("div");
        badge.style.cssText = "margin-top:8px; font-size:0.75rem; color:#91302e; font-weight:bold;";
        badge.textContent = `✨ 全${allPokemonList.length}匹収録 / ${allPokemonList.length} Pokémon Ready!`;
        descEl.appendChild(badge);
      }
    }
  } catch (err) {
    console.warn("PokeAPI読み込み失敗:", err);
  } finally {
    startBtn.disabled = false;
    startBtn.innerHTML = originalHTML;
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

// 現在の条件に完全一致する候補数を計算
function getExactMatchCount() {
  if (selectedWishes.length === 0) return allPokemonList.length;
  const userTags = selectedWishes.map(w => w.tag);
  return allPokemonList.filter(p => userTags.every(t => p.tags.includes(t))).length;
}

// ==========================================
// 質問・エラー処理ロジック
// ==========================================
function loadNextQuestion() {
  const remaining = QUESTIONS.filter(q => !askedQuestionIds.has(q.id));
  const matchCount = getExactMatchCount();

  if (remaining.length === 0) {
    elChoices.innerHTML = "";
    document.getElementById("btn-skip").style.display = "none";

    // 1つも回答していない場合はエラー表示してやり直しを促す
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
  currentQuestion.choices.forEach(choice => {
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.innerHTML = `${choice.label}<span class="choice-en">${choice.labelEn}</span>`;
    btn.addEventListener("click", () => {
      addWish(choice);
      askedQuestionIds.add(currentQuestion.id);
      loadNextQuestion();
    });
    elChoices.appendChild(btn);
  });
}

function addWish(choice) {
  if (!selectedWishes.some(w => w.tag === choice.tag)) {
    selectedWishes.push(choice);
  }
  renderWishes();
}

function renderWishes(showError = false) {
  elWishesList.innerHTML = "";
  // 0件でも押してエラーを出せるようにdisabledは使わず見た目で表現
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
// 高精度マッチング（完全一致を最優先）
// ==========================================
function findBestPokemon() {
  const userTags = selectedWishes.map(w => w.tag);

  // 1. まずは選んだすべての条件に完全一致するポケモンを探す
  const exactMatches = allPokemonList.filter(poke =>
    userTags.every(t => poke.tags.includes(t))
  );

  if (exactMatches.length > 0) {
    const chosen = exactMatches[Math.floor(Math.random() * exactMatches.length)];
    return { poke: chosen, matched: userTags };
  }

  // 2. 完全一致が0匹の場合のみ、一致数が最も多いポケモンを抽出
  let maxMatched = -1;
  let topCandidates = [];

  allPokemonList.forEach(poke => {
    const matched = poke.tags.filter(t => userTags.includes(t));
    if (matched.length > maxMatched) {
      maxMatched = matched.length;
      topCandidates = [{ poke, matched }];
    } else if (matched.length === maxMatched) {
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
    askedQuestionIds.add(currentQuestion.id);
    loadNextQuestion();
  }
});

// 0件で「鏡に聞く！」を押したときのエラー処理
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

// 起動時に全ポケモンを読み込む
loadAllPokemonFromAPI();
