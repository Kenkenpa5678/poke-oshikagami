// 質問データ（10問・日英併記）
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

// ポケモンデータ（40匹・日英併記）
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
    id: 134, name: "シャワーズ", nameEn: "Vaporeon",
    desc: "水に溶け込む美しいヒレの持ち主。涼やかで優雅な水辺の相棒。",
    descEn: "Graceful fins that blend seamlessly into water—a cool, elegant aquatic companion.",
    tags: ["beautiful", "cute", "medium", "blue", "squishy", "type_nature", "gentle", "sky_sea", "evolved", "animal", "eevee_fam"]
  },
  {
    id: 135, name: "サンダース", nameEn: "Jolteon",
    desc: "逆立つ毛並みと電光石火のスピード！クールで頼れる雷の相棒。",
    descEn: "Spiky fur and lightning-fast reflexes. A sleek, energetic electric partner.",
    tags: ["cool", "medium", "yellow", "type_hot", "aloof", "city", "evolved", "animal", "eevee_fam"]
  },
  {
    id: 136, name: "ブースター", nameEn: "Flareon",
    desc: "ほわほわの毛並みと温かい体温。寒い日にぎゅっと抱きしめたいもふもふ枠。",
    descEn: "Super fluffy fur and a warm heart—the ultimate cozy partner for chilly days.",
    tags: ["cute", "medium", "red", "fluffy", "type_hot", "gentle", "city", "evolved", "animal", "eevee_fam"]
  },
  {
    id: 196, name: "エーフィ", nameEn: "Espeon",
    desc: "額の宝石が輝く気高きエスパー。トレーナーの気持ちを敏感に察してくれる。",
    descEn: "A noble Psychic-type with a glowing gem who senses its trainer's every feeling.",
    tags: ["beautiful", "cool", "medium", "purple_pink", "type_magic", "loyal", "city", "evolved", "animal", "eevee_fam"]
  },
  {
    id: 197, name: "ブラッキー", nameEn: "Umbreon",
    desc: "月明かりの下で輪っかが輝くクールな美しさ。静かに寄り添ってくれる夜の相棒。",
    descEn: "Glowing rings under the moonlight—a calm, stylish nocturnal companion.",
    tags: ["cool", "beautiful", "mystery", "medium", "monochrome", "yellow", "type_dark", "loyal", "aloof", "night", "evolved", "animal", "eevee_fam", "classic"]
  },
  {
    id: 470, name: "リーフィア", nameEn: "Leafeon",
    desc: "光合成で澄んだ空気を生み出す森の精霊のような存在。爽やかで穏やか。",
    descEn: "Like a forest spirit that purifies the air—fresh, serene, and nature-loving.",
    tags: ["beautiful", "cute", "medium", "green", "type_nature", "gentle", "forest", "evolved", "animal", "eevee_fam"]
  },
  {
    id: 471, name: "グレイシア", nameEn: "Glaceon",
    desc: "ダイヤモンドダストを舞わせる凛とした美しさ。クールで気品あふれる氷の姫。",
    descEn: "Creates sparkling diamond dust with poised, icy elegance.",
    tags: ["beautiful", "cool", "medium", "blue", "type_nature", "aloof", "sky_sea", "evolved", "animal", "eevee_fam"]
  },
  {
    id: 700, name: "ニンフィア", nameEn: "Sylveon",
    desc: "リボンのような触角で気持ちを和らげる、あざとかわいいフェアリーの代表格。",
    descEn: "Soothing ribbon-like feelers and pastel charm—the beloved Fairy-type icon.",
    tags: ["cute", "beautiful", "medium", "purple_pink", "monochrome", "fluffy", "type_magic", "loyal", "gentle", "city", "evolved", "animal", "eevee_fam", "classic"]
  },
  {
    id: 6, name: "リザードン", nameEn: "Charizard",
    desc: "熱い炎と大きな翼を持つ王道のかっこよさ。頼もしさはピカイチ。",
    descEn: "Blazing flames and mighty wings—the classic symbol of power and reliability.",
    tags: ["cool", "strong", "large", "red", "winged", "type_hot", "loyal", "sky_sea", "evolved", "monster", "starter", "classic"]
  },
  {
    id: 94, name: "ゲンガー", nameEn: "Gengar",
    desc: "ニヤリと笑う影のいたずらっ子。ちょっぴり怖くて、でも目が離せない魅力。",
    descEn: "A mischievous grin in the shadows—spooky, playful, and impossible to resist.",
    tags: ["mystery", "cute", "medium", "purple_pink", "squishy", "type_dark", "playful", "night", "evolved", "spirit", "classic"]
  },
  {
    id: 143, name: "カビゴン", nameEn: "Snorlax",
    desc: "食べて寝るだけの究極の癒やし系。大きなお腹の上で一緒にお昼寝したい。",
    descEn: "Eat, sleep, repeat. The ultimate laid-back giant with the comfiest belly for naps.",
    tags: ["chill", "large", "blue", "monochrome", "squishy", "type_normal", "gentle", "forest", "evolved", "monster", "classic"]
  },
  {
    id: 132, name: "メタモン", nameEn: "Ditto",
    desc: "どんな姿にも変身できるゆるかわスライム。ちょっと抜けた顔がクセになる。",
    descEn: "A squishy shapeshifter with a delightfully blank face that steals hearts.",
    tags: ["chill", "mystery", "small", "purple_pink", "squishy", "type_normal", "playful", "city", "unevolved", "spirit", "eevee_fam", "unique"]
  },
  {
    id: 151, name: "ミュウ", nameEn: "Mew",
    desc: "すべてのポケモンの遺伝子を持つ無邪気な幻。気まぐれで愛らしいピンクの奇跡。",
    descEn: "Playful, mythical, and full of wonder—a rare pink miracle that floats with joy.",
    tags: ["cute", "mystery", "small", "purple_pink", "type_magic", "playful", "sky_sea", "legend", "spirit", "classic"]
  },
  {
    id: 104, name: "カラカラ", nameEn: "Cubone",
    desc: "骨のヘルメットをかぶる健気な姿。少し切なくて、ぎゅっと守ってあげたくなる。",
    descEn: "Wearing its skull helmet with quiet courage—a tender soul you'll want to protect.",
    tags: ["cute", "mystery", "small", "monochrome", "type_normal", "loyal", "night", "unevolved", "monster", "unique"]
  },
  {
    id: 175, name: "トゲピー", nameEn: "Togepi",
    desc: "殻の中に幸せを詰めた小さな天使。そばにいるだけで笑顔にしてくれる。",
    descEn: "A tiny shell packed with happiness—just being near it brightens your day.",
    tags: ["cute", "chill", "small", "monochrome", "yellow", "type_magic", "gentle", "city", "unevolved", "spirit"]
  },
  {
    id: 194, name: "ウパー", nameEn: "Wooper",
    desc: "のほほんとした笑顔が最強の癒やし。見ているだけで悩みが吹き飛ぶかわいさ。",
    descEn: "Pure, carefree smiles—one look at this cheerful little friend melts stress away.",
    tags: ["cute", "chill", "small", "blue", "squishy", "type_nature", "type_normal", "gentle", "sky_sea", "unevolved", "animal", "unique"]
  },
  {
    id: 282, name: "サーナイト", nameEn: "Gardevoir",
    desc: "トレーナーを守るためなら全力で戦う、気高く一途な守護者。",
    descEn: "A graceful, devoted guardian who will protect its trainer against anything.",
    tags: ["beautiful", "medium", "monochrome", "green", "humanoid", "type_magic", "loyal", "gentle", "city", "evolved", "spirit", "classic"]
  },
  {
    id: 327, name: "パッチール", nameEn: "Spinda",
    desc: "ふらふら歩く姿と世界に一つだけのブチ模様！愛嬌たっぷりの個性派。",
    descEn: "Wobbly steps and a one-of-a-kind spot pattern—endlessly charming and unique.",
    tags: ["cute", "chill", "small", "red", "monochrome", "fluffy", "type_normal", "playful", "city", "unevolved", "animal", "unique"]
  },
  {
    id: 384, name: "レックウザ", nameEn: "Rayquaza",
    desc: "オゾン層を舞う天空の覇者。圧倒的な威厳と美しさを兼ね備えた伝説の龍。",
    descEn: "Ruler of the ozone layer—a majestic legendary dragon of awe-inspiring power.",
    tags: ["cool", "strong", "beautiful", "large", "green", "winged", "type_hot", "aloof", "sky_sea", "legend", "monster", "classic"]
  },
  {
    id: 385, name: "ジラーチ", nameEn: "Jirachi",
    desc: "千年に一度目覚めて願いを叶える星の幻。神秘的で儚いかわいさ。",
    descEn: "A mythical star that grants wishes—ethereal, gentle, and full of magic.",
    tags: ["cute", "mystery", "small", "yellow", "monochrome", "type_magic", "type_steel_fight", "gentle", "night", "legend", "spirit"]
  },
  {
    id: 393, name: "ポッチャマ", nameEn: "Piplup",
    desc: "プライドが高くてちょっとドジ。一生懸命な姿につい応援したくなるペンギン。",
    descEn: "Proud yet adorably clumsy—a determined little penguin you can't help cheering for.",
    tags: ["cute", "small", "blue", "type_nature", "playful", "sky_sea", "unevolved", "animal", "starter", "classic"]
  },
  {
    id: 445, name: "ガブリアス", nameEn: "Garchomp",
    desc: "ジェット機並みのスピードで駆ける陸の王者。圧倒的な強さとカッコよさ。",
    descEn: "Supersonic speed and apex power—the ultimate fierce dragon powerhouse.",
    tags: ["cool", "strong", "large", "blue", "red", "type_hot", "type_normal", "aloof", "sky_sea", "evolved", "monster", "classic"]
  },
  {
    id: 448, name: "ルカリオ", nameEn: "Lucario",
    desc: "波導を操る孤高の騎士。クールな佇まいとトレーナーへの強い信頼が魅力。",
    descEn: "An aura-sensing knight—cool, composed, and deeply bonded with its trainer.",
    tags: ["cool", "strong", "medium", "blue", "monochrome", "humanoid", "type_steel_fight", "loyal", "city", "evolved", "animal", "classic"]
  },
  {
    id: 570, name: "ゾロア", nameEn: "Zorua",
    desc: "化けて驚かせるのが大好きな小悪魔キツネ。クールさと甘えん坊のギャップが最高。",
    descEn: "A mischievous illusion fox blending sleek dark charm with playful energy.",
    tags: ["cute", "mystery", "small", "monochrome", "red", "fluffy", "type_dark", "playful", "night", "unevolved", "animal"]
  },
  {
    id: 571, name: "ゾロアーク", nameEn: "Zoroark",
    desc: "幻影を操り仲間を守るダークヒーロー。なびくたてがみが圧倒的にスタイリッシュ。",
    descEn: "Master of illusions who fiercely protects its pack with dark, stylish flair.",
    tags: ["cool", "mystery", "strong", "medium", "monochrome", "red", "humanoid", "type_dark", "loyal", "aloof", "night", "evolved", "animal"]
  },
  {
    id: 658, name: "ゲッコウガ", nameEn: "Greninja",
    desc: "水手裏剣を操る忍者のようにスタイリッシュ。スピード感あふれるカッコよさ。",
    descEn: "Swift as a shadow with water shurikens—the ultimate stylish ninja partner.",
    tags: ["cool", "strong", "medium", "blue", "humanoid", "type_nature", "type_dark", "aloof", "night", "evolved", "animal", "starter", "classic"]
  },
  {
    id: 706, name: "ヌメルゴン", nameEn: "Goodra",
    desc: "強大なドラゴンなのに超人懐っこい！ぎゅっとハグしてくる癒やし系大物。",
    descEn: "A mighty dragon with a giant, affectionate heart who loves giving squishy hugs.",
    tags: ["cute", "chill", "strong", "large", "purple_pink", "squishy", "type_hot", "gentle", "loyal", "forest", "evolved", "monster"]
  },
  {
    id: 722, name: "モクロー", nameEn: "Rowlet",
    desc: "まんまるボディのフクロウ。カバンの中でスヤスヤ眠る姿は癒やしの極み。",
    descEn: "A round, sleepy owl who loves napping in backpacks—pure cozy perfection.",
    tags: ["cute", "chill", "small", "green", "monochrome", "winged", "fluffy", "type_nature", "gentle", "forest", "unevolved", "animal", "starter"]
  },
  {
    id: 778, name: "ミミッキュ", nameEn: "Mimikyu",
    desc: "寂しがり屋で布をかぶる健気な姿。少しミステリアスで守ってあげたくなる存在。",
    descEn: "Lonely and disguised in a rag—mysterious, sweet, and eager to be loved.",
    tags: ["cute", "mystery", "small", "yellow", "type_dark", "type_magic", "loyal", "night", "unevolved", "spirit", "classic"]
  },
  {
    id: 813, name: "ヒバニー", nameEn: "Scorbunny",
    desc: "元気いっぱいに駆け回る炎のウサギ。一緒にいると毎日が明るくなる！",
    descEn: "Boundless energy and fiery spirit—a lively rabbit who makes every day brighter.",
    tags: ["cute", "cool", "small", "red", "monochrome", "fluffy", "type_hot", "playful", "city", "unevolved", "animal", "starter"]
  },
  {
    id: 877, name: "モルペコ", nameEn: "Morpeko",
    desc: "お腹が空くと豹変するギャップの塊！食べることが大好きな愛らしい食いしん坊。",
    descEn: "Sweet when full, hangry when empty—an adorable little foodie full of attitude.",
    tags: ["cute", "small", "yellow", "monochrome", "fluffy", "type_hot", "type_dark", "playful", "city", "unevolved", "animal", "unique"]
  },
  {
    id: 906, name: "ニャオハ", nameEn: "Sprigatito",
    desc: "気まぐれで甘えん坊な草猫。かまってあげないと拗ねるところも愛おしい。",
    descEn: "An affectionate yet sassy grass kitten who demands all your attention.",
    tags: ["cute", "small", "green", "fluffy", "type_nature", "playful", "city", "unevolved", "animal", "starter"]
  },
  {
    id: 909, name: "ホゲータ", nameEn: "Fuecoco",
    desc: "のんびり屋で食いしん坊なほのおワニ。とぼけた表情が最高にチャーミング。",
    descEn: "Laid-back, cheerful, and always hungry—a lovable fire croc with zero stress.",
    tags: ["cute", "chill", "small", "red", "type_hot", "gentle", "city", "unevolved", "monster", "starter", "unique"]
  },
  {
    id: 937, name: "ソウブレイズ", nameEn: "Ceruledge",
    desc: "怨念の炎を纏う双剣の騎士。ダークでスタイリッシュな魅力が突き刺さる。",
    descEn: "A dual-blazing blade knight radiating dark, sleek, unforgettable aura.",
    tags: ["cool", "mystery", "strong", "medium", "purple_pink", "monochrome", "humanoid", "type_hot", "type_dark", "aloof", "night", "evolved", "spirit"]
  },
  {
    id: 959, name: "デカヌチャン", nameEn: "Tinkaton",
    desc: "小さな体に巨大なハンマー！やんちゃで豪快なギャップがたまらない。",
    descEn: "Tiny frame, massive hammer! A bold, cheeky powerhouse with irresistible charm.",
    tags: ["cute", "strong", "small", "purple_pink", "humanoid", "type_magic", "type_steel_fight", "playful", "city", "evolved", "unique"]
  },
  {
    id: 980, name: "ドオー", nameEn: "Clodsire",
    desc: "もちもちのフォルムとつぶらな瞳。見ているだけで力が抜ける現代の癒やし王。",
    descEn: "Squishy, round, and blissfully chill—the modern king of cozy relaxation.",
    tags: ["chill", "cute", "large", "monochrome", "squishy", "type_dark", "type_normal", "gentle", "forest", "evolved", "animal", "unique"]
  },
  {
    id: 149, name: "カイリュー", nameEn: "Dragonite",
    desc: "海難救助もこなす優しき最強ドラゴン。頼もしさと丸っこい可愛さのいいとこ取り。",
    descEn: "Kindhearted yet tremendously strong—a gentle giant soaring across the seas.",
    tags: ["strong", "cute", "large", "yellow", "red", "winged", "type_hot", "gentle", "loyal", "sky_sea", "evolved", "monster", "classic"]
  },
  {
    id: 609, name: "シャンデラ", nameEn: "Chandelure",
    desc: "妖しく美しい紫の炎を灯すシャンデリア。ゴシックで幻想的な雰囲気の極み。",
    descEn: "Flickering with eerie purple flames—pure gothic elegance and mystery.",
    tags: ["beautiful", "mystery", "medium", "purple_pink", "monochrome", "type_hot", "type_dark", "aloof", "night", "evolved", "spirit", "unique"]
  }
];
