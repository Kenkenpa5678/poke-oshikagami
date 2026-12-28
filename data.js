// 質問データ（label: ボタン表示, spell: 詠唱時の言葉, tag: マッチング用ID）
const QUESTIONS = [
  {
    id: "vibe",
    text: "どんな雰囲気のポケモンに惹かれますか？",
    choices: [
      { label: "とにかくかわいい", spell: "愛らしくて", tag: "cute" },
      { label: "かっこよくて凛々しい", spell: "凛々しくかっこよくて", tag: "cool" },
      { label: "美しくて気品がある", spell: "気品あふれる美しさで", tag: "beautiful" },
      { label: "ちょっと不気味・ミステリアス", spell: "ミステリアスで", tag: "mystery" },
      { label: "ゆるくて癒やされる", spell: "ゆるくて癒やされる", tag: "chill" },
      { label: "強そう・頼もしい", spell: "頼もしくて強そうな", tag: "strong" }
    ]
  },
  {
    id: "size",
    text: "サイズ感の好みはありますか？",
    choices: [
      { label: "肩に乗る・抱っこできる小ささ", spell: "小さくて抱きしめたくなる", tag: "small" },
      { label: "人と同じくらい・相棒感", spell: "隣に並んで歩ける", tag: "medium" },
      { label: "大きくて迫力がある", spell: "大きくて頼りになる", tag: "large" }
    ]
  },
  {
    id: "color",
    text: "惹かれる色合いはどれですか？",
    choices: [
      { label: "赤・オレンジ系", spell: "情熱的な赤や橙色の", tag: "red" },
      { label: "青・水色系", spell: "澄んだ青色の", tag: "blue" },
      { label: "黄・ゴールド系", spell: "明るい黄色の", tag: "yellow" },
      { label: "緑系", spell: "爽やかな緑色の", tag: "green" },
      { label: "紫・ピンク系", spell: "魅惑的な紫やピンクの", tag: "purple_pink" },
      { label: "白・黒・モノトーン系", spell: "洗練された白や黒の", tag: "monochrome" }
    ]
  },
  {
    id: "texture",
    text: "触り心地や見た目の特徴は？",
    choices: [
      { label: "もふもふ・ふわふわ", spell: "もふもふで", tag: "fluffy" },
      { label: "もちもち・ぷにぷに", spell: "もちもちで", tag: "squishy" },
      { label: "スマート・人型っぽい", spell: "スマートな立ち姿で", tag: "humanoid" },
      { label: "翼がある・空を飛ぶ", spell: "翼を持っていて", tag: "winged" }
    ]
  },
  {
    id: "type_group",
    text: "好きなタイプの傾向は？",
    choices: [
      { label: "ほのお・でんき・ドラゴン", spell: "熱い力を秘めた", tag: "type_hot" },
      { label: "みず・こおり・くさ", spell: "自然の恵みを宿す", tag: "type_nature" },
      { label: "ゴースト・あく・どく", spell: "影の魅力をまとう", tag: "type_dark" },
      { label: "フェアリー・エスパー", spell: "不思議な力を持つ", tag: "type_magic" },
      { label: "かくとう・はがね", spell: "揺るぎない芯を持つ", tag: "type_steel_fight" },
      { label: "ノーマル・じめん", spell: "親しみやすい", tag: "type_normal" }
    ]
  },
  {
    id: "trait",
    text: "さらにこだわりを足すなら？",
    choices: [
      { label: "最初の相棒（御三家）系", spell: "旅の始まりの相棒のような", tag: "starter" },
      { label: "伝説・幻の特別な存在", spell: "伝説に語られるような", tag: "legend" },
      { label: "いたずら好き・小悪魔系", spell: "ちょっぴりいたずら好きな", tag: "playful" },
      { label: "忠誠心が強い・一途", spell: "トレーナーに一途な", tag: "loyal" }
    ]
  }
];

// ポケモンデータ（idは全国図鑑番号）
const POKEMON_DATA = [
  {
    id: 25,
    name: "ピカチュウ",
    desc: "ほっぺの電気袋がチャームポイント。いつでも隣で笑顔をくれる永遠の相棒。",
    tags: ["cute", "small", "yellow", "fluffy", "type_hot", "loyal"]
  },
  {
    id: 133,
    name: "イーブイ",
    desc: "無限の可能性を秘めたもふもふの襟巻き。撫で心地は全ポケモン屈指。",
    tags: ["cute", "small", "fluffy", "type_normal", "loyal"]
  },
  {
    id: 6,
    name: "リザードン",
    desc: "熱い炎と大きな翼を持つ王道のかっこよさ。頼もしさはピカイチ。",
    tags: ["cool", "strong", "large", "red", "winged", "type_hot", "starter"]
  },
  {
    id: 94,
    name: "ゲンガー",
    desc: "ニヤリと笑う影のいたずらっ子。ちょっぴり怖くて、でも目が離せない魅力。",
    tags: ["mystery", "cute", "medium", "purple_pink", "squishy", "type_dark", "playful"]
  },
  {
    id: 448,
    name: "ルカリオ",
    desc: "波導を操る孤高の騎士。クールな佇まいとトレーナーへの強い信頼が魅力。",
    tags: ["cool", "strong", "medium", "blue", "humanoid", "type_steel_fight", "loyal"]
  },
  {
    id: 282,
    name: "サーナイト",
    desc: "トレーナーを守るためならブラックホールすら生み出す、気高く一途な守護者。",
    tags: ["beautiful", "medium", "monochrome", "green", "humanoid", "type_magic", "loyal"]
  },
  {
    id: 778,
    name: "ミミッキュ",
    desc: "寂しがり屋で布をかぶる健気な姿。少しミステリアスで守ってあげたくなる存在。",
    tags: ["cute", "mystery", "small", "yellow", "type_dark", "type_magic", "loyal"]
  },
  {
    id: 143,
    name: "カビゴン",
    desc: "食べて寝るだけの究極の癒やし系。大きなお腹の上で一緒にお昼寝したい。",
    tags: ["chill", "large", "blue", "monochrome", "squishy", "type_normal"]
  },
  {
    id: 700,
    name: "ニンフィア",
    desc: "リボンのような触角で気持ちを和らげる、あざとかわいいフェアリーの代表格。",
    tags: ["cute", "beautiful", "medium", "purple_pink", "monochrome", "fluffy", "type_magic", "loyal"]
  },
  {
    id: 197,
    name: "ブラッキー",
    desc: "月明かりの下で輪っかが輝くクールな美しさ。静かに寄り添ってくれる夜の相棒。",
    tags: ["cool", "beautiful", "mystery", "medium", "monochrome", "yellow", "type_dark", "loyal"]
  },
  {
    id: 658,
    name: "ゲッコウガ",
    desc: "水手裏剣を操る忍者のようにスタイリッシュ。スピード感あふれるカッコよさ。",
    tags: ["cool", "strong", "medium", "blue", "humanoid", "type_nature", "type_dark", "starter"]
  },
  {
    id: 980,
    name: "ドオー",
    desc: "もちもちのフォルムとつぶらな瞳。見ているだけで力が抜ける現代の癒やし王。",
    tags: ["chill", "cute", "large", "monochrome", "squishy", "type_dark", "type_normal"]
  },
  {
    id: 959,
    name: "デカヌチャン",
    desc: "小さな体に巨大なハンマー！やんちゃで豪快なギャップがたまらない。",
    tags: ["cute", "strong", "small", "purple_pink", "humanoid", "type_magic", "type_steel_fight", "playful"]
  },
  {
    id: 906,
    name: "ニャオハ",
    desc: "気まぐれで甘えん坊な草猫。かまってあげないと拗ねるところも愛おしい。",
    tags: ["cute", "small", "green", "fluffy", "type_nature", "starter", "playful"]
  },
  {
    id: 393,
    name: "ポッチャマ",
    desc: "プライドが高くてちょっとドジ。一生懸命な姿につい応援したくなるペンギン。",
    tags: ["cute", "small", "blue", "type_nature", "starter", "playful"]
  },
  {
    id: 722,
    name: "モクロー",
    desc: "まんまるボディのフクロウ。カバンの中でスヤスヤ眠る姿は癒やしの極み。",
    tags: ["cute", "chill", "small", "green", "winged", "fluffy", "type_nature", "starter"]
  },
  {
    id: 132,
    name: "メタモン",
    desc: "どんな姿にも変身できるゆるかわスライム。ちょっと抜けた顔がクセになる。",
    tags: ["chill", "mystery", "small", "purple_pink", "squishy", "type_normal", "playful"]
  },
  {
    id: 384,
    name: "レックウザ",
    desc: "オゾン層を舞う天空の覇者。圧倒的な威厳と美しさを兼ね備えた伝説の龍。",
    tags: ["cool", "strong", "beautiful", "large", "green", "winged", "type_hot", "legend"]
  },
  {
    id: 385,
    name: "ジラーチ",
    desc: "千年に一度目覚めて願いを叶える星の幻。神秘的で儚いかわいさ。",
    tags: ["cute", "mystery", "small", "yellow", "monochrome", "type_magic", "type_steel_fight", "legend"]
  },
  {
    id: 937,
    name: "ソウブレイズ",
    desc: "怨念の炎を纏う双剣の騎士。ダークでスタイリッシュな魅力が突き刺さる。",
    tags: ["cool", "mystery", "strong", "medium", "purple_pink", "monochrome", "humanoid", "type_hot", "type_dark"]
  }
];
