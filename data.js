// 質問データ（9問・PokeAPIの公式データと100%正確に一致する項目）
const QUESTIONS = [
  {
    id: "type_group",
    text: "好きなタイプの傾向は？",
    textEn: "Which type group do you prefer?",
    choices: [
      { label: "ほのお・でんき・ドラゴン", labelEn: "Fire / Electric / Dragon", spell: "熱い力を秘めた", spellEn: "blazing or electric", tag: "type_hot" },
      { label: "みず・こおり・くさ", labelEn: "Water / Ice / Grass", spell: "自然の恵みを宿す", spellEn: "nature-blessed", tag: "type_nature" },
      { label: "ゴースト・あく・どく", labelEn: "Ghost / Dark / Poison", spell: "影の魅力をまとう", spellEn: "shadowy", tag: "type_dark" },
      { label: "フェアリー・エスパー", labelEn: "Fairy / Psychic", spell: "不思議な力を持つ", spellEn: "mystical", tag: "type_magic" },
      { label: "かくとう・はがね・いわ", labelEn: "Fighting / Steel / Rock", spell: "揺るぎない強さを持つ", spellEn: "tough and sturdy", tag: "type_steel_fight" },
      { label: "ノーマル・じめん・むし・ひこう", labelEn: "Normal / Ground / Bug / Flying", spell: "親しみやすい", spellEn: "down-to-earth", tag: "type_normal" }
    ]
  },
  {
    id: "color",
    text: "惹かれる色合いはどれですか？",
    textEn: "Which body color catches your eye?",
    choices: [
      { label: "赤・オレンジ系", labelEn: "Red", spell: "情熱的な赤系の", spellEn: "red", tag: "color_red" },
      { label: "青・水色系", labelEn: "Blue", spell: "澄んだ青系の", spellEn: "blue", tag: "color_blue" },
      { label: "黄・ゴールド系", labelEn: "Yellow", spell: "明るい黄色の", spellEn: "yellow", tag: "color_yellow" },
      { label: "緑系", labelEn: "Green", spell: "爽やかな緑色の", spellEn: "green", tag: "color_green" },
      { label: "紫・ピンク系", labelEn: "Purple / Pink", spell: "魅惑的な紫やピンクの", spellEn: "purple or pink", tag: "color_purple_pink" },
      { label: "白・黒・茶・グレー系", labelEn: "White / Black / Brown / Gray", spell: "落ち着いた色合いの", spellEn: "monochrome or earthy", tag: "color_mono" }
    ]
  },
  {
    id: "size",
    text: "大きさ（高さ）の好みは？",
    textEn: "What height do you prefer?",
    choices: [
      { label: "小さい（〜0.7m・抱っこサイズ）", labelEn: "Small (~0.7m)", spell: "小さくて抱きしめたくなる", spellEn: "small and huggable", tag: "size_small" },
      { label: "中くらい（0.8m〜1.5m・相棒サイズ）", labelEn: "Medium (0.8–1.5m)", spell: "隣を並んで歩ける", spellEn: "partner-sized", tag: "size_medium" },
      { label: "大きい（1.6m〜・迫力サイズ）", labelEn: "Large (1.6m+)", spell: "大きくて頼りになる", spellEn: "large and mighty", tag: "size_large" }
    ]
  },
  {
    id: "shape",
    text: "体型やシルエットの特徴は？",
    textEn: "What body shape do you like?",
    choices: [
      { label: "4本足・動物っぽい", labelEn: "Quadruped / Animal-like", spell: "動物らしい愛嬌のある", spellEn: "animal-like", tag: "shape_animal" },
      { label: "2本足・人型っぽい", labelEn: "Bipedal / Humanoid", spell: "凛とした立ち姿の", spellEn: "upright and sleek", tag: "shape_humanoid" },
      { label: "翼がある・空を飛ぶ", labelEn: "Winged / Flying", spell: "翼を持っていて", spellEn: "winged", tag: "shape_winged" },
      { label: "まるい・もちもち系", labelEn: "Round / Ball-like", spell: "まんまるで愛らしい", spellEn: "round and squishy", tag: "shape_round" }
    ]
  },
  {
    id: "stat_style",
    text: "強さや雰囲気のタイプは？",
    textEn: "What kind of battle style or vibe?",
    choices: [
      { label: "攻撃が得意・カッコいいアタッカー", labelEn: "High Attack / Attacker", spell: "鋭い攻撃力を持つ", spellEn: "fierce and offensive", tag: "stat_atk" },
      { label: "タフで頼もしい・癒やし系タンク", labelEn: "High HP & Defense / Tanky", spell: "どっしり頼もしい", spellEn: "sturdy and dependable", tag: "stat_def" },
      { label: "素早くてスタイリッシュ", labelEn: "High Speed / Agile", spell: "電光石火のスピードを持つ", spellEn: "swift and agile", tag: "stat_spd" }
    ]
  },
  {
    id: "weight",
    text: "重さのイメージは？",
    textEn: "How heavy should your partner be?",
    choices: [
      { label: "軽やか（〜15kg）", labelEn: "Light (~15kg)", spell: "軽やかで身軽な", spellEn: "lightweight", tag: "weight_light" },
      { label: "ほどよい重み（15〜60kg）", labelEn: "Medium (15–60kg)", spell: "ほどよい存在感の", spellEn: "well-balanced", tag: "weight_mid" },
      { label: "ずっしり重量級（60kg〜）", labelEn: "Heavy (60kg+)", spell: "ずっしり重厚な", spellEn: "heavyweight", tag: "weight_heavy" }
    ]
  },
  {
    id: "evolution",
    text: "進化やポジションの好みは？",
    textEn: "What evolution stage or status?",
    choices: [
      { label: "進化前・たねポケモン系", labelEn: "Unevolved / Basic", spell: "そのままの姿が愛おしい", spellEn: "unevolved", tag: "evo_basic" },
      { label: "進化後・頼もしい姿", labelEn: "Evolved", spell: "成長を遂げた", spellEn: "evolved", tag: "evo_evolved" },
      { label: "伝説・幻の特別な存在", labelEn: "Legendary / Mythical", spell: "伝説に語られるような", spellEn: "legendary", tag: "evo_legend" }
    ]
  },
  {
    id: "generation",
    text: "思い出の地方（世代）はありますか？",
    textEn: "Any favorite region / generation?",
    choices: [
      { label: "カントー・ジョウト（第1〜2世代）", labelEn: "Kanto / Johto (Gen 1–2)", spell: "懐かしの地方出身の", spellEn: "classic Kanto/Johto", tag: "gen_1_2" },
      { label: "ホウエン・シンオウ（第3〜4世代）", labelEn: "Hoenn / Sinnoh (Gen 3–4)", spell: "ホウエン・シンオウの", spellEn: "Hoenn/Sinnoh", tag: "gen_3_4" },
      { label: "イッシュ・カロス（第5〜6世代）", labelEn: "Unova / Kalos (Gen 5–6)", spell: "イッシュ・カロスの", spellEn: "Unova/Kalos", tag: "gen_5_6" },
      { label: "アローラ・ガラル・パルデア（第7〜9世代）", labelEn: "Alola / Galar / Paldea (Gen 7–9)", spell: "新しい地方出身の", spellEn: "Alola/Galar/Paldea", tag: "gen_7_9" }
    ]
  },
  {
    id: "special",
    text: "最後に、特別な枠にこだわりますか？",
    textEn: "Any special category?",
    choices: [
      { label: "最初の相棒（御三家）系", labelEn: "Starter Pokémon", spell: "旅の始まりの相棒のような", spellEn: "starter", tag: "special_starter" },
      { label: "イーブイ系", labelEn: "Eevee Family", spell: "無限の可能性を秘めた", spellEn: "Eevee-family", tag: "special_eevee" }
    ]
  }
];

// 通信エラー時のバックアップデータ
const POKEMON_DATA = [
  {
    id: 25, name: "ピカチュウ", nameEn: "Pikachu",
    desc: "ほっぺの電気袋がチャームポイント。いつでも隣で笑顔をくれる永遠の相棒。",
    descEn: "Iconic electric cheeks and a bright smile—the timeless partner who stays by your side.",
    tags: ["type_hot", "color_yellow", "size_small", "shape_animal", "stat_spd", "weight_light", "evo_evolved", "gen_1_2"]
  },
  {
    id: 133, name: "イーブイ", nameEn: "Eevee",
    desc: "無限の可能性を秘めたもふもふの襟巻き。撫で心地は全ポケモン屈指。",
    descEn: "Fluffy collar and endless evolutionary potential. One of the softest partners around.",
    tags: ["type_normal", "color_mono", "size_small", "shape_animal", "stat_def", "weight_light", "evo_basic", "gen_1_2", "special_eevee"]
  },
  {
    id: 778, name: "ミミッキュ", nameEn: "Mimikyu",
    desc: "寂しがり屋で布をかぶる健気な姿。少しミステリアスで守ってあげたくなる存在。",
    descEn: "Lonely and disguised in a rag—mysterious, sweet, and eager to be loved.",
    tags: ["type_dark", "type_magic", "color_yellow", "size_small", "shape_round", "stat_spd", "weight_light", "evo_basic", "gen_7_9"]
  }
];
