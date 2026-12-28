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
// PokeAPIから全ポケモン（1,025匹）を一括取得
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
        is_legendary
        is_mythical
        evolves_from_species_id
        pokemon_v2_pokemoncolor { name }
        pokemon_v2_pokemonshape { name }
        pokemon_v2_pokemonhabitat { name }
        pokemon_v2_pokemonspeciesnames(where: {language_id: {_in: [1, 9, 11]}}) {
          language_id
          name
        }
        pokemon_v2_pokemons(limit: 1) {
          height
          pokemon_v2_pokemontypes {
            pokemon_v2_type { name }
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
      const customMap = new Map(POKEMON_DATA.map(p => [p.id, p]));

      allPokemonList = speciesList.map(sp => {
        const custom = customMap.get(sp.id);
        const names = sp.pokemon_v2_pokemonspeciesnames || [];
        const jaName = (names.find(n => n.language_id === 11) || names.find(n => n.language_id === 1))?.name || `No.${sp.id}`;
        const enName = names.find(n => n.language_id === 9)?.name || jaName;

        const pokeInfo = sp.pokemon_v2_pokemons?.[0];
        const height = pokeInfo?.height ?? 10;
        const types = (pokeInfo?.pokemon_v2_pokemontypes || []).map(t => t.pokemon_v2_type.name);
        const color = sp.pokemon_v2_pokemoncolor?.name || "";
        const shape = sp.pokemon_v2_pokemonshape?.name || "";
        const habitat = sp.pokemon_v2_pokemonhabitat?.name || "";

        const tags = new Set(custom ? custom.tags : []);

        if (height <= 7) tags.add("small");
        else if (height <= 15) tags.add("medium");
        else tags.add("large");

        if (color === "red") tags.add("red");
        if (color === "blue") tags.add("blue");
        if (color === "yellow") tags.add("yellow");
        if (color === "green") tags.add("green");
        if (color === "purple" || color === "pink") tags.add("purple_pink");
        if (["white", "black", "brown", "gray"].includes(color)) tags.add("monochrome");

        if (types.some(t => ["fire", "electric", "dragon"].includes(t))) tags.add("type_hot");
        if (types.some(t => ["water", "ice", "grass"].includes(t))) tags.add("type_nature");
        if (types.some(t => ["ghost", "dark", "poison"].includes(t))) tags.add("type_dark");
        if (types.some(t => ["fairy", "psychic"].includes(t))) tags.add("type_magic");
        if (types.some(t => ["fighting", "steel"].includes(t))) tags.add("type_steel_fight");
        if (types.some(t => ["normal", "ground", "rock", "bug"].includes(t))) tags.add("type_normal");

        if (shape === "humanoid" || shape === "upright") tags.add("humanoid");
        if (shape === "wings" || shape === "bug-wings" || types.includes("flying")) tags.add("winged");
        if (shape === "ball" || shape === "blob") { tags.add("squishy"); tags.add("chill"); }
        if (shape === "quadruped") { tags.add("animal"); tags.add("fluffy"); }
        if (types.includes("dragon") || shape === "upright") tags.add("monster");
        if (types.includes("ghost") || types.includes("fairy") || types.includes("psychic")) tags.add("spirit");

        if (height <= 6 || types.includes("fairy") || color === "pink") tags.add("cute");
        if (types.includes("dragon") || types.includes("fighting") || types.includes("steel") || height >= 16) {
          tags.add("strong"); tags.add("cool");
        }
        if (types.includes("ghost") || types.includes("dark") || types.includes("psychic")) tags.add("mystery");
        if (types.includes("ice") || types.includes("fairy")) tags.add("beautiful");

        if (sp.is_legendary || sp.is_mythical) { tags.add("legend"); tags.add("strong"); }
        else if (sp.evolves_from_species_id) tags.add("evolved");
        else tags.add("unevolved");

        if (habitat === "urban") tags.add("city");
        if (["forest", "grassland"].includes(habitat) || types.includes("grass")) tags.add("forest");
        if (habitat === "cave" || types.includes("ghost") || types.includes("dark")) tags.add("night");
        if (["sea", "waters-edge"].includes(habitat) || types.includes("water") || types.includes("flying")) tags.add("sky_sea");

        const starterIds = [
          1,2,3,4,5,6,7,8,9, 152,153,154,155,156,157,158,159,160,
          252,253,254,255,256,257,258,259,260, 387,388,389,390,391,392,393,394,395,
          495,496,497,498,499,500,501,502,503, 650,651,652,653,654,655,656,657,658,
          722,723,724,725,726,727,728,729,730, 810,811,812,813,814,815,816,817,818,
          906,907,908,909,910,911,912,913,914
        ];
        if (starterIds.includes(sp.id)) tags.add("starter");

        return {
          id: sp.id,
          name: custom ? custom.name : jaName,
          nameEn: custom ? custom.nameEn : enName,
          desc: custom ? custom.desc : "",
          descEn: custom ? custom.descEn : "",
          tags: Array.from(tags)
        };
      });

      const descEl = document.querySelector("#screen-start .description");
      if (descEl) {
        const badge = document.createElement("div");
        badge.style.cssText = "margin-top:8px; font-size:0.75rem; color:#91302e; font-weight:bold;";
        badge.textContent = `✨ 全${allPokemonList.length}匹のポケモン収録 / ${allPokemonList.length} Pokémon Ready!`;
        descEl.appendChild(badge);
      }
    }
  } catch (err) {
    console.warn("PokeAPIの読み込みに失敗したため、ローカルデータを使用します:", err);
  } finally {
    startBtn.disabled = false;
    startBtn.innerHTML = originalHTML;
  }
}

async function fetchPokemonDescription(poke) {
  if (poke.desc && poke.descEn) {
    return { desc: poke.desc, descEn: poke.descEn };
  }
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

// ==========================================
// 質問・診断ロジック
// ==========================================
function loadNextQuestion() {
  const remaining = QUESTIONS.filter(q => !askedQuestionIds.has(q.id));

  if (remaining.length === 0) {
    elQuestionCount.textContent = "完了 / All Questions Done";
    elQuestionText.innerHTML = `十分に思いを伝えました。鏡に聞いてみましょう！<span class="en-sub">You've shared plenty! Ask the mirror now!</span>`;
    elChoices.innerHTML = "";
    document.getElementById("btn-skip").style.display = "none";
    return;
  }

  document.getElementById("btn-skip").style.display = "inline-block";
  currentQuestion = remaining[0];
  const qNum = askedQuestionIds.size + 1;
  elQuestionCount.textContent = `第${qNum}問 / Question ${qNum}`;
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

function renderWishes() {
  elWishesList.innerHTML = "";
  if (selectedWishes.length === 0) {
    elWishesList.innerHTML = `<span class="empty-wish">まだ何も伝えていません / No wishes yet</span>`;
    elBtnAsk.disabled = true;
    return;
  }

  elBtnAsk.disabled = false;
  selectedWishes.forEach((wish, index) => {
    const span = document.createElement("span");
    span.className = "wish-tag";
    span.textContent = `${wish.label} / ${wish.labelEn} ×`;
    span.title = "タップして削除 / Tap to remove";
    span.addEventListener("click", () => {
      selectedWishes.splice(index, 1);
      renderWishes();
    });
    elWishesList.appendChild(span);
  });
}

function findBestPokemon() {
  const userTags = selectedWishes.map(w => w.tag);
  let bestScore = -1;
  let topCandidates = [];

  allPokemonList.forEach(poke => {
    const matched = poke.tags.filter(t => userTags.includes(t));
    const score = matched.length * 10 + (matched.length / Math.max(poke.tags.length, 1));

    if (score > bestScore) {
      bestScore = score;
      topCandidates = [{ poke, matched }];
    } else if (Math.abs(score - bestScore) < 0.05) {
      topCandidates.push({ poke, matched });
    }
  });

  return topCandidates[Math.floor(Math.random() * topCandidates.length)];
}

// ==========================================
// 詠唱（結果読み込み）演出：日英併記
// ==========================================
function buildEnglishSpellList(wishes) {
  return wishes.map((w, idx) => {
    const raw = (w.spellEn || w.labelEn || "").replace(/,\s*$/, "");
    // 最後の要素にはカンマを付けず自然な英語にする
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
      }, 1200);
    }
  }, 450);
}

// ==========================================
// 結果画面の描画：日英併記
// ==========================================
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

  if (matchedWishes.length > 0) {
    matchedWishes.forEach(w => {
      const span = document.createElement("span");
      span.className = "wish-tag";
      span.textContent = `${w.label} / ${w.labelEn}`;
      tagsEl.appendChild(span);
    });
  } else {
    tagsEl.innerHTML = `<span class="empty-wish">直感で選ばれました！ / Chosen by fate!</span>`;
  }

  const hasMore = QUESTIONS.some(q => !askedQuestionIds.has(q.id));
  document.getElementById("btn-add-more").style.display = hasMore ? "block" : "none";

  showScreen("result");

  const { desc, descEn } = await fetchPokemonDescription(poke);
  document.getElementById("result-desc").textContent = desc;
  document.getElementById("result-desc-en").textContent = descEn;
}

// イベントリスナー登録
document.getElementById("btn-start").addEventListener("click", () => {
  showScreen("question");
  loadNextQuestion();
});

document.getElementById("btn-skip").addEventListener("click", () => {
  if (currentQuestion) {
    askedQuestionIds.add(currentQuestion.id);
    loadNextQuestion();
  }
});

elBtnAsk.addEventListener("click", () => {
  if (selectedWishes.length > 0) {
    startChantAndShowResult();
  }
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

// X(Twitter)シェアも日英併記に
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
