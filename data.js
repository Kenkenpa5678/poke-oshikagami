// 質問データ（10問・すべて日英併記）
const QUESTIONS = [
  {
    id: "vibe",
    text: "どんな雰囲気のポケモンに惹かれますか？",
    textEn: "What kind of vibe attracts you most?",
    choices: [
      { label: "とにかくかわいい", labelEn: "Super Cute", spell: "愛らしくて", spellEn: "adorable,", tag: "cute" },
      { label: "かっこよくて凛々しい", labelEn: "Cool & Fierce", spell: "凛々しくかっこよくて", spellEn: "cool and fierce,", tag: "cool" },
      { label: "美しくて気品がある", labelEn: "Elegant & Graceful", spell: "気品あふれる美しさで", spellEn: "elegant and graceful,", tag: "beautiful" },
      { label: "ミステリアス・不思議", labelEn: "Mysterious", spell: "ミステリアスで", spellEn: "mysterious,", tag: "mystery" },
      { label: "ゆるくて癒やされる", labelEn: "Chill & Healing", spell: "ゆるくて癒やされる", spellEn: "chill and soothing,", tag: "chill" },
      { label: "強そう・頼もしい", labelEn: "Strong & Reliable", spell: "頼もしくて強そうな", spellEn: "strong and reliable,", tag: "strong" }
    ]
  },
  {
    id: "size",
    text: "サイズ感の好みはありますか？",
    textEn: "What size feels right for your partner?",
    choices: [
      { label: "抱っこできる小ささ", labelEn: "Small & Huggable", spell: "小さくて抱きしめたくなる", spellEn: "small and huggable,", tag: "small" },
      { label: "隣を歩ける相棒サイズ", labelEn: "Medium Partner Size", spell: "隣に並んで歩ける", spellEn: "partner-sized,", tag: "medium" },
      { label: "大きくて迫力がある", labelEn: "Large & Impressive", spell: "大きくて頼りになる", spellEn: "large and mighty,", tag: "large" }
    ]
  },
  {
    id: "color",
    text: "惹かれる色合いはどれですか？",
    textEn: "Which color palette catches your eye?",
    choices: [
      { label: "赤・オレンジ系", labelEn: "Red / Orange", spell: "情熱的な赤や橙色の", spellEn: "fiery red or orange,", tag: "red" },
      { label: "青・水色系", labelEn: "Blue / Cyan", spell: "澄んだ青色の", spellEn: "clear blue,", tag: "blue" },
      { label: "黄・ゴールド系", labelEn: "Yellow / Gold", spell: "明るい黄色の", spellEn: "bright yellow,", tag: "yellow" },
      { label: "緑系", labelEn: "Green", spell: "爽やかな緑色の", spellEn: "fresh green,", tag: "green" },
      { label: "紫・ピンク系", labelEn: "Purple / Pink", spell: "魅惑的な紫やピンクの", spellEn: "charming purple or pink,", tag: "purple_pink" },
      { label: "白・黒・茶色系", labelEn: "White / Black / Brown", spell: "落ち着いたモノトーンや茶系の", spellEn: "sleek monochrome or earthy,", tag: "monochrome" }
    ]
  },
  {
    id: "texture",
    text: "触り心地やシルエットの特徴は？",
    textEn: "What texture or silhouette do you love?",
    choices: [
      { label: "もふもふ・ふわふわ", labelEn: "Fluffy & Furry", spell: "もふもふで", spellEn: "fluffy,", tag: "fluffy" },
      { label: "もちもち・ぷにぷに", labelEn: "Squishy & Soft", spell: "もちもちで", spellEn: "squishy,", tag: "squishy" },
      { label: "スマート・人型っぽい", labelEn: "Sleek & Humanoid", spell: "スマートな立ち姿で", spellEn: "sleek and humanoid,", tag: "humanoid" },
      { label: "翼がある・空を飛ぶ", labelEn: "Winged / Flying", spell: "翼を持っていて", spellEn: "winged,", tag: "winged" }
    ]
  },
  {
    id: "type_group",
    text: "好きなタイプの傾向は？",
    textEn: "Which type group do you prefer?",
    choices: [
      { label: "ほのお・でんき・ドラゴン", labelEn: "Fire / Electric / Dragon", spell: "熱い力を秘めた", spellEn: "blazing or electric,", tag: "type_hot" },
      { label: "みず・こおり・くさ", labelEn: "Water / Ice / Grass", spell: "自然の恵みを宿す", spellEn: "nature-blessed,", tag: "type_nature" },
      { label: "ゴースト・あく・どく", labelEn: "Ghost / Dark / Poison", spell: "影の魅力をまとう", spellEn: "shadowy,", tag: "type_dark" },
      { label: "フェアリー・エスパー", labelEn: "Fairy / Psychic", spell: "不思議な力を持つ", spellEn: "mystical,", tag: "type_magic" },
      { label: "かくとう・はがね", labelEn: "Fighting / Steel", spell: "揺るぎない芯を持つ", spellEn: "iron-willed,", tag: "type_steel_fight" },
      { label: "ノーマル・じめん", labelEn: "Normal / Ground", spell: "親しみやすい", spellEn: "down-to-earth,", tag: "type_normal" }
    ]
  },
  {
    id: "personality",
    text: "どんな性格・距離感が理想ですか？",
    textEn: "What personality or bond do you want?",
    choices: [
      { label: "一途で忠誠心が強い", labelEn: "Loyal & Devoted", spell: "トレーナーに一途な", spellEn: "deeply loyal,", tag: "loyal" },
      { label: "いたずら好き・やんちゃ", labelEn: "Playful & Mischievous", spell: "ちょっぴりいたずら好きな", spellEn: "playful,", tag: "playful" },
      { label: "マイペース・ツンデレ", labelEn: "Aloof / Independent", spell: "マイペースで孤高な", spellEn: "independent,", tag: "aloof" },
      { label: "おだやか・やさしい", labelEn: "Gentle & Sweet", spell: "穏やかでやさしい", spellEn: "gentle,", tag: "gentle" }
    ]
  },
  {
    id: "habitat",
    text: "一緒に過ごしたいシチュエーションは？",
    textEn: "Where would you spend time together?",
    choices: [
      { label: "お部屋やカフェでのんびり", labelEn: "Cozy Home / Café", spell: "日常に寄り添ってくれる", spellEn: "cozy home-loving,", tag: "city" },
      { label: "森や草原でのびのび", labelEn: "Forest & Nature", spell: "自然の中で輝く", spellEn: "nature-loving,", tag: "forest" },
      { label: "夜の街や月明かりの下", labelEn: "Moonlit Night", spell: "月明かりが似合う", spellEn: "moonlit,", tag: "night" },
      { label: "大空や広い海へ冒険", labelEn: "Sky or Ocean Adventure", spell: "冒険心をくすぐる", spellEn: "adventurous,", tag: "sky_sea" }
    ]
  },
  {
    id: "evolution",
    text: "進化や立ち位置のイメージは？",
    textEn: "What evolution stage or status?",
    choices: [
      { label: "進化前・そのままのかわいさ", labelEn: "Unevolved / Compact", spell: "そのままの姿が愛おしい", spellEn: "compact,", tag: "unevolved" },
      { label: "頼もしい最終進化", labelEn: "Final Evolution", spell: "極みに達した", spellEn: "fully evolved,", tag: "evolved" },
      { label: "伝説・幻の特別な存在", labelEn: "Legendary / Mythical", spell: "伝説に語られるような", spellEn: "legendary,", tag: "legend" }
    ]
  },
  {
    id: "motif",
    text: "グッとくるモチーフは？",
    textEn: "Which motif appeals to you?",
    choices: [
      { label: "動物・ペット系", labelEn: "Animal / Pet-like", spell: "動物らしい愛嬌のある", spellEn: "animal-like,", tag: "animal" },
      { label: "ドラゴン・怪獣系", labelEn: "Dragon / Monster", spell: "ロマンあふれる", spellEn: "dragon-like,", tag: "monster" },
      { label: "精霊・ゴースト・不思議系", labelEn: "Spirit / Ghostly", spell: "幻想的な", spellEn: "ethereal,", tag: "spirit" }
    ]
  },
  {
    id: "extra",
    text: "最後に、特別なこだわりを足すなら？",
    textEn: "Any final special preference?",
    choices: [
      { label: "最初の相棒（御三家）系", labelEn: "Starter Pokémon", spell: "旅の始まりの相棒のような", spellEn: "starter,", tag: "starter" },
      { label: "イーブイ系・変身系", labelEn: "Eevee Family / Shapeshifter", spell: "可能性を秘めた", spellEn: "ever-changing,", tag: "eevee_fam" },
      { label: "クセが強い・個性的", labelEn: "Quirky & Unique", spell: "唯一無二の個性を持つ", spellEn: "quirky and unique,", tag: "unique" },
      { label: "王道・みんなの人気者", labelEn: "Classic Fan Favorite", spell: "誰もが憧れる", spellEn: "iconic,", tag: "classic" }
    ]
  }
];

// 通信エラー時のバックアップ＆カスタム説明文用データ
const POKEMON_DATA = [
  {
    id: 25, name: "ピカチュウ", nameEn: "Pikachu",
    desc: "ほっぺの電気袋がチャームポイント。いつでも隣で笑顔をくれる永遠の相棒。",
    descEn: "Iconic electric cheeks and a bright smile—the timeless partner who stays by your side.",
    tags: ["cute", "small", "yellow", "fluffy", "type_hot", "loyal", "city", "unevolved", "animal", "classic"]
  },
  {
    id: 133, name: "イーブイ", nameEn: "Eevee",
    desc: "無限の可能性を秘めたもふもふの襟巻き。撫で心地は全ポケモン屈指。",
    descEn: "Fluffy collar and endless evolutionary potential. One of the softest partners around.",
    tags: ["cute", "small", "monochrome", "fluffy", "type_normal", "loyal", "city", "unevolved", "animal", "eevee_fam", "classic"]
  },
  {
    id: 778, name: "ミミッキュ", nameEn: "Mimikyu",
    desc: "寂しがり屋で布をかぶる健気な姿。少しミステリアスで守ってあげたくなる存在。",
    descEn: "Lonely and disguised in a rag—mysterious, sweet, and eager to be loved.",
    tags: ["cute", "mystery", "small", "yellow", "type_dark", "type_magic", "loyal", "night", "unevolved", "spirit", "classic"]
  },
  {
    id: 327, name: "パッチール", nameEn: "Spinda",
    desc: "ふらふら歩く姿と世界に一つだけのブチ模様！愛嬌たっぷりの個性派。",
    descEn: "Wobbly steps and a one-of-a-kind spot pattern—endlessly charming and unique.",
    tags: ["cute", "chill", "small", "red", "monochrome", "fluffy", "type_normal", "playful", "city", "unevolved", "animal", "unique"]
  }
];
