// 状態管理
let selectedWishes = []; // { label, spell, tag }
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

// 画面切り替え
function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[name].classList.add("active");
}

// 次の質問を選ぶ（未回答から順番に出題。すべて終わったら結果へ促す）
function loadNextQuestion() {
  const remaining = QUESTIONS.filter(q => !askedQuestionIds.has(q.id));

  if (remaining.length === 0) {
    elQuestionCount.textContent = "すべての問いが完了しました";
    elQuestionText.textContent = "十分に思いを伝えました。鏡に聞いてみましょう！";
    elChoices.innerHTML = "";
    document.getElementById("btn-skip").style.display = "none";
    return;
  }

  document.getElementById("btn-skip").style.display = "inline-block";
  currentQuestion = remaining[0];
  elQuestionCount.textContent = `第${askedQuestionIds.size + 1}問`;
  elQuestionText.textContent = currentQuestion.text;

  elChoices.innerHTML = "";
  currentQuestion.choices.forEach(choice => {
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.textContent = choice.label;
    btn.addEventListener("click", () => {
      addWish(choice);
      askedQuestionIds.add(currentQuestion.id);
      loadNextQuestion();
    });
    elChoices.appendChild(btn);
  });
}

// お望みを追加
function addWish(choice) {
  if (!selectedWishes.some(w => w.tag === choice.tag)) {
    selectedWishes.push(choice);
  }
  renderWishes();
}

// お望みタグを描画
function renderWishes() {
  elWishesList.innerHTML = "";
  if (selectedWishes.length === 0) {
    elWishesList.innerHTML = `<span class="empty-wish">まだ何も伝えていません</span>`;
    elBtnAsk.disabled = true;
    return;
  }

  elBtnAsk.disabled = false;
  selectedWishes.forEach((wish, index) => {
    const span = document.createElement("span");
    span.className = "wish-tag";
    span.textContent = `${wish.label} ×`;
    span.title = "クリックして削除";
    span.addEventListener("click", () => {
      selectedWishes.splice(index, 1);
      renderWishes();
    });
    elWishesList.appendChild(span);
  });
}

// 最も条件に近いポケモンを計算
function findBestPokemon() {
  const userTags = selectedWishes.map(w => w.tag);

  let bestScore = -1;
  let topCandidates = [];

  POKEMON_DATA.forEach(poke => {
    const matched = poke.tags.filter(t => userTags.includes(t));
    // 一致数を主スコア、一致率を副スコアにして精度を上げる
    const score = matched.length * 10 + (matched.length / poke.tags.length);

    if (score > bestScore) {
      bestScore = score;
      topCandidates = [{ poke, matched }];
    } else if (Math.abs(score - bestScore) < 0.001) {
      topCandidates.push({ poke, matched });
    }
  });

  // 同率トップの場合はランダムに1匹選出
  const chosen = topCandidates[Math.floor(Math.random() * topCandidates.length)];
  return chosen;
}

// 詠唱演出 → 結果表示
function startChantAndShowResult() {
  showScreen("chant");

  const chantEl = document.getElementById("chant-text");
  const outroEl = document.getElementById("chant-outro");
  chantEl.textContent = "";
  outroEl.classList.add("hidden");

  const phrases = [
    "この世で一番、",
    ...selectedWishes.map(w => w.spell + " "),
    "ポケモン"
  ];

  let i = 0;
  const timer = setInterval(() => {
    if (i < phrases.length) {
      chantEl.textContent += phrases[i];
      i++;
    } else {
      clearInterval(timer);
      outroEl.classList.remove("hidden");
      setTimeout(() => {
        showResult();
      }, 1100);
    }
  }, 550);
}

// 結果画面の描画
function showResult() {
  const { poke, matched } = findBestPokemon();
  lastResultPokemon = poke;

  const imgUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${poke.id}.png`;
  const imgEl = document.getElementById("result-img");
  imgEl.src = imgUrl;
  imgEl.alt = poke.name;

  document.getElementById("result-name").textContent = poke.name;
  document.getElementById("result-desc").textContent = poke.desc;

  const tagsEl = document.getElementById("result-tags");
  tagsEl.innerHTML = "";
  const matchedWishes = selectedWishes.filter(w => matched.includes(w.tag));

  if (matchedWishes.length > 0) {
    matchedWishes.forEach(w => {
      const span = document.createElement("span");
      span.className = "wish-tag";
      span.textContent = w.label;
      tagsEl.appendChild(span);
    });
  } else {
    tagsEl.innerHTML = `<span class="empty-wish">直感で選ばれました！</span>`;
  }

  // まだ残りの質問があるかチェック
  const hasMore = QUESTIONS.some(q => !askedQuestionIds.has(q.id));
  document.getElementById("btn-add-more").style.display = hasMore ? "block" : "none";

  showScreen("result");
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

// 望みを足して聞き直す（今の条件を保持したまま次の質問へ）
document.getElementById("btn-add-more").addEventListener("click", () => {
  showScreen("question");
  loadNextQuestion();
});

// リセット
document.getElementById("btn-reset").addEventListener("click", () => {
  selectedWishes = [];
  askedQuestionIds.clear();
  renderWishes();
  showScreen("start");
});

// X(Twitter)シェア
document.getElementById("btn-share").addEventListener("click", () => {
  if (!lastResultPokemon) return;
  const spellStr = selectedWishes.map(w => w.spell).join("");
  const text = `鏡よ鏡よ鏡さん、この世で一番${spellStr}ポケモンはだーれ？\n\n🪞鏡の答え：【${lastResultPokemon.name}】でした！\n#運命の推しポケモン鏡`;
  const url = window.location.href;
  const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  window.open(shareUrl, "_blank");
});
