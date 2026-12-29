// 通信失敗時のバックアップ用データ（通常は起動時に全1,025匹＋リージョンフォームを読み込みます）
const POKEMON_DATA = [
  {
    id: 25,
    pokeId: 25,
    name: "ピカチュウ",
    nameEn: "Pikachu",
    tags: [
      "type_hot",
      "color_yellow",
      "size_small",
      "shape_animal",
      "stat_spd",
      "weight_light",
      "evo_evolved",
      "gen_1_2"
    ]
  },
  {
    id: 778,
    pokeId: 778,
    name: "ミミッキュ",
    nameEn: "Mimikyu",
    tags: [
      "type_dark",
      "type_magic",
      "color_yellow",
      "size_small",
      "shape_other",
      "stat_def",
      "stat_spd",
      "weight_light",
      "evo_basic",
      "gen_7_9"
    ]
  },
  {
    id: 133,
    pokeId: 133,
    name: "イーブイ",
    nameEn: "Eevee",
    tags: [
      "type_normal",
      "color_mono",
      "size_small",
      "shape_animal",
      "stat_def",
      "weight_light",
      "evo_basic",
      "gen_1_2",
      "special_eevee"
    ]
  }
];

// 質問リスト（日英バイリンガル）
const QUESTIONS = [
  {
    id: "type",
    text: "好きなタイプの傾向は？",
    textEn: "Which type vibe draws you in?",
    choices: [
      {
        label: "ほのお・でんき・ドラゴン",
        labelEn: "Fire / Electric / Dragon",
        tag: "type_hot",
        spell: "情熱や雷の力を持つ",
        spellEn: "fiery/electric/draconic"
      },
      {
        label: "みず・こおり・くさ",
        labelEn: "Water / Ice / Grass",
        tag: "type_nature",
        spell: "自然の恵みをまとう",
        spellEn: "water/ice/grass"
      },
      {
        label: "ゴースト・あく・どく",
        labelEn: "Ghost / Dark / Poison",
        tag: "type_dark",
        spell: "ミステリアスな影を帯びた",
        spellEn: "mysterious ghost/dark/poison"
      },
      {
        label: "フェアリー・エスパー",
        labelEn: "Fairy / Psychic",
        tag: "type_magic",
        spell: "不思議で可憐な",
        spellEn: "magical fairy/psychic"
      },
      {
        label: "いわ・かくとう・はがね",
        labelEn: "Rock / Fighting / Steel",
        tag: "type_steel_fight",
        spell: "たくましく頼もしい",
        spellEn: "sturdy rock/fighting/steel"
      },
      {
        label: "ノーマル・じめん・むし・ひこう",
        labelEn: "Normal / Ground / Bug / Flying",
        tag: "type_normal",
        spell: "親しみやすく自由な",
        spellEn: "free-spirited normal/ground/bug/flying"
      }
    ]
  },
  {
    id: "color",
    text: "惹かれる色合いはどれですか？（オレンジは赤・黄のどちらでもOK）",
    textEn: "Which color palette appeals to you? (Orange works in Red or Yellow)",
    choices: [
      {
        label: "赤・オレンジ系",
        labelEn: "Red / Orange",
        tag: "color_red",
        spell: "赤やオレンジの",
        spellEn: "vivid red/orange"
      },
      {
        label: "青・水色系",
        labelEn: "Blue / Light Blue",
        tag: "color_blue",
        spell: "青や水色の",
        spellEn: "cool blue"
      },
      {
        label: "黄・オレンジ・ゴールド系",
        labelEn: "Yellow / Orange / Gold",
        tag: "color_yellow",
        spell: "黄・オレンジ・ゴールドの",
        spellEn: "bright yellow/orange/gold"
      },
      {
        label: "緑・黄緑系",
        labelEn: "Green / Lime",
        tag: "color_green",
        spell: "緑の",
        spellEn: "fresh green"
      },
      {
        label: "紫・ピンク系",
        labelEn: "Purple / Pink",
        tag: "color_purple_pink",
        spell: "紫やピンクの",
        spellEn: "dreamy purple/pink"
      },
      {
        label: "白・黒・茶・グレー系",
        labelEn: "White / Black / Brown / Gray",
        tag: "color_mono",
        spell: "白・黒・茶・グレーの",
        spellEn: "classic white/black/brown/gray"
      }
    ]
  },
  {
    id: "size",
    text: "大きさの好みは？",
    textEn: "What size feels just right?",
    choices: [
      {
        label: "小さい（〜0.7m・抱っこサイズ）",
        labelEn: "Small (up to 0.7m)",
        tag: "size_small",
        spell: "小さくて愛らしい",
        spellEn: "tiny"
      },
      {
        label: "中くらい（0.8m〜1.5m・相棒サイズ）",
        labelEn: "Medium (0.8–1.5m)",
        tag: "size_medium",
        spell: "ちょうどいい相棒サイズの",
        spellEn: "partner-sized"
      },
      {
        label: "大きい（1.6m〜・迫力サイズ）",
        labelEn: "Large (1.6m+)",
        tag: "size_large",
        spell: "大きくて迫力のある",
        spellEn: "big/impressive"
      }
    ]
  },
  {
    id: "shape",
    text: "体型やシルエットの特徴は？（図鑑の公式分類ベース）",
    textEn: "Which body silhouette fits best? (Based on Pokédex shape groups)",
    choices: [
      {
        label: "4本足・動物っぽい",
        labelEn: "Quadruped / 4-legged",
        tag: "shape_animal",
        spell: "4本足で駆け回る",
        spellEn: "four-legged"
      },
      {
        label: "2本足・直立・人型",
        labelEn: "Upright / Humanoid",
        tag: "shape_humanoid",
        spell: "2本足で凛々しい",
        spellEn: "upright"
      },
      {
        label: "翼・羽がある・ひこう",
        labelEn: "Winged / Flying",
        tag: "shape_winged",
        spell: "翼を広げる",
        spellEn: "winged"
      },
      {
        label: "まるい・不定形・ドレス状・複数頭",
        labelEn: "Round / Blob / Dress / Multi-head",
        tag: "shape_round",
        spell: "まるみや個性あふれる",
        spellEn: "round/blob-like"
      },
      {
        label: "にょろにょろ・むし殻・さかな等",
        labelEn: "Squiggle / Bug Armor / Fish / Other",
        tag: "shape_other",
        spell: "ユニークなフォルムの",
        spellEn: "uniquely shaped"
      }
    ]
  },
  {
    id: "stat",
    text: "強さや雰囲気のタイプは？",
    textEn: "What battle vibe or strength do you prefer?",
    choices: [
      {
        label: "攻撃が得意・カッコいいアタッカー",
        labelEn: "Strong Attacker (Atk / Sp. Atk)",
        tag: "stat_atk",
        spell: "頼れる攻撃力を持った",
        spellEn: "hard-hitting"
      },
      {
        label: "タフで頼もしい・癒やし系タンク",
        labelEn: "Tough Tank (HP / Def / Sp. Def)",
        tag: "stat_def",
        spell: "タフで安心感のある",
        spellEn: "sturdy/reassuring"
      },
      {
        label: "素早くてスタイリッシュ",
        labelEn: "Fast & Stylish (Speed)",
        tag: "stat_spd",
        spell: "素早くてスマートな",
        spellEn: "swift/stylish"
      }
    ]
  },
  {
    id: "weight",
    text: "重さのイメージは？",
    textEn: "What weight class feels right?",
    choices: [
      {
        label: "軽やか（〜15kg）",
        labelEn: "Light (up to 15kg)",
        tag: "weight_light",
        spell: "軽やかな",
        spellEn: "lightweight"
      },
      {
        label: "ほどよい重み（15〜60kg）",
        labelEn: "Medium (15–60kg)",
        tag: "weight_mid",
        spell: "ほどよい重みの",
        spellEn: "well-balanced"
      },
      {
        label: "ずっしり重量級（60kg〜）",
        labelEn: "Heavy (60kg+)",
        tag: "weight_heavy",
        spell: "ずっしりとした",
        spellEn: "heavyweight"
      }
    ]
  },
  {
    id: "evo",
    text: "進化やポジションの好みは？",
    textEn: "What evolutionary stage do you prefer?",
    choices: [
      {
        label: "進化前・単体ポケモン系",
        labelEn: "Basic / Single-stage",
        tag: "evo_basic",
        spell: "原石のように輝く",
        spellEn: "basic/single-stage"
      },
      {
        label: "進化後・頼もしい姿",
        labelEn: "Evolved Form",
        tag: "evo_evolved",
        spell: "成長して頼もしい",
        spellEn: "evolved"
      },
      {
        label: "伝説・幻の特別な存在",
        labelEn: "Legendary / Mythical",
        tag: "evo_legend",
        spell: "神話に語られる特別な",
        spellEn: "legendary/mythical"
      }
    ]
  },
  {
    id: "gen",
    text: "思い出の地方は？",
    textEn: "Which region feels most nostalgic or exciting?",
    choices: [
      {
        label: "カントー・ジョウト（第1〜2世代）",
        labelEn: "Kanto / Johto (Gen 1–2)",
        tag: "gen_1_2",
        spell: "王道の地方出身の",
        spellEn: "classic Kanto/Johto"
      },
      {
        label: "ホウエン・シンオウ（第3〜4世代）",
        labelEn: "Hoenn / Sinnoh (Gen 3–4)",
        tag: "gen_3_4",
        spell: "豊かな大地出身の",
        spellEn: "Hoenn/Sinnoh"
      },
      {
        label: "イッシュ・カロス（第5〜6世代）",
        labelEn: "Unova / Kalos (Gen 5–6)",
        tag: "gen_5_6",
        spell: "華やかな地方出身の",
        spellEn: "Unova/Kalos"
      },
      {
        label: "アローラ・ガラル・ヒスイ・パルデア（第7〜9世代）",
        labelEn: "Alola / Galar / Hisui / Paldea (Gen 7–9)",
        tag: "gen_7_9",
        spell: "新たな風吹く地方出身の",
        spellEn: "modern-era"
      }
    ]
  },
  {
    id: "special",
    text: "特別な枠のこだわりはありますか？",
    textEn: "Looking for a special category?",
    choices: [
      {
        label: "旅立ちの相棒（御三家系統）",
        labelEn: "Starter Pokémon Line",
        tag: "special_starter",
        spell: "旅立ちの相棒となる",
        spellEn: "starter"
      },
      {
        label: "イーブイとその進化系",
        labelEn: "Eevee & Eeveelutions",
        tag: "special_eevee",
        spell: "無限の可能性を秘めた",
        spellEn: "Eevee-family"
      }
    ]
  }
];
