if (typeof tailwind !== 'undefined') {
    tailwind.config = {
        theme: {
            extend: {
                fontFamily: {
                    sans: ['"Noto Sans JP"', 'Inter', 'sans-serif'],
                },
            }
        }
    };
}

const typeColors = {
    "ノーマル": { bg: "bg-slate-400", text: "text-white" },
    "ほのお": { bg: "bg-orange-500", text: "text-white" },
    "みず": { bg: "bg-blue-500", text: "text-white" },
    "でんき": { bg: "bg-amber-400", text: "text-slate-900" },
    "くさ": { bg: "bg-emerald-500", text: "text-white" },
    "こおり": { bg: "bg-cyan-400", text: "text-slate-900" },
    "かくとう": { bg: "bg-rose-600", text: "text-white" },
    "どく": { bg: "bg-purple-500", text: "text-white" },
    "じめん": { bg: "bg-amber-600", text: "text-white" },
    "ひこう": { bg: "bg-indigo-400", text: "text-white" },
    "エスパー": { bg: "bg-pink-500", text: "text-white" },
    "むし": { bg: "bg-lime-500", text: "text-slate-900" },
    "いわ": { bg: "bg-stone-500", text: "text-white" },
    "ゴースト": { bg: "bg-violet-700", text: "text-white" },
    "ドラゴン": { bg: "bg-blue-700", text: "text-white" },
    "あく": { bg: "bg-zinc-800", text: "text-white" },
    "はがね": { bg: "bg-slate-500", text: "text-white" },
    "フェアリー": { bg: "bg-pink-300", text: "text-slate-900" }
};

const typeEnToJp = {
    "normal": "ノーマル", "fire": "ほのお", "water": "みず", "electric": "でんき",
    "grass": "くさ", "ice": "こおり", "fighting": "かくとう", "poison": "どく",
    "ground": "じめん", "flying": "ひこう", "psychic": "エスパー", "bug": "むし",
    "rock": "いわ", "ghost": "ゴースト", "dragon": "ドラゴン", "dark": "あく",
    "steel": "はがね", "fairy": "フェアリー"
};

// オフライン・通信遮断時でも100%確実に表示される安全なインラインSVGモンスターボール
const POKEBALL_FALLBACK_SVG = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='46' fill='%23ef4444' stroke='%231e293b' stroke-width='6'/%3E%3Cpath d='M 4 50 A 46 46 0 0 0 96 50 Z' fill='%23ffffff' stroke='%231e293b' stroke-width='6'/%3E%3Cline x1='4' y1='50' x2='96' y2='50' stroke='%231e293b' stroke-width='6'/%3E%3Ccircle cx='50' cy='50' r='14' fill='%23ffffff' stroke='%231e293b' stroke-width='6'/%3E%3Ccircle cx='50' cy='50' r='6' fill='%2394a3b8'/%3E%3C/svg%3E";
window.POKEBALL_FALLBACK_SVG = POKEBALL_FALLBACK_SVG;

// 全ポケモンの公式アートワーク画像を100%確実に生成・補完する関数
function getPokemonImageUrl(p) {
    if (!p) return POKEBALL_FALLBACK_SVG;

    // 既に有効な外部画像URLがある場合はそれを使用（ただしモンスターボールSVGや空文字を除く）
    if (p.image && typeof p.image === 'string' && p.image.startsWith('http') && !p.image.includes('data:image')) {
        return p.image;
    }

    const id = p.id;
    const baseId = p.baseId || p.id;

    // 特殊フォルム（ID 10000〜）の場合、まずは自身のアートワークURL
    if (id >= 10000) {
        return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/' + id + '.png';
    }

    // 通常種（1〜9999）は全国図鑑番号の公式アートワーク
    if (baseId > 0 && baseId < 10000) {
        return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/' + baseId + '.png';
    }

    return POKEBALL_FALLBACK_SVG;
}
window.getPokemonImageUrl = getPokemonImageUrl;

// 画像ロードエラー時の安全な多段階フォールバック処理（特殊フォルム破損時は通常種アートワークへ、ダメならドット絵、最後にモンスターボールへ）
window.handlePokemonImageError = function (imgEl, pokemonId, baseId) {
    if (!imgEl) return;

    let step = parseInt(imgEl.dataset.fallbackStep || '0', 10);
    const id = parseInt(pokemonId, 10) || 0;
    const base = parseInt(baseId || pokemonId, 10) || 0;
    const currentSrc = imgEl.currentSrc || imgEl.src || '';

    // ステップ1: 特殊フォルムでエラーが出た場合、通常種(base)の公式アートワークを試す
    if (step === 0) {
        imgEl.dataset.fallbackStep = '1';
        if (base > 0 && base < 10000) {
            const baseArtworkUrl = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/' + base + '.png';
            if (!currentSrc.includes('/official-artwork/' + base + '.png')) {
                imgEl.onerror = function () {
                    window.handlePokemonImageError(this, id, base);
                };
                imgEl.src = baseArtworkUrl;
                return;
            }
        }
        step = 1;
    }

    // ステップ2: 自身のドット絵スプライトを試す
    if (step === 1) {
        imgEl.dataset.fallbackStep = '2';
        if (id > 0) {
            const spriteUrl = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/' + id + '.png';
            if (!currentSrc.endsWith('/sprites/pokemon/' + id + '.png')) {
                imgEl.onerror = function () {
                    window.handlePokemonImageError(this, id, base);
                };
                imgEl.src = spriteUrl;
                return;
            }
        }
        step = 2;
    }

    // ステップ3: 通常種のドット絵スプライトを試す
    if (step === 2) {
        imgEl.dataset.fallbackStep = '3';
        if (base > 0 && base < 10000) {
            const baseSpriteUrl = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/' + base + '.png';
            if (!currentSrc.endsWith('/sprites/pokemon/' + base + '.png')) {
                imgEl.onerror = function () {
                    window.handlePokemonImageError(this, id, base);
                };
                imgEl.src = baseSpriteUrl;
                return;
            }
        }
        step = 3;
    }

    // ステップ4: 最終手段としてモンスターボールSVGを表示（無限ループ抑止のため onerror は完全解除）
    imgEl.dataset.fallbackStep = '4';
    imgEl.onerror = null;
    imgEl.src = POKEBALL_FALLBACK_SVG;
};

const EMBEDDED_FALLBACK_POKEMON = [
    // 通常種
    { id: 1, baseId: 1, name: "フシギダネ", _baseSpeciesName: "フシギダネ", formType: "normal", formLabel: "通常", types: ["くさ", "どく"], hp: 45, atk: 49, def: 49, spa: 65, spd: 65, spe: 45, total: 318, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/1.ogg" },
    { id: 4, baseId: 4, name: "ヒトカゲ", _baseSpeciesName: "ヒトカゲ", formType: "normal", formLabel: "通常", types: ["ほのお"], hp: 39, atk: 52, def: 43, spa: 60, spd: 50, spe: 65, total: 309, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/4.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/4.ogg" },
    { id: 6, baseId: 6, name: "リザードン", _baseSpeciesName: "リザードン", formType: "normal", formLabel: "通常", types: ["ほのお", "ひこう"], hp: 78, atk: 84, def: 78, spa: 109, spd: 85, spe: 100, total: 534, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/6.ogg" },
    { id: 7, baseId: 7, name: "ゼニガメ", _baseSpeciesName: "ゼニガメ", formType: "normal", formLabel: "通常", types: ["みず"], hp: 44, atk: 48, def: 65, spa: 50, spd: 64, spe: 43, total: 314, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/7.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/7.ogg" },
    { id: 25, baseId: 25, name: "ピカチュウ", _baseSpeciesName: "ピカチュウ", formType: "normal", formLabel: "通常", types: ["でんき"], hp: 35, atk: 55, def: 40, spa: 50, spd: 50, spe: 90, total: 320, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/25.ogg" },
    { id: 26, baseId: 26, name: "ライチュウ", _baseSpeciesName: "ライチュウ", formType: "normal", formLabel: "通常", types: ["でんき"], hp: 60, atk: 90, def: 55, spa: 90, spd: 80, spe: 110, total: 485, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/26.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/26.ogg" },
    { id: 80, baseId: 80, name: "ヤドラン", _baseSpeciesName: "ヤドラン", formType: "normal", formLabel: "通常", types: ["みず", "エスパー"], hp: 95, atk: 75, def: 110, spa: 100, spd: 80, spe: 30, total: 490, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/80.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/80.ogg" },
    { id: 128, baseId: 128, name: "ケンタロス", _baseSpeciesName: "ケンタロス", formType: "normal", formLabel: "通常", types: ["ノーマル"], hp: 75, atk: 100, def: 95, spa: 40, spd: 70, spe: 110, total: 490, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/128.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/128.ogg" },
    { id: 133, baseId: 133, name: "イーブイ", _baseSpeciesName: "イーブイ", formType: "normal", formLabel: "通常", types: ["ノーマル"], hp: 55, atk: 55, def: 50, spa: 45, spd: 65, spe: 55, total: 325, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/133.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/133.ogg" },
    { id: 150, baseId: 150, name: "ミュウツー", _baseSpeciesName: "ミュウツー", formType: "normal", formLabel: "通常", types: ["エスパー"], hp: 106, atk: 110, def: 90, spa: 154, spd: 90, spe: 130, total: 680, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/150.ogg" },
    { id: 151, baseId: 151, name: "ミュウ", _baseSpeciesName: "ミュウ", formType: "normal", formLabel: "通常", types: ["エスパー"], hp: 100, atk: 100, def: 100, spa: 100, spd: 100, spe: 100, total: 600, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/151.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/151.ogg" },
    { id: 154, baseId: 154, name: "メガニウム", _baseSpeciesName: "メガニウム", formType: "normal", formLabel: "通常", types: ["くさ"], hp: 80, atk: 82, def: 100, spa: 83, spd: 100, spe: 80, total: 525, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/154.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/154.ogg" },
    { id: 445, baseId: 445, name: "ガブリアス", _baseSpeciesName: "ガブリアス", formType: "normal", formLabel: "通常", types: ["ドラゴン", "じめん"], hp: 108, atk: 130, def: 95, spa: 80, spd: 85, spe: 102, total: 600, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/445.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/445.ogg" },
    { id: 469, baseId: 469, name: "メガヤンマ", _baseSpeciesName: "メガヤンマ", formType: "normal", formLabel: "通常", types: ["むし", "ひこう"], hp: 86, atk: 76, def: 86, spa: 116, spd: 56, spe: 95, total: 515, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/469.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/469.ogg" },
    { id: 628, baseId: 628, name: "ウォーグル", _baseSpeciesName: "ウォーグル", formType: "normal", formLabel: "通常", types: ["ノーマル", "ひこう"], hp: 100, atk: 123, def: 75, spa: 57, spd: 75, spe: 80, total: 510, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/628.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/628.ogg" },
    { id: 658, baseId: 658, name: "ゲッコウガ", _baseSpeciesName: "ゲッコウガ", formType: "normal", formLabel: "通常", types: ["みず", "あく"], hp: 72, atk: 95, def: 67, spa: 103, spd: 71, spe: 122, total: 530, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/658.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/658.ogg" },
    { id: 706, baseId: 706, name: "ヌメルゴン", _baseSpeciesName: "ヌメルゴン", formType: "normal", formLabel: "通常", types: ["ドラゴン"], hp: 90, atk: 100, def: 70, spa: 110, spd: 150, spe: 80, total: 600, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/706.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/706.ogg" },
    { id: 780, baseId: 780, name: "ジジーロン", _baseSpeciesName: "ジジーロン", formType: "normal", formLabel: "通常", types: ["ノーマル", "ドラゴン"], hp: 78, atk: 60, def: 85, spa: 135, spd: 91, spe: 36, total: 485, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/780.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/780.ogg" },
    { id: 870, baseId: 870, name: "タイレーツ", _baseSpeciesName: "タイレーツ", formType: "normal", formLabel: "通常", types: ["かくとう"], hp: 65, atk: 100, def: 100, spa: 70, spd: 60, spe: 75, total: 470, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/870.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/870.ogg" },
    { id: 998, baseId: 998, name: "セグレイブ", _baseSpeciesName: "セグレイブ", formType: "normal", formLabel: "通常", types: ["ドラゴン", "こおり"], hp: 115, atk: 145, def: 92, spa: 75, spd: 86, spe: 87, total: 600, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/998.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/998.ogg" },
    // 公式全メガシンカ (XY/ORAS 48種＋ゲンシカイキ2種＋Pokémon LEGENDS Z-A・M次元ラッシュ新メガシンカ)
    { id: 10033, baseId: 3, name: "メガフシギバナ", rawName: "venusaur-mega", _baseSpeciesName: "フシギバナ", formType: "mega", formLabel: "メガシンカ", types: ["くさ", "どく"], hp: 80, atk: 100, def: 123, spa: 122, spd: 120, spe: 80, total: 625, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10033.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10033.ogg" },
    { id: 10034, baseId: 6, name: "メガリザードンX", rawName: "charizard-mega-x", _baseSpeciesName: "リザードン", formType: "mega", formLabel: "メガシンカX", types: ["ほのお", "ドラゴン"], hp: 78, atk: 130, def: 111, spa: 130, spd: 85, spe: 100, total: 634, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10034.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10034.ogg" },
    { id: 10035, baseId: 6, name: "メガリザードンY", rawName: "charizard-mega-y", _baseSpeciesName: "リザードン", formType: "mega", formLabel: "メガシンカY", types: ["ほのお", "ひこう"], hp: 78, atk: 104, def: 78, spa: 159, spd: 115, spe: 100, total: 634, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10035.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10035.ogg" },
    { id: 10036, baseId: 9, name: "メガカメックス", rawName: "blastoise-mega", _baseSpeciesName: "カメックス", formType: "mega", formLabel: "メガシンカ", types: ["みず"], hp: 79, atk: 103, def: 120, spa: 135, spd: 115, spe: 78, total: 630, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10036.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10036.ogg" },
    { id: 10090, baseId: 15, name: "メガスピアー", rawName: "beedrill-mega", _baseSpeciesName: "スピアー", formType: "mega", formLabel: "メガシンカ", types: ["むし", "どく"], hp: 65, atk: 150, def: 40, spa: 15, spd: 80, spe: 145, total: 495, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10090.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10090.ogg" },
    { id: 10073, baseId: 18, name: "メガピジョット", rawName: "pidgeot-mega", _baseSpeciesName: "ピジョット", formType: "mega", formLabel: "メガシンカ", types: ["ノーマル", "ひこう"], hp: 83, atk: 80, def: 80, spa: 135, spd: 80, spe: 121, total: 579, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10073.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10073.ogg" },
    { id: 10037, baseId: 65, name: "メガフーディン", rawName: "alakazam-mega", _baseSpeciesName: "フーディン", formType: "mega", formLabel: "メガシンカ", types: ["エスパー"], hp: 55, atk: 50, def: 65, spa: 175, spd: 105, spe: 150, total: 600, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10037.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10037.ogg" },
    { id: 10071, baseId: 80, name: "メガヤドラン", rawName: "slowbro-mega", _baseSpeciesName: "ヤドラン", formType: "mega", formLabel: "メガシンカ", types: ["みず", "エスパー"], hp: 95, atk: 75, def: 180, spa: 130, spd: 80, spe: 30, total: 590, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10071.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10071.ogg" },
    { id: 10038, baseId: 94, name: "メガゲンガー", rawName: "gengar-mega", _baseSpeciesName: "ゲンガー", formType: "mega", formLabel: "メガシンカ", types: ["ゴースト", "どく"], hp: 60, atk: 65, def: 80, spa: 170, spd: 95, spe: 130, total: 600, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10038.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10038.ogg" },
    { id: 10039, baseId: 115, name: "メガガルーラ", rawName: "kangaskhan-mega", _baseSpeciesName: "ガルーラ", formType: "mega", formLabel: "メガシンカ", types: ["ノーマル"], hp: 105, atk: 125, def: 100, spa: 60, spd: 100, spe: 100, total: 590, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10039.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10039.ogg" },
    { id: 10040, baseId: 127, name: "メガカイロス", rawName: "pinsir-mega", _baseSpeciesName: "カイロス", formType: "mega", formLabel: "メガシンカ", types: ["むし", "ひこう"], hp: 65, atk: 155, def: 120, spa: 65, spd: 90, spe: 105, total: 600, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10040.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10040.ogg" },
    { id: 10041, baseId: 130, name: "メガギャラドス", rawName: "gyarados-mega", _baseSpeciesName: "ギャラドス", formType: "mega", formLabel: "メガシンカ", types: ["みず", "あく"], hp: 95, atk: 155, def: 109, spa: 70, spd: 130, spe: 81, total: 640, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10041.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10041.ogg" },
    { id: 10042, baseId: 142, name: "メガプテラ", rawName: "aerodactyl-mega", _baseSpeciesName: "プテラ", formType: "mega", formLabel: "メガシンカ", types: ["いわ", "ひこう"], hp: 80, atk: 135, def: 85, spa: 70, spd: 95, spe: 150, total: 615, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10042.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10042.ogg" },
    { id: 10043, baseId: 150, name: "メガミュウツーX", rawName: "mewtwo-mega-x", _baseSpeciesName: "ミュウツー", formType: "mega", formLabel: "メガシンカX", types: ["エスパー", "かくとう"], hp: 106, atk: 190, def: 100, spa: 154, spd: 100, spe: 130, total: 780, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10043.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10043.ogg" },
    { id: 10044, baseId: 150, name: "メガミュウツーY", rawName: "mewtwo-mega-y", _baseSpeciesName: "ミュウツー", formType: "mega", formLabel: "メガシンカY", types: ["エスパー"], hp: 106, atk: 150, def: 70, spa: 194, spd: 120, spe: 140, total: 780, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10044.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10044.ogg" },
    { id: 10045, baseId: 181, name: "メガデンリュウ", rawName: "ampharos-mega", _baseSpeciesName: "デンリュウ", formType: "mega", formLabel: "メガシンカ", types: ["でんき", "ドラゴン"], hp: 90, atk: 95, def: 105, spa: 165, spd: 110, spe: 45, total: 610, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10045.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10045.ogg" },
    { id: 10072, baseId: 208, name: "メガハガネール", rawName: "steelix-mega", _baseSpeciesName: "ハガネール", formType: "mega", formLabel: "メガシンカ", types: ["はがね", "じめん"], hp: 75, atk: 125, def: 230, spa: 55, spd: 95, spe: 30, total: 610, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10072.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10072.ogg" },
    { id: 10046, baseId: 212, name: "メガハッサム", rawName: "scizor-mega", _baseSpeciesName: "ハッサム", formType: "mega", formLabel: "メガシンカ", types: ["むし", "はがね"], hp: 70, atk: 150, def: 140, spa: 65, spd: 100, spe: 75, total: 600, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10046.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10046.ogg" },
    { id: 10047, baseId: 214, name: "メガヘラクロス", rawName: "heracross-mega", _baseSpeciesName: "ヘラクロス", formType: "mega", formLabel: "メガシンカ", types: ["むし", "かくとう"], hp: 80, atk: 185, def: 115, spa: 40, spd: 105, spe: 75, total: 600, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10047.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10047.ogg" },
    { id: 10048, baseId: 229, name: "メガヘルガー", rawName: "houndoom-mega", _baseSpeciesName: "ヘルガー", formType: "mega", formLabel: "メガシンカ", types: ["あく", "ほのお"], hp: 75, atk: 90, def: 90, spa: 140, spd: 90, spe: 115, total: 600, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10048.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10048.ogg" },
    { id: 10049, baseId: 248, name: "メガバンギラス", rawName: "tyranitar-mega", _baseSpeciesName: "バンギラス", formType: "mega", formLabel: "メガシンカ", types: ["いわ", "あく"], hp: 100, atk: 164, def: 150, spa: 95, spd: 120, spe: 71, total: 700, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10049.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10049.ogg" },
    { id: 10065, baseId: 254, name: "メガジュカイン", rawName: "sceptile-mega", _baseSpeciesName: "ジュカイン", formType: "mega", formLabel: "メガシンカ", types: ["くさ", "ドラゴン"], hp: 70, atk: 110, def: 75, spa: 145, spd: 85, spe: 145, total: 630, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10065.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10065.ogg" },
    { id: 10050, baseId: 257, name: "メガバシャーモ", rawName: "blaziken-mega", _baseSpeciesName: "バシャーモ", formType: "mega", formLabel: "メガシンカ", types: ["ほのお", "かくとう"], hp: 80, atk: 160, def: 80, spa: 130, spd: 80, spe: 100, total: 630, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10050.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10050.ogg" },
    { id: 10064, baseId: 260, name: "メガラグラージ", rawName: "swampert-mega", _baseSpeciesName: "ラグラージ", formType: "mega", formLabel: "メガシンカ", types: ["みず", "じめん"], hp: 100, atk: 150, def: 110, spa: 95, spd: 110, spe: 70, total: 635, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10064.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10064.ogg" },
    { id: 10051, baseId: 282, name: "メガサーナイト", rawName: "gardevoir-mega", _baseSpeciesName: "サーナイト", formType: "mega", formLabel: "メガシンカ", types: ["エスパー", "フェアリー"], hp: 68, atk: 85, def: 65, spa: 165, spd: 135, spe: 100, total: 618, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10051.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10051.ogg" },
    { id: 10066, baseId: 302, name: "メガヤミラミ", rawName: "sableye-mega", _baseSpeciesName: "ヤミラミ", formType: "mega", formLabel: "メガシンカ", types: ["あく", "ゴースト"], hp: 50, atk: 85, def: 125, spa: 85, spd: 115, spe: 20, total: 480, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10066.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10066.ogg" },
    { id: 10052, baseId: 303, name: "メガクチート", rawName: "mawile-mega", _baseSpeciesName: "クチート", formType: "mega", formLabel: "メガシンカ", types: ["はがね", "フェアリー"], hp: 50, atk: 105, def: 125, spa: 55, spd: 95, spe: 50, total: 480, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10052.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10052.ogg" },
    { id: 10053, baseId: 306, name: "メガボスゴドラ", rawName: "aggron-mega", _baseSpeciesName: "ボスゴドラ", formType: "mega", formLabel: "メガシンカ", types: ["はがね"], hp: 70, atk: 140, def: 230, spa: 60, spd: 80, spe: 50, total: 630, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10053.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10053.ogg" },
    { id: 10054, baseId: 308, name: "メガチャーレム", rawName: "medicham-mega", _baseSpeciesName: "チャーレム", formType: "mega", formLabel: "メガシンカ", types: ["かくとう", "エスパー"], hp: 60, atk: 100, def: 85, spa: 80, spd: 85, spe: 100, total: 510, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10054.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10054.ogg" },
    { id: 10055, baseId: 310, name: "メガライボルト", rawName: "manectric-mega", _baseSpeciesName: "ライボルト", formType: "mega", formLabel: "メガシンカ", types: ["でんき"], hp: 70, atk: 75, def: 80, spa: 135, spd: 80, spe: 135, total: 575, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10055.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10055.ogg" },
    { id: 10070, baseId: 319, name: "メガサメハダー", rawName: "sharpedo-mega", _baseSpeciesName: "サメハダー", formType: "mega", formLabel: "メガシンカ", types: ["みず", "あく"], hp: 70, atk: 140, def: 70, spa: 110, spd: 65, spe: 105, total: 560, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10070.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10070.ogg" },
    { id: 10087, baseId: 323, name: "メガバクーダ", rawName: "camerupt-mega", _baseSpeciesName: "バクーダ", formType: "mega", formLabel: "メガシンカ", types: ["ほのお", "じめん"], hp: 70, atk: 120, def: 100, spa: 145, spd: 105, spe: 20, total: 560, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10087.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10087.ogg" },
    { id: 10067, baseId: 334, name: "メガチルタリス", rawName: "altaria-mega", _baseSpeciesName: "チルタリス", formType: "mega", formLabel: "メガシンカ", types: ["ドラゴン", "フェアリー"], hp: 75, atk: 110, def: 110, spa: 110, spd: 105, spe: 80, total: 590, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10067.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10067.ogg" },
    { id: 10056, baseId: 354, name: "メガジュペッタ", rawName: "banette-mega", _baseSpeciesName: "ジュペッタ", formType: "mega", formLabel: "メガシンカ", types: ["ゴースト"], hp: 64, atk: 165, def: 75, spa: 93, spd: 83, spe: 75, total: 555, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10056.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10056.ogg" },
    { id: 10057, baseId: 359, name: "メガアブソル", rawName: "absol-mega", _baseSpeciesName: "アブソル", formType: "mega", formLabel: "メガシンカ", types: ["あく"], hp: 65, atk: 150, def: 60, spa: 115, spd: 60, spe: 115, total: 565, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10057.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10057.ogg" },
    { id: 10074, baseId: 362, name: "メガオニゴーリ", rawName: "glalie-mega", _baseSpeciesName: "オニゴーリ", formType: "mega", formLabel: "メガシンカ", types: ["こおり"], hp: 80, atk: 120, def: 80, spa: 120, spd: 80, spe: 100, total: 580, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10074.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10074.ogg" },
    { id: 10089, baseId: 373, name: "メガボーマンダ", rawName: "salamence-mega", _baseSpeciesName: "ボーマンダ", formType: "mega", formLabel: "メガシンカ", types: ["ドラゴン", "ひこう"], hp: 95, atk: 145, def: 130, spa: 120, spd: 90, spe: 120, total: 700, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10089.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10089.ogg" },
    { id: 10076, baseId: 376, name: "メガメタグロス", rawName: "metagross-mega", _baseSpeciesName: "メタグロス", formType: "mega", formLabel: "メガシンカ", types: ["はがね", "エスパー"], hp: 80, atk: 145, def: 150, spa: 105, spd: 110, spe: 110, total: 700, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10076.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10076.ogg" },
    { id: 10062, baseId: 380, name: "メガラティアス", rawName: "latias-mega", _baseSpeciesName: "ラティアス", formType: "mega", formLabel: "メガシンカ", types: ["ドラゴン", "エスパー"], hp: 80, atk: 100, def: 120, spa: 140, spd: 150, spe: 110, total: 700, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10062.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10062.ogg" },
    { id: 10063, baseId: 381, name: "メガラティオス", rawName: "latios-mega", _baseSpeciesName: "ラティオス", formType: "mega", formLabel: "メガシンカ", types: ["ドラゴン", "エスパー"], hp: 80, atk: 130, def: 100, spa: 160, spd: 120, spe: 110, total: 700, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10063.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10063.ogg" },
    { id: 10077, baseId: 382, name: "ゲンシカイオーガ", rawName: "kyogre-primal", _baseSpeciesName: "カイオーガ", formType: "mega", formLabel: "ゲンシカイキ", types: ["みず"], hp: 100, atk: 150, def: 90, spa: 180, spd: 160, spe: 90, total: 770, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10077.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10077.ogg" },
    { id: 10078, baseId: 383, name: "ゲンシグラードン", rawName: "groudon-primal", _baseSpeciesName: "グラードン", formType: "mega", formLabel: "ゲンシカイキ", types: ["じめん", "ほのお"], hp: 100, atk: 180, def: 160, spa: 150, spd: 90, spe: 90, total: 770, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10078.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10078.ogg" },
    { id: 10079, baseId: 384, name: "メガレックウザ", rawName: "rayquaza-mega", _baseSpeciesName: "レックウザ", formType: "mega", formLabel: "メガシンカ", types: ["ドラゴン", "ひこう"], hp: 105, atk: 180, def: 100, spa: 180, spd: 100, spe: 115, total: 780, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10079.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10079.ogg" },
    { id: 10088, baseId: 428, name: "メガミミロップ", rawName: "lopunny-mega", _baseSpeciesName: "ミミロップ", formType: "mega", formLabel: "メガシンカ", types: ["ノーマル", "かくとう"], hp: 65, atk: 136, def: 94, spa: 54, spd: 96, spe: 135, total: 580, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10088.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10088.ogg" },
    { id: 10058, baseId: 445, name: "メガガブリアス", rawName: "garchomp-mega", _baseSpeciesName: "ガブリアス", formType: "mega", formLabel: "メガシンカ", types: ["ドラゴン", "じめん"], hp: 108, atk: 170, def: 115, spa: 120, spd: 95, spe: 92, total: 700, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10058.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10058.ogg" },
    { id: 10059, baseId: 448, name: "メガルカリオ", rawName: "lucario-mega", _baseSpeciesName: "ルカリオ", formType: "mega", formLabel: "メガシンカ", types: ["かくとう", "はがね"], hp: 70, atk: 145, def: 88, spa: 140, spd: 70, spe: 112, total: 625, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10059.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10059.ogg" },
    { id: 10060, baseId: 460, name: "メガユキノオー", rawName: "abomasnow-mega", _baseSpeciesName: "ユキノオー", formType: "mega", formLabel: "メガシンカ", types: ["くさ", "こおり"], hp: 90, atk: 132, def: 105, spa: 132, spd: 105, spe: 30, total: 594, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10060.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10060.ogg" },
    { id: 10068, baseId: 475, name: "メガエルレイド", rawName: "gallade-mega", _baseSpeciesName: "エルレイド", formType: "mega", formLabel: "メガシンカ", types: ["エスパー", "かくとう"], hp: 68, atk: 165, def: 95, spa: 65, spd: 115, spe: 110, total: 618, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10068.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10068.ogg" },
    { id: 10069, baseId: 531, name: "メガタブンネ", rawName: "audino-mega", _baseSpeciesName: "タブンネ", formType: "mega", formLabel: "メガシンカ", types: ["ノーマル", "フェアリー"], hp: 103, atk: 60, def: 126, spa: 80, spd: 126, spe: 50, total: 545, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10069.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10069.ogg" },
    { id: 10117, baseId: 658, name: "サトシゲッコウガ", rawName: "greninja-ash", _baseSpeciesName: "ゲッコウガ", formType: "other", formLabel: "サトシゲッコウガ", types: ["みず", "あく"], hp: 72, atk: 145, def: 67, spa: 153, spd: 71, spe: 132, total: 640, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10117.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10117.ogg" },
    { id: 10075, baseId: 719, name: "メガディアンシー", rawName: "diancie-mega", _baseSpeciesName: "ディアンシー", formType: "mega", formLabel: "メガシンカ", types: ["いわ", "フェアリー"], hp: 50, atk: 160, def: 110, spa: 160, spd: 110, spe: 110, total: 700, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10075.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10075.ogg" },
    { id: 10282, baseId: 154, name: "メガメガニウム", rawName: "meganium-mega", _baseSpeciesName: "メガニウム", formType: "mega", formLabel: "メガシンカ", types: ["くさ", "フェアリー"], hp: 80, atk: 92, def: 115, spa: 143, spd: 115, spe: 80, total: 625, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10282.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10282.ogg" },
    // 最新メガシンカ (Pokémon LEGENDS Z-A ＆ DLC)
    { id: 10294, baseId: 658, name: "メガゲッコウガ", rawName: "greninja-mega", _baseSpeciesName: "ゲッコウガ", formType: "mega", formLabel: "メガシンカ", types: ["みず", "あく"], hp: 72, atk: 125, def: 77, spa: 133, spd: 81, spe: 142, total: 630, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10294.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10294.ogg" },
    { id: 10302, baseId: 780, name: "メガジジーロン", rawName: "drampa-mega", _baseSpeciesName: "ジジーロン", formType: "mega", formLabel: "メガシンカ", types: ["ノーマル", "ドラゴン"], hp: 78, atk: 85, def: 110, spa: 160, spd: 116, spe: 36, total: 585, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10302.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10302.ogg" },
    { id: 10303, baseId: 870, name: "メガタイレーツ", rawName: "falinks-mega", _baseSpeciesName: "タイレーツ", formType: "mega", formLabel: "メガシンカ", types: ["かくとう"], hp: 65, atk: 135, def: 135, spa: 70, spd: 65, spe: 100, total: 570, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10303.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10303.ogg" },
    { id: 10304, baseId: 26, name: "メガライチュウX", rawName: "raichu-mega-x", _baseSpeciesName: "ライチュウ", formType: "mega", formLabel: "メガシンカX", types: ["でんき"], hp: 60, atk: 135, def: 95, spa: 90, spd: 95, spe: 110, total: 585, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10304.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10304.ogg" },
    { id: 10305, baseId: 26, name: "メガライチュウY", rawName: "raichu-mega-y", _baseSpeciesName: "ライチュウ", formType: "mega", formLabel: "メガシンカY", types: ["でんき"], hp: 60, atk: 100, def: 55, spa: 160, spd: 80, spe: 130, total: 585, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10305.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10305.ogg" },
    { id: 10307, baseId: 359, name: "メガアブソルZ", rawName: "absol-mega-z", _baseSpeciesName: "アブソル", formType: "mega", formLabel: "メガシンカZ", types: ["あく", "ゴースト"], hp: 65, atk: 154, def: 60, spa: 75, spd: 60, spe: 151, total: 565, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10307.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10307.ogg" },
    { id: 10309, baseId: 445, name: "メガガブリアスZ", rawName: "garchomp-mega-z", _baseSpeciesName: "ガブリアス", formType: "mega", formLabel: "メガシンカZ", types: ["ドラゴン"], hp: 108, atk: 130, def: 85, spa: 141, spd: 85, spe: 151, total: 700, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10309.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10309.ogg" },
    { id: 10310, baseId: 448, name: "メガルカリオZ", rawName: "lucario-mega-z", _baseSpeciesName: "ルカリオ", formType: "mega", formLabel: "メガシンカZ", types: ["かくとう", "はがね"], hp: 70, atk: 100, def: 70, spa: 164, spd: 70, spe: 151, total: 625, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10310.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10310.ogg" },
    { id: 10325, baseId: 998, name: "メガセグレイブ", rawName: "baxcalibur-mega", _baseSpeciesName: "セグレイブ", formType: "mega", formLabel: "メガシンカ", types: ["ドラゴン", "こおり"], hp: 115, atk: 175, def: 117, spa: 105, spd: 101, spe: 87, total: 700, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10325.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10325.ogg" },
    // 全リージョンフォーム (アローラ・ガラル・ヒスイ・パルデア)
    { id: 10091, baseId: 19, name: "コラッタ (アローラのすがた)", rawName: "rattata-alola", _baseSpeciesName: "コラッタ", formType: "regional", formLabel: "アローラ", types: ["あく", "ノーマル"], hp: 30, atk: 56, def: 35, spa: 25, spd: 35, spe: 72, total: 253, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10091.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10091.ogg" },
    { id: 10092, baseId: 20, name: "ラッタ (アローラのすがた)", rawName: "raticate-alola", _baseSpeciesName: "ラッタ", formType: "regional", formLabel: "アローラ", types: ["あく", "ノーマル"], hp: 75, atk: 71, def: 70, spa: 40, spd: 80, spe: 77, total: 413, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10092.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10092.ogg" },
    { id: 10100, baseId: 26, name: "ライチュウ (アローラのすがた)", rawName: "raichu-alola", _baseSpeciesName: "ライチュウ", formType: "regional", formLabel: "アローラ", types: ["でんき", "エスパー"], hp: 60, atk: 85, def: 50, spa: 95, spd: 85, spe: 110, total: 485, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10100.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10100.ogg" },
    { id: 10101, baseId: 27, name: "サンド (アローラのすがた)", rawName: "sandshrew-alola", _baseSpeciesName: "サンド", formType: "regional", formLabel: "アローラ", types: ["こおり", "はがね"], hp: 50, atk: 75, def: 90, spa: 10, spd: 35, spe: 40, total: 300, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10101.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10101.ogg" },
    { id: 10102, baseId: 28, name: "サンドパン (アローラのすがた)", rawName: "sandslash-alola", _baseSpeciesName: "サンドパン", formType: "regional", formLabel: "アローラ", types: ["こおり", "はがね"], hp: 75, atk: 100, def: 120, spa: 25, spd: 65, spe: 65, total: 450, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10102.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10102.ogg" },
    { id: 10103, baseId: 37, name: "ロコン (アローラのすがた)", rawName: "vulpix-alola", _baseSpeciesName: "ロコン", formType: "regional", formLabel: "アローラ", types: ["こおり"], hp: 38, atk: 41, def: 40, spa: 50, spd: 65, spe: 65, total: 299, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10103.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10103.ogg" },
    { id: 10104, baseId: 38, name: "キュウコン (アローラのすがた)", rawName: "ninetales-alola", _baseSpeciesName: "キュウコン", formType: "regional", formLabel: "アローラ", types: ["こおり", "フェアリー"], hp: 73, atk: 67, def: 75, spa: 81, spd: 100, spe: 109, total: 505, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10104.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10104.ogg" },
    { id: 10105, baseId: 50, name: "ディグダ (アローラのすがた)", rawName: "diglett-alola", _baseSpeciesName: "ディグダ", formType: "regional", formLabel: "アローラ", types: ["じめん", "はがね"], hp: 10, atk: 55, def: 30, spa: 35, spd: 45, spe: 90, total: 265, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10105.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10105.ogg" },
    { id: 10106, baseId: 51, name: "ダグトリオ (アローラのすがた)", rawName: "dugtrio-alola", _baseSpeciesName: "ダグトリオ", formType: "regional", formLabel: "アローラ", types: ["じめん", "はがね"], hp: 35, atk: 100, def: 60, spa: 50, spd: 70, spe: 110, total: 425, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10106.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10106.ogg" },
    { id: 10107, baseId: 52, name: "ニャース (アローラのすがた)", rawName: "meowth-alola", _baseSpeciesName: "ニャース", formType: "regional", formLabel: "アローラ", types: ["あく"], hp: 40, atk: 35, def: 35, spa: 50, spd: 40, spe: 90, total: 290, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10107.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10107.ogg" },
    { id: 10108, baseId: 53, name: "ペルシアン (アローラのすがた)", rawName: "persian-alola", _baseSpeciesName: "ペルシアン", formType: "regional", formLabel: "アローラ", types: ["あく"], hp: 65, atk: 60, def: 60, spa: 75, spd: 65, spe: 115, total: 440, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10108.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10108.ogg" },
    { id: 10109, baseId: 74, name: "イシツブテ (アローラのすがた)", rawName: "geodude-alola", _baseSpeciesName: "イシツブテ", formType: "regional", formLabel: "アローラ", types: ["いわ", "でんき"], hp: 40, atk: 80, def: 100, spa: 30, spd: 30, spe: 20, total: 300, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10109.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10109.ogg" },
    { id: 10110, baseId: 75, name: "ゴローン (アローラのすがた)", rawName: "graveler-alola", _baseSpeciesName: "ゴローン", formType: "regional", formLabel: "アローラ", types: ["いわ", "でんき"], hp: 55, atk: 95, def: 115, spa: 45, spd: 45, spe: 35, total: 390, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10110.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10110.ogg" },
    { id: 10111, baseId: 76, name: "ゴローニャ (アローラのすがた)", rawName: "golem-alola", _baseSpeciesName: "ゴローニャ", formType: "regional", formLabel: "アローラ", types: ["いわ", "でんき"], hp: 80, atk: 120, def: 130, spa: 55, spd: 65, spe: 45, total: 495, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10111.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10111.ogg" },
    { id: 10112, baseId: 88, name: "ベトベター (アローラのすがた)", rawName: "grimer-alola", _baseSpeciesName: "ベトベター", formType: "regional", formLabel: "アローラ", types: ["どく", "あく"], hp: 80, atk: 80, def: 50, spa: 40, spd: 50, spe: 25, total: 325, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10112.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10112.ogg" },
    { id: 10113, baseId: 89, name: "ベトベトン (アローラのすがた)", rawName: "muk-alola", _baseSpeciesName: "ベトベトン", formType: "regional", formLabel: "アローラ", types: ["どく", "あく"], hp: 105, atk: 105, def: 75, spa: 65, spd: 100, spe: 50, total: 500, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10113.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10113.ogg" },
    { id: 10114, baseId: 103, name: "ナッシー (アローラのすがた)", rawName: "exeggutor-alola", _baseSpeciesName: "ナッシー", formType: "regional", formLabel: "アローラ", types: ["くさ", "ドラゴン"], hp: 95, atk: 105, def: 85, spa: 125, spd: 75, spe: 45, total: 530, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10114.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10114.ogg" },
    { id: 10115, baseId: 105, name: "ガラガラ (アローラのすがた)", rawName: "marowak-alola", _baseSpeciesName: "ガラガラ", formType: "regional", formLabel: "アローラ", types: ["ほのお", "ゴースト"], hp: 60, atk: 80, def: 110, spa: 50, spd: 80, spe: 45, total: 425, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10115.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10115.ogg" },
    { id: 10161, baseId: 52, name: "ニャース (ガラルのすがた)", rawName: "meowth-galar", _baseSpeciesName: "ニャース", formType: "regional", formLabel: "ガラル", types: ["はがね"], hp: 50, atk: 65, def: 55, spa: 40, spd: 40, spe: 40, total: 290, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10161.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10161.ogg" },
    { id: 10162, baseId: 77, name: "ポニータ (ガラルのすがた)", rawName: "ponyta-galar", _baseSpeciesName: "ポニータ", formType: "regional", formLabel: "ガラル", types: ["エスパー"], hp: 50, atk: 85, def: 55, spa: 65, spd: 65, spe: 90, total: 410, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10162.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10162.ogg" },
    { id: 10163, baseId: 78, name: "ギャロップ (ガラルのすがた)", rawName: "rapidash-galar", _baseSpeciesName: "ギャロップ", formType: "regional", formLabel: "ガラル", types: ["エスパー", "フェアリー"], hp: 65, atk: 100, def: 70, spa: 80, spd: 80, spe: 105, total: 500, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10163.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10163.ogg" },
    { id: 10164, baseId: 79, name: "ヤドン (ガラルのすがた)", rawName: "slowpoke-galar", _baseSpeciesName: "ヤドン", formType: "regional", formLabel: "ガラル", types: ["エスパー"], hp: 90, atk: 65, def: 65, spa: 40, spd: 40, spe: 15, total: 315, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10164.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10164.ogg" },
    { id: 10165, baseId: 80, name: "ヤドラン (ガラルのすがた)", rawName: "slowbro-galar", _baseSpeciesName: "ヤドラン", formType: "regional", formLabel: "ガラル", types: ["どく", "エスパー"], hp: 95, atk: 100, def: 95, spa: 100, spd: 70, spe: 30, total: 490, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10165.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10165.ogg" },
    { id: 10166, baseId: 83, name: "カモネギ (ガラルのすがた)", rawName: "farfetchd-galar", _baseSpeciesName: "カモネギ", formType: "regional", formLabel: "ガラル", types: ["かくとう"], hp: 52, atk: 95, def: 55, spa: 58, spd: 62, spe: 55, total: 377, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10166.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10166.ogg" },
    { id: 10167, baseId: 110, name: "マタドガス (ガラルのすがた)", rawName: "weezing-galar", _baseSpeciesName: "マタドガス", formType: "regional", formLabel: "ガラル", types: ["どく", "フェアリー"], hp: 65, atk: 90, def: 120, spa: 85, spd: 70, spe: 60, total: 490, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10167.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10167.ogg" },
    { id: 10168, baseId: 122, name: "バリヤード (ガラルのすがた)", rawName: "mr-mime-galar", _baseSpeciesName: "バリヤード", formType: "regional", formLabel: "ガラル", types: ["こおり", "エスパー"], hp: 50, atk: 65, def: 65, spa: 90, spd: 90, spe: 100, total: 460, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10168.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10168.ogg" },
    { id: 10169, baseId: 144, name: "フリーザー (ガラルのすがた)", rawName: "articuno-galar", _baseSpeciesName: "フリーザー", formType: "regional", formLabel: "ガラル", types: ["エスパー", "ひこう"], hp: 90, atk: 85, def: 85, spa: 125, spd: 100, spe: 95, total: 580, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10169.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10169.ogg" },
    { id: 10170, baseId: 145, name: "サンダー (ガラルのすがた)", rawName: "zapdos-galar", _baseSpeciesName: "サンダー", formType: "regional", formLabel: "ガラル", types: ["かくとう", "ひこう"], hp: 90, atk: 125, def: 90, spa: 85, spd: 90, spe: 100, total: 580, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10170.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10170.ogg" },
    { id: 10171, baseId: 146, name: "ファイヤー (ガラルのすがた)", rawName: "moltres-galar", _baseSpeciesName: "ファイヤー", formType: "regional", formLabel: "ガラル", types: ["あく", "ひこう"], hp: 90, atk: 85, def: 90, spa: 100, spd: 125, spe: 90, total: 580, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10171.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10171.ogg" },
    { id: 10172, baseId: 199, name: "ヤドキング (ガラルのすがた)", rawName: "slowking-galar", _baseSpeciesName: "ヤドキング", formType: "regional", formLabel: "ガラル", types: ["どく", "エスパー"], hp: 95, atk: 65, def: 80, spa: 110, spd: 110, spe: 30, total: 490, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10172.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10172.ogg" },
    { id: 10173, baseId: 222, name: "サニーゴ (ガラルのすがた)", rawName: "corsola-galar", _baseSpeciesName: "サニーゴ", formType: "regional", formLabel: "ガラル", types: ["ゴースト"], hp: 60, atk: 55, def: 100, spa: 65, spd: 100, spe: 30, total: 410, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10173.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10173.ogg" },
    { id: 10174, baseId: 263, name: "ジグザグマ (ガラルのすがた)", rawName: "zigzagoon-galar", _baseSpeciesName: "ジグザグマ", formType: "regional", formLabel: "ガラル", types: ["あく", "ノーマル"], hp: 38, atk: 30, def: 41, spa: 30, spd: 41, spe: 60, total: 240, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10174.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10174.ogg" },
    { id: 10175, baseId: 264, name: "マッスグマ (ガラルのすがた)", rawName: "linoone-galar", _baseSpeciesName: "マッスグマ", formType: "regional", formLabel: "ガラル", types: ["あく", "ノーマル"], hp: 78, atk: 70, def: 61, spa: 50, spd: 61, spe: 100, total: 420, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10175.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10175.ogg" },
    { id: 10176, baseId: 554, name: "ダルマッカ (ガラルのすがた)", rawName: "darumaka-galar", _baseSpeciesName: "ダルマッカ", formType: "regional", formLabel: "ガラル", types: ["こおり"], hp: 70, atk: 90, def: 45, spa: 15, spd: 45, spe: 50, total: 315, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10176.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10176.ogg" },
    { id: 10177, baseId: 555, name: "ヒヒダルマ (ガラルのすがた)", rawName: "darmanitan-galar-standard", _baseSpeciesName: "ヒヒダルマ", formType: "regional", formLabel: "ガラル", types: ["こおり"], hp: 105, atk: 140, def: 55, spa: 30, spd: 55, spe: 95, total: 480, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10177.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10177.ogg" },
    { id: 10178, baseId: 555, name: "ヒヒダルマ (ガラルのすがた・ダルマモード)", rawName: "darmanitan-galar-zen", _baseSpeciesName: "ヒヒダルマ", formType: "regional", formLabel: "ガラル (ダルマモード)", types: ["こおり", "ほのお"], hp: 105, atk: 160, def: 55, spa: 30, spd: 55, spe: 135, total: 540, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10178.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10178.ogg" },
    { id: 10179, baseId: 562, name: "デスマス (ガラルのすがた)", rawName: "yamask-galar", _baseSpeciesName: "デスマス", formType: "regional", formLabel: "ガラル", types: ["じめん", "ゴースト"], hp: 38, atk: 55, def: 85, spa: 30, spd: 65, spe: 30, total: 303, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10179.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10179.ogg" },
    { id: 10180, baseId: 618, name: "マッギョ (ガラルのすがた)", rawName: "stunfisk-galar", _baseSpeciesName: "マッギョ", formType: "regional", formLabel: "ガラル", types: ["じめん", "はがね"], hp: 109, atk: 81, def: 99, spa: 66, spd: 84, spe: 32, total: 471, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10180.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10180.ogg" },
    { id: 10229, baseId: 58, name: "ガーディ (ヒスイのすがた)", rawName: "growlithe-hisui", _baseSpeciesName: "ガーディ", formType: "regional", formLabel: "ヒスイ", types: ["ほのお", "いわ"], hp: 60, atk: 75, def: 45, spa: 65, spd: 50, spe: 55, total: 350, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10229.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10229.ogg" },
    { id: 10230, baseId: 59, name: "ウインディ (ヒスイのすがた)", rawName: "arcanine-hisui", _baseSpeciesName: "ウインディ", formType: "regional", formLabel: "ヒスイ", types: ["ほのお", "いわ"], hp: 95, atk: 115, def: 80, spa: 95, spd: 80, spe: 90, total: 555, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10230.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10230.ogg" },
    { id: 10231, baseId: 100, name: "ビリリダマ (ヒスイのすがた)", rawName: "voltorb-hisui", _baseSpeciesName: "ビリリダマ", formType: "regional", formLabel: "ヒスイ", types: ["でんき", "くさ"], hp: 40, atk: 30, def: 50, spa: 55, spd: 55, spe: 100, total: 330, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10231.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10231.ogg" },
    { id: 10232, baseId: 101, name: "マルマイン (ヒスイのすがた)", rawName: "electrode-hisui", _baseSpeciesName: "マルマイン", formType: "regional", formLabel: "ヒスイ", types: ["でんき", "くさ"], hp: 60, atk: 50, def: 70, spa: 80, spd: 80, spe: 150, total: 490, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10232.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10232.ogg" },
    { id: 10233, baseId: 157, name: "バクフーン (ヒスイのすがた)", rawName: "typhlosion-hisui", _baseSpeciesName: "バクフーン", formType: "regional", formLabel: "ヒスイ", types: ["ほのお", "ゴースト"], hp: 73, atk: 84, def: 78, spa: 119, spd: 85, spe: 95, total: 534, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10233.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10233.ogg" },
    { id: 10234, baseId: 211, name: "ハリーセン (ヒスイのすがた)", rawName: "qwilfish-hisui", _baseSpeciesName: "ハリーセン", formType: "regional", formLabel: "ヒスイ", types: ["あく", "どく"], hp: 65, atk: 95, def: 85, spa: 55, spd: 55, spe: 85, total: 440, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10234.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10234.ogg" },
    { id: 10235, baseId: 215, name: "ニューラ (ヒスイのすがた)", rawName: "sneasel-hisui", _baseSpeciesName: "ニューラ", formType: "regional", formLabel: "ヒスイ", types: ["かくとう", "どく"], hp: 55, atk: 95, def: 55, spa: 35, spd: 75, spe: 115, total: 430, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10235.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10235.ogg" },
    { id: 10236, baseId: 503, name: "ダイケンキ (ヒスイのすがた)", rawName: "samurott-hisui", _baseSpeciesName: "ダイケンキ", formType: "regional", formLabel: "ヒスイ", types: ["みず", "あく"], hp: 90, atk: 108, def: 80, spa: 100, spd: 65, spe: 85, total: 528, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10236.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10236.ogg" },
    { id: 10237, baseId: 549, name: "ドレディア (ヒスイのすがた)", rawName: "lilligant-hisui", _baseSpeciesName: "ドレディア", formType: "regional", formLabel: "ヒスイ", types: ["くさ", "かくとう"], hp: 70, atk: 105, def: 75, spa: 50, spd: 75, spe: 105, total: 480, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10237.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10237.ogg" },
    { id: 10238, baseId: 570, name: "ゾロア (ヒスイのすがた)", rawName: "zorua-hisui", _baseSpeciesName: "ゾロア", formType: "regional", formLabel: "ヒスイ", types: ["ノーマル", "ゴースト"], hp: 35, atk: 60, def: 40, spa: 85, spd: 40, spe: 70, total: 330, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10238.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10238.ogg" },
    { id: 10239, baseId: 571, name: "ゾロアーク (ヒスイのすがた)", rawName: "zoroark-hisui", _baseSpeciesName: "ゾロアーク", formType: "regional", formLabel: "ヒスイ", types: ["ノーマル", "ゴースト"], hp: 55, atk: 100, def: 60, spa: 125, spd: 60, spe: 110, total: 510, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10239.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10239.ogg" },
    { id: 10240, baseId: 628, name: "ウォーグル (ヒスイのすがた)", rawName: "braviary-hisui", _baseSpeciesName: "ウォーグル", formType: "regional", formLabel: "ヒスイ", types: ["エスパー", "ひこう"], hp: 110, atk: 83, def: 70, spa: 112, spd: 70, spe: 65, total: 510, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10240.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10240.ogg" },
    { id: 10241, baseId: 705, name: "ヌメイル (ヒスイのすがた)", rawName: "sliggoo-hisui", _baseSpeciesName: "ヌメイル", formType: "regional", formLabel: "ヒスイ", types: ["はがね", "ドラゴン"], hp: 58, atk: 75, def: 83, spa: 83, spd: 113, spe: 40, total: 452, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10241.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10241.ogg" },
    { id: 10242, baseId: 706, name: "ヌメルゴン (ヒスイのすがた)", rawName: "goodra-hisui", _baseSpeciesName: "ヌメルゴン", formType: "regional", formLabel: "ヒスイ", types: ["はがね", "ドラゴン"], hp: 80, atk: 100, def: 100, spa: 110, spd: 150, spe: 60, total: 600, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10242.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10242.ogg" },
    { id: 10243, baseId: 713, name: "クレベース (ヒスイのすがた)", rawName: "avalugg-hisui", _baseSpeciesName: "クレベース", formType: "regional", formLabel: "ヒスイ", types: ["こおり", "いわ"], hp: 95, atk: 127, def: 184, spa: 34, spd: 36, spe: 38, total: 514, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10243.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10243.ogg" },
    { id: 10244, baseId: 724, name: "ジュナイパー (ヒスイのすがた)", rawName: "decidueye-hisui", _baseSpeciesName: "ジュナイパー", formType: "regional", formLabel: "ヒスイ", types: ["くさ", "かくとう"], hp: 88, atk: 112, def: 80, spa: 95, spd: 95, spe: 60, total: 530, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10244.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10244.ogg" },
    { id: 10250, baseId: 128, name: "ケンタロス (パルデアのすがた・コンバット種)", rawName: "tauros-paldea-combat-breed", _baseSpeciesName: "ケンタロス", formType: "regional", formLabel: "パルデア (かくとう)", types: ["かくとう"], hp: 75, atk: 110, def: 105, spa: 30, spd: 70, spe: 100, total: 490, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10250.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10250.ogg" },
    { id: 10251, baseId: 128, name: "ケンタロス (パルデアのすがた・ブレイズ種)", rawName: "tauros-paldea-blaze-breed", _baseSpeciesName: "ケンタロス", formType: "regional", formLabel: "パルデア (ほのお)", types: ["かくとう", "ほのお"], hp: 75, atk: 110, def: 105, spa: 30, spd: 70, spe: 100, total: 490, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10251.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10251.ogg" },
    { id: 10252, baseId: 128, name: "ケンタロス (パルデアのすがた・ウォーター種)", rawName: "tauros-paldea-aqua-breed", _baseSpeciesName: "ケンタロス", formType: "regional", formLabel: "パルデア (みず)", types: ["かくとう", "みず"], hp: 75, atk: 110, def: 105, spa: 30, spd: 70, spe: 100, total: 490, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10252.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10252.ogg" },
    { id: 10253, baseId: 194, name: "ウパー (パルデアのすがた)", rawName: "wooper-paldea", _baseSpeciesName: "ウパー", formType: "regional", formLabel: "パルデア", types: ["どく", "じめん"], hp: 55, atk: 45, def: 45, spa: 25, spd: 25, spe: 15, total: 210, image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10253.png", cry: "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10253.ogg" },

];

let pokemonList = [];
let selectedTypes = new Set();
let currentFormFilter = 'all';
const TOTAL_POKEMON_TARGET = 1251;
const POKETONE_DATA_AUDIT_VERSION = 2;
const API_META_KEY = 'poketone_api_meta_v1';
const DYNAMIC_GEN_META_KEY = 'poketone_gen_meta_v1';
const EMBEDDED_FALLBACK_BY_ID = new Map(EMBEDDED_FALLBACK_POKEMON.map(p => [p.id, p]));
const REPAIRED_FALLBACK_IDS = new Set([10048, 10282, 10294, 10302, 10303, 10307, 10309, 10310, 10325]);
let totalPokemonTarget = TOTAL_POKEMON_TARGET;
let speciesGenMap = {};
const DYNAMIC_PRE_EVOLUTION_IDS = new Set();
let isPlayingAudio = false;

// 描画パフォーマンス向上のための変数
const PAGE_SIZE = 48;
let renderedCount = 0;
let currentFilteredList = [];
let infiniteScrollObserver = null;
let searchDebounceTimeout = null;

// 除外判定：キョダイマックス、ピカチュウ/イーブイ/コライドン/ミライドンの不要な姿、重複アローラ姿(totem)、パルデアケンタロスの重複、ノココッチ等同種族値の姿違い重複等
function shouldExcludePokemon(rawName, id, baseId) {
    const n = (rawName || '').toLowerCase();

    // 1. キョダイマックスの姿の完全除外
    if (n.includes('-gmax')) {
        return true;
    }

    // 2. ピカチュウの姿違いを除外 (ID 25 の基本姿のみ残す)
    if ((n.startsWith('pikachu-') || baseId === 25) && id !== 25) {
        return true;
    }

    // 3. イーブイの姿違いを除外 (ID 133 の基本姿のみ残す。パートナーイーブイ等を除外)
    if ((n.startsWith('eevee-') || baseId === 133) && id !== 133) {
        return true;
    }

    // 4. コライドンの派生形態を除外 (ID 1007 の基本姿のみ残す)
    if ((n.startsWith('koraidon-') || baseId === 1007) && id !== 1007) {
        return true;
    }

    // 5. ミライドンの派生形態を除外 (ID 1008 の基本姿のみ残す)
    if ((n.startsWith('miraidon-') || baseId === 1008) && id !== 1008) {
        return true;
    }

    // 6. アローララッタ (ID 20)、ガラガラ (ID 105) などのぬしポケモン(totem)重複を除外
    // 例: raticate-totem-alola, marowak-totem 等の重複を除外
    if (n.includes('-totem')) {
        return true;
    }

    // 7. パルデアケンタロス (ID 128) はコンバット種 (かくとう)、ブレイズ種 (ほのお)、ウォーター種 (みず) の全3種をすべて収録

    // 8. ノココッチの姿違い統一 (ふたふしフォルム ID 982 を残し、みつふしフォルム ID 10255 を除外)
    if (n.includes('dudunsparce-three-segment') || id === 10255) {
        return true;
    }

    // 9. イッカネズミの姿違い統一 (4ひきかぞく ID 925 を残し、3びきかぞく ID 10257 を除外)
    if (n.includes('maushold-family-of-three') || id === 10257) {
        return true;
    }

    // 10. シャリタツの姿違い統一 (そったすがた ID 978, 10322 を残し、たれた/のびた姿 ID 10258, 10259, 10323, 10324 を除外)
    if (n.includes('tatsugiri-droopy') || n.includes('tatsugiri-stretchy') || id === 10258 || id === 10259 || id === 10323 || id === 10324) {
        return true;
    }

    // 11. イキリンコの色違い姿統一 (みどりのすがお ID 931 を残し、あお/きいろ/しろ ID 10260-10262 を除外)
    if (n.includes('squawkabilly-blue') || n.includes('squawkabilly-yellow') || n.includes('squawkabilly-white') || (id >= 10260 && id <= 10262)) {
        return true;
    }

    // 12. バスラオのすじ違い統一 (あかすじ ID 550 を残し、あおすじ ID 10016 / しろすじ ID 10247 を除外)
    if (n.includes('basculin-blue') || n.includes('basculin-white') || id === 10016 || id === 10247) {
        return true;
    }

    // 13. メテノの同値カラーバリエーション除外 (流星ID 774 と コアID 10136 のみを残す)
    if (n.startsWith('minior-') && (n.includes('-meteor') || (id >= 10130 && id <= 10142)) && id !== 774 && id !== 10136) {
        return true;
    }

    // 14. マギアナ (500年前のすがた) の重複除外 (ID 10147, 10318)
    if (n.includes('magearna-original') || id === 10147 || id === 10318) {
        return true;
    }

    // 15. ザルード (とうちゃん) の重複除外 (ID 10192)
    if (n.includes('zarude-dada') || id === 10192) {
        return true;
    }

    // 16. ニャオニクス (メス) の重複除外 (種族値がオスID 678と同一のため ID 10025, 10326 を除外)
    if (n.includes('meowstic-female') || id === 10025 || id === 10326) {
        return true;
    }

    // 17. ストリンダー (ローなすがた) の重複除外 (種族値がハイID 849と同一のため ID 10184 を除外)
    if (n.includes('toxtricity-low-key') || id === 10184) {
        return true;
    }

    // 17.5 ゲッコウガの重複形態（きずなへんげ準備形態 ID 10116）の除外（種族値530で通常ゲッコウガと同一のため除外。種族値640のサトシゲッコウガ ID 10117 は許可）
    if (n.includes('greninja-battle-bond') || id === 10116) {
        return true;
    }

    // 17.6 ミミッキュ (ばけたすがた) の重複除外 (種族値が通常 ID 778 と同一のため ID 10143 を除外)
    if (n.includes('mimikyu-busted') || id === 10143) {
        return true;
    }

    // 18. 非公式・存在しない架空メガシンカ（メガメガヤンマ / メガリザードンZ / メガミュウツーZ）の完全除外
    if (
        n.includes('yanmega-mega') || n.includes('charizard-mega-z') || n.includes('mewtwo-mega-z') ||
        id === 10999 || id === 10538 || id === 10539
    ) {
        return true;
    }

    return false;
}

// ポケモンの基本種族名（メガ、ゲンシ、リージョン名、フォルム名などの付加情報を除去した純粋な名前）を取得
function cleanBaseSpeciesName(name) {
    if (!name) return '';
    let s = String(name).trim();

    // 半角・全角の丸括弧以降（「 (ヒスイのすがた)」「（ガラルのすがた）」等）をすべて一括除去
    // 複数回連結されている場合でも、最初の丸括弧から後ろをすべて切り落とす
    s = s.replace(/[\s\u3000]*[\(\uff08].*$/, '').trim();

    // 「メガニウム」「メガヤンマ」のように元の種族名自体に「メガ」が含まれるポケモンの特殊処理
    // 例: 「メガメガニウム」 -> 「メガニウム」 / 「メガヤンマ」 -> 「メガヤンマ」（先頭のメガを削らない）
    if (/^メガメガニウム/i.test(s)) {
        s = s.replace(/^メガ/, '');
    } else if (/^メガニウム/i.test(s) || /^メガヤンマ/i.test(s)) {
        // 元々の種族名が「メガニウム」「メガヤンマ」なので先頭の「メガ」は削らない
    } else {
        // 通常のポケモン：先頭の「メガ」「ゲンシ」を除去（例: メガルカリオ -> ルカリオ）
        s = s.replace(/^(メガ|ゲンシ)/, '');
    }

    // 末尾のメガシンカ記号 (X, Y, Z) を除去
    // ※ ポリゴンZなどの通常種名の末尾Zを誤って削らないよう保護
    if (s !== 'ポリゴンZ') {
        s = s.replace(/[XYZ]$/, '');
    }

    return s.trim();
}

// フォルム情報の自動判定
function determineFormInfo(rawName, id, speciesName, isDefault = null) {
    const baseName = cleanBaseSpeciesName(speciesName);

    if ((id > 0 && id < 10000) || isDefault === true) {
        return {
            formType: 'normal',
            formLabel: '通常',
            displayName: speciesName || baseName
        };
    }

    const n = (rawName || '').toLowerCase();

    // サトシゲッコウガ（きずなへんげ・種族値640 / メガゲッコウガ10294とは別の特殊フォルム）
    if (n.includes('greninja-ash') || id === 10117) {
        return { formType: 'other', formLabel: 'サトシゲッコウガ', displayName: 'サトシゲッコウガ' };
    }

    // メガシンカ / ゲンシカイキ
    if (n.includes('-mega-z')) {
        return { formType: 'mega', formLabel: 'メガシンカZ', displayName: `メガ${baseName}Z` };
    }
    if (n.includes('-mega-x')) {
        return { formType: 'mega', formLabel: 'メガシンカX', displayName: `メガ${baseName}X` };
    }
    if (n.includes('-mega-y')) {
        return { formType: 'mega', formLabel: 'メガシンカY', displayName: `メガ${baseName}Y` };
    }
    if (n.includes('-mega')) {
        return { formType: 'mega', formLabel: 'メガシンカ', displayName: `メガ${baseName}` };
    }
    if (n.includes('-primal')) {
        return { formType: 'mega', formLabel: 'ゲンシカイキ', displayName: `ゲンシ${baseName}` };
    }

    // リージョンフォーム
    if (n.includes('-alola')) {
        return { formType: 'regional', formLabel: 'アローラ', displayName: `${baseName} (アローラのすがた)` };
    }
    if (n.includes('-galar')) {
        if (n.includes('darmanitan-galar-zen')) {
            return { formType: 'regional', formLabel: 'ガラル (ダルマモード)', displayName: `${baseName} (ガラルのすがた・ダルマモード)` };
        }
        return { formType: 'regional', formLabel: 'ガラル', displayName: `${baseName} (ガラルのすがた)` };
    }
    if (n.includes('-hisui')) {
        return { formType: 'regional', formLabel: 'ヒスイ', displayName: `${baseName} (ヒスイのすがた)` };
    }
    if (n.includes('tauros-paldea-combat') || (n.includes('tauros-paldea') && n.includes('combat'))) {
        return { formType: 'regional', formLabel: 'パルデア (かくとう)', displayName: `${baseName} (パルデアのすがた・コンバット種)` };
    }
    if (n.includes('tauros-paldea-blaze') || (n.includes('tauros-paldea') && n.includes('blaze'))) {
        return { formType: 'regional', formLabel: 'パルデア (ほのお)', displayName: `${baseName} (パルデアのすがた・ブレイズ種)` };
    }
    if (n.includes('tauros-paldea-aqua') || (n.includes('tauros-paldea') && n.includes('aqua'))) {
        return { formType: 'regional', formLabel: 'パルデア (みず)', displayName: `${baseName} (パルデアのすがた・ウォーター種)` };
    }
    if (n.includes('-paldea')) {
        return { formType: 'regional', formLabel: 'パルデア', displayName: `${baseName} (パルデアのすがた)` };
    }

    // キョダイマックス
    if (n.includes('-gmax')) {
        return { formType: 'other', formLabel: 'キョダイマックス', displayName: `${baseName} (キョダイマックス)` };
    }

    // その他の形態
    if (n.includes('-origin')) {
        return { formType: 'other', formLabel: 'オリジン', displayName: `${baseName} (オリジンフォルム)` };
    }
    if (n.includes('-therian')) {
        return { formType: 'other', formLabel: 'れいじゅう', displayName: `${baseName} (れいじゅうフォルム)` };
    }
    if (n.includes('-crowned')) {
        return { formType: 'other', formLabel: 'けんのおう/たてのおう', displayName: `${baseName} (けんのおう/たてのおう)` };
    }
    if (n.includes('-attack')) {
        return { formType: 'other', formLabel: 'アタック', displayName: `${baseName} (アタックフォルム)` };
    }
    if (n.includes('-defense')) {
        return { formType: 'other', formLabel: 'ディフェンス', displayName: `${baseName} (ディフェンスフォルム)` };
    }
    if (n.includes('-speed')) {
        return { formType: 'other', formLabel: 'スピード', displayName: `${baseName} (スピードフォルム)` };
    }
    if (n.includes('-wash')) return { formType: 'other', formLabel: 'ウォッシュ', displayName: `${baseName} (ウォッシュ)` };
    if (n.includes('-heat')) return { formType: 'other', formLabel: 'ヒート', displayName: `${baseName} (ヒート)` };
    if (n.includes('-frost')) return { formType: 'other', formLabel: 'フロスト', displayName: `${baseName} (フロスト)` };
    if (n.includes('-fan')) return { formType: 'other', formLabel: 'スピン', displayName: `${baseName} (スピン)` };
    if (n.includes('-mow')) return { formType: 'other', formLabel: 'カット', displayName: `${baseName} (カット)` };

    // バドレックス合体フォルム（レイスポス・ブリザポス合体）
    if (n.includes('calyrex-ice')) {
        return { formType: 'other', formLabel: 'はくばじょう', displayName: `${baseName} (はくばじょうのすがた)` };
    }
    if (n.includes('calyrex-shadow')) {
        return { formType: 'other', formLabel: 'こくばじょう', displayName: `${baseName} (こくばじょうのすがた)` };
    }

    // キュレム合体フォルム (レシラム・ゼクロム合体)
    if (n.includes('kyurem-white')) {
        return { formType: 'other', formLabel: 'ホワイトキュレム', displayName: `ホワイトキュレム` };
    }
    if (n.includes('kyurem-black')) {
        return { formType: 'other', formLabel: 'ブラックキュレム', displayName: `ブラックキュレム` };
    }

    // ネクロズマ合体フォルム (ソルガレオ・ルナアーラ合体)
    if (n.includes('necrozma-dusk')) {
        return { formType: 'other', formLabel: 'たそがれ', displayName: `${baseName} (たそがれのたてがみ)` };
    }
    if (n.includes('necrozma-dawn')) {
        return { formType: 'other', formLabel: 'あかつき', displayName: `${baseName} (あかつきのつばさ)` };
    }
    if (n.includes('necrozma-ultra')) {
        return { formType: 'other', formLabel: 'ウルトラ', displayName: `ウルトラ${baseName}` };
    }

    // ウーラオス
    if (n.includes('urshifu-rapid-strike')) {
        return { formType: 'other', formLabel: 'れんげき', displayName: `${baseName} (れんげきのかた)` };
    }
    if (n.includes('urshifu-single-strike')) {
        return { formType: 'other', formLabel: 'いちげき', displayName: `${baseName} (いちげきのかた)` };
    }

    const suffix = (rawName || '').split('-').slice(1).join(' ');
    return {
        formType: 'other',
        formLabel: suffix || '別フォルム',
        displayName: suffix ? `${baseName} (${suffix})` : baseName
    };
}

function showAlert(msg) {
    document.getElementById('custom-alert-message').textContent = msg;
    document.getElementById('custom-alert-modal').classList.remove('hidden');
}
function closeCustomAlert() {
    document.getElementById('custom-alert-modal').classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
    if (typeof initDynamicGenerationMeta === 'function') {
        initDynamicGenerationMeta();
    }
    // 起動直後に即座に内蔵フォールバックデータを適用（0件放置の防止＆画像URL完全補完）
    pokemonList = [...EMBEDDED_FALLBACK_POKEMON]
        .filter(p => !shouldExcludePokemon(p.rawName || p.name, p.id, p.baseId))
        .map(p => ({ ...p, _isFallback: true, image: getPokemonImageUrl(p) }));
    if (typeof rebuildDerivedPokemonMeta === 'function') {
        rebuildDerivedPokemonMeta();
    }
    updateLoadedCount();
    updateFormCounts();

    switchAppMode('quiz'); // クイズモードを初期表示（メイン機能）
    if (typeof initQuizTotalDiffSetting === 'function') {
        initQuizTotalDiffSetting();
    }
    renderQuizGenCards();
    updateQuizRangeSummary();
    renderTypeFilters();
    initFormFilterEvents();
    if (typeof preloadAllSoundEffectsRaw === 'function') {
        preloadAllSoundEffectsRaw();
    }
    fetchOptimizedPokemonData();
    initSisterSiteCacheSync();

    const searchInput = document.getElementById('search-input');
    const stickySearchInput = document.getElementById('sticky-search-input');
    const sortSelect = document.getElementById('sort-select');
    const stickySortSelect = document.getElementById('sticky-sort-select');

    function onSearchChange(val) {
        if (searchInput && searchInput.value !== val) searchInput.value = val;
        if (stickySearchInput && stickySearchInput.value !== val) stickySearchInput.value = val;
        clearTimeout(searchDebounceTimeout);
        searchDebounceTimeout = setTimeout(() => {
            filterAndRenderPokemon();
        }, 350);
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => onSearchChange(e.target.value));
    }
    if (stickySearchInput) {
        stickySearchInput.addEventListener('input', (e) => onSearchChange(e.target.value));
    }

    function onSortChange(val) {
        if (sortSelect && sortSelect.value !== val) sortSelect.value = val;
        if (stickySortSelect && stickySortSelect.value !== val) stickySortSelect.value = val;
        filterAndRenderPokemon();
    }

    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => onSortChange(e.target.value));
    }
    if (stickySortSelect) {
        stickySortSelect.addEventListener('change', (e) => onSortChange(e.target.value));
    }

    function handleResetTypes() {
        selectedTypes.clear();
        syncTypeChips();
        filterAndRenderPokemon();
    }

    const resetBtn1 = document.getElementById('reset-types');
    const resetBtn2 = document.getElementById('sticky-reset-types');
    if (resetBtn1) resetBtn1.addEventListener('click', handleResetTypes);
    if (resetBtn2) resetBtn2.addEventListener('click', handleResetTypes);

    document.getElementById('detail-modal').addEventListener('click', (e) => {
        if (e.target.id === 'detail-modal') closeDetailModal();
    });
});

function initFormFilterEvents() {
    const chips = document.querySelectorAll('.form-filter-chip');
    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            const formVal = chip.dataset.form;
            // 既に選択されている項目を再クリックしたら解除（未選択＝すべて表示）
            if (currentFormFilter === formVal) {
                currentFormFilter = 'all';
            } else {
                currentFormFilter = formVal;
            }

            // メイン・sticky両方のすべてのチップのアクティブ状態を同期
            document.querySelectorAll('.form-filter-chip').forEach(c => {
                if (c.dataset.form === currentFormFilter) {
                    c.classList.add('bg-slate-900', 'text-white', 'border-slate-900', 'shadow-xs');
                    c.classList.remove('bg-slate-100', 'text-slate-700', 'border-slate-200');
                } else {
                    c.classList.remove('bg-slate-900', 'text-white', 'border-slate-900', 'shadow-xs');
                    c.classList.add('bg-slate-100', 'text-slate-700', 'border-slate-200');
                }
            });
            filterAndRenderPokemon();
        });
    });
}

function updateFormCounts() {
    const counts = {
        mega: pokemonList.filter(p => p.formType === 'mega').length,
        regional: pokemonList.filter(p => p.formType === 'regional').length,
        normal: pokemonList.filter(p => p.formType === 'normal').length,
        other: pokemonList.filter(p => p.formType === 'other').length
    };

    ['mega', 'regional', 'normal', 'other'].forEach(key => {
        const el1 = document.getElementById(`count-${key}`);
        const el2 = document.getElementById(`sticky-count-${key}`);
        if (el1) el1.textContent = counts[key];
        if (el2) el2.textContent = counts[key];
    });
}

const POKETONE_CACHE_KEY = 'poketone_clean_v13';
const POKETONE_SYNC_FLAG_KEY = 'poketone_mega_sync_v13';
const LEGACY_POKETONE_CACHE_KEYS = [
    'poketone_clean_v12', 'poketone_clean_v11', 'poketone_clean_v10',
    'poketone_clean_v9', 'poketone_clean_v8', 'poketone_clean_v7',
    'poketone_clean_v6', 'poketone_clean_v5', 'poketone_clean_v4',
    'poketone_clean_v3', 'poketone_clean_v2', 'poketone_clean_v1',
    'pokestats_master_v1351_all_forms'
];

function parsePokeApiId(url, resource = '') {
    if (!url || typeof url !== 'string') return 0;
    const pattern = resource
        ? new RegExp(`/${resource}/(\\d+)/?`)
        : /\/(\d+)\/?$/;
    const m = url.match(pattern);
    return m ? parseInt(m[1], 10) : 0;
}

function extractJapaneseName(names, fallback = '') {
    if (!Array.isArray(names) || names.length === 0) return fallback;
    const findByLang = (targets) => names.find(n => targets.includes((n.language?.name || '').toLowerCase()));
    const entry = findByLang(['ja']) || findByLang(['ja-hrkt']) || findByLang(['roomaji', 'ja-roma']);
    return entry?.name || fallback;
}

function loadJsonStorage(key, fallback = null, validator = null) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        if (typeof validator === 'function' && !validator(parsed)) {
            console.warn(`Corrupted cache structure detected for "${key}". Removing broken entry.`);
            try { localStorage.removeItem(key); } catch (e) { }
            return fallback;
        }
        return parsed;
    } catch (e) {
        console.warn(`JSON parse error in cache "${key}". Removing corrupted entry.`);
        try { localStorage.removeItem(key); } catch (rmErr) { }
        return fallback;
    }
}

function saveJsonStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { }
}

function loadApiMeta() {
    const meta = loadJsonStorage(API_META_KEY, {}, val => val && typeof val === 'object' && !Array.isArray(val));
    return meta || {};
}

function saveApiMeta(patch) {
    const next = { ...loadApiMeta(), ...patch };
    saveJsonStorage(API_META_KEY, next);
    return next;
}

async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
    } finally {
        clearTimeout(timeoutId);
    }
}

function rebuildDerivedPokemonMeta() {
    DYNAMIC_PRE_EVOLUTION_IDS.clear();
    if (!Array.isArray(pokemonList)) return;
    pokemonList.forEach(p => {
        if (!p) return;
        if (p.evolvesFromId && Number.isFinite(p.evolvesFromId)) {
            DYNAMIC_PRE_EVOLUTION_IDS.add(p.evolvesFromId);
        }
        if (p.gen && p.baseId) {
            speciesGenMap[p.baseId] = p.gen;
        }
    });
}

function refreshSyncUi(shouldRenderPokedex = false) {
    updateLoadedCount();
    updateFormCounts();
    if (shouldRenderPokedex || currentAppMode === 'pokedex') {
        filterAndRenderPokemon();
    }
    if (typeof invalidateChampionsResolveCache === 'function') {
        invalidateChampionsResolveCache();
    }
    if (currentAppMode === 'champions' && typeof renderChampionsGrid === 'function') {
        renderChampionsGrid();
    }
    if (typeof renderQuizGenCards === 'function') renderQuizGenCards();
    if (typeof quizSelectedDifficulty !== 'undefined' && quizSelectedDifficulty === 'champions' && typeof renderChampionsRegCards === 'function') {
        renderChampionsRegCards();
    }
    if (typeof updateQuizRangeSummary === 'function') updateQuizRangeSummary();
}

// 全世代のポケモンが十分に存在するか検証する関数（完全性チェック）
function checkAllGensPresent(list) {
    if (!list || list.length < 500) return false;
    for (let gen = 1; gen <= 9; gen++) {
        const count = list.filter(p => getPokemonGeneration(p) === gen).length;
        if (count < 5) return false; // 基本1〜9世代に各最低5匹以上存在すること
    }
    return true;
}

/**
 * 単一ポケモンレコードの必須フィールド・種族値整合性を検証する
 */
function isValidPokemonRecord(p) {
    if (!p || typeof p !== 'object') return false;
    if (!Number.isInteger(p.id) || p.id <= 0) return false;
    if (typeof p.name !== 'string' || p.name.trim().length === 0) return false;
    if (typeof p.rawName !== 'string' || p.rawName.trim().length === 0) return false;
    if (!Array.isArray(p.types) || p.types.length === 0 || p.types.some(t => typeof t !== 'string' || t.trim().length === 0)) {
        return false;
    }
    const statKeys = ['hp', 'atk', 'def', 'spa', 'spd', 'spe', 'total'];
    for (const k of statKeys) {
        if (!Number.isFinite(p[k]) || p[k] <= 0) return false;
    }
    if (p.total !== (p.hp + p.atk + p.def + p.spa + p.spd + p.spe)) return false;
    return true;
}

/**
 * キャッシュ配列全体の破損・重複・完全性を検証する
 */
function validatePokemonListIntegrity(rawList) {
    if (!Array.isArray(rawList) || rawList.length === 0) {
        return { valid: false, corrupted: true, reason: 'invalid_array', cleanItems: [], corruptedCount: 0 };
    }
    const seenIds = new Set();
    const cleanItems = [];
    let corruptedCount = 0;

    for (const item of rawList) {
        if (!isValidPokemonRecord(item)) {
            corruptedCount++;
            continue;
        }
        if (seenIds.has(item.id)) {
            corruptedCount++;
            continue;
        }
        seenIds.add(item.id);
        cleanItems.push(item);
    }

    const isComplete = cleanItems.length >= 1000 && checkAllGensPresent(cleanItems);
    return {
        valid: corruptedCount === 0 && isComplete,
        corrupted: corruptedCount > 0,
        isComplete,
        corruptedCount,
        cleanItems
    };
}

function clearAllPokemonDataCache() {
    try {
        [
            POKETONE_CACHE_KEY, POKETONE_SYNC_FLAG_KEY, API_META_KEY, DYNAMIC_GEN_META_KEY,
            'poketone_cache_complete', 'poketone_mega_sync_v12', ...LEGACY_POKETONE_CACHE_KEYS
        ].forEach(k => localStorage.removeItem(k));
    } catch (e) { }
}

let isRecoveringData = false;
let isCheckingApiUpdates = false;

function cleanAndMigrateCachedPokemon(rawList) {
    const legacyPlaceholderIds = new Set([10535, 10536, 10537, 10538, 10539, 10999]);
    let cleanedList = rawList
        .filter(p => p && (p.name || p.rawName))
        .filter(p => !(p.id === 10284 && p.rawName === 'drampa-mega'))
        .filter(p => !(p.id === 10069 && p.rawName === 'camerupt-mega'))
        .filter(p => !(p.id === 10061 && p.rawName === 'audino-mega'))
        .filter(p => !legacyPlaceholderIds.has(p.id))
        .filter(p => !shouldExcludePokemon(p.rawName || p.name, p.id, p.baseId))
        .map(p => {
            // ID 10165 はヤドラン (ガラルのすがた) であるべき
            if (p.id === 10165 && (p.rawName?.includes('zigzagoon') || p.name?.includes('ジグザグマ'))) {
                p.baseId = 80;
                p.rawName = 'slowbro-galar';
                p._baseSpeciesName = 'ヤドラン';
                p.name = 'ヤドラン (ガラルのすがた)';
                p.formType = 'regional';
                p.formLabel = 'ガラル';
                p.types = ['どく', 'エスパー'];
                p.hp = 95; p.atk = 100; p.def = 95; p.spa = 100; p.spd = 70; p.spe = 30; p.total = 490;
                p.image = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10165.png';
                p.cry = 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/10165.ogg';
            }
            // メガニウム / メガヤンマ / メガメガニウム
            if (p.id === 154) {
                p.name = 'メガニウム';
                p._baseSpeciesName = 'メガニウム';
                p.formType = 'normal';
                p.formLabel = '通常';
            } else if (p.id === 469) {
                p.name = 'メガヤンマ';
                p._baseSpeciesName = 'メガヤンマ';
                p.formType = 'normal';
                p.formLabel = '通常';
            } else if (p.id === 10282) {
                p.name = 'メガメガニウム';
                p._baseSpeciesName = 'メガニウム';
                p.formType = 'mega';
                p.formLabel = 'メガシンカ';
            }
            if (p.cry && p.cry.includes('/sprites/pokemon/latest/')) {
                p.cry = p.cry.replace('/sprites/pokemon/latest/', '/cries/pokemon/latest/');
            }
            if (!p.rawName) {
                const fallbackRawById = {
                    10034: 'charizard-mega-x',
                    10035: 'charizard-mega-y',
                    10043: 'mewtwo-mega-x',
                    10044: 'mewtwo-mega-y',
                    10117: 'greninja-ash',
                    10304: 'raichu-mega-x',
                    10305: 'raichu-mega-y'
                };
                if (fallbackRawById[p.id]) p.rawName = fallbackRawById[p.id];
            }
            const cleanBase = cleanBaseSpeciesName(p._baseSpeciesName || p.name);
            p._baseSpeciesName = cleanBase;
            if (p.rawName || p.id === 10117) {
                const parsed = determineFormInfo(p.rawName || 'greninja-ash', p.id, cleanBase, p.id < 10000);
                p.formType = parsed.formType;
                p.formLabel = parsed.formLabel;
                p.name = parsed.displayName;
            } else if (p.formType === 'normal') {
                p.name = cleanBase;
            }
            // 既知の誤データ（フォールバック手書き誤差・旧cry等）を最新定義で自動修復
            if (REPAIRED_FALLBACK_IDS.has(p.id)) {
                const fb = EMBEDDED_FALLBACK_BY_ID.get(p.id);
                if (fb) {
                    const statKeys = ['hp', 'atk', 'def', 'spa', 'spd', 'spe', 'total'];
                    const hasStatMismatch = statKeys.some(k => p[k] !== fb[k]);
                    const hasTypeMismatch = JSON.stringify(p.types || []) !== JSON.stringify(fb.types || []);
                    const hasCryMismatch = fb.cry && p.cry !== fb.cry;
                    if (hasStatMismatch || hasTypeMismatch || hasCryMismatch) {
                        p.types = [...fb.types];
                        statKeys.forEach(k => { p[k] = fb[k]; });
                        if (fb.cry) p.cry = fb.cry;
                    }
                }
            }
            const calcTotal = (p.hp || 0) + (p.atk || 0) + (p.def || 0) + (p.spa || 0) + (p.spd || 0) + (p.spe || 0);
            if (calcTotal > 0 && p.total !== calcTotal) {
                p.total = calcTotal;
            }
            // 画像URLの完全補完（空・無効・モンスターボールなら正しい公式アートワークURLを自動設定）
            if (!p.image || typeof p.image !== 'string' || !p.image.startsWith('http') || p.image.includes('data:image')) {
                p.image = getPokemonImageUrl(p);
            }
            return p;
        });

    // 必須のフォールバックポケモン（最新メガシンカ・全リージョンフォーム等）で欠けているものを補充
    EMBEDDED_FALLBACK_POKEMON.forEach(fb => {
        if (!cleanedList.some(p => p.id === fb.id || (fb.rawName && p.rawName === fb.rawName))) {
            cleanedList.push({ ...fb, _isFallback: true });
        }
    });

    // ソート: 全国図鑑番号（baseId）順かつ同一番号内はID順
    cleanedList.sort((a, b) => {
        const bA = a.baseId || a.id;
        const bB = b.baseId || b.id;
        if (bA === bB) return a.id - b.id;
        return bA - bB;
    });

    return cleanedList;
}

async function syncPokemonDeltaFromApi({ isBackground = false, forceRefresh = false, showSyncBannerWhenNeeded = false } = {}) {
    const prevAvailableSet = typeof getAvailableGenerations === 'function'
        ? new Set(getAvailableGenerations())
        : new Set();

    let genListData = null;
    if (typeof syncGenerationsFromPokeApi === 'function') {
        genListData = await syncGenerationsFromPokeApi(forceRefresh);
    }

    const timeoutMs = forceRefresh ? 15000 : 7000;
    const data = await fetchJsonWithTimeout('https://pokeapi.co/api/v2/pokemon?limit=10000', timeoutMs);

    const allItems = (data.results || []).filter(item => {
        const id = parsePokeApiId(item.url, 'pokemon');
        return !shouldExcludePokemon(item.name, id);
    });

    if (allItems.length > 0) {
        totalPokemonTarget = allItems.length;
    }

    const targetEl = document.getElementById('total-target-count');
    if (targetEl) targetEl.textContent = totalPokemonTarget;

    let loaded = [...pokemonList];
    const speciesMetaCache = {};

    loaded.forEach(p => {
        if (p.baseId && p.formType === 'normal' && !p._isFallback) {
            speciesMetaCache[p.baseId] = {
                name: p.name,
                gen: p.gen || speciesGenMap[p.baseId] || null,
                evolvesFromId: p.evolvesFromId || null
            };
        }
    });

    // まだ取得していない差分ポケモンおよびフォールバック仮データを抽出（既存分でconsecutiveErrorsが誤カウントされるのを防ぐ）
    const itemsToFetch = allItems.filter(item => {
        const id = parsePokeApiId(item.url, 'pokemon');
        if (!id) return false;
        const existingIndex = loaded.findIndex(p => p.id === id);
        return !(existingIndex > -1 && loaded[existingIndex].formType && !loaded[existingIndex]._isFallback);
    });

    const loadingBanner = document.getElementById('loading-banner');
    const loadingText = document.getElementById('loading-text');
    const shouldShowBanner = (!isBackground || (showSyncBannerWhenNeeded && itemsToFetch.length > 0));

    if (shouldShowBanner && itemsToFetch.length > 0) {
        if (loadingBanner) loadingBanner.classList.remove('hidden');
        if (loadingText) {
            loadingText.textContent = isBackground
                ? `新ポケモンデータを同期中... (残り ${itemsToFetch.length} 件)`
                : 'PokeAPIから全ポケモンデータを取得・同期中...（そのままプレイ可能です）';
        }
    }

    const batchSize = 25;
    let consecutiveErrors = 0;

    for (let i = 0; i < itemsToFetch.length; i += batchSize) {
        if (consecutiveErrors >= 3) {
            console.warn("Too many network errors, stopping PokeAPI fetch and using current loaded pokemon.");
            break;
        }

        const batch = itemsToFetch.slice(i, i + batchSize);
        let batchSuccessCount = 0;

        const promises = batch.map(async (item) => {
            const id = parsePokeApiId(item.url, 'pokemon');
            if (!id || shouldExcludePokemon(item.name, id)) return;

            try {
                const pData = await fetchJsonWithTimeout(item.url, 10000);
                const baseId = parsePokeApiId(pData.species?.url, 'pokemon-species') || id;

                if (shouldExcludePokemon(pData.name, id, baseId)) return;

                let spMeta = speciesMetaCache[baseId];
                if (!spMeta || !spMeta.gen) {
                    try {
                        const sUrl = pData.species?.url || (`https://pokeapi.co/api/v2/pokemon-species/${baseId}/`);
                        const sData = await fetchJsonWithTimeout(sUrl, 10000);
                        const jpName = extractJapaneseName(sData.names, spMeta?.name || pData.name);
                        const genNum = parsePokeApiId(sData.generation?.url, 'generation') || speciesGenMap[baseId] || null;
                        const evolvesFromId = parsePokeApiId(sData.evolves_from_species?.url, 'pokemon-species') || null;
                        spMeta = { name: jpName, gen: genNum, evolvesFromId };
                        speciesMetaCache[baseId] = spMeta;

                        if (genNum && typeof ensureGenerationRegistered === 'function') {
                            ensureGenerationRegistered(genNum);
                        }
                    } catch (e) {
                        spMeta = {
                            name: spMeta?.name || pData.name,
                            gen: spMeta?.gen || speciesGenMap[baseId] || null,
                            evolvesFromId: spMeta?.evolvesFromId || null
                        };
                    }
                }

                const speciesName = spMeta.name || pData.name;
                const formInfo = determineFormInfo(pData.name, id, speciesName, pData.is_default);
                const types = (pData.types || []).map(t => typeEnToJp[t.type.name] || t.type.name);
                const stats = {};
                (pData.stats || []).forEach(st => {
                    if (st.stat.name === 'hp') stats.hp = st.base_stat;
                    if (st.stat.name === 'attack') stats.atk = st.base_stat;
                    if (st.stat.name === 'defense') stats.def = st.base_stat;
                    if (st.stat.name === 'special-attack') stats.spa = st.base_stat;
                    if (st.stat.name === 'special-defense') stats.spd = st.base_stat;
                    if (st.stat.name === 'speed') stats.spe = st.base_stat;
                });
                const total = (stats.hp || 0) + (stats.atk || 0) + (stats.def || 0) + (stats.spa || 0) + (stats.spd || 0) + (stats.spe || 0);

                const image = pData.sprites?.other?.['official-artwork']?.front_default
                    || pData.sprites?.front_default
                    || ('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/' + baseId + '.png');

                const cry = pData.cries?.latest
                    || ('https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/' + id + '.ogg');

                const pokemonObj = {
                    id,
                    baseId,
                    _baseSpeciesName: cleanBaseSpeciesName(speciesName),
                    rawName: pData.name,
                    name: formInfo.displayName,
                    formType: formInfo.formType,
                    formLabel: formInfo.formLabel,
                    types,
                    ...stats,
                    total,
                    image,
                    cry
                };
                if (spMeta.gen) pokemonObj.gen = spMeta.gen;
                if (spMeta.evolvesFromId) pokemonObj.evolvesFromId = spMeta.evolvesFromId;

                const existingIdx = loaded.findIndex(p => p.id === id || (p.rawName && p.rawName === pData.name));
                if (existingIdx > -1) {
                    loaded[existingIdx] = pokemonObj;
                } else {
                    loaded.push(pokemonObj);
                }
                batchSuccessCount++;
            } catch (err) {
                // 個別取得エラーはスキップ
            }
        });

        await Promise.all(promises);

        consecutiveErrors = (batchSuccessCount === 0 && batch.length > 0) ? consecutiveErrors + 1 : 0;

        // ソート
        pokemonList = loaded.filter(p => !shouldExcludePokemon(p.rawName, p.id, p.baseId)).sort((a, b) => {
            if (a.baseId === b.baseId) return a.id - b.id;
            return a.baseId - b.baseId;
        });

        rebuildDerivedPokemonMeta();
        if (typeof syncSelectionWithNewGenerations === 'function') {
            syncSelectionWithNewGenerations(prevAvailableSet);
        }

        // キャッシュ書き込みの間引き
        const batchStep = Math.floor(i / batchSize);
        const isLastBatch = (i + batchSize) >= itemsToFetch.length;
        if (batchStep % 5 === 0 || isLastBatch) {
            saveJsonStorage(POKETONE_CACHE_KEY, pokemonList);
        }

        refreshSyncUi(false);

        if (shouldShowBanner) {
            const percent = Math.min(100, Math.round((pokemonList.length / Math.max(allItems.length, 1)) * 100));
            const pBar = document.getElementById('loading-progress');
            if (pBar) pBar.style.width = percent + '%';
        }
    }

    rebuildDerivedPokemonMeta();
    if (typeof syncSelectionWithNewGenerations === 'function') {
        syncSelectionWithNewGenerations(prevAvailableSet);
    }

    // 全件取得が完了した場合のみ、メタ情報・同期フラグを保存
    if (pokemonList.length >= 1000 && consecutiveErrors < 3) {
        try {
            localStorage.setItem('poketone_cache_complete', 'true');
            localStorage.setItem(POKETONE_SYNC_FLAG_KEY, 'true');
        } catch (e) { }
        saveJsonStorage(POKETONE_CACHE_KEY, pokemonList);
        saveApiMeta({
            apiTotalCount: data.count || allItems.length,
            apiGenCount: genListData?.count || loadApiMeta().apiGenCount || Object.keys(GENERATION_CONFIG).length,
            effectiveTargetCount: allItems.length,
            dataAuditVersion: POKETONE_DATA_AUDIT_VERSION,
            lastFallbackSyncAt: Date.now(),
            speciesGenMap,
            lastCheckedAt: Date.now()
        });
        console.log("Full sync complete! Total loaded:", pokemonList.length);
    }

    refreshSyncUi(currentAppMode === 'pokedex');
    if (loadingBanner) loadingBanner.classList.add('hidden');
}

async function checkAndSyncPokeApiUpdatesInBackground() {
    if (isCheckingApiUpdates || isRecoveringData) return;
    isCheckingApiUpdates = true;
    const prevAvailableSet = typeof getAvailableGenerations === 'function'
        ? new Set(getAvailableGenerations())
        : new Set();

    try {
        const [genList, pokeHead] = await Promise.all([
            fetchJsonWithTimeout('https://pokeapi.co/api/v2/generation', 5000),
            fetchJsonWithTimeout('https://pokeapi.co/api/v2/pokemon?limit=1', 5000)
        ]);

        const apiMeta = loadApiMeta();
        const genResults = Array.isArray(genList?.results) ? genList.results : [];
        const hasNewGen = genResults.some(item => {
            const gId = parsePokeApiId(item.url, 'generation');
            return gId > 0 && !GENERATION_CONFIG[gId];
        }) || (genList?.count && genList.count !== apiMeta.apiGenCount);

        if (hasNewGen && typeof syncGenerationsFromPokeApi === 'function') {
            await syncGenerationsFromPokeApi(false, genList);
            if (typeof syncSelectionWithNewGenerations === 'function') {
                syncSelectionWithNewGenerations(prevAvailableSet);
            }
            refreshSyncUi(false);
        }

        const hasFallbackPending = Array.isArray(pokemonList) && pokemonList.some(p => p && p._isFallback);
        const fallbackCooldownMs = 6 * 60 * 60 * 1000;
        const shouldRetryFallback = hasFallbackPending && (!apiMeta.lastFallbackSyncAt || (Date.now() - apiMeta.lastFallbackSyncAt) > fallbackCooldownMs);
        const needAuditRefresh = !apiMeta.dataAuditVersion || apiMeta.dataAuditVersion < POKETONE_DATA_AUDIT_VERSION;
        const apiTotalChanged = !apiMeta.apiTotalCount || (pokeHead?.count && pokeHead.count !== apiMeta.apiTotalCount) || needAuditRefresh || shouldRetryFallback;
        if (apiTotalChanged) {
            await syncPokemonDeltaFromApi({
                isBackground: true,
                forceRefresh: false,
                showSyncBannerWhenNeeded: true
            });
        } else {
            saveApiMeta({
                apiGenCount: genList?.count || apiMeta.apiGenCount,
                dataAuditVersion: POKETONE_DATA_AUDIT_VERSION,
                lastCheckedAt: Date.now()
            });
        }
    } catch (e) {
        console.warn("Background PokeAPI update check skipped:", e);
    } finally {
        isCheckingApiUpdates = false;
    }
}

async function fetchOptimizedPokemonData(forceRefresh = false) {
    let isBackgroundDiffSync = false;
    let effectiveForceRefresh = forceRefresh;
    let detectedCacheCorruption = false;

    // 1. 既存キャッシュの探索 (forceRefresh でない場合のみ)
    if (!effectiveForceRefresh) {
        let cached = null;
        try {
            cached = localStorage.getItem(POKETONE_CACHE_KEY);
            if (!cached) {
                for (const key of LEGACY_POKETONE_CACHE_KEYS) {
                    cached = localStorage.getItem(key);
                    if (cached) break;
                }
            }
        } catch (e) { }

        if (cached) {
            try {
                const rawList = JSON.parse(cached);
                if (Array.isArray(rawList) && rawList.length > 0) {
                    const migrated = cleanAndMigrateCachedPokemon(rawList);
                    const integrity = validatePokemonListIntegrity(migrated);

                    if (integrity.corrupted) {
                        console.warn(`Detected ${integrity.corruptedCount} corrupted/duplicate pokemon record(s) in cache. Resetting cache for clean re-sync.`);
                        clearAllPokemonDataCache();
                        speciesGenMap = {};
                        pokemonList = [];
                        effectiveForceRefresh = true;
                        detectedCacheCorruption = true;
                    } else {
                        pokemonList = integrity.cleanItems;
                        rebuildDerivedPokemonMeta();
                        saveJsonStorage(POKETONE_CACHE_KEY, pokemonList);

                        refreshSyncUi(true);

                        // キャッシュ完全性チェック（1000件以上かつ全世代揃っており、同期済みなら即表示＋裏で新データ差分チェック）
                        const hasSyncedLatest = localStorage.getItem(POKETONE_SYNC_FLAG_KEY) === 'true';
                        if (integrity.isComplete && hasSyncedLatest) {
                            const banner = document.getElementById('loading-banner');
                            if (banner) banner.classList.add('hidden');
                            updateLoadedCount();
                            console.log("Loaded " + pokemonList.length + " pokemon from cache successfully (Complete data).");
                            // 新ポケモンや新世代が PokeAPI に追加されていないかバックグラウンドで確認
                            checkAndSyncPokeApiUpdatesInBackground();
                            return;
                        } else if (integrity.isComplete) {
                            isBackgroundDiffSync = true;
                            console.log("Loaded cached data (" + pokemonList.length + "). Checking PokeAPI in background for updates...");
                        } else {
                            console.warn("Cached data is incomplete (" + pokemonList.length + " pokemon). Auto-continuing background sync from PokeAPI...");
                        }
                    }
                } else {
                    console.warn("Cached pokemon list structure is invalid. Resetting cache.");
                    clearAllPokemonDataCache();
                    effectiveForceRefresh = true;
                    detectedCacheCorruption = true;
                }
            } catch (e) {
                console.warn("Cache parse error, clearing corrupted cache and re-fetching...", e);
                clearAllPokemonDataCache();
                speciesGenMap = {};
                pokemonList = [];
                effectiveForceRefresh = true;
                detectedCacheCorruption = true;
            }
        }
    } else {
        console.log("Force refresh requested. Clearing cache and fetching fresh data from PokeAPI...");
        clearAllPokemonDataCache();
        speciesGenMap = {};
        pokemonList = [];
        if (typeof resetDynamicGenerationConfig === 'function') {
            resetDynamicGenerationConfig();
        }
    }

    // 初期状態は内蔵フォールバックを表示（画像URL完全補完）
    if (!pokemonList || pokemonList.length === 0) {
        pokemonList = [...EMBEDDED_FALLBACK_POKEMON]
            .filter(p => !shouldExcludePokemon(p.rawName || p.name, p.id, p.baseId))
            .map(p => ({ ...p, _isFallback: true, image: getPokemonImageUrl(p) }));
        rebuildDerivedPokemonMeta();
    }
    refreshSyncUi(true);

    // 2. ネットワーク経由での取得（未取得分の差分取得または再同期）
    try {
        const loadingBanner = document.getElementById('loading-banner');
        const loadingText = document.getElementById('loading-text');
        if (!isBackgroundDiffSync) {
            if (loadingBanner) loadingBanner.classList.remove('hidden');
            if (loadingText) {
                loadingText.textContent = detectedCacheCorruption
                    ? "キャッシュデータの破損を検知したため、最新データを自動再取得中..."
                    : "PokeAPIから全ポケモンデータを取得・同期中...（そのままプレイ可能です）";
            }
        }

        await syncPokemonDeltaFromApi({
            isBackground: isBackgroundDiffSync,
            forceRefresh: effectiveForceRefresh,
            showSyncBannerWhenNeeded: true
        });
    } catch (error) {
        console.warn("Network or PokeAPI error, using current loaded / embedded fallback data.", error);
        const loadingText = document.getElementById('loading-text');
        if (loadingText) loadingText.textContent = "同期を完了しました";
        const banner = document.getElementById('loading-banner');
        if (banner) {
            setTimeout(() => {
                banner.classList.add('hidden');
            }, 800);
        }
    }
}

// 自動データリカバリー（候補0件やデータ破損を検知した時に自動発動）
// autoStartQuiz: true の場合は同期完了後にクイズを開始、false の場合は同期完了メッセージのみ表示（手動再同期時）
async function triggerAutoDataRecovery(autoStartQuiz = true) {
    if (isRecoveringData) return;
    isRecoveringData = true;

    const banner = document.getElementById('loading-banner');
    const loadingText = document.getElementById('loading-text');
    if (banner) banner.classList.remove('hidden');
    if (loadingText) {
        loadingText.textContent = "ポケモンデータの不足・キャッシュ不整合を検知しました。PokeAPIから最新データを自動同期中...";
    }

    try {
        await fetchOptimizedPokemonData(true);
        refreshSyncUi(false);
        isRecoveringData = false;

        if (autoStartQuiz) {
            // クイズ開始からの自動リカバリー時のみ、再度クイズ開始を実行
            const candidates = getFilteredCandidates(quizSelectedDifficulty, quizSelectedGens);
            if (candidates && candidates.length > 0) {
                startConfiguredQuiz();
            } else {
                alert('PokeAPIからデータを再同期しましたが、選択した世代のポケモンが見つかりませんでした。別の世代を選択してください。');
            }
        } else {
            // 手動再同期ボタンを押した時は、勝手にクイズを始めず完了通知のみ表示
            alert(`PokeAPIからの全ポケモンデータの再同期が完了しました！（全 ${pokemonList.length} 匹）`);
        }
    } catch (err) {
        console.error("Auto recovery failed:", err);
        isRecoveringData = false;
        alert('PokeAPIとの通信でエラーが発生しました。インターネット接続を確認の上、再度お試しください。');
    }
}

// 手動再同期関数（ヘッダーや設定画面のボタンから呼び出し：勝手にクイズは開始しない）
async function triggerManualDataSync() {
    if (isRecoveringData) {
        alert('現在データを取得・同期中です。完了までしばらくお待ちください。');
        return;
    }
    if (confirm('PokeAPIから最新の全ポケモンデータを再取得しますか？\n（古いキャッシュをリセットして全件再同期します）')) {
        await triggerAutoDataRecovery(false);
    }
}

function updateLoadedCount() {
    const el = document.getElementById('loaded-count');
    if (el) el.textContent = pokemonList.length;
    const targetEl = document.getElementById('total-target-count');
    const loadingBanner = document.getElementById('loading-banner');
    const isFinished = !loadingBanner || loadingBanner.classList.contains('hidden');

    // 読み込み完了後（またはキャッシュロード完了時）は、実際のデータ件数に最大数（分母）を同期
    const displayTotal = (isFinished && pokemonList.length >= 1000)
        ? pokemonList.length
        : (pokemonList.length > 0 ? Math.max(pokemonList.length, totalPokemonTarget) : totalPokemonTarget);

    if (targetEl) {
        targetEl.textContent = displayTotal;
    }

    const hardCountEl = document.getElementById('quiz-hard-count');
    if (hardCountEl && pokemonList.length > 0) {
        hardCountEl.textContent = displayTotal;
    }
    if (typeof updateQuizRangeSummary === 'function') {
        updateQuizRangeSummary();
    }
    if (typeof renderQuizGenCards === 'function') {
        renderQuizGenCards();
    }

    const loadingText = document.getElementById('loading-text');
    if (loadingText && loadingBanner && !isFinished) {
        const percent = Math.min(100, Math.round((pokemonList.length / displayTotal) * 100));
        loadingText.textContent = `全ポケモンデータを取得中... (${pokemonList.length} / ${displayTotal} 匹 - ${percent}%)`;
        const progressBar = document.getElementById('loading-progress');
        if (progressBar) progressBar.style.width = percent + '%';
    }
}

function selectRandomPokemon() {
    if (pokemonList.length === 0) {
        showAlert('ポケモンデータがまだ読み込まれていません。');
        return;
    }
    const randomIndex = Math.floor(Math.random() * pokemonList.length);
    const randomPokemon = pokemonList[randomIndex];
    openDetailModal(randomPokemon);
}

function playMewMelodyDirectly() {
    if (pokemonList.length === 0) {
        showAlert('ポケモンデータがまだ読み込まれていません。');
        return;
    }
    let mew = pokemonList.find(p => p.id === 151 || (p.baseId === 151 && p.formType === 'normal'));
    if (!mew) {
        mew = pokemonList.find(p => p.name.includes('ミュウ')) || { hp: 100, atk: 100, def: 100, spa: 100, spd: 100, spe: 100, total: 600 };
    }
    // 詳細モーダルを開かずに、ミュウの種族値音（All 100）のみを直接再生
    playStatMelody(mew);
}

function renderTypeFilters() {
    const containers = [
        document.getElementById('type-filters'),
        document.getElementById('sticky-type-filters')
    ].filter(Boolean);

    containers.forEach(container => {
        container.innerHTML = '';
        Object.keys(typeEnToJp).forEach(enKey => {
            const jpName = typeEnToJp[enKey];
            const colorInfo = typeColors[jpName] || { bg: "bg-slate-500", text: "text-white" };
            const btn = document.createElement('button');
            btn.className = `type-chip px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer border border-slate-200/50 shadow-xs hover:scale-105 ${colorInfo.bg} ${colorInfo.text} opacity-90 hover:opacity-100`;
            btn.textContent = jpName;
            btn.dataset.type = jpName;
            btn.onclick = () => {
                if (selectedTypes.has(jpName)) {
                    selectedTypes.delete(jpName);
                } else {
                    selectedTypes.add(jpName);
                }
                syncTypeChips();
                filterAndRenderPokemon();
            };
            container.appendChild(btn);
        });
    });
}

function syncTypeChips() {
    document.querySelectorAll('.type-chip').forEach(el => {
        const type = el.dataset.type;
        if (selectedTypes.has(type)) {
            el.classList.add('ring-2', 'ring-slate-900', 'scale-105');
        } else {
            el.classList.remove('ring-2', 'ring-slate-900', 'scale-105');
        }
    });
    const hasSelected = selectedTypes.size > 0;
    const r1 = document.getElementById('reset-types');
    const r2 = document.getElementById('sticky-reset-types');
    if (r1) r1.classList.toggle('hidden', !hasSelected);
    if (r2) r2.classList.toggle('hidden', !hasSelected);
}

// ひらがな・カタカナ相互変換用ユーティリティ
function toKatakana(str) {
    return str.replace(/[\u3041-\u3096]/g, match => String.fromCharCode(match.charCodeAt(0) + 0x60));
}
function toHiragana(str) {
    return str.replace(/[\u30a1-\u30f6]/g, match => String.fromCharCode(match.charCodeAt(0) - 0x60));
}

function ensureSearchCache(p) {
    if (!p) return null;
    if (!p._sc) {
        const nl = (p.name || '').toLowerCase();
        const fl = (p.formLabel || '').toLowerCase();
        const aliases = getPokemonAliases(p);
        const baseNorm = normalizePokemonQuery(cleanBaseSpeciesName(p._baseSpeciesName || p.name));
        const sharedGenericSet = new Set([
            'メガシンカz', 'メガ進化z', 'メガシンカx', 'メガ進化x', 'メガシンカy', 'メガ進化y', 'パルデアケンタロス'
        ]);
        const aliasesNorm = [];
        const aliasesKata = [];
        const aliasesHira = [];
        const specificAliasesNorm = [];
        const specificAliasesKata = [];
        const specificAliasesHira = [];

        for (let i = 0; i < aliases.length; i++) {
            const an = normalizePokemonQuery(aliases[i]);
            if (!an) continue;
            const ak = toKatakana(an);
            const ah = toHiragana(an);
            aliasesNorm.push(an);
            aliasesKata.push(ak);
            aliasesHira.push(ah);

            const isSharedGeneric = p.formType !== 'normal' && (an === baseNorm || sharedGenericSet.has(an));
            if (!isSharedGeneric) {
                specificAliasesNorm.push(an);
                specificAliasesKata.push(ak);
                specificAliasesHira.push(ah);
            }
        }
        p._sc = {
            name: nl,
            nameHira: toHiragana(nl),
            form: fl,
            formHira: toHiragana(fl),
            rawName: (p.rawName || '').toLowerCase(),
            aliasesNorm,
            aliasesKata,
            aliasesHira,
            specificAliasesNorm,
            specificAliasesKata,
            specificAliasesHira,
            idStr: p.id.toString(),
            baseIdStr: p.baseId ? p.baseId.toString() : '',
            baseIdPad3: p.baseId ? p.baseId.toString().padStart(3, '0') : '',
            baseIdPad4: p.baseId ? p.baseId.toString().padStart(4, '0') : ''
        };
    }
    return p._sc;
}

function filterAndRenderPokemon() {
    const rawQuery = document.getElementById('search-input').value.trim();
    const query = rawQuery.toLowerCase();
    const queryKata = toKatakana(query);
    const queryHira = toHiragana(query);
    const sortType = document.getElementById('sort-select').value;
    const hasQuery = Boolean(query);

    let filtered = pokemonList.filter(p => {
        // 1. フォルムフィルター（最速で判定・脱出）
        if (currentFormFilter === 'mega') {
            if (p.formType !== 'mega') return false;
        } else if (currentFormFilter === 'regional') {
            if (p.formType !== 'regional') return false;
        } else if (currentFormFilter === 'normal') {
            if (p.formType !== 'normal') return false;
        } else if (currentFormFilter === 'other') {
            if (p.formType !== 'other') return false;
        }

        // 2. タイプフィルター（最速で判定・脱出）
        if (selectedTypes.size > 0) {
            for (const t of selectedTypes) {
                if (!p.types.includes(t)) return false;
            }
        }

        if (!hasQuery) return true;

        // 3. 検索文字列キャッシュ（初回のみ計算・2回目以降ゼロコスト）
        const sc = ensureSearchCache(p);
        const normQ = normalizePokemonQuery(query);
        const normKataQ = toKatakana(normQ);
        const normHiraQ = toHiragana(normQ);
        const matchAlias = sc.aliasesNorm.some(a => a.includes(normQ) || a.includes(normKataQ)) ||
            sc.aliasesHira.some(a => a.includes(normHiraQ));

        return sc.name.includes(query) ||
            sc.name.includes(queryKata) ||
            sc.nameHira.includes(query) ||
            sc.nameHira.includes(queryHira) ||
            sc.form.includes(query) ||
            sc.form.includes(queryKata) ||
            sc.formHira.includes(query) ||
            sc.formHira.includes(queryHira) ||
            sc.rawName.includes(query) ||
            matchAlias ||
            sc.idStr === query ||
            sc.baseIdStr === query ||
            sc.baseIdPad3 === query ||
            sc.baseIdPad4 === query;
    });

    // ソート処理
    filtered.sort((a, b) => {
        if (sortType === 'id-asc') {
            if (a.baseId === b.baseId) return a.id - b.id;
            return a.baseId - b.baseId;
        }
        if (sortType === 'id-desc') {
            if (a.baseId === b.baseId) return b.id - a.id;
            return b.baseId - a.baseId;
        }
        if (sortType === 'total-desc') return b.total - a.total;
        if (sortType === 'total-asc') return a.total - b.total;
        if (sortType === 'hp-desc') return b.hp - a.hp;
        if (sortType === 'atk-desc') return b.atk - a.atk;
        if (sortType === 'def-desc') return b.def - a.def;
        if (sortType === 'spa-desc') return b.spa - a.spa;
        if (sortType === 'spd-desc') return b.spd - a.spd;
        if (sortType === 'spe-desc') return b.spe - a.spe;
        return a.baseId - b.baseId;
    });

    renderPokemonGrid(filtered);
}

function getFormBadgeHtml(p) {
    if (p.formType === 'mega') {
        let grad = "from-purple-600 to-pink-600";
        if (p.formLabel.includes('Z')) {
            grad = "from-emerald-600 to-teal-500";
        } else if (p.formLabel.includes('X')) {
            grad = "from-indigo-600 to-blue-500";
        } else if (p.formLabel.includes('Y')) {
            grad = "from-amber-600 to-rose-500";
        }
        return `<span class="px-2 py-0.5 rounded-md text-[10px] font-black bg-gradient-to-r ${grad} text-white shadow-xs"><i class="fa-solid fa-dna mr-0.5"></i>${p.formLabel}</span>`;
    }
    if (p.formType === 'regional') {
        let col = "from-sky-500 to-blue-600";
        if (p.formLabel.includes('ガラル')) col = "from-fuchsia-500 to-rose-600";
        if (p.formLabel.includes('ヒスイ')) col = "from-emerald-600 to-teal-700";
        if (p.formLabel.includes('パルデア')) {
            if (p.formLabel.includes('ほのお')) col = "from-amber-500 to-red-600";
            else if (p.formLabel.includes('みず')) col = "from-sky-500 to-blue-700";
            else if (p.formLabel.includes('かくとう')) col = "from-orange-600 to-amber-700";
            else col = "from-amber-500 to-orange-600";
        }
        return `<span class="px-2 py-0.5 rounded-md text-[10px] font-black bg-gradient-to-r ${col} text-white shadow-xs"><i class="fa-solid fa-earth-asia mr-0.5"></i>${p.formLabel}</span>`;
    }
    if (p.formType === 'other') {
        return `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-700 text-white shadow-xs">${p.formLabel}</span>`;
    }
    return '';
}

function renderPokemonGrid(list) {
    const grid = document.getElementById('pokemon-grid');
    const emptyState = document.getElementById('empty-state');
    const sentinel = document.getElementById('scroll-sentinel');
    const resCountSpan = document.getElementById('result-count')?.querySelector('span');
    if (resCountSpan) resCountSpan.textContent = list.length;

    currentFilteredList = list;
    renderedCount = 0;
    grid.innerHTML = '';

    if (list.length === 0) {
        emptyState.classList.remove('hidden');
        if (sentinel) sentinel.classList.add('hidden');
        return;
    }

    emptyState.classList.add('hidden');
    renderNextBatch();
    initInfiniteScroll();
}

function renderNextBatch() {
    if (renderedCount >= currentFilteredList.length) {
        const sentinel = document.getElementById('scroll-sentinel');
        if (sentinel) sentinel.classList.add('hidden');
        return;
    }

    const grid = document.getElementById('pokemon-grid');
    const batch = currentFilteredList.slice(renderedCount, renderedCount + PAGE_SIZE);

    const html = batch.map(p => {
        const badge = getFormBadgeHtml(p);
        const displayId = (p.baseId || p.id).toString().padStart(4, '0');

        return `
            <div onclick="openDetailModalFromId(${p.id})" class="pokemon-card-item bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group relative">
                <div class="flex justify-between items-start">
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="text-xs font-black text-slate-400">#${displayId}</span>
                        ${badge}
                    </div>
                </div>
                <div class="my-2 flex justify-center">
                    <img src="${getPokemonImageUrl(p)}" alt="${p.name}" width="112" height="112" loading="lazy" decoding="async" class="w-28 h-28 object-contain group-hover:scale-110 transition-transform duration-300" onerror="handlePokemonImageError(this, ${p.id}, ${p.baseId || p.id})">
                </div>
                <div class="flex flex-col gap-2">
                    <h3 class="text-sm sm:text-base font-bold text-slate-800 text-center line-clamp-1" title="${p.name}">${p.name}</h3>
                    <div class="flex justify-center gap-1 flex-wrap">
                        ${p.types.map(t => {
            const col = typeColors[t] || { bg: 'bg-slate-500', text: 'text-white' };
            return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${col.bg} ${col.text}">${t}</span>`;
        }).join('')}
                    </div>
                    <div class="bg-slate-50 rounded-xl p-2.5 mt-1 border border-slate-100 flex justify-between items-center text-xs">
                        <span class="text-slate-500 font-medium">種族値合計</span>
                        <strong class="text-slate-900 font-black text-sm">${p.total}</strong>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    grid.insertAdjacentHTML('beforeend', html);
    renderedCount += batch.length;

    const sentinel = document.getElementById('scroll-sentinel');
    if (sentinel) {
        sentinel.classList.toggle('hidden', renderedCount >= currentFilteredList.length);
    }
}

function initInfiniteScroll() {
    const sentinel = document.getElementById('scroll-sentinel');
    if (!sentinel) return;

    if (infiniteScrollObserver) {
        infiniteScrollObserver.disconnect();
    }

    infiniteScrollObserver = new IntersectionObserver((entries) => {
        if (entries[0] && entries[0].isIntersecting) {
            renderNextBatch();
        }
    }, { rootMargin: '400px' });

    infiniteScrollObserver.observe(sentinel);
}

function openDetailModalFromId(id) {
    const p = pokemonList.find(item => item.id === id);
    if (p) openDetailModal(p);
}

function openDetailModal(p) {
    const modal = document.getElementById('detail-modal');
    const content = document.getElementById('modal-content');

    const statsArr = [
        { label: 'HP', val: p.hp, key: 'hp' },
        { label: 'こうげき', val: p.atk, key: 'atk' },
        { label: 'ぼうぎょ', val: p.def, key: 'def' },
        { label: 'とくこう', val: p.spa, key: 'spa' },
        { label: 'とくぼう', val: p.spd, key: 'spd' },
        { label: 'すばやさ', val: p.spe, key: 'spe' }
    ];

    const displayId = (p.baseId || p.id).toString().padStart(4, '0');
    const badge = getFormBadgeHtml(p);

    content.innerHTML = `
        <div class="p-6 bg-slate-900 text-white rounded-t-3xl flex justify-between items-center relative overflow-hidden">
            <div class="absolute -right-6 -bottom-6 w-32 h-32 bg-white/5 rounded-full pointer-events-none"></div>
            <div>
                <div class="flex items-center gap-2 mb-1">
                    <span class="text-xs font-bold text-red-400">#${displayId}</span>
                    ${badge}
                </div>
                <h2 class="text-2xl font-black">${p.name}</h2>
                <div class="flex gap-1.5 mt-2 flex-wrap">
                    ${p.types.map(t => {
        const col = typeColors[t] || { bg: 'bg-slate-500', text: 'text-white' };
        return `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${col.bg} ${col.text}">${t}</span>`;
    }).join('')}
                </div>
            </div>
            <button onclick="closeDetailModal()" class="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>
        <div class="p-6 flex flex-col gap-6">
            <div class="flex flex-col sm:flex-row items-center gap-6 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <img src="${getPokemonImageUrl(p)}" alt="${p.name}" class="w-36 h-36 object-contain drop-shadow-md" onerror="handlePokemonImageError(this, ${p.id}, ${p.baseId || p.id})">
                <div class="flex flex-col gap-2.5 w-full">
                    <button onclick="playPokemonCrySafeCurrent()" class="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer">
                        <i class="fa-solid fa-volume-high"></i>
                        <span>ポケモンの鳴き声を聴く</span>
                    </button>
                    <div class="grid grid-cols-2 gap-2">
                        <button onclick="playStatMelodyCurrent()" id="play-melody-btn" class="py-2.5 px-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer" title="このポケモンの種族値メロディを再生">
                            <i class="fa-solid fa-music"></i>
                            <span class="line-clamp-1">種族値メロディ</span>
                        </button>
                        <button onclick="playMewMelodyDirectly()" class="py-2.5 px-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer" title="全種族値100の基準音（ミュウ）を聴く">
                            <i class="fa-solid fa-cat text-pink-200"></i>
                            <span class="line-clamp-1">ミュウの基準音</span>
                        </button>
                    </div>
                    <div class="bg-white p-2.5 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
                        <span class="text-slate-500 font-bold">種族値総合計</span>
                        <span id="total-stat-display" class="text-base font-black text-red-600">${p.total}</span>
                    </div>
                </div>
            </div>

            <div class="flex flex-col gap-3">
                <h4 class="text-xs font-bold text-slate-500 uppercase tracking-wider">ステータス詳細</h4>
                <div class="flex flex-col gap-2.5">
                    ${statsArr.map((st, idx) => `
                        <div id="stat-row-${idx}" class="flex items-center gap-3 text-xs transition-colors p-1.5 rounded-lg">
                            <span class="w-20 font-bold text-slate-600">${st.label}</span>
                            <span id="stat-val-${idx}" class="w-8 text-right font-black text-slate-900">${st.val}</span>
                            <div class="flex-grow bg-slate-100 h-2.5 rounded-full overflow-hidden">
                                <div class="bg-red-500 h-full rounded-full transition-all duration-300" style="width: ${Math.min(100, (st.val / 255) * 100)}%"></div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;

    currentModalPokemon = p;
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modal.querySelector('#modal-content').classList.remove('scale-95');
    }, 10);
}

let currentModalPokemon = null;

function playPokemonCrySafeCurrent() {
    if (currentModalPokemon) {
        playPokemonCrySafe(currentModalPokemon);
    }
}

function playStatMelodyCurrent() {
    if (currentModalPokemon) {
        playStatMelody(currentModalPokemon);
    }
}

const _cryBufferCache = new Map();
const _cryBlobUrlCache = new Map();

function detectAudioMimeTypeFromBytes(bytes, fallbackUrl = '') {
    if (bytes && bytes.length >= 4) {
        // "OggS"
        if (bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) {
            return 'audio/ogg';
        }
        // "ID3" または MPEG Audio フレームシンク (0xFF 0xE0〜)
        if ((bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) ||
            (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)) {
            return 'audio/mpeg';
        }
        // "RIFF" (WAV)
        if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
            return 'audio/wav';
        }
        // "fLaC"
        if (bytes[0] === 0x66 && bytes[1] === 0x4c && bytes[2] === 0x61 && bytes[3] === 0x43) {
            return 'audio/flac';
        }
    }
    return /\.mp3(\?|$)/i.test(fallbackUrl) ? 'audio/mpeg' : 'audio/ogg';
}

function getShowdownCryUrl(p) {
    if (!p || !p.rawName) return null;
    let slug = String(p.rawName).toLowerCase().trim();
    if (!slug) return null;

    // PokeAPIの表記をPokemon ShowdownのMP3ファイル名規則へ変換 (Ogg非対応環境向けフォールバック)
    slug = slug
        .replace(/-mega-x$/, '-megax')
        .replace(/-mega-y$/, '-megay')
        .replace(/-mega-z$/, '-megaz')
        .replace(/^meowstic-(?:male|female)-mega$/, 'meowstic-mega')
        .replace(/^tatsugiri-(?:curly|droopy|stretchy)-mega$/, 'tatsugiri-mega')
        .replace(/^magearna-original-mega$/, 'magearna-mega');

    if (slug === 'mimikyu-disguised' || slug === 'mimikyu-busted') slug = 'mimikyu';
    return `https://play.pokemonshowdown.com/audio/cries/${slug}.mp3`;
}

function playHtmlAudioOnce(src, volume = 0.6) {
    return new Promise((resolve, reject) => {
        try {
            const audio = new Audio(src);
            audio.volume = volume;
            const p = audio.play();
            if (p && typeof p.then === 'function') {
                p.then(resolve).catch(reject);
            } else {
                resolve();
            }
        } catch (err) {
            reject(err);
        }
    });
}

function playDecodedAudioBuffer(audioBuffer, volume = 0.6) {
    const ctx = typeof getSharedAudioContext === 'function' ? getSharedAudioContext() : null;
    if (!ctx || !audioBuffer) return Promise.reject(new Error('AudioContext unavailable'));
    const startSource = () => {
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        src.buffer = audioBuffer;
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start(0);
    };
    if (ctx.state === 'suspended') {
        return ctx.resume().then(startSource);
    }
    try {
        startSource();
        return Promise.resolve();
    } catch (err) {
        return Promise.reject(err);
    }
}

async function playCryUrlSmart(url, volume = 0.6) {
    if (!url) throw new Error('Empty cry URL');

    if (_cryBufferCache.has(url)) {
        try {
            await playDecodedAudioBuffer(_cryBufferCache.get(url), volume);
            return;
        } catch (e) { /* Blob側へフォールバック */ }
    }
    if (_cryBlobUrlCache.has(url)) {
        await playHtmlAudioOnce(_cryBlobUrlCache.get(url), volume);
        return;
    }

    const isFileProtocol = typeof window !== 'undefined' && window.location && window.location.protocol === 'file:';
    if (isFileProtocol) {
        await playHtmlAudioOnce(url, volume);
        return;
    }

    // PokeAPIでは拡張子.oggでも中身がMP3の音源（メガシンカの大半等）があるため、
    // バイナリ先頭から真の音声フォーマットを判別し、WebAudio/MIME補正Blobで確実に再生する
    let res;
    try {
        res = await fetch(url, { mode: 'cors' });
    } catch (fetchErr) {
        await playHtmlAudioOnce(url, volume);
        return;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const arrayBuf = await res.arrayBuffer();
    const bytes = new Uint8Array(arrayBuf.slice(0, 16));
    const realMime = detectAudioMimeTypeFromBytes(bytes, url);

    const ctx = typeof getSharedAudioContext === 'function' ? getSharedAudioContext() : null;
    if (ctx) {
        try {
            const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
            if (_cryBufferCache.size > 200) _cryBufferCache.clear();
            _cryBufferCache.set(url, decoded);
            await playDecodedAudioBuffer(decoded, volume);
            return;
        } catch (decodeErr) {
            // Safari等のOggデコード非対応や形式差時はMIME補正Blobで再試行
        }
    }

    const blob = new Blob([arrayBuf], { type: realMime });
    const blobUrl = URL.createObjectURL(blob);
    if (_cryBlobUrlCache.size > 200) {
        _cryBlobUrlCache.forEach(u => URL.revokeObjectURL(u));
        _cryBlobUrlCache.clear();
    }
    _cryBlobUrlCache.set(url, blobUrl);
    await playHtmlAudioOnce(blobUrl, volume);
}

function playPokemonCry(url) {
    playCryUrlSmart(url, 0.5).catch(e => {
        console.warn("Audio playback failed", e);
        showAlert('鳴き声の再生に失敗しました。代わりの種族値メロディを再生します。');
    });
}

function playPokemonCrySafe(p, allowBaseFallback = false) {
    if (!p) return;
    if (typeof unlockAudioPlayback === 'function') unlockAudioPlayback();

    const isSpecialForm = (p.id >= 10000) || (p.formType && p.formType !== 'normal');

    // 特殊フォルム（メガシンカ、リージョンフォームなど）の場合
    if (isSpecialForm) {
        // 専用音源URLを決定
        let formCryUrl = p.cry ? p.cry.replace('/sprites/pokemon/latest/', '/cries/pokemon/latest/') : null;

        // もし元の通常ポケモンのbaseId音源が指定されていた場合は専用音源ではないのでフォルム固有IDを試す
        if (formCryUrl && p.baseId && formCryUrl.endsWith(`/${p.baseId}.ogg`) && p.baseId !== p.id) {
            formCryUrl = `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${p.id}.ogg`;
        }
        if (!formCryUrl) {
            formCryUrl = `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${p.id}.ogg`;
        }

        const showdownCryUrl = getShowdownCryUrl(p);

        playCryUrlSmart(formCryUrl, 0.6).catch(err => {
            console.warn(`専用鳴き声の再生に失敗 (${formCryUrl}):`, err);
            const tryBaseFallback = () => {
                if (allowBaseFallback && p.baseId && p.baseId !== p.id) {
                    const baseCryUrl = `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${p.baseId}.ogg`;
                    playCryUrlSmart(baseCryUrl, 0.6).catch(baseErr => {
                        console.warn(`通常種の鳴き声再生にも失敗 (${baseCryUrl}):`, baseErr);
                        showAlert(`「${p.name}」の鳴き声には対応していません。`);
                    });
                    return;
                }
                // クイズヒント等では専用音源がない場合は未対応通知を表示
                showAlert(`「${p.name}」の専用鳴き声には対応していません。`);
            };

            // Safari等のOgg非対応環境向け: ShowdownのMP3フォールバックを試行 (<audio>ならCSP media-src https: で許可)
            if (showdownCryUrl) {
                playHtmlAudioOnce(showdownCryUrl, 0.6).catch(sdErr => {
                    console.warn(`Showdown MP3フォールバック失敗 (${showdownCryUrl}):`, sdErr);
                    tryBaseFallback();
                });
                return;
            }
            tryBaseFallback();
        });
        return;
    }

    // 通常種ポケモンの場合
    const normalCryUrl = p.cry
        ? p.cry.replace('/sprites/pokemon/latest/', '/cries/pokemon/latest/')
        : `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${p.id}.ogg`;
    const showdownNormalUrl = getShowdownCryUrl(p);

    playCryUrlSmart(normalCryUrl, 0.6).catch(err => {
        console.warn(`鳴き声の再生に失敗 (${normalCryUrl}):`, err);
        if (showdownNormalUrl) {
            playHtmlAudioOnce(showdownNormalUrl, 0.6).catch(sdErr => {
                console.warn(`Showdown MP3フォールバック失敗 (${showdownNormalUrl}):`, sdErr);
                showAlert(`「${p.name}」の鳴き声には対応していません。`);
            });
            return;
        }
        showAlert(`「${p.name}」の鳴き声には対応していません。`);
    });
}

let _sharedAudioCtx = null;
let _audioUnlocked = false;

const _seCacheQuery = (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') ? '' : '?v=20261121c';

const SOUND_EFFECT_CONFIG = {
    decision: { src: `sound/decision.mp3${_seCacheQuery}`, volume: 0.85, defaultDurationMs: 550 },
    answer: { src: `sound/answer.mp3${_seCacheQuery}`, volume: 0.85, defaultDurationMs: 1250 }
};

const _soundEffectStates = {
    decision: { audio: null, rawBuffer: null, buffer: null, loadingRaw: false, loading: false, fallbackTimer: null },
    answer: { audio: null, rawBuffer: null, buffer: null, loadingRaw: false, loading: false, fallbackTimer: null }
};

function getSharedAudioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!_sharedAudioCtx || _sharedAudioCtx.state === 'closed') {
        _sharedAudioCtx = new AudioCtx();
    }
    return _sharedAudioCtx;
}

function preloadSoundEffectRawBuffer(key) {
    const cfg = SOUND_EFFECT_CONFIG[key];
    const st = _soundEffectStates[key];
    if (!cfg || !st || st.rawBuffer || st.loadingRaw) return Promise.resolve(st ? st.rawBuffer : null);
    if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
        return Promise.resolve(null);
    }
    st.loadingRaw = true;
    return fetch(cfg.src)
        .then(res => {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.arrayBuffer();
        })
        .then(buf => {
            st.rawBuffer = buf;
            return buf;
        })
        .catch(err => {
            console.warn(`効果音(${cfg.src})の先行取得をスキップ:`, err);
            return null;
        })
        .finally(() => {
            st.loadingRaw = false;
        });
}

function preloadAllSoundEffectsRaw() {
    Object.keys(SOUND_EFFECT_CONFIG).forEach(key => {
        preloadSoundEffectRawBuffer(key);
        preloadHtmlAudioElement(key);
    });
}

function preloadSoundEffectBuffer(key, ctx) {
    const cfg = SOUND_EFFECT_CONFIG[key];
    const st = _soundEffectStates[key];
    if (!cfg || !st || st.buffer || st.loading || !ctx) return;
    if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
        return; // file:// では fetch が CORS でブロックされるため <audio> のみ使用
    }
    st.loading = true;
    const rawPromise = st.rawBuffer ? Promise.resolve(st.rawBuffer) : preloadSoundEffectRawBuffer(key);
    rawPromise
        .then(buf => {
            if (!buf) return null;
            return ctx.decodeAudioData(buf.slice(0));
        })
        .then(decoded => {
            if (decoded) st.buffer = decoded;
        })
        .catch(err => {
            console.warn(`効果音(${cfg.src})のWebAudioプリロードをスキップ:`, err);
        })
        .finally(() => {
            st.loading = false;
        });
}

function preloadHtmlAudioElement(key) {
    const cfg = SOUND_EFFECT_CONFIG[key];
    const st = _soundEffectStates[key];
    if (!cfg || !st || st.audio) return;
    try {
        const audio = new Audio(cfg.src);
        audio.preload = 'auto';
        audio.volume = cfg.volume;
        audio.load();
        st.audio = audio;
    } catch (e) { /* ignore */ }
}

function unlockAudioPlayback() {
    try {
        const ctx = getSharedAudioContext();
        if (ctx) {
            if (ctx.state === 'suspended') {
                ctx.resume().catch(() => { });
            }
            if (!_audioUnlocked) {
                // iOS Safari等で非同期コールバック内(setTimeout / onended)のAudioContext再生を有効化するための無音アンロック
                const buffer = ctx.createBuffer(1, 1, 22050);
                const source = ctx.createBufferSource();
                source.buffer = buffer;
                source.connect(ctx.destination);
                source.start(0);
                _audioUnlocked = true;
            }
            Object.keys(SOUND_EFFECT_CONFIG).forEach(key => preloadSoundEffectBuffer(key, ctx));
        }
    } catch (e) { /* ignore */ }

    Object.keys(SOUND_EFFECT_CONFIG).forEach(key => preloadHtmlAudioElement(key));
}

document.addEventListener('pointerdown', unlockAudioPlayback, { once: true, passive: true });
document.addEventListener('keydown', unlockAudioPlayback, { once: true, passive: true });

let _activeStatMelodyNodes = [];
let _statHighlightTimeouts = [];

function resetStatMelodyState() {
    if (window.activeAudioTimeout) {
        clearTimeout(window.activeAudioTimeout);
        window.activeAudioTimeout = null;
    }
    _statHighlightTimeouts.forEach(tid => clearTimeout(tid));
    _statHighlightTimeouts = [];
    _activeStatMelodyNodes.forEach(node => {
        try {
            node.stop();
        } catch (e) { /* already stopped */ }
        try {
            node.disconnect();
        } catch (e) { /* ignore */ }
    });
    _activeStatMelodyNodes = [];
    isPlayingAudio = false;
    document.querySelectorAll('[id^="stat-row-"]').forEach(el => el.classList.remove('bg-red-100', 'font-black'));
    const totalDisp = document.getElementById('total-stat-display');
    if (totalDisp) totalDisp.classList.remove('scale-125', 'text-red-700');
    const btn = document.getElementById('play-melody-btn');
    if (btn) {
        btn.disabled = false;
        btn.classList.remove('opacity-50');
    }
}

function playSoundEffectHtmlAudio(key, finishOnce) {
    const cfg = SOUND_EFFECT_CONFIG[key];
    const st = _soundEffectStates[key];
    if (!cfg || !st) {
        finishOnce();
        return;
    }
    try {
        if (!st.audio) {
            st.audio = new Audio(cfg.src);
            st.audio.preload = 'auto';
            st.audio.volume = cfg.volume;
        }
        st.audio.onended = finishOnce;
        st.audio.onerror = finishOnce;
        if (st.audio.readyState > 0) {
            st.audio.currentTime = 0;
        }

        const playPromise = st.audio.play();
        if (playPromise && typeof playPromise.then === 'function') {
            playPromise.then(() => {
                const durationMs = Number.isFinite(st.audio.duration) && st.audio.duration > 0
                    ? Math.ceil(st.audio.duration * 1000) + 150
                    : cfg.defaultDurationMs;
                st.fallbackTimer = setTimeout(finishOnce, durationMs);
            }).catch(err => {
                console.warn(`効果音(${cfg.src})の再生に失敗:`, err);
                finishOnce();
            });
        } else {
            st.fallbackTimer = setTimeout(finishOnce, cfg.defaultDurationMs);
        }
    } catch (err) {
        console.warn(`効果音(${cfg.src})の初期化に失敗:`, err);
        finishOnce();
    }
}

function playQuizSoundEffect(key, onFinished = null, targetStartTime = null) {
    const cfg = SOUND_EFFECT_CONFIG[key];
    const st = _soundEffectStates[key];
    if (!cfg || !st) {
        if (typeof onFinished === 'function') onFinished();
        return;
    }

    if (st.fallbackTimer) {
        clearTimeout(st.fallbackTimer);
        st.fallbackTimer = null;
    }

    let finishedCalled = false;
    const finishOnce = () => {
        if (finishedCalled) return;
        finishedCalled = true;
        if (st.fallbackTimer) {
            clearTimeout(st.fallbackTimer);
            st.fallbackTimer = null;
        }
        if (typeof onFinished === 'function') {
            onFinished();
        }
    };

    // 1. Web Audio API (事前デコード済みバッファがあればiOS/Androidでも遅延ゼロで確実に再生)
    const ctx = getSharedAudioContext();
    if (ctx && st.buffer) {
        const playBuffer = () => {
            try {
                const src = ctx.createBufferSource();
                const gain = ctx.createGain();
                src.buffer = st.buffer;
                gain.gain.value = cfg.volume;
                src.connect(gain);
                gain.connect(ctx.destination);
                src.onended = finishOnce;
                const startAt = (typeof targetStartTime === 'number' && targetStartTime > ctx.currentTime)
                    ? targetStartTime
                    : ctx.currentTime;
                src.start(startAt);
                const delayMs = Math.max(0, Math.ceil((startAt - ctx.currentTime) * 1000));
                const durationMs = delayMs + Math.ceil(st.buffer.duration * 1000) + 150;
                st.fallbackTimer = setTimeout(finishOnce, durationMs);
            } catch (err) {
                console.warn(`WebAudio効果音(${cfg.src})再生に失敗:`, err);
                finishOnce();
            }
        };

        if (ctx.state === 'suspended') {
            ctx.resume().then(playBuffer).catch(() => playSoundEffectHtmlAudio(key, finishOnce));
        } else {
            playBuffer();
        }
        return;
    }

    // 2. rawBuffer取得済み・未デコード時 (初回タップ直後の遅延最小化)
    if (ctx && st.rawBuffer && !st.loading) {
        preloadSoundEffectBuffer(key, ctx);
    }

    // 3. HTMLAudioElement フォールバック (file:// 環境や初回プリロード完了前)
    playSoundEffectHtmlAudio(key, finishOnce);
}

function playQuizDecisionSound(onFinished = null, targetStartTime = null) {
    playQuizSoundEffect('decision', onFinished, targetStartTime);
}

function playQuizAnswerSound(onFinished = null, targetStartTime = null) {
    playQuizSoundEffect('answer', onFinished, targetStartTime);
}

function closeDetailModal() {
    const modal = document.getElementById('detail-modal');
    modal.classList.add('opacity-0');
    modal.querySelector('#modal-content').classList.add('scale-95');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
    resetStatMelodyState();
}

function playStatMelody(p, targetStartTime = null) {
    if (!p || isPlayingAudio) return;
    isPlayingAudio = true;
    const btn = document.getElementById('play-melody-btn');
    if (btn) {
        btn.disabled = true;
        btn.classList.add('opacity-50');
    }

    const scheduleNotes = (ctx) => {
        try {
            const stats = [p.hp, p.atk, p.def, p.spa, p.spd, p.spe];
            const noteDuration = 0.50; // 音の出る速さを約0.5秒おきに調整
            const baseStartTime = (typeof targetStartTime === 'number' && targetStartTime > ctx.currentTime)
                ? targetStartTime
                : ctx.currentTime;
            const startOffsetMs = Math.max(0, (baseStartTime - ctx.currentTime) * 1000);

            function statToFreq(val) {
                return 130 + (val / 255) * 750;
            }

            stats.forEach((val, i) => {
                const startTime = baseStartTime + (i * noteDuration);
                const freq = statToFreq(val);

                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, startTime);

                gain.gain.setValueAtTime(0, startTime);
                gain.gain.linearRampToValueAtTime(0.25, startTime + 0.06);
                gain.gain.exponentialRampToValueAtTime(0.001, startTime + noteDuration - 0.04);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start(startTime);
                osc.stop(startTime + noteDuration);
                _activeStatMelodyNodes.push(osc);

                const rowTid = setTimeout(() => {
                    document.querySelectorAll('[id^="stat-row-"]').forEach(el => el.classList.remove('bg-red-100', 'font-black'));
                    const row = document.getElementById(`stat-row-${i}`);
                    if (row) {
                        row.classList.add('bg-red-100', 'font-black');
                    }
                }, startOffsetMs + (i * noteDuration * 1000));
                _statHighlightTimeouts.push(rowTid);
            });

            const totalStartTime = baseStartTime + (stats.length * noteDuration);
            const totalDuration = 0.7;
            const totalFreq = 300 + (Math.min(p.total, 720) / 720) * 800;

            const totalTid = setTimeout(() => {
                document.querySelectorAll('[id^="stat-row-"]').forEach(el => el.classList.remove('bg-red-100', 'font-black'));
                const totalDisp = document.getElementById('total-stat-display');
                if (totalDisp) totalDisp.classList.add('scale-125', 'text-red-700', 'transition-transform');
            }, startOffsetMs + (stats.length * noteDuration * 1000));
            _statHighlightTimeouts.push(totalTid);

            const totalOsc = ctx.createOscillator();
            const totalGain = ctx.createGain();

            totalOsc.type = 'sine';
            totalOsc.frequency.setValueAtTime(totalFreq, totalStartTime);

            totalGain.gain.setValueAtTime(0, totalStartTime);
            totalGain.gain.linearRampToValueAtTime(0.35, totalStartTime + 0.1);
            totalGain.gain.exponentialRampToValueAtTime(0.001, totalStartTime + totalDuration);

            totalOsc.connect(totalGain);
            totalGain.connect(ctx.destination);

            totalOsc.start(totalStartTime);
            totalOsc.stop(totalStartTime + totalDuration);
            _activeStatMelodyNodes.push(totalOsc);

            if (window.activeAudioTimeout) clearTimeout(window.activeAudioTimeout);
            window.activeAudioTimeout = setTimeout(() => {
                resetStatMelodyState();
            }, startOffsetMs + ((stats.length * noteDuration + totalDuration) * 1000));
        } catch (e) {
            console.error(e);
            resetStatMelodyState();
        }
    };

    try {
        const ctx = getSharedAudioContext();
        if (!ctx) {
            resetStatMelodyState();
            return;
        }
        if (ctx.state === 'suspended') {
            ctx.resume().then(() => scheduleNotes(ctx)).catch(err => {
                console.warn('AudioContext resume failed:', err);
                resetStatMelodyState();
            });
        } else {
            scheduleNotes(ctx);
        }
    } catch (e) {
        console.error(e);
        resetStatMelodyState();
    }
}

// ---- Top Sticky Floating Trigger & Accordion Panel on scroll ----
(function () {
    const searchCard = document.getElementById('search-card');
    const header = document.querySelector('header');
    const toggleBtn = document.getElementById('sticky-search-toggle');
    const drawer = document.getElementById('sticky-search-drawer');
    const toggleArrow = document.getElementById('sticky-toggle-arrow');
    const toggleText = document.getElementById('sticky-toggle-text');
    const stickyInput = document.getElementById('sticky-search-input');

    if (!header || !toggleBtn || !drawer) return;

    // ヘッダーの実際の高さをCSSカスタムプロパティで管理
    function updateHeaderHeight() {
        const h = header.getBoundingClientRect().height;
        document.documentElement.style.setProperty('--header-h', h + 'px');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            requestAnimationFrame(() => setTimeout(updateHeaderHeight, 50));
        });
    } else {
        requestAnimationFrame(() => setTimeout(updateHeaderHeight, 50));
    }

    if (window.ResizeObserver) {
        new ResizeObserver(updateHeaderHeight).observe(header);
    } else {
        window.addEventListener('resize', updateHeaderHeight, { passive: true });
    }

    let isDrawerOpen = false;

    function openDrawer() {
        isDrawerOpen = true;
        drawer.classList.add('open');
        if (toggleArrow) toggleArrow.classList.add('rotate-180');
        if (toggleText) toggleText.textContent = '検索・絞り込みを閉じる';
        setTimeout(() => {
            if (stickyInput) stickyInput.focus();
        }, 150);
    }

    function closeDrawer() {
        isDrawerOpen = false;
        drawer.classList.remove('open');
        if (toggleArrow) toggleArrow.classList.remove('rotate-180');
        if (toggleText) toggleText.textContent = '検索・絞り込みを表示';
    }

    toggleBtn.addEventListener('click', () => {
        if (isDrawerOpen) {
            closeDrawer();
        } else {
            openDrawer();
        }
    });

    // スクロール検知：元の検索カードが画面上部に隠れたら下向き矢印ボタンを出現
    const THRESHOLD_ON = 280;
    const THRESHOLD_OFF = 160;
    let isVisible = false;
    let ticking = false;

    window.addEventListener('scroll', () => {
        if (currentAppMode !== 'pokedex') {
            if (isVisible) {
                isVisible = false;
                toggleBtn.classList.remove('visible');
                if (isDrawerOpen) closeDrawer();
            }
            return;
        }

        if (!ticking) {
            window.requestAnimationFrame(() => {
                const y = window.scrollY;
                if (!isVisible && y > THRESHOLD_ON) {
                    isVisible = true;
                    toggleBtn.classList.add('visible');
                } else if (isVisible && y < THRESHOLD_OFF) {
                    isVisible = false;
                    toggleBtn.classList.remove('visible');
                    // 最上部付近に戻ったらドロワーも自動的に閉じる
                    if (isDrawerOpen) closeDrawer();
                }
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
})();

// ==========================================
// アプリモード管理 (クイズ主役 / 図鑑サブ機能)
// ==========================================
let currentAppMode = 'quiz'; // 'quiz' (メイン) | 'pokedex' (図鑑) | 'champions' (使用率)

// ==========================================
// クイズモード実装ロジック
// ==========================================
let quizCurrentMode = 'normal'; // 'normal' (ノーマル) | 'hard' (ハード)
let quizIsPlaying = false; // クイズ進行中フラグ (セキュリティ監視連動)
let quizRemainingAttempts = 10;
const QUIZ_MAX_ATTEMPTS = 10;
let quizGuessedList = []; // 回答済みポケモンオブジェクトの履歴配列

// ==========================================
// クイズ状態・通知トースト管理
// ==========================================
// 正解ポケモンの保持（window.quizTargetPokemon はクイズ終了後のみ公開）
let _secretQuizTarget = null;
let _revealedQuizTarget = null;

Object.defineProperty(window, 'quizTargetPokemon', {
    get() {
        if (quizIsPlaying) {
            return undefined;
        }
        return _revealedQuizTarget;
    },
    set(val) {
        _revealedQuizTarget = val;
    },
    configurable: true
});

// ゲーム内トースト通知の表示（鳴き声ヒント解放など）
function showSecurityToast(message) {
    const toast = document.getElementById('quiz-security-toast');
    const text = document.getElementById('quiz-security-toast-text');
    if (!toast || !text) return;
    text.textContent = message;
    toast.classList.remove('opacity-0', '-translate-y-4');
    toast.classList.add('opacity-100', 'translate-y-0');
    clearTimeout(window._quizToastTimer);
    window._quizToastTimer = setTimeout(() => {
        toast.classList.remove('opacity-100', 'translate-y-0');
        toast.classList.add('opacity-0', '-translate-y-4');
    }, 2800);
}

// ==========================================
// メイン/サブ モード切替制御 (クイズ主役 / 図鑑サブ)
// ==========================================
function switchAppMode(mode) {
    if (mode !== 'quiz' && quizIsPlaying) {
        const targetLabel = mode === 'champions' ? 'Pokémon Champions 使用率画面' : '図鑑';
        if (!confirm(`クイズプレイ中です。${targetLabel}を開くと現在のクイズは降参（終了）扱いとなります。\n続行しますか？`)) {
            return;
        }
        giveUpQuiz();
    }

    currentAppMode = mode;

    const quizView = document.getElementById('quiz-main-view');
    const pokedexView = document.getElementById('pokedex-sub-view');
    const championsView = document.getElementById('champions-sub-view');
    const stickyWrapper = document.getElementById('sticky-search-wrapper');
    const navBtnQuiz = document.getElementById('nav-btn-quiz');
    const navBtnPokedex = document.getElementById('nav-btn-pokedex');
    const navBtnChampions = document.getElementById('nav-btn-champions');

    if (quizView) quizView.classList.toggle('hidden', mode !== 'quiz');
    if (pokedexView) pokedexView.classList.toggle('hidden', mode !== 'pokedex');
    if (stickyWrapper) stickyWrapper.classList.toggle('hidden', mode !== 'pokedex');
    if (championsView) championsView.classList.toggle('hidden', mode !== 'champions');

    const activeNavCls = 'px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-1.5 sm:gap-2 bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md cursor-pointer';
    const activeChampionsNavCls = 'px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-1.5 sm:gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md cursor-pointer';
    const inactiveNavCls = 'px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-300 hover:text-white transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer';

    if (navBtnQuiz) navBtnQuiz.className = mode === 'quiz' ? activeNavCls : inactiveNavCls;
    if (navBtnPokedex) navBtnPokedex.className = mode === 'pokedex' ? activeNavCls : inactiveNavCls;
    if (navBtnChampions) navBtnChampions.className = mode === 'champions' ? activeChampionsNavCls : inactiveNavCls;

    if (mode === 'quiz') {
        // もしクイズ進行中でなく、結果画面も非表示なら難易度選択画面に戻る
        const isResultScreenHidden = document.getElementById('quiz-result-screen')?.classList.contains('hidden') ?? true;
        if (!quizIsPlaying && isResultScreenHidden) {
            backToQuizModeSelect();
        }
    } else if (mode === 'pokedex') {
        // 図鑑のカード描画を最新化
        filterAndRenderPokemon();
    } else if (mode === 'champions') {
        if (typeof initOrLoadChampionsUsage === 'function') {
            initOrLoadChampionsUsage();
        }
    }

    // 画面トップへスムーズに移動
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openQuizModal() {
    switchAppMode('quiz');
}

function closeQuizModal() {
    switchAppMode('pokedex');
}

let _quizWaveBarsCache = null;
let _quizWaveTimer = null;

function getQuizWaveBars() {
    if (!_quizWaveBarsCache || _quizWaveBarsCache.length === 0) {
        _quizWaveBarsCache = document.querySelectorAll('.quiz-wave-bar');
    }
    return _quizWaveBarsCache;
}

function triggerQuizWave(durationSec) {
    const bars = getQuizWaveBars();
    if (_quizWaveTimer) clearTimeout(_quizWaveTimer);
    for (let i = 0; i < bars.length; i++) bars[i].classList.add('playing');

    _quizWaveTimer = setTimeout(() => {
        for (let i = 0; i < bars.length; i++) bars[i].classList.remove('playing');
        _quizWaveTimer = null;
    }, (durationSec || 2.4) * 1000);
}

function stopQuizWave() {
    if (_quizWaveTimer) {
        clearTimeout(_quizWaveTimer);
        _quizWaveTimer = null;
    }
    const bars = getQuizWaveBars();
    for (let i = 0; i < bars.length; i++) bars[i].classList.remove('playing');
}

const QUIZ_DEFAULT_CRY_HINT_WRONG = 5;
const QUIZ_CHAMPIONS_ITEM_HINT_WRONG = 5;
const QUIZ_CHAMPIONS_CRY_HINT_WRONG = 9;
let _quizChampionsItemHintToken = 0;
let _quizChampionsItemHintState = { targetId: null, loaded: false, text: '' };

function isChampionsQuizActive() {
    return quizSelectedDifficulty === 'champions'
        || (typeof quizCurrentMode === 'string' && quizCurrentMode.startsWith('champions-'));
}

function getQuizCryHintRequiredWrong() {
    return isChampionsQuizActive() ? QUIZ_CHAMPIONS_CRY_HINT_WRONG : QUIZ_DEFAULT_CRY_HINT_WRONG;
}

function resetQuizItemHint() {
    _quizChampionsItemHintToken++;
    _quizChampionsItemHintState = { targetId: null, loaded: false, text: '' };
    const hintBox = document.getElementById('quiz-champions-item-hint-box');
    const hintText = document.getElementById('quiz-champions-item-hint-text');
    if (hintBox) hintBox.classList.add('hidden');
    if (hintText) hintText.textContent = '';
}

function getChampionsShowdownIdForTarget(target) {
    if (!target) return '';
    const basePokemon = (target.baseId && target.baseId !== target.id)
        ? (pokemonList.find(p => p.id === target.baseId) || target)
        : target;
    const raw = (basePokemon.rawName || target.rawName || '').toLowerCase();
    // Showdown ID はハイフン等を除去した小文字表記
    const directAlias = {
        'aegislash-shield': 'aegislash',
        'basculegion-male': 'basculegion',
        'basculegion-female': 'basculegionf',
        'darmanitan-standard': 'darmanitan',
        'darmanitan-galar-standard': 'darmanitangalar',
        'deoxys-normal': 'deoxys',
        'dudunsparce-two-segment': 'dudunsparce',
        'eiscue-ice': 'eiscue',
        'enamorus-incarnate': 'enamorus',
        'giratina-altered': 'giratina',
        'gourgeist-average': 'gourgeist',
        'indeedee-male': 'indeedee',
        'indeedee-female': 'indeedeef',
        'keldeo-ordinary': 'keldeo',
        'landorus-incarnate': 'landorus',
        'lycanroc-midday': 'lycanroc',
        'maushold-family-of-four': 'mausholdfour',
        'meloetta-aria': 'meloetta',
        'meowstic-male': 'meowstic',
        'mimikyu-disguised': 'mimikyu',
        'minior-red-meteor': 'minior',
        'morpeko-full-belly': 'morpeko',
        'oinkologne-male': 'oinkologne',
        'oinkologne-female': 'oinkolognef',
        'oricorio-baile': 'oricorio',
        'palafin-zero': 'palafin',
        'pumpkaboo-average': 'pumpkaboo',
        'pyroar-male': 'pyroar',
        'shaymin-land': 'shaymin',
        'squawkabilly-green-plumage': 'squawkabilly',
        'tatsugiri-curly': 'tatsugiri',
        'tauros-paldea-aqua-breed': 'taurospaldeaaqua',
        'tauros-paldea-blaze-breed': 'taurospaldeablaze',
        'tauros-paldea-combat-breed': 'taurospaldeacombat',
        'thundurus-incarnate': 'thundurus',
        'tornadus-incarnate': 'tornadus',
        'toxtricity-amped': 'toxtricity',
        'urshifu-single-strike': 'urshifu',
        'urshifu-rapid-strike': 'urshifurapidstrike',
        'wishiwashi-solo': 'wishiwashi',
        'zygarde-50': 'zygarde'
    };
    if (directAlias[raw]) return directAlias[raw];
    return raw.replace(/[^a-z0-9]/g, '');
}

function isMegaStoneItemName(rawName, jaName) {
    return (jaName && jaName.includes('ナイト'))
        || /ite(?: [xyz])?$/i.test(String(rawName || '').trim());
}

async function fetchChampionsTopItemHintText(target) {
    const showdownId = getChampionsShowdownIdForTarget(target);
    if (!showdownId) return '持ち物データが見つかりませんでした';

    let battleData = null;
    for (const fmt of ['Doubles', 'Singles']) {
        try {
            const data = await fetchChampionsBattleData(fmt, showdownId, 'Current');
            if (data && Array.isArray(data.rows) && data.rows.some(r => r.category === 'held_item')) {
                battleData = data;
                break;
            }
        } catch (e) { }
    }

    const items = (battleData?.rows || [])
        .filter(r => r.category === 'held_item' && r.name)
        .sort((a, b) => (Number(a.rank) || 999) - (Number(b.rank) || 999));

    if (items.length === 0) {
        return '今シーズンの持ち物データがありません';
    }

    const top = items[0];
    const topJa = translateChampionsTerm('held_item', top.name);
    const pctStr = top.percentage ? ` (${top.percentage})` : '';

    // メガストーンが1位の場合、ポケモン名の直接ネタバレを防ぐため伏せて表示
    if (isMegaStoneItemName(top.name, topJa)) {
        const alt = items.find(it => !isMegaStoneItemName(it.name, translateChampionsTerm('held_item', it.name)));
        if (alt) {
            const altJa = translateChampionsTerm('held_item', alt.name);
            const altPct = alt.percentage ? ` (${alt.percentage})` : '';
            return `今シーズン使用率1位の持ち物：メガストーン${pctStr} ／ 一般持ち物上位：${altJa}${altPct}`;
        }
        return `今シーズン使用率1位の持ち物：メガストーン${pctStr}`;
    }

    return `今シーズン使用率1位の持ち物：${topJa}${pctStr}`;
}

async function revealChampionsItemHintIfNeeded() {
    const hintBox = document.getElementById('quiz-champions-item-hint-box');
    const hintText = document.getElementById('quiz-champions-item-hint-text');
    if (!isChampionsQuizActive() || quizGuessedList.length < QUIZ_CHAMPIONS_ITEM_HINT_WRONG) {
        if (hintBox) hintBox.classList.add('hidden');
        return;
    }

    const target = _secretQuizTarget || _revealedQuizTarget;
    if (!target) return;

    if (hintBox) hintBox.classList.remove('hidden');

    if (_quizChampionsItemHintState.targetId === target.id && _quizChampionsItemHintState.loaded) {
        if (hintText) hintText.textContent = _quizChampionsItemHintState.text;
        return;
    }

    const token = ++_quizChampionsItemHintToken;
    if (hintText) hintText.textContent = '今シーズン使用率1位の持ち物を読み込み中...';
    const text = await fetchChampionsTopItemHintText(target);
    if (token !== _quizChampionsItemHintToken) return;

    _quizChampionsItemHintState = { targetId: target.id, loaded: true, text };
    if (hintText) hintText.textContent = text;
}

function updateQuizCryHintState() {
    const cryBtn = document.getElementById('quiz-cry-hint-btn');
    const statusBox = document.getElementById('quiz-cry-hint-status');
    const statusText = document.getElementById('quiz-cry-hint-status-text');
    const statusIcon = document.getElementById('quiz-cry-hint-icon');

    const wrongCount = quizGuessedList.length;
    const isChampions = isChampionsQuizActive();
    const requiredCryWrong = getQuizCryHintRequiredWrong();

    if (wrongCount >= requiredCryWrong) {
        // 鳴き声ヒント解放！
        if (cryBtn) cryBtn.classList.remove('hidden');
        if (statusBox) {
            statusBox.className = 'flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 animate-pulse';
        }
        if (statusIcon) statusIcon.className = 'fa-solid fa-volume-high text-amber-500';
        if (statusText) statusText.textContent = '🔊 鳴き声ヒント解放中！';
    } else if (isChampions && wrongCount >= QUIZ_CHAMPIONS_ITEM_HINT_WRONG) {
        const cryRem = requiredCryWrong - wrongCount;
        if (cryBtn) cryBtn.classList.add('hidden');
        if (statusBox) {
            statusBox.className = 'flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200';
        }
        if (statusIcon) statusIcon.className = 'fa-solid fa-suitcase text-indigo-500';
        if (statusText) statusText.textContent = `持ち物ヒント解放中！ ／ 鳴き声: あと${cryRem}回`;
    } else if (isChampions) {
        const itemRem = QUIZ_CHAMPIONS_ITEM_HINT_WRONG - wrongCount;
        const cryRem = requiredCryWrong - wrongCount;
        if (cryBtn) cryBtn.classList.add('hidden');
        if (statusBox) {
            statusBox.className = 'flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-xl bg-slate-100 text-slate-600 border border-slate-200';
        }
        if (statusIcon) statusIcon.className = 'fa-solid fa-suitcase text-slate-400';
        if (statusText) statusText.textContent = `持ち物ヒント: あと${itemRem}回 ／ 鳴き声: あと${cryRem}回`;
    } else {
        // 通常モード: 5問ミスで鳴き声解放までカウントダウン
        const remaining = requiredCryWrong - wrongCount;
        if (cryBtn) cryBtn.classList.add('hidden');
        if (statusBox) {
            statusBox.className = 'flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-xl bg-slate-100 text-slate-600 border border-slate-200';
        }
        if (statusIcon) statusIcon.className = 'fa-solid fa-volume-high text-slate-400';
        if (statusText) statusText.textContent = `鳴き声ヒント: 5問ミスで解放 (あと${remaining}回)`;
    }

    revealChampionsItemHintIfNeeded();
}

function playQuizTargetCryHint() {
    const target = _secretQuizTarget || _revealedQuizTarget;
    if (!target) return;
    const requiredWrong = getQuizCryHintRequiredWrong();
    if (quizGuessedList.length < requiredWrong && quizIsPlaying) {
        showSecurityToast(`鳴き声ヒントは${requiredWrong}問間違えると解放されます。`);
        return;
    }

    triggerQuizWave(1.8);
    playPokemonCrySafe(target);
}

function backToQuizModeSelect() {
    quizIsPlaying = false;
    _secretQuizTarget = null;
    resetQuizItemHint();

    document.getElementById('quiz-mode-select-screen').classList.remove('hidden');
    document.getElementById('quiz-playing-screen').classList.add('hidden');
    document.getElementById('quiz-result-screen').classList.add('hidden');
    document.getElementById('quiz-badge-mode').textContent = '';
    closeQuizFormSelectionPanel();
    stopQuizWave();
    updateQuizCryHintState();
}

// ================= 世代・地方別設定 & 絞り込みロジック =================
let quizSelectedDifficulty = 'normal'; // 'normal' | 'hard' | 'champions'
let quizSelectedGens = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]); // 初期化時に動的世代も自動反映
let quizSelectedChampionsReg = 'reg-md'; // デフォルト: レギュレーション M-D

// 互換用
let genQuizDifficulty = 'normal';

const CHAMPIONS_BASE_REGULATIONS = [
    { id: 'reg-ma', name: 'レギュレーション M-A', season: 'M1', period: 'シーズン M1〜M2', desc: '初期環境（基本内定ポケモン）', color: 'emerald' },
    { id: 'reg-mb', name: 'レギュレーション M-B', season: 'M3', period: 'シーズン M3〜M5', desc: 'ホウエン御三家・メタグロス・サーフゴー等追加', color: 'sky' },
    { id: 'reg-mc', name: 'レギュレーション M-C', season: 'M6', period: 'シーズン M6〜M8', desc: 'ガラル御三家・セグレイブ・ボーマンダ等追加', color: 'amber' },
    { id: 'reg-md', name: 'レギュレーション M-D', season: 'M9', period: 'シーズン M9〜最新', desc: '準伝説・ヘイラッシャ・シャリタツ等追加', color: 'indigo' }
];

const QUIZ_DIFF_STYLE_MAP = {
    normal: {
        activeCard: 'p-5 rounded-2xl bg-emerald-50/40 border-2 border-emerald-500 ring-2 ring-emerald-500/20 transition-all text-left flex flex-col justify-between gap-3 group cursor-pointer shadow-sm hover:shadow-md',
        inactiveCard: 'p-5 rounded-2xl bg-white border-2 border-slate-200 hover:border-emerald-400 transition-all text-left flex flex-col justify-between gap-3 group cursor-pointer shadow-sm hover:shadow-md',
        labelText: '選択中：ノーマルモード (主要・最終進化形)',
        labelCls: 'text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full'
    },
    hard: {
        activeCard: 'p-5 rounded-2xl bg-rose-50/40 border-2 border-rose-500 ring-2 ring-rose-500/20 transition-all text-left flex flex-col justify-between gap-3 group cursor-pointer shadow-sm hover:shadow-md',
        inactiveCard: 'p-5 rounded-2xl bg-white border-2 border-slate-200 hover:border-rose-400 transition-all text-left flex flex-col justify-between gap-3 group cursor-pointer shadow-sm hover:shadow-md',
        labelText: '選択中：ハードモード (全ポケモン)',
        labelCls: 'text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full'
    },
    champions: {
        activeCard: 'p-5 rounded-2xl bg-indigo-50/50 border-2 border-indigo-500 ring-2 ring-indigo-500/20 transition-all text-left flex flex-col justify-between gap-3 group cursor-pointer shadow-sm hover:shadow-md',
        inactiveCard: 'p-5 rounded-2xl bg-white border-2 border-slate-200 hover:border-indigo-400 transition-all text-left flex flex-col justify-between gap-3 group cursor-pointer shadow-sm hover:shadow-md',
        labelText: '選択中：ポケモンチャンピオンモード (内定限定)',
        labelCls: 'text-[11px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full'
    }
};

// 難易度選択 (ステップ 1)
function selectQuizDifficulty(diff) {
    const normalizedDiff = QUIZ_DIFF_STYLE_MAP[diff] ? diff : 'normal';
    quizSelectedDifficulty = normalizedDiff;
    genQuizDifficulty = normalizedDiff;

    for (const key of Object.keys(QUIZ_DIFF_STYLE_MAP)) {
        const card = document.getElementById(`quiz-diff-card-${key}`);
        const check = document.getElementById(`quiz-diff-check-${key}`);
        const isSelected = key === normalizedDiff;
        if (card) {
            card.className = isSelected ? QUIZ_DIFF_STYLE_MAP[key].activeCard : QUIZ_DIFF_STYLE_MAP[key].inactiveCard;
        }
        if (check) {
            check.classList.toggle('hidden', !isSelected);
        }
    }

    const label = document.getElementById('quiz-diff-active-label');
    if (label) {
        label.textContent = QUIZ_DIFF_STYLE_MAP[normalizedDiff].labelText;
        label.className = QUIZ_DIFF_STYLE_MAP[normalizedDiff].labelCls;
    }

    const genPanel = document.getElementById('quiz-step2-gen-panel');
    const championsPanel = document.getElementById('quiz-step2-champions-panel');
    const isChampions = normalizedDiff === 'champions';
    if (genPanel) genPanel.classList.toggle('hidden', isChampions);
    if (championsPanel) championsPanel.classList.toggle('hidden', !isChampions);

    if (isChampions) {
        renderChampionsRegCards();
        loadAllChampionsRegulationsForQuiz(false);
    } else {
        renderQuizGenCards();
    }
    updateQuizRangeSummary();
}

function setGenQuizDifficulty(diff) {
    selectQuizDifficulty(diff);
}

// 世代トグル (ステップ 2)
function toggleGenFilter(genNum) {
    if (quizSelectedGens.has(genNum)) {
        quizSelectedGens.delete(genNum);
    } else {
        quizSelectedGens.add(genNum);
    }
    renderQuizGenCards();
    updateQuizRangeSummary();
}

// 全世代選択
function selectAllGenFilters() {
    quizSelectedGens = new Set(getAvailableGenerations());
    renderQuizGenCards();
    updateQuizRangeSummary();
}

// 全解除
function clearAllGenFilters() {
    quizSelectedGens.clear();
    renderQuizGenCards();
    updateQuizRangeSummary();
}

// プリセット
function selectGenPreset(preset) {
    const allGens = getAvailableGenerations();
    if (preset === 'early') {
        quizSelectedGens = new Set(allGens.filter(g => g >= 1 && g <= 3));
    } else if (preset === 'mid') {
        quizSelectedGens = new Set(allGens.filter(g => g >= 4 && g <= 6));
    } else if (preset === 'late') {
        quizSelectedGens = new Set(allGens.filter(g => g >= 7));
    }
    renderQuizGenCards();
    updateQuizRangeSummary();
}

// 単独世代即開始
function startSingleGenQuiz(genNum) {
    quizSelectedGens = new Set([genNum]);
    renderQuizGenCards();
    updateQuizRangeSummary();
    startConfiguredQuiz();
}

// 進化前のポケモン（さらに進化先が存在するポケモンの全国図鑑No. baseIdリスト）
const PRE_EVOLUTION_BASE_IDS = new Set([
    // 第1世代 (1-151)
    1, 2, 4, 5, 7, 8, 10, 11, 13, 14, 16, 17, 19, 21, 23, 25, 27, 29, 30, 32, 33,
    35, 37, 39, 41, 42, 43, 44, 46, 48, 50, 52, 54, 56, 57, 58, 60, 61, 63, 64,
    66, 67, 69, 70, 72, 74, 75, 77, 79, 81, 82, 83, 84, 86, 88, 90, 92, 93, 95,
    96, 98, 100, 102, 104, 108, 109, 111, 112, 113, 114, 116, 117, 118, 120, 122,
    123, 125, 126, 129, 133, 137, 138, 140, 147, 148,
    // 第2世代 (152-251)
    152, 153, 155, 156, 158, 159, 161, 163, 165, 167, 170, 172, 173, 174, 175, 176,
    177, 179, 180, 183, 187, 188, 190, 191, 193, 194, 198, 200, 203, 204, 206, 207,
    209, 211, 215, 216, 217, 218, 220, 221, 222, 223, 228, 231, 233, 234, 236, 238,
    239, 240, 246, 247,
    // 第3世代 (252-386)
    252, 253, 255, 256, 258, 259, 261, 263, 265, 266, 268, 270, 271, 273, 274, 276,
    278, 280, 281, 283, 285, 287, 288, 290, 293, 294, 296, 298, 299, 300, 304, 305,
    307, 309, 315, 316, 318, 320, 322, 325, 328, 329, 331, 333, 339, 341, 343, 345,
    347, 349, 353, 355, 356, 360, 361, 363, 364, 366, 371, 372, 374, 375,
    // 第4世代 (387-493)
    387, 388, 390, 391, 393, 394, 396, 397, 399, 401, 403, 404, 406, 408, 410, 412,
    415, 418, 420, 422, 425, 427, 431, 433, 434, 436, 438, 439, 440, 443, 444, 446,
    447, 449, 451, 453, 456, 458, 459,
    // 第5世代 (494-649)
    495, 496, 498, 499, 501, 502, 504, 506, 507, 509, 511, 513, 515, 517, 519, 520,
    522, 524, 525, 527, 529, 532, 533, 535, 536, 540, 541, 543, 544, 546, 548, 551,
    552, 554, 557, 559, 562, 564, 566, 568, 570, 572, 574, 575, 577, 578, 580, 582,
    583, 585, 588, 590, 592, 595, 597, 599, 600, 602, 603, 605, 607, 608, 610, 611,
    613, 616, 619, 622, 624, 625, 627, 629, 633, 634, 636,
    // 第6世代 (650-721)
    650, 651, 653, 654, 656, 657, 659, 661, 662, 664, 665, 667, 669, 670, 672, 674,
    677, 679, 680, 682, 684, 686, 688, 690, 692, 694, 696, 698, 704, 705, 708, 710,
    712, 714,
    // 第7世代 (722-809)
    722, 723, 725, 726, 728, 729, 731, 732, 734, 736, 737, 739, 742, 744, 747, 749,
    751, 753, 755, 757, 759, 761, 767, 769, 782, 783, 789, 790, 803,
    // 第8世代 (810-905)
    810, 811, 813, 814, 816, 817, 819, 821, 822, 824, 825, 827, 829, 831, 833, 835,
    837, 838, 840, 843, 846, 848, 850, 852, 854, 856, 857, 859, 860, 868, 872, 878,
    885, 886, 891,
    // 第9世代 (906-1025)
    906, 907, 909, 910, 912, 913, 915, 917, 919, 921, 922, 924, 926, 928, 932, 933,
    935, 938, 940, 942, 944, 946, 948, 951, 952, 955, 957, 958, 960, 963, 965, 967,
    969, 971, 974, 976, 988, 996, 997
]);

// 最終進化形・単一形態・メガシンカ等の主要ポケモン判定（進化前を完全除外）
function isFullyEvolvedPokemon(p) {
    if (!p) return false;
    // メガシンカ・ゲンシカイキは常に最終形態
    if (p.formType === 'mega') return true;
    const baseId = p.baseId || p.id;
    // 手動リストまたはAPIの evolves_from_species から自動構築した進化前リストに含まれている場合は除外
    if (PRE_EVOLUTION_BASE_IDS.has(baseId) || DYNAMIC_PRE_EVOLUTION_IDS.has(baseId)) {
        return false;
    }
    return true;
}

const BASE_GENERATION_CONFIG = {
    1: { id: 1, name: '第1世代', region: 'カントー', minId: 1, maxId: 151, label: '第1世代 (カントー)', sub: '赤・緑・青・ピカチュウ', icon: 'fa-gamepad', color: 'red' },
    2: { id: 2, name: '第2世代', region: 'ジョウト', minId: 152, maxId: 251, label: '第2世代 (ジョウト)', sub: '金・銀・クリスタル', icon: 'fa-feather-pointed', color: 'amber' },
    3: { id: 3, name: '第3世代', region: 'ホウエン', minId: 252, maxId: 386, label: '第3世代 (ホウエン)', sub: 'ルビー・サファイア・エメラルド', icon: 'fa-gem', color: 'emerald' },
    4: { id: 4, name: '第4世代', region: 'シンオウ', minId: 387, maxId: 493, label: '第4世代 (シンオウ)', sub: 'ダイヤモンド・パール・プラチナ', icon: 'fa-ring', color: 'cyan' },
    5: { id: 5, name: '第5世代', region: 'イッシュ', minId: 494, maxId: 649, label: '第5世代 (イッシュ)', sub: 'ブラック・ホワイト (BW/BW2)', icon: 'fa-yin-yang', color: 'slate' },
    6: { id: 6, name: '第6世代', region: 'カロス', minId: 650, maxId: 721, label: '第6世代 (カロス)', sub: 'X・Y / 全メガシンカ', icon: 'fa-dna', color: 'blue' },
    7: { id: 7, name: '第7世代', region: 'アローラ', minId: 722, maxId: 809, label: '第7世代 (アローラ)', sub: 'サン・ムーン / アローラの姿', icon: 'fa-sun', color: 'orange' },
    8: { id: 8, name: '第8世代', region: 'ガラル/ヒスイ', minId: 810, maxId: 905, label: '第8世代 (ガラル/ヒスイ)', sub: '剣盾・アルセウス / 各地域姿', icon: 'fa-shield-halved', color: 'indigo' },
    9: { id: 9, name: '第9世代', region: 'パルデア', minId: 906, maxId: 1025, label: '第9世代 (パルデア)', sub: 'スカーレット・バイオレット', icon: 'fa-crown', color: 'violet' }
};

let GENERATION_CONFIG = { ...BASE_GENERATION_CONFIG };

const GEN_COLOR_THEMES = {
    red: { border: 'border-red-400', bg: 'bg-red-50/70', badgeBg: 'bg-red-100', badgeText: 'text-red-700', checkBg: 'bg-red-500', iconBg: 'bg-red-100 text-red-600', hoverText: 'group-hover:text-red-700' },
    amber: { border: 'border-amber-400', bg: 'bg-amber-50/70', badgeBg: 'bg-amber-100', badgeText: 'text-amber-700', checkBg: 'bg-amber-500', iconBg: 'bg-amber-100 text-amber-600', hoverText: 'group-hover:text-amber-700' },
    emerald: { border: 'border-emerald-400', bg: 'bg-emerald-50/70', badgeBg: 'bg-emerald-100', badgeText: 'text-emerald-700', checkBg: 'bg-emerald-500', iconBg: 'bg-emerald-100 text-emerald-600', hoverText: 'group-hover:text-emerald-700' },
    cyan: { border: 'border-cyan-400', bg: 'bg-cyan-50/70', badgeBg: 'bg-cyan-100', badgeText: 'text-cyan-700', checkBg: 'bg-cyan-500', iconBg: 'bg-cyan-100 text-cyan-600', hoverText: 'group-hover:text-cyan-700' },
    slate: { border: 'border-slate-500', bg: 'bg-slate-100/90', badgeBg: 'bg-slate-200', badgeText: 'text-slate-800', checkBg: 'bg-slate-700', iconBg: 'bg-slate-800 text-white', hoverText: 'group-hover:text-slate-900' },
    blue: { border: 'border-blue-400', bg: 'bg-blue-50/70', badgeBg: 'bg-blue-100', badgeText: 'text-blue-700', checkBg: 'bg-blue-500', iconBg: 'bg-blue-100 text-blue-600', hoverText: 'group-hover:text-blue-700' },
    orange: { border: 'border-orange-400', bg: 'bg-orange-50/70', badgeBg: 'bg-orange-100', badgeText: 'text-orange-700', checkBg: 'bg-orange-500', iconBg: 'bg-orange-100 text-orange-600', hoverText: 'group-hover:text-orange-700' },
    indigo: { border: 'border-indigo-400', bg: 'bg-indigo-50/70', badgeBg: 'bg-indigo-100', badgeText: 'text-indigo-700', checkBg: 'bg-indigo-500', iconBg: 'bg-indigo-100 text-indigo-600', hoverText: 'group-hover:text-indigo-700' },
    violet: { border: 'border-violet-400', bg: 'bg-violet-50/70', badgeBg: 'bg-violet-100', badgeText: 'text-violet-700', checkBg: 'bg-violet-500', iconBg: 'bg-violet-100 text-violet-600', hoverText: 'group-hover:text-violet-700' },
    teal: { border: 'border-teal-400', bg: 'bg-teal-50/70', badgeBg: 'bg-teal-100', badgeText: 'text-teal-700', checkBg: 'bg-teal-500', iconBg: 'bg-teal-100 text-teal-600', hoverText: 'group-hover:text-teal-700' },
    rose: { border: 'border-rose-400', bg: 'bg-rose-50/70', badgeBg: 'bg-rose-100', badgeText: 'text-rose-700', checkBg: 'bg-rose-500', iconBg: 'bg-rose-100 text-rose-600', hoverText: 'group-hover:text-rose-700' },
    sky: { border: 'border-sky-400', bg: 'bg-sky-50/70', badgeBg: 'bg-sky-100', badgeText: 'text-sky-700', checkBg: 'bg-sky-500', iconBg: 'bg-sky-100 text-sky-600', hoverText: 'group-hover:text-sky-700' },
    fuchsia: { border: 'border-fuchsia-400', bg: 'bg-fuchsia-50/70', badgeBg: 'bg-fuchsia-100', badgeText: 'text-fuchsia-700', checkBg: 'bg-fuchsia-500', iconBg: 'bg-fuchsia-100 text-fuchsia-600', hoverText: 'group-hover:text-fuchsia-700' }
};

const GEN_DYNAMIC_COLOR_CYCLE = ['teal', 'rose', 'sky', 'fuchsia', 'emerald', 'amber', 'indigo'];
const GEN_DYNAMIC_ICON_CYCLE = ['fa-compass', 'fa-dragon', 'fa-bolt', 'fa-star', 'fa-earth-asia'];

function capitalizeWord(str) {
    if (!str || typeof str !== 'string') return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function saveDynamicGenerationMeta() {
    const dynamicOnly = {};
    Object.keys(GENERATION_CONFIG).forEach(key => {
        const g = parseInt(key, 10);
        if (!BASE_GENERATION_CONFIG[g]) {
            dynamicOnly[g] = GENERATION_CONFIG[g];
        }
    });
    saveJsonStorage(DYNAMIC_GEN_META_KEY, dynamicOnly);
}

function ensureGenerationRegistered(genNum, regionName = '', genData = null) {
    const g = parseInt(genNum, 10);
    if (!g || g < 1) return null;

    if (BASE_GENERATION_CONFIG[g]) {
        GENERATION_CONFIG[g] = { ...BASE_GENERATION_CONFIG[g] };
        return GENERATION_CONFIG[g];
    }

    const idx = Math.max(0, g - 10);
    const existing = GENERATION_CONFIG[g];
    const resolvedRegion = regionName
        || (genData?.main_region?.name ? capitalizeWord(genData.main_region.name) : '')
        || (existing?.region && existing.region !== '新地方' ? existing.region : '新地方');
    const name = `第${g}世代`;
    const sub = resolvedRegion !== '新地方'
        ? `${resolvedRegion}地方 / PokeAPI追加世代`
        : 'PokeAPI自動追加世代';

    GENERATION_CONFIG[g] = {
        id: g,
        name,
        region: resolvedRegion,
        label: `${name} (${resolvedRegion})`,
        sub,
        icon: existing?.icon || GEN_DYNAMIC_ICON_CYCLE[idx % GEN_DYNAMIC_ICON_CYCLE.length],
        color: existing?.color || GEN_DYNAMIC_COLOR_CYCLE[idx % GEN_DYNAMIC_COLOR_CYCLE.length],
        _synced: Boolean(genData) || Boolean(existing?._synced)
    };
    saveDynamicGenerationMeta();
    return GENERATION_CONFIG[g];
}

function resetDynamicGenerationConfig() {
    GENERATION_CONFIG = { ...BASE_GENERATION_CONFIG };
}

function initDynamicGenerationMeta() {
    const apiMeta = loadApiMeta();
    if (apiMeta.effectiveTargetCount && apiMeta.effectiveTargetCount > totalPokemonTarget) {
        totalPokemonTarget = apiMeta.effectiveTargetCount;
    }
    if (apiMeta.speciesGenMap && typeof apiMeta.speciesGenMap === 'object') {
        speciesGenMap = { ...apiMeta.speciesGenMap };
    }
    const savedDynamic = loadJsonStorage(DYNAMIC_GEN_META_KEY, {});
    if (savedDynamic && typeof savedDynamic === 'object') {
        Object.keys(savedDynamic).forEach(key => {
            const g = parseInt(key, 10);
            if (g > 0 && !BASE_GENERATION_CONFIG[g] && savedDynamic[key]) {
                GENERATION_CONFIG[g] = savedDynamic[key];
            }
        });
    }
    quizSelectedGens = new Set(getAvailableGenerations());
}

async function syncGenerationsFromPokeApi(forceRefresh = false, preloadedGenList = null) {
    try {
        const genList = preloadedGenList || await fetchJsonWithTimeout('https://pokeapi.co/api/v2/generation', 7000);
        const results = Array.isArray(genList?.results) ? genList.results : [];

        for (const item of results) {
            const genId = parsePokeApiId(item.url, 'generation');
            if (!genId) continue;

            const isBase = Boolean(BASE_GENERATION_CONFIG[genId]);
            const existing = GENERATION_CONFIG[genId];
            const needsFetch = !isBase && (forceRefresh || !existing || !existing._synced);

            if (needsFetch) {
                try {
                    const genDetail = await fetchJsonWithTimeout(item.url, 7000);
                    let regionName = '';
                    if (genDetail?.main_region?.url) {
                        try {
                            const regionDetail = await fetchJsonWithTimeout(genDetail.main_region.url, 5000);
                            regionName = extractJapaneseName(
                                regionDetail?.names,
                                capitalizeWord(regionDetail?.name || genDetail?.main_region?.name || '')
                            );
                        } catch (e) {
                            regionName = capitalizeWord(genDetail?.main_region?.name || '');
                        }
                    }
                    if (Array.isArray(genDetail?.pokemon_species)) {
                        genDetail.pokemon_species.forEach(sp => {
                            const spId = parsePokeApiId(sp.url, 'pokemon-species');
                            if (spId > 0) speciesGenMap[spId] = genId;
                        });
                    }
                    ensureGenerationRegistered(genId, regionName, genDetail);
                } catch (e) {
                    ensureGenerationRegistered(genId);
                }
            }
        }
        saveApiMeta({ speciesGenMap });
        return genList;
    } catch (e) {
        return preloadedGenList || null;
    }
}

function getAvailableGenerations() {
    const genSet = new Set(Object.keys(BASE_GENERATION_CONFIG).map(Number));
    if (Array.isArray(pokemonList) && pokemonList.length > 0) {
        pokemonList.forEach(p => {
            const g = getPokemonGeneration(p);
            if (g > 0) {
                genSet.add(g);
                if (!GENERATION_CONFIG[g]) ensureGenerationRegistered(g);
            }
        });
    }
    return Array.from(genSet).sort((a, b) => a - b);
}

function syncSelectionWithNewGenerations(prevAvailableSet) {
    const currentGens = getAvailableGenerations();
    const hadAllPrev = prevAvailableSet && prevAvailableSet.size > 0 &&
        Array.from(prevAvailableSet).every(g => quizSelectedGens.has(g));
    if (hadAllPrev) {
        currentGens.forEach(g => quizSelectedGens.add(g));
    }
}

// ポケモンの世代を初登場世代基準で判定
function getPokemonGeneration(p) {
    if (!p) return 1;
    const raw = (p.rawName || '').toLowerCase();
    const formType = p.formType;

    // 1. リージョンフォーム（初登場世代基準）
    if (formType === 'regional') {
        if (raw.includes('-paldea')) return 9; // パルデア (第9世代 SV)
        if (raw.includes('-hisui')) return 8;  // ヒスイ (第8世代 Legendsアルセウス)
        if (raw.includes('-galar')) return 8;  // ガラル (第8世代 剣盾)
        if (raw.includes('-alola')) return 7;  // アローラ (第7世代 SM)
    }

    // 2. メガシンカ・ゲンシカイキ（初登場第6世代 XY / ORAS）
    if (formType === 'mega' || raw.includes('-mega') || raw.includes('-primal')) {
        return 6;
    }

    // 3. その他特殊フォルム（初登場世代基準）
    if (raw.includes('calyrex-') || raw.includes('-crowned') || raw.includes('urshifu-')) return 8;
    if (raw.includes('necrozma-') || raw.includes('zygarde-')) return 7;
    if (raw.includes('-therian') || raw.includes('kyurem-')) return 5;
    if (raw.includes('rotom-') || raw.includes('giratina-') || raw.includes('shaymin-')) return 4;
    if (raw.includes('deoxys-')) return 3;

    // 4. PokeAPI から取得済みの世代番号 / 種族世代マップを優先使用（第10世代以降に自動対応）
    const natId = p.baseId || p.id;
    if (p.gen && Number.isFinite(p.gen) && p.gen >= 1) return p.gen;
    if (natId && speciesGenMap[natId]) return speciesGenMap[natId];

    // 5. 通常種（全国図鑑番号 baseId または id によるフォールバック世代判定）
    if (natId <= 151) return 1;
    if (natId <= 251) return 2;
    if (natId <= 386) return 3;
    if (natId <= 493) return 4;
    if (natId <= 649) return 5;
    if (natId <= 721) return 6;
    if (natId <= 809) return 7;
    if (natId <= 905) return 8;
    if (natId <= 1025) return 9;

    const knownGens = Object.keys(GENERATION_CONFIG).map(Number).filter(n => n > 0);
    return knownGens.length > 0 ? Math.max(...knownGens) : 9;
}

// 絞り込み条件に応じた出題候補ポケモンの取得
function getAvailableChampionsRegulations() {
    const regs = [...CHAMPIONS_BASE_REGULATIONS];
    const m9Cache = readChampionsCache(championsRankingsCache, getChampionsRankingsCacheKey('Doubles', 'M9'));
    const curCache = readChampionsCache(championsRankingsCache, getChampionsRankingsCacheKey('Doubles', 'Current'));
    if (curCache?.data?.rankings && m9Cache?.data?.rankings) {
        const m9Ids = new Set(m9Cache.data.rankings.map(x => x.showdownId));
        const curDiffers = curCache.data.rankings.length !== m9Cache.data.rankings.length
            || curCache.data.rankings.some(x => !m9Ids.has(x.showdownId));
        if (curDiffers) {
            regs.push({
                id: 'reg-latest',
                name: '最新レギュレーション',
                season: 'Current',
                period: '現行シーズン',
                desc: '現在開催中の最新ルール',
                color: 'rose'
            });
        }
    }
    return regs;
}

function getSelectedChampionsRegInfo() {
    const regs = getAvailableChampionsRegulations();
    return regs.find(r => r.id === quizSelectedChampionsReg) || regs[regs.length - 1];
}

const CHAMPIONS_REG_ORDER = {
    'reg-ma': 1,
    'reg-mb': 2,
    'reg-mc': 3,
    'reg-md': 4,
    'reg-latest': 5
};

// 元のポケモンが先行参戦し、後のレギュレーションから追加解禁されたメガシンカの最小順序
const CHAMPIONS_MEGA_MIN_REG_ORDER = {
    'raichu-mega-x': 2,   // M-B (M3~)
    'raichu-mega-y': 2,   // M-B (M3~)
    'absol-mega-z': 3,    // M-C (M6~)
    'garchomp-mega-z': 3, // M-C (M6~)
    'lucario-mega-z': 3   // M-C (M6~)
};

function getChampionsRegulationCandidates(regId = quizSelectedChampionsReg) {
    if (!pokemonList || pokemonList.length === 0) return [];
    const regs = getAvailableChampionsRegulations();
    const reg = regs.find(r => r.id === regId) || regs[regs.length - 1];
    if (!reg) return [];

    const cached = readChampionsCache(championsRankingsCache, getChampionsRankingsCacheKey('Doubles', reg.season));
    const list = cached?.data?.rankings;
    if (!Array.isArray(list) || list.length === 0) return [];

    const seenIds = new Set();
    const allowedBaseIds = new Set();
    const candidates = [];
    for (const entry of list) {
        const resolved = resolveChampionsPokemon(entry);
        const p = resolved?.pokemon;
        if (p) {
            allowedBaseIds.add(p.baseId || p.id);
            if (!seenIds.has(p.id)) {
                seenIds.add(p.id);
                candidates.push(p);
            }
        }
    }

    // 内定ポケモンのメガシンカ形態も該当レギュレーションの解禁状況に合わせて含める
    const currentOrder = CHAMPIONS_REG_ORDER[reg.id] || 5;
    for (const p of pokemonList) {
        if (!p || seenIds.has(p.id)) continue;
        const rawLower = (p.rawName || '').toLowerCase();
        const isMega = p.formType === 'mega' || /-mega(?:-|$)/.test(rawLower);
        if (!isMega) continue;
        if (!allowedBaseIds.has(p.baseId || p.id)) continue;

        const minOrder = CHAMPIONS_MEGA_MIN_REG_ORDER[rawLower] || 1;
        if (currentOrder < minOrder) continue;

        seenIds.add(p.id);
        candidates.push(p);
    }

    return candidates;
}

function selectChampionsRegulation(regId) {
    quizSelectedChampionsReg = regId;
    renderChampionsRegCards();
    updateQuizRangeSummary();
}

let _quizChampionsRegLoadingPromise = null;

async function loadAllChampionsRegulationsForQuiz(forceRefresh = false) {
    if (_quizChampionsRegLoadingPromise && !forceRefresh) {
        return _quizChampionsRegLoadingPromise;
    }

    const statusEl = document.getElementById('quiz-champions-reg-status');
    const regsToCheck = [...CHAMPIONS_BASE_REGULATIONS, { id: 'reg-latest', season: 'Current' }];
    const targets = regsToCheck.filter(reg => {
        if (forceRefresh) return true;
        const c = readChampionsCache(championsRankingsCache, getChampionsRankingsCacheKey('Doubles', reg.season));
        return !c || !c.data || !Array.isArray(c.data.rankings) || c.isExpired;
    });

    if (targets.length === 0) {
        if (statusEl) statusEl.classList.add('hidden');
        renderChampionsRegCards();
        updateQuizRangeSummary();
        return;
    }

    if (statusEl) {
        statusEl.className = 'text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-2 flex items-center gap-2';
        statusEl.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i><span>レギュレーション別の内定ポケモンを読み込み中...</span>';
    }

    _quizChampionsRegLoadingPromise = (async () => {
        let failedCount = 0;
        await Promise.all(targets.map(async reg => {
            const cacheKey = getChampionsRankingsCacheKey('Doubles', reg.season);
            const url = `${CHAMPIONS_API_BASE}/rankings?format=Doubles${reg.season !== 'Current' ? `&season=${encodeURIComponent(reg.season)}` : ''}`;
            try {
                const data = await fetchJsonWithTimeout(url, 12000);
                if (data && Array.isArray(data.rankings)) {
                    writeChampionsCache(championsRankingsCache, cacheKey, data);
                } else {
                    failedCount++;
                }
            } catch (err) {
                const stale = readChampionsCache(championsRankingsCache, cacheKey);
                if (!stale?.data?.rankings) failedCount++;
            }
        }));

        if (statusEl) {
            if (failedCount > 0 && getChampionsRegulationCandidates(quizSelectedChampionsReg).length === 0) {
                statusEl.className = 'text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2';
                statusEl.innerHTML = '<span><i class="fa-solid fa-triangle-exclamation mr-1"></i>内定データの取得に失敗しました。</span><button type="button" onclick="loadAllChampionsRegulationsForQuiz(true)" class="underline cursor-pointer">再試行</button>';
            } else {
                statusEl.classList.add('hidden');
            }
        }
        renderChampionsRegCards();
        updateQuizRangeSummary();
    })().finally(() => {
        _quizChampionsRegLoadingPromise = null;
    });

    return _quizChampionsRegLoadingPromise;
}

function renderChampionsRegCards() {
    const container = document.getElementById('quiz-champions-reg-cards-container');
    if (!container) return;

    const regs = getAvailableChampionsRegulations();
    if (!regs.some(r => r.id === quizSelectedChampionsReg)) {
        quizSelectedChampionsReg = regs[regs.length - 1].id;
    }

    const themeMap = {
        emerald: { bg: 'bg-emerald-50/70', border: 'border-emerald-500', checkBg: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-700', iconBg: 'bg-emerald-100 text-emerald-600' },
        sky: { bg: 'bg-sky-50/70', border: 'border-sky-500', checkBg: 'bg-sky-500', badge: 'bg-sky-100 text-sky-700', iconBg: 'bg-sky-100 text-sky-600' },
        amber: { bg: 'bg-amber-50/70', border: 'border-amber-500', checkBg: 'bg-amber-500', badge: 'bg-amber-100 text-amber-800', iconBg: 'bg-amber-100 text-amber-600' },
        indigo: { bg: 'bg-indigo-50/70', border: 'border-indigo-500', checkBg: 'bg-indigo-600', badge: 'bg-indigo-100 text-indigo-700', iconBg: 'bg-indigo-100 text-indigo-600' },
        rose: { bg: 'bg-rose-50/70', border: 'border-rose-500', checkBg: 'bg-rose-500', badge: 'bg-rose-100 text-rose-700', iconBg: 'bg-rose-100 text-rose-600' }
    };

    container.innerHTML = regs.map(reg => {
        const isSelected = reg.id === quizSelectedChampionsReg;
        const theme = themeMap[reg.color] || themeMap.indigo;
        const count = getChampionsRegulationCandidates(reg.id).length;

        const cardCls = isSelected
            ? `p-3.5 rounded-2xl ${theme.bg} border-2 ${theme.border} ring-1 ring-black/5 transition-all text-left flex items-center justify-between gap-3 cursor-pointer shadow-xs hover:shadow-sm`
            : 'p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 opacity-75 hover:opacity-100 transition-all text-left flex items-center justify-between gap-3 cursor-pointer';

        const checkHtml = isSelected
            ? `<div class="w-5 h-5 rounded-full ${theme.checkBg} text-white flex items-center justify-center text-[10px] font-black shadow-xs flex-shrink-0"><i class="fa-solid fa-check"></i></div>`
            : '<div class="w-5 h-5 rounded-full border-2 border-slate-300 bg-white flex-shrink-0"></div>';

        return `
            <div role="button" tabindex="0" onclick="selectChampionsRegulation('${reg.id}')"
                onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectChampionsRegulation('${reg.id}');}"
                class="${cardCls}">
                <div class="flex items-center gap-3 min-w-0 flex-grow">
                    ${checkHtml}
                    <div class="w-9 h-9 rounded-xl ${theme.iconBg} flex items-center justify-center text-sm flex-shrink-0">
                        <i class="fa-solid fa-trophy"></i>
                    </div>
                    <div class="min-w-0 flex-grow">
                        <div class="flex items-center gap-1.5 flex-wrap">
                            <span class="text-xs sm:text-sm font-black text-slate-900">${escapeChampionsHtml(reg.name)}</span>
                            <span class="text-[10px] font-bold px-1.5 py-0.5 rounded ${isSelected ? theme.badge : 'bg-slate-100 text-slate-500'}">
                                ${count > 0 ? `${count}匹` : '読込中'}
                            </span>
                        </div>
                        <div class="text-[11px] text-slate-500 mt-0.5 truncate">${escapeChampionsHtml(reg.period)} ・ ${escapeChampionsHtml(reg.desc)}</div>
                    </div>
                </div>
                <button type="button" onclick="event.stopPropagation(); openQuizPoolPreviewModal('champions', '${reg.id}')"
                    title="このレギュレーションの内定ポケモン一覧を見る"
                    class="px-2 py-1.5 rounded-xl bg-white/90 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200 text-[11px] font-bold transition-all flex items-center gap-1 flex-shrink-0 cursor-pointer shadow-2xs">
                    <i class="fa-solid fa-list-ul text-[10px]"></i>
                    <span>一覧</span>
                </button>
            </div>
        `;
    }).join('');
}

function getFilteredCandidates(difficulty, genSet) {
    if (difficulty === 'champions') {
        return getChampionsRegulationCandidates(quizSelectedChampionsReg);
    }
    if (!pokemonList || pokemonList.length === 0) return [];
    if (!genSet || genSet.size === 0) return [];

    let list = pokemonList.filter(p => genSet.has(getPokemonGeneration(p)));
    if (difficulty === 'normal') {
        const evolvedList = list.filter(p => isFullyEvolvedPokemon(p));
        return evolvedList.length > 0 ? evolvedList : list;
    }
    return list;
}

// クイズバッジの表示テキスト生成
function getQuizBadgeText(difficulty, genSet) {
    if (difficulty === 'champions') {
        const reg = getSelectedChampionsRegInfo();
        return `🏆 ${reg ? reg.name : 'Champions'}`;
    }
    const allGens = getAvailableGenerations();
    let genText = '';
    if (!genSet || genSet.size === 0) {
        genText = '未選択';
    } else if (allGens.length > 0 && allGens.every(g => genSet.has(g))) {
        genText = '全世代';
    } else if (genSet.size === 1) {
        const g = Array.from(genSet)[0];
        const info = GENERATION_CONFIG[g];
        genText = info ? `${info.name} (${info.region})` : `第${g}世代`;
    } else {
        const sorted = Array.from(genSet).sort((a, b) => a - b);
        genText = sorted.map(g => `第${g}世代`).join('・');
    }
    const diffText = (difficulty === 'normal') ? '★ノーマル' : '🔥ハード';
    return `${genText} ${diffText}`;
}

// 世代選択カードのHTMLレンダリング
function renderQuizGenCards() {
    const container = document.getElementById('quiz-gen-cards-container');
    if (!container) return;

    const allGens = getAvailableGenerations();
    let html = '';
    for (const gen of allGens) {
        const info = GENERATION_CONFIG[gen] || ensureGenerationRegistered(gen);
        if (!info) continue;
        const isSelected = quizSelectedGens.has(gen);
        const theme = GEN_COLOR_THEMES[info.color] || GEN_COLOR_THEMES.red;

        let genCount = 0;
        if (pokemonList && pokemonList.length > 0) {
            const genList = pokemonList.filter(p => getPokemonGeneration(p) === gen);
            if (quizSelectedDifficulty === 'normal') {
                genCount = genList.filter(p => isFullyEvolvedPokemon(p)).length;
            } else {
                genCount = genList.length;
            }
        }

        const cardClasses = isSelected
            ? `p-3 rounded-2xl ${theme.bg} border-2 ${theme.border} ring-1 ring-black/5 transition-all text-left flex items-center justify-between gap-2.5 cursor-pointer shadow-xs hover:shadow-sm hover:-translate-y-0.5 group`
            : `p-3 rounded-2xl bg-white border border-slate-200 opacity-60 hover:opacity-90 transition-all text-left flex items-center justify-between gap-2.5 cursor-pointer shadow-none hover:shadow-xs hover:-translate-y-0.5 group`;

        const checkIcon = isSelected
            ? `<div class="w-5 h-5 rounded-md ${theme.checkBg} text-white flex items-center justify-center text-[10px] font-black shadow-xs flex-shrink-0"><i class="fa-solid fa-check"></i></div>`
            : `<div class="w-5 h-5 rounded-md border-2 border-slate-300 bg-white flex items-center justify-center text-[10px] text-transparent flex-shrink-0 group-hover:border-slate-400"><i class="fa-solid fa-check"></i></div>`;

        html += `
            <div class="${cardClasses}" onclick="toggleGenFilter(${gen})">
                <div class="flex items-center gap-2.5 min-w-0 flex-grow">
                    ${checkIcon}
                    <div class="w-9 h-9 rounded-xl ${theme.iconBg} flex items-center justify-center text-base flex-shrink-0 group-hover:scale-105 transition-transform">
                        <i class="fa-solid ${info.icon}"></i>
                    </div>
                    <div class="min-w-0 flex-grow">
                        <div class="flex items-center gap-1.5 flex-wrap">
                            <span class="text-xs font-black text-slate-900 ${theme.hoverText} transition-colors truncate">${info.name} ${info.region}</span>
                            ${genCount > 0 ? `<span class="text-[10px] font-bold px-1.5 py-0.2 rounded ${isSelected ? theme.badgeBg + ' ' + theme.badgeText : 'bg-slate-100 text-slate-500'}">${genCount}匹</span>` : ''}
                        </div>
                        <div class="text-[10px] text-slate-400 truncate">${info.sub || ''}</div>
                    </div>
                </div>
                <div class="flex items-center gap-1 flex-shrink-0">
                    <button type="button" onclick="event.stopPropagation(); openQuizPoolPreviewModal('gen', ${gen})"
                        title="この世代の現在のモード出題ポケモン一覧を見る"
                        class="px-2 py-1.5 rounded-lg bg-white/80 hover:bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200/80 active:scale-95 transition-all text-[11px] font-bold flex items-center gap-1 cursor-pointer">
                        <i class="fa-solid fa-list-ul text-[10px]"></i>
                        <span>一覧</span>
                    </button>
                    <button type="button" onclick="event.stopPropagation(); startSingleGenQuiz(${gen})"
                        title="この世代のみですぐ開始"
                        class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white/80 active:scale-95 transition-all text-xs cursor-pointer">
                        <i class="fa-solid fa-bolt"></i>
                    </button>
                </div>
            </div>
        `;
    }
    container.innerHTML = html;
}

// ================= 出題・内定ポケモン一覧プレビューモーダル =================
let _quizPoolPreviewList = [];
let _quizPoolPreviewGenFilter = 'all';
let _quizPoolPreviewLimit = 90;

function openCurrentQuizPoolPreviewModal() {
    if (quizSelectedDifficulty === 'champions') {
        openQuizPoolPreviewModal('champions', quizSelectedChampionsReg);
        return;
    }
    openQuizPoolPreviewModal('current', null);
}

function openQuizPoolPreviewModal(scope, key) {
    const modal = document.getElementById('detail-modal');
    const content = document.getElementById('modal-content');
    if (!modal || !content) return;

    let title = '';
    let subtitle = '';
    let pool = [];
    let showGenFilter = true;

    if (scope === 'gen') {
        const genNum = Number(key);
        const info = GENERATION_CONFIG[genNum] || ensureGenerationRegistered(genNum);
        const diffLabel = quizSelectedDifficulty === 'normal' ? 'ノーマル（主要・最終進化）' : 'ハード（全フォルム）';
        pool = getFilteredCandidates(quizSelectedDifficulty, new Set([genNum]));
        title = `${info ? `${info.name} ${info.region}` : `第${genNum}世代`} の出題ポケモン`;
        subtitle = `${diffLabel} ・ ${pool.length}匹`;
        showGenFilter = false;
    } else if (scope === 'champions') {
        const regs = getAvailableChampionsRegulations();
        const reg = regs.find(r => r.id === key) || getSelectedChampionsRegInfo();
        pool = getChampionsRegulationCandidates(reg?.id || key);
        title = `${reg ? reg.name : 'Pokémon Champions'} 内定ポケモン`;
        subtitle = `${reg ? reg.period : ''} ・ ${pool.length}匹`;
        showGenFilter = true;
    } else {
        pool = getFilteredCandidates(quizSelectedDifficulty, quizSelectedGens);
        const diffLabel = quizSelectedDifficulty === 'normal' ? 'ノーマル' : 'ハード';
        title = `現在の出題候補一覧（${diffLabel}）`;
        subtitle = `選択中の条件で出題される ${pool.length}匹`;
        showGenFilter = quizSelectedGens.size > 1;
    }

    _quizPoolPreviewList = [...pool].sort((a, b) => (a.baseId || a.id) - (b.baseId || b.id) || a.id - b.id);
    _quizPoolPreviewGenFilter = 'all';
    _quizPoolPreviewLimit = 90;

    const presentGens = Array.from(new Set(_quizPoolPreviewList.map(p => getPokemonGeneration(p)))).sort((a, b) => a - b);
    const genFilterHtml = (showGenFilter && presentGens.length > 1)
        ? `<div id="quiz-pool-gen-tabs" class="flex items-center gap-1.5 flex-wrap">
               <button type="button" onclick="setQuizPoolPreviewGenFilter('all')" data-gen-tab="all"
                   class="px-2.5 py-1 rounded-lg text-[11px] font-black bg-indigo-600 text-white cursor-pointer">
                   すべて (${_quizPoolPreviewList.length})
               </button>
               ${presentGens.map(g => {
                   const gInfo = GENERATION_CONFIG[g];
                   const gCount = _quizPoolPreviewList.filter(p => getPokemonGeneration(p) === g).length;
                   return `<button type="button" onclick="setQuizPoolPreviewGenFilter(${g})" data-gen-tab="${g}"
                               class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer">
                               ${gInfo ? gInfo.name : `第${g}世代`} (${gCount})
                           </button>`;
               }).join('')}
           </div>`
        : '';

    content.innerHTML = `
        <div class="p-5 sm:p-6 flex flex-col gap-4">
            <div class="flex items-start justify-between gap-3">
                <div>
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-indigo-100 text-indigo-700">内定・出題一覧</span>
                        <span id="quiz-pool-preview-count-badge" class="text-xs font-bold text-slate-500">${escapeChampionsHtml(subtitle)}</span>
                    </div>
                    <h3 class="text-lg sm:text-xl font-black text-slate-800 mt-1">${escapeChampionsHtml(title)}</h3>
                </div>
                <button type="button" onclick="closeDetailModal()" aria-label="閉じる"
                    class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer transition-colors flex-shrink-0">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>

            <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <i class="fa-solid fa-magnifying-glass text-xs"></i>
                </div>
                <input id="quiz-pool-preview-search" type="text" placeholder="ポケモン名（ひらがな・カタカナ・英語）やタイプで絞り込み..."
                    oninput="renderQuizPoolPreviewGrid(true)"
                    class="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500">
            </div>

            ${genFilterHtml}

            <div id="quiz-pool-preview-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[55vh] overflow-y-auto pr-1">
            </div>
        </div>
    `;

    renderQuizPoolPreviewGrid(true);

    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modal.querySelector('#modal-content').classList.remove('scale-95');
    }, 10);
}

function setQuizPoolPreviewGenFilter(gen) {
    _quizPoolPreviewGenFilter = gen;
    _quizPoolPreviewLimit = 90;
    const tabs = document.querySelectorAll('#quiz-pool-gen-tabs button');
    tabs.forEach(btn => {
        const isMatch = String(btn.getAttribute('data-gen-tab')) === String(gen);
        btn.className = isMatch
            ? 'px-2.5 py-1 rounded-lg text-[11px] font-black bg-indigo-600 text-white cursor-pointer'
            : 'px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer';
    });
    renderQuizPoolPreviewGrid(true);
}

function showMoreQuizPoolPreview() {
    _quizPoolPreviewLimit += 90;
    renderQuizPoolPreviewGrid(false);
}

function renderQuizPoolPreviewGrid(resetLimit = false) {
    const grid = document.getElementById('quiz-pool-preview-grid');
    if (!grid) return;
    if (resetLimit) _quizPoolPreviewLimit = 90;

    const queryRaw = (document.getElementById('quiz-pool-preview-search')?.value || '').trim();
    const queryLower = queryRaw.toLowerCase();
    const queryKata = toKatakana(queryLower);
    const queryHira = toHiragana(queryLower);

    let filtered = _quizPoolPreviewList;
    if (_quizPoolPreviewGenFilter !== 'all') {
        const gNum = Number(_quizPoolPreviewGenFilter);
        filtered = filtered.filter(p => getPokemonGeneration(p) === gNum);
    }
    if (queryRaw) {
        filtered = filtered.filter(p => {
            if ((p.types || []).some(t => t.includes(queryRaw))) return true;
            const sc = ensureSearchCache(p);
            if (!sc) return (p.name || '').includes(queryRaw);
            return sc.name.includes(queryLower)
                || sc.nameHira.includes(queryHira)
                || sc.form.includes(queryLower)
                || sc.formHira.includes(queryHira)
                || sc.rawName.includes(queryLower)
                || sc.aliasesKata.some(a => a.includes(queryKata))
                || sc.aliasesHira.some(a => a.includes(queryHira))
                || sc.idStr === queryRaw
                || sc.baseIdStr === queryRaw;
        });
    }

    if (filtered.length === 0) {
        grid.innerHTML = '<div class="col-span-full py-10 text-center text-xs text-slate-400 font-bold">条件に一致するポケモンがいません</div>';
        return;
    }

    const visible = queryRaw ? filtered : filtered.slice(0, _quizPoolPreviewLimit);
    const cardsHtml = visible.map(p => {
        const gen = getPokemonGeneration(p);
        const typeHtml = (p.types || []).map(t => {
            const tc = typeColors[t] || { bg: 'bg-slate-400', text: 'text-white' };
            return `<span class="px-1.5 py-0.5 rounded-full text-[9px] font-bold ${tc.bg} ${tc.text}">${escapeChampionsHtml(t)}</span>`;
        }).join('');
        return `
            <button type="button" onclick="openDetailModalFromId(${p.id})"
                class="flex items-center gap-2.5 p-2.5 rounded-2xl bg-slate-50 hover:bg-indigo-50/70 border border-slate-200/80 transition-all text-left cursor-pointer group">
                <div class="w-12 h-12 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center flex-shrink-0 p-1">
                    <img src="${escapeChampionsHtml(getPokemonImageUrl(p))}" alt="${escapeChampionsHtml(p.name)}" loading="lazy"
                         onerror="handlePokemonImageError(this, ${p.id}, ${p.baseId || p.id})"
                         class="w-full h-full object-contain group-hover:scale-105 transition-transform">
                </div>
                <div class="min-w-0 flex-grow">
                    <div class="flex items-center justify-between gap-1">
                        <span class="text-[10px] font-bold text-slate-400">No.${String(p.baseId || p.id).padStart(4, '0')} ・ 第${gen}世代</span>
                        <span class="text-[10px] font-extrabold text-slate-500">計${p.total}</span>
                    </div>
                    <div class="text-xs font-black text-slate-800 truncate">${escapeChampionsHtml(p.name)}</div>
                    <div class="flex items-center gap-1 flex-wrap mt-1">
                        ${typeHtml}
                        ${getFormBadgeHtml(p)}
                    </div>
                </div>
            </button>
        `;
    }).join('');

    const remaining = !queryRaw ? (filtered.length - visible.length) : 0;
    const moreHtml = remaining > 0
        ? `<div class="col-span-full flex justify-center pt-1">
               <button type="button" onclick="showMoreQuizPoolPreview()"
                   class="px-4 py-2 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-black cursor-pointer">
                   さらに表示する（残り ${remaining}匹）
               </button>
           </div>`
        : '';

    grid.innerHTML = cardsHtml + moreHtml;
}

// リアルタイム集計バー & 開始ボタンの表示更新
function updateQuizRangeSummary() {
    const summaryTextEl = document.getElementById('quiz-range-summary-text');
    const countEl = document.getElementById('quiz-range-count');
    const startBtn = document.getElementById('quiz-main-start-btn');
    const startBtnLabel = document.getElementById('quiz-main-start-btn-label');
    const warningEl = document.getElementById('quiz-gen-none-warning');

    const allGens = getAvailableGenerations();
    const maxGen = allGens.length > 0 ? allGens[allGens.length - 1] : 9;
    const latePresetBtn = document.getElementById('quiz-gen-preset-late');
    if (latePresetBtn) {
        latePresetBtn.textContent = maxGen >= 7 ? `7〜${maxGen}世代` : '7世代〜';
    }

    const candidates = getFilteredCandidates(quizSelectedDifficulty, quizSelectedGens);
    const count = candidates.length;

    if (countEl) {
        countEl.textContent = (quizSelectedDifficulty === 'champions' && count === 0)
            ? '読込中...'
            : `${count} 匹`;
    }

    if (quizSelectedDifficulty === 'champions') {
        const reg = getSelectedChampionsRegInfo();
        const regName = reg ? reg.name : 'Champions';
        if (summaryTextEl) {
            summaryTextEl.textContent = `${regName} 【Champions内定】`;
        }
        if (count === 0) {
            if (startBtn) {
                startBtn.disabled = true;
                startBtn.className = 'w-full py-4 px-6 rounded-2xl bg-slate-300 text-slate-500 font-black text-base sm:text-lg shadow-none cursor-not-allowed transition-all flex items-center justify-center gap-2.5';
            }
            if (startBtnLabel) startBtnLabel.textContent = '内定ポケモンを読み込み中...';
            if (warningEl) warningEl.classList.add('hidden');
        } else {
            if (startBtn) {
                startBtn.disabled = false;
                startBtn.className = 'w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 active:scale-98 text-white font-black text-base sm:text-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer';
            }
            if (startBtnLabel) startBtnLabel.textContent = `この条件でクイズを開始！（${regName} / ${count}匹）`;
            if (warningEl) warningEl.classList.add('hidden');
        }
        return;
    }

    let genText = '';
    if (!quizSelectedGens || quizSelectedGens.size === 0) {
        genText = '未選択';
    } else if (allGens.length > 0 && allGens.every(g => quizSelectedGens.has(g))) {
        genText = `全世代 (第1〜${maxGen}世代)`;
    } else if (quizSelectedGens.size === 1) {
        const g = Array.from(quizSelectedGens)[0];
        const info = GENERATION_CONFIG[g];
        genText = info ? `${info.name} (${info.region})` : `第${g}世代`;
    } else {
        const sorted = Array.from(quizSelectedGens).sort((a, b) => a - b);
        genText = sorted.map(g => `第${g}世代`).join('・');
    }

    const diffText = (quizSelectedDifficulty === 'normal') ? 'ノーマル' : 'ハード';

    if (summaryTextEl) {
        summaryTextEl.textContent = `${genText} 【${diffText}】`;
    }

    if (!quizSelectedGens || quizSelectedGens.size === 0 || count === 0) {
        if (startBtn) {
            startBtn.disabled = true;
            startBtn.className = 'w-full py-4 px-6 rounded-2xl bg-slate-300 text-slate-500 font-black text-base sm:text-lg shadow-none cursor-not-allowed transition-all flex items-center justify-center gap-2.5';
        }
        if (startBtnLabel) startBtnLabel.textContent = '世代を1つ以上選択してください';
        if (warningEl) warningEl.classList.remove('hidden');
    } else {
        if (startBtn) {
            startBtn.disabled = false;
            startBtn.className = 'w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 active:scale-98 text-white font-black text-base sm:text-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer';
        }
        if (startBtnLabel) startBtnLabel.textContent = `この条件でクイズを開始！（${diffText} / ${count}匹）`;
        if (warningEl) warningEl.classList.add('hidden');
    }
}

// 選択した設定（難易度＋世代絞り込み）でクイズを開始
function startConfiguredQuiz() {
    unlockAudioPlayback();
    resetStatMelodyState();
    const isChampionsMode = quizSelectedDifficulty === 'champions';
    if (!isChampionsMode && (!quizSelectedGens || quizSelectedGens.size === 0)) {
        alert('出題する世代を1つ以上選択してください。');
        return;
    }

    const candidates = getFilteredCandidates(quizSelectedDifficulty, quizSelectedGens);
    const hasCorruptedCandidate = Array.isArray(candidates) && candidates.some(p => !isValidPokemonRecord(p));
    if (!candidates || candidates.length === 0 || pokemonList.length < 50 || hasCorruptedCandidate) {
        if (isChampionsMode && pokemonList.length >= 50 && !hasCorruptedCandidate) {
            loadAllChampionsRegulationsForQuiz(true);
            alert('内定ポケモンデータを取得しています。数秒後にもう一度お試しください。');
            return;
        }
        console.warn('出題候補の欠損またはデータ破損を検知したため、自動リカバリー（PokeAPI再同期）を実行します。');
        triggerAutoDataRecovery();
        return;
    }

    const allGens = getAvailableGenerations();
    quizCurrentMode = isChampionsMode
        ? `champions-${quizSelectedChampionsReg}`
        : ((allGens.length > 0 && allGens.every(g => quizSelectedGens.has(g)))
            ? quizSelectedDifficulty
            : (quizSelectedGens.size === 1
                ? `gen-${Array.from(quizSelectedGens)[0]}-${quizSelectedDifficulty}`
                : `custom-${quizSelectedDifficulty}`));

    quizRemainingAttempts = QUIZ_MAX_ATTEMPTS;
    quizGuessedList = [];
    resetQuizItemHint();

    const badgeEl = document.getElementById('quiz-badge-mode');
    if (badgeEl) {
        badgeEl.textContent = getQuizBadgeText(quizSelectedDifficulty, quizSelectedGens);
    }

    const randIdx = Math.floor(Math.random() * candidates.length);
    _secretQuizTarget = candidates[randIdx];
    if (_secretQuizTarget) {
        _secretQuizTarget.image = getPokemonImageUrl(_secretQuizTarget);
    }
    _revealedQuizTarget = null;
    quizIsPlaying = true; // セキュリティ監視開始 & window.quizTargetPokemon を不可視化

    document.getElementById('quiz-mode-select-screen').classList.add('hidden');
    document.getElementById('quiz-playing-screen').classList.remove('hidden');
    document.getElementById('quiz-result-screen').classList.add('hidden');

    renderQuizHearts();
    updateQuizCryHintState();
    const input = document.getElementById('quiz-guess-input');
    input.value = '';
    closeQuizFormSelectionPanel();
    input.oninput = handleQuizInputSuggestion;
    const errBox = document.getElementById('quiz-input-error');
    if (errBox) errBox.classList.add('hidden');

    renderQuizHistory();

    // 開始時に正解ポケモンのメロディを再生
    setTimeout(() => {
        playQuizTargetMelody();
        input.focus();
    }, 400);
}

// 互換用ラッパー
function startQuiz(mode) {
    if (mode === 'normal') {
        quizSelectedDifficulty = 'normal';
        quizSelectedGens = new Set(getAvailableGenerations());
    } else if (mode === 'hard') {
        quizSelectedDifficulty = 'hard';
        quizSelectedGens = new Set(getAvailableGenerations());
    } else if (typeof mode === 'string' && mode.startsWith('gen-')) {
        const parts = mode.split('-');
        const genNum = parseInt(parts[1], 10);
        quizSelectedGens = new Set([genNum]);
        if (parts.length >= 3 && (parts[2] === 'normal' || parts[2] === 'hard')) {
            quizSelectedDifficulty = parts[2];
        }
    }
    selectQuizDifficulty(quizSelectedDifficulty);
    startConfiguredQuiz();
}

function restartQuizSameMode() {
    startConfiguredQuiz();
}

function renderQuizHearts() {
    const container = document.getElementById('quiz-heart-container');
    const remainingEl = document.getElementById('quiz-remaining-attempts');
    if (remainingEl) remainingEl.textContent = quizRemainingAttempts;

    if (!container) return;
    if (container.children.length !== QUIZ_MAX_ATTEMPTS) {
        container.innerHTML = '';
        const frag = document.createDocumentFragment();
        for (let i = 0; i < QUIZ_MAX_ATTEMPTS; i++) {
            const heart = document.createElement('i');
            heart.className = i < quizRemainingAttempts
                ? 'fa-solid fa-heart text-rose-500'
                : 'fa-regular fa-heart text-slate-300';
            frag.appendChild(heart);
        }
        container.appendChild(frag);
        return;
    }

    for (let i = 0; i < QUIZ_MAX_ATTEMPTS; i++) {
        const cls = i < quizRemainingAttempts
            ? 'fa-solid fa-heart text-rose-500'
            : 'fa-regular fa-heart text-slate-300';
        if (container.children[i].className !== cls) {
            container.children[i].className = cls;
        }
    }
}

function playQuizTargetMelody() {
    unlockAudioPlayback();
    const target = _secretQuizTarget || _revealedQuizTarget;
    if (!target) return;
    const btn = document.getElementById('quiz-play-target-btn');
    if (btn) {
        btn.classList.add('ring-4', 'ring-amber-400/60');
        setTimeout(() => btn.classList.remove('ring-4', 'ring-amber-400/60'), 1800);
    }
    triggerQuizWave(2.6);
    playStatMelody(target);
}

// 特殊合体・関連フォルムグループの定義（レイスポス、ブリザポス、バドレックス、キュレム、ネクロズマ等）
const SPECIAL_RELATED_FORM_GROUPS = [
    {
        name: 'バドレックス・愛馬',
        keywords: ['レイスポス', 'ブリザポス', 'バドレックス'],
        rawKeys: ['spectrier', 'glastrier', 'calyrex']
    },
    {
        name: 'キュレム合体',
        keywords: ['キュレム', 'レシラム', 'ゼクロム'],
        rawKeys: ['kyurem', 'reshiram', 'zekrom']
    },
    {
        name: 'ネクロズマ合体',
        keywords: ['ネクロズマ', 'ソルガレオ', 'ルナアーラ'],
        rawKeys: ['necrozma', 'solgaleo', 'lunala']
    }
];

// ポケモンのすべての別名（地方名+ポケモン名、メガ+ポケモン名等）を網羅するエイリアス一覧
function getPokemonAliases(p) {
    const aliases = new Set();
    const rawName = p.name || '';
    aliases.add(rawName);

    const baseName = cleanBaseSpeciesName(p._baseSpeciesName || p.name);
    if (baseName) aliases.add(baseName);

    const regions = [
        { label: 'アローラ', hira: 'あろーら', key: 'alola' },
        { label: 'ガラル', hira: 'がらる', key: 'galar' },
        { label: 'ヒスイ', hira: 'ひすい', key: 'hisui' },
        { label: 'パルデア', hira: 'ぱるであ', key: 'paldea' }
    ];

    const pRaw = (p.rawName || '').toLowerCase();
    const isRegional = p.formType === 'regional' || regions.some(r => pRaw.includes(r.key) || rawName.includes(r.label));

    if (isRegional && baseName) {
        regions.forEach(r => {
            if (pRaw.includes(r.key) || rawName.includes(r.label) || (p.formLabel && p.formLabel.includes(r.label))) {
                // 地方名 + ポケモン名（例: ヒスイヌメルゴン, ガラルヤドラン, ヒスイウォーグル, アローラロコン）
                aliases.add(`${r.label}${baseName}`);
                aliases.add(`${r.label}のすがたの${baseName}`);
                aliases.add(`${r.label}の${baseName}`);
                // ポケモン名 + 地方名（例: ヌメルゴンヒスイ）
                aliases.add(`${baseName}${r.label}`);
                aliases.add(`${baseName}(${r.label})`);
                aliases.add(`${baseName} (${r.label})`);
                aliases.add(`${baseName}(${r.label}のすがた)`);
                aliases.add(`${baseName} (${r.label}のすがた)`);
            }
        });
    }

    // パルデアケンタロス専用のエイリアス強化（コンバット種/ブレイズ種/ウォーター種、格闘/炎/水）
    if (baseName === 'ケンタロス') {
        const isCombat = pRaw.includes('combat') || (p.formLabel && p.formLabel.includes('かくとう'));
        const isBlaze = pRaw.includes('blaze') || (p.formLabel && p.formLabel.includes('ほのお'));
        const isAqua = pRaw.includes('aqua') || (p.formLabel && p.formLabel.includes('みず'));

        if (isCombat) {
            aliases.add('パルデアケンタロス');
            aliases.add('ケンタロス(パルデアのすがた・コンバット種)');
            aliases.add('ケンタロス(コンバット種)');
            aliases.add('コンバット種ケンタロス');
            aliases.add('コンバットケンタロス');
            aliases.add('コンバットパルデアケンタロス');
            aliases.add('パルデアケンタロス(コンバット種)');
            aliases.add('パルデアケンタロス(コンバット)');
            aliases.add('パルデアケンタロスコンバット');
            aliases.add('格闘パルデアケンタロス');
            aliases.add('かくとうパルデアケンタロス');
            aliases.add('格闘ケンタロス');
            aliases.add('かくとうケンタロス');
            aliases.add('格闘単パルデアケンタロス');
            aliases.add('単格闘パルデアケンタロス');
            aliases.add('パルデアケンタロス(格闘)');
            aliases.add('パルデアケンタロス(かくとう)');
            aliases.add('パルデアケンタロス格闘');
        } else if (isBlaze) {
            aliases.add('パルデアケンタロス');
            aliases.add('ケンタロス(パルデアのすがた・ブレイズ種)');
            aliases.add('ケンタロス(ブレイズ種)');
            aliases.add('ブレイズ種ケンタロス');
            aliases.add('ブレイズケンタロス');
            aliases.add('ブレイズパルデアケンタロス');
            aliases.add('パルデアケンタロス(ブレイズ種)');
            aliases.add('パルデアケンタロス(ブレイズ)');
            aliases.add('パルデアケンタロスブレイズ');
            aliases.add('炎パルデアケンタロス');
            aliases.add('ほのおパルデアケンタロス');
            aliases.add('炎ケンタロス');
            aliases.add('ほのおケンタロス');
            aliases.add('パルデアケンタロス(炎)');
            aliases.add('パルデアケンタロス(ほのお)');
            aliases.add('パルデアケンタロス炎');
        } else if (isAqua) {
            aliases.add('パルデアケンタロス');
            aliases.add('ケンタロス(パルデアのすがた・ウォーター種)');
            aliases.add('ケンタロス(ウォーター種)');
            aliases.add('ウォーター種ケンタロス');
            aliases.add('ウォーターケンタロス');
            aliases.add('ウォーターパルデアケンタロス');
            aliases.add('パルデアケンタロス(ウォーター種)');
            aliases.add('パルデアケンタロス(ウォーター)');
            aliases.add('パルデアケンタロスウォーター');
            aliases.add('水パルデアケンタロス');
            aliases.add('みずパルデアケンタロス');
            aliases.add('水ケンタロス');
            aliases.add('みずケンタロス');
            aliases.add('パルデアケンタロス(水)');
            aliases.add('パルデアケンタロス(みず)');
            aliases.add('パルデアケンタロス水');
        }
    }

    // メガシンカ
    if (p.formType === 'mega' || /-mega(?:-|$)/.test(pRaw)) {
        let suffix = '';
        if (pRaw.includes('mega-x') || /X$/i.test(rawName)) suffix = 'X';
        if (pRaw.includes('mega-y') || /Y$/i.test(rawName)) suffix = 'Y';
        if (pRaw.includes('mega-z') || /Z$/i.test(rawName)) suffix = 'Z';

        aliases.add(`メガ${baseName}${suffix}`);
        aliases.add(`${baseName}メガ${suffix}`);
        aliases.add(`${baseName}(メガシンカ)${suffix}`);
        aliases.add(`${baseName} (メガシンカ)${suffix}`);
        aliases.add(`${baseName}(メガ)${suffix}`);
        aliases.add(`${baseName} (メガ)${suffix}`);

        if (suffix) {
            aliases.add(`${baseName}${suffix}`);
            aliases.add(`${baseName} ${suffix}`);
            aliases.add(`メガシンカ${baseName}${suffix}`);
            aliases.add(`${baseName}(メガ${suffix})`);
            aliases.add(`${baseName} (メガ${suffix})`);
            aliases.add(`${baseName}(メガシンカ${suffix})`);
            aliases.add(`${baseName} (メガシンカ${suffix})`);
            aliases.add(`メガ${baseName}(${suffix})`);
            aliases.add(`メガ${baseName} (${suffix})`);

            if (suffix === 'X') {
                aliases.add(`メガ${baseName}エックス`);
                aliases.add(`メガ${baseName}えっくす`);
                aliases.add(`${baseName}エックス`);
                aliases.add(`${baseName}えっくす`);
            } else if (suffix === 'Y') {
                aliases.add(`メガ${baseName}ワイ`);
                aliases.add(`メガ${baseName}わい`);
                aliases.add(`${baseName}ワイ`);
                aliases.add(`${baseName}わい`);
            } else if (suffix === 'Z') {
                aliases.add(`メガ${baseName}ゼット`);
                aliases.add(`メガ${baseName}ぜっと`);
                aliases.add(`${baseName}ゼット`);
                aliases.add(`${baseName}ぜっと`);
            }
        }

        // メガメガニウム専用エイリアス強化
        if (baseName === 'メガニウム') {
            aliases.add('メガメガニウム');
            aliases.add('メガニウムメガ');
            aliases.add('メガニウム(メガシンカ)');
            aliases.add('メガニウム (メガシンカ)');
        }
        // メガゲッコウガ専用エイリアス強化
        if (baseName === 'ゲッコウガ') {
            aliases.add('メガゲッコウガ');
            aliases.add('ゲッコウガメガ');
            aliases.add('ゲッコウガ(メガ)');
            aliases.add('ゲッコウガ (メガ)');
            aliases.add('ゲッコウガ(メガシンカ)');
            aliases.add('ゲッコウガ (メガシンカ)');
        }
        // メガシンカZ専用エイリアス強化（メガ○○Z、○○メガZ、メガ進化Z、メガシンカZなど）
        if (suffix === 'Z' || p.formLabel === 'メガシンカZ') {
            aliases.add(`メガ${baseName}Z`);
            aliases.add(`メガ${baseName} Z`);
            aliases.add(`メガ${baseName}・Z`);
            aliases.add(`メガ${baseName}ゼット`);
            aliases.add(`メガシンカZ`);
            aliases.add(`メガ進化Z`);
            aliases.add(`${baseName}メガZ`);
            aliases.add(`${baseName} メガZ`);
        }
        // ジジーロン（メガジジーロン）専用エイリアス強化
        if (baseName === 'ジジーロン') {
            aliases.add('メガジジーロン');
            aliases.add('ジジーロンメガ');
            aliases.add('ジジーロン(メガシンカ)');
            aliases.add('ジジーロン (メガシンカ)');
        }
        // タイレーツ（メガタイレーツ）専用エイリアス強化
        if (baseName === 'タイレーツ') {
            aliases.add('メガタイレーツ');
            aliases.add('タイレーツメガ');
            aliases.add('タイレーツ(メガシンカ)');
            aliases.add('タイレーツ (メガシンカ)');
        }
        // セグレイブ（メガセグレイブ）専用エイリアス強化
        if (baseName === 'セグレイブ') {
            aliases.add('メガセグレイブ');
            aliases.add('セグレイブメガ');
            aliases.add('セグレイブ(メガシンカ)');
            aliases.add('セグレイブ (メガシンカ)');
        }
    }

    // サトシゲッコウガ（きずなへんげ・特殊フォルム）
    if (pRaw.includes('greninja-ash') || p.id === 10117) {
        aliases.add('サトシゲッコウガ');
        aliases.add('ゲッコウガ(サトシゲッコウガ)');
        aliases.add('ゲッコウガ (サトシゲッコウガ)');
    }

    // ゲンシカイキ
    if (pRaw.includes('primal')) {
        aliases.add(`ゲンシ${baseName}`);
        aliases.add(`${baseName}ゲンシ`);
    }

    // オリジン・れいじゅう
    if (pRaw.includes('origin')) {
        aliases.add(`オリジン${baseName}`);
    }
    if (pRaw.includes('therian')) {
        aliases.add(`れいじゅう${baseName}`);
        aliases.add(`霊獣${baseName}`);
    }

    // rawName (PokeAPI英語名)
    if (p.rawName) {
        aliases.add(p.rawName);
    }

    return Array.from(aliases);
}

function normalizePokemonQuery(str) {
    if (!str) return '';
    return str
        .replace(/[\uff01-\uff5e]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xfee0)) // 全角英数・記号を半角化 (Ｘ/Ｙ/Ｚ対応)
        .toLowerCase()
        .replace(/[\s\u3000\-_・]/g, '') // 空白・ハイフン・中黒・アンダースコアを除去
        .replace(/[（\(\)）]/g, '');     // 括弧を除去
}

function isUnifiedSameStatsSpecies(p) {
    if (!p) return false;
    const raw = String(p.rawName || '').toLowerCase();
    return p.baseId === 741 || raw.startsWith('oricorio');
}

function getUnifiedSpeciesRepresentative(list, fallback) {
    if (!Array.isArray(list) || list.length === 0) return fallback;
    return list.find(item => item.id === item.baseId) || list[0] || fallback;
}

function resolveQuizSubmission(rawVal) {
    if (!rawVal) return { mode: 'not_found' };
    const cleanRaw = rawVal.trim();
    if (!cleanRaw) return { mode: 'not_found' };

    const norm = normalizePokemonQuery(cleanRaw);
    const normKata = toKatakana(norm);
    const normHira = toHiragana(norm);
    const canPrefix = normKata.length >= 2;

    const exactSpecificMatches = [];
    const exactGeneralMatches = [];
    const prefixMatches = [];

    for (let i = 0; i < pokemonList.length; i++) {
        const p = pokemonList[i];
        const sc = ensureSearchCache(p);

        let hitSpecific = false;
        for (let j = 0; j < sc.specificAliasesNorm.length; j++) {
            if (sc.specificAliasesNorm[j] === norm || sc.specificAliasesKata[j] === normKata || sc.specificAliasesHira[j] === normHira) {
                hitSpecific = true;
                break;
            }
        }
        if (hitSpecific) {
            exactSpecificMatches.push(p);
            continue;
        }

        let hitGeneral = false;
        let hitPrefix = false;
        for (let j = 0; j < sc.aliasesNorm.length; j++) {
            const an = sc.aliasesNorm[j];
            const ak = sc.aliasesKata[j];
            const ah = sc.aliasesHira[j];
            if (an === norm || ak === normKata || ah === normHira) {
                hitGeneral = true;
                break;
            }
            if (canPrefix && !hitPrefix && (an.startsWith(norm) || ak.startsWith(normKata) || ah.startsWith(normHira))) {
                hitPrefix = true;
            }
        }
        if (hitGeneral) exactGeneralMatches.push(p);
        else if (hitPrefix) prefixMatches.push(p);
    }

    // 1. 特定フォルム固有名に1件だけ完全一致した場合 (例: メガリザードンX, メガリザードンY, リザードンX, リザードンY等)
    if (exactSpecificMatches.length === 1) {
        const p = exactSpecificMatches[0];
        if (isUnifiedSameStatsSpecies(p)) {
            return { mode: 'exact', pokemon: p, norm };
        }
        const { forms } = findFormsAndSameStats(p);
        if (p.formType === 'normal' && forms.length > 1) {
            return { mode: 'ambiguous_normal', pokemon: p, forms, norm };
        }
        return { mode: 'exact', pokemon: p, norm };
    }

    // 2. 前方一致・複数候補 (例: メガリザードン -> XとY、メガミュウツー -> XとY、メガライチュウ -> XとY)
    const candidates = exactSpecificMatches.length > 1
        ? exactSpecificMatches
        : (exactGeneralMatches.length > 0 ? exactGeneralMatches : prefixMatches);

    if (candidates.length === 0) {
        return { mode: 'not_found' };
    }

    if (candidates.length > 1 && candidates.every(isUnifiedSameStatsSpecies)) {
        const rep = getUnifiedSpeciesRepresentative(candidates, candidates[0]);
        return { mode: 'exact', pokemon: rep, norm };
    }

    if (candidates.length === 1) {
        const single = candidates[0];
        if (isUnifiedSameStatsSpecies(single)) {
            return { mode: 'exact', pokemon: single, norm };
        }
        const { forms } = findFormsAndSameStats(single);
        if (single.formType === 'normal' && forms.length > 1) {
            return { mode: 'ambiguous_normal', pokemon: single, forms, norm };
        }
        return { mode: 'exact', pokemon: single, norm };
    }

    const first = candidates[0];
    const { forms } = findFormsAndSameStats(first);
    const formIdSet = new Set(forms.map(f => f.id));
    const allInSameForms = candidates.every(c => formIdSet.has(c.id));
    const isMegaPrefixedQuery = normKata.startsWith('メガ');

    return {
        mode: 'ambiguous_form',
        pokemon: first,
        forms: (allInSameForms && !isMegaPrefixedQuery) ? forms : candidates,
        norm
    };
}

function findPokemonByQuery(rawVal) {
    const resolved = resolveQuizSubmission(rawVal);
    return resolved.pokemon || null;
}

// 別の姿（フォルム違い・メガ・合体・リージョン）および種族値同一ポケモンの抽出
function findFormsAndSameStats(target) {
    if (!target) return { forms: [], sameStats: [] };

    const formsMap = new Map();
    const targetBaseName = cleanBaseSpeciesName(target._baseSpeciesName || target.name);

    // 1. 同一 baseId または 同一 baseName を持つすべてのポケモン（通常、メガ、リージョン、各種フォルム）
    pokemonList.forEach(p => {
        const pBaseName = cleanBaseSpeciesName(p._baseSpeciesName || p.name);
        const isSameBaseId = Boolean(target.baseId && p.baseId && p.baseId === target.baseId);
        const isSameBaseName = Boolean(targetBaseName && pBaseName && pBaseName === targetBaseName);

        if (isSameBaseId || isSameBaseName) {
            formsMap.set(p.id, p);
        }
    });

    // 2. 特殊関連合体フォルム（レイスポス ⇔ バドレックス など）
    const targetRaw = (target.rawName || '').toLowerCase();
    const targetName = target.name || '';
    SPECIAL_RELATED_FORM_GROUPS.forEach(group => {
        const isMatched = group.rawKeys.some(k => targetRaw.includes(k)) ||
            group.keywords.some(k => targetName.includes(k));
        if (isMatched) {
            pokemonList.forEach(p => {
                const pRaw = (p.rawName || '').toLowerCase();
                const pName = p.name || '';
                if (group.rawKeys.some(k => pRaw.includes(k)) || group.keywords.some(k => pName.includes(k))) {
                    formsMap.set(p.id, p);
                }
            });
        }
    });

    // 別の姿一覧（自身も含め、ユーザーが任意に選択可能にする）
    const allForms = Array.from(formsMap.values());

    // 3. 全6種族値が完全一致するポケモン（同値）
    const sameStats = pokemonList.filter(p => {
        if (formsMap.has(p.id)) return false;
        return (
            p.hp === target.hp &&
            p.atk === target.atk &&
            p.def === target.def &&
            p.spa === target.spa &&
            p.spd === target.spd &&
            p.spe === target.spe
        );
    });

    return {
        forms: allForms,
        sameStats: sameStats
    };
}

let quizInputDebounceTimer = null;

function handleQuizInputSuggestion() {
    clearTimeout(quizInputDebounceTimer);
    quizInputDebounceTimer = setTimeout(() => {
        const input = document.getElementById('quiz-guess-input');
        if (!input) return;
        const rawVal = (input.value || '').trim();
        if (!rawVal) {
            closeQuizFormSelectionPanel();
            return;
        }

        const resolved = resolveQuizSubmission(rawVal);
        if (resolved.mode === 'not_found') {
            closeQuizFormSelectionPanel();
            return;
        }

        if (isUnifiedSameStatsSpecies(resolved.pokemon)) {
            closeQuizFormSelectionPanel();
            return;
        }

        if (resolved.mode === 'ambiguous_form' && resolved.forms && resolved.forms.length > 1) {
            renderQuizFormSelectionPanel(resolved.pokemon, resolved.forms, 'auto', resolved.norm);
            return;
        }

        const { forms } = findFormsAndSameStats(resolved.pokemon);
        // 別の姿（メガシンカX・Yやリージョンフォームなど）が2つ以上ある場合はパネルを表示
        if (forms.length > 1) {
            renderQuizFormSelectionPanel(resolved.pokemon, forms, 'auto', resolved.norm);
            return;
        }
        closeQuizFormSelectionPanel();
    }, 200);
}

function closeQuizFormSelectionPanel() {
    const panel = document.getElementById('quiz-form-selection-panel');
    if (panel) {
        panel.classList.add('hidden');
        panel.innerHTML = '';
        delete panel.dataset.openReason;
        delete panel.dataset.submitQuery;
    }
}

function renderQuizFormSelectionPanel(matched, forms, openReason = 'auto', submitQuery = '') {
    const panel = document.getElementById('quiz-form-selection-panel');
    if (!panel) return;

    panel.classList.remove('hidden');
    panel.dataset.openReason = openReason;
    panel.dataset.submitQuery = submitQuery || '';

    const titleBaseName = cleanBaseSpeciesName(matched._baseSpeciesName || matched.name) || matched.name;

    function renderPokemonCard(p) {
        const badge = getFormBadgeHtml(p);
        const isGuessed = quizGuessedList.some(g => g.id === p.id);
        const disabledClass = isGuessed ? 'opacity-50 cursor-not-allowed bg-slate-100' : 'bg-white hover:bg-rose-50/80 hover:border-rose-300 cursor-pointer hover:shadow-xs active:scale-98';
        const displayId = (p.baseId || p.id).toString().padStart(4, '0');

        const typesHtml = (p.types || []).map(t => {
            const col = typeColors[t] || { bg: 'bg-slate-500', text: 'text-white' };
            return `<span class="px-1.5 py-0.5 rounded-md text-[9px] font-bold ${col.bg} ${col.text}">${t}</span>`;
        }).join('');

        return `
            <button type="button" 
                ${isGuessed ? 'disabled' : `onclick="selectQuizPokemonToSubmit(${p.id})"`}
                class="p-2.5 rounded-2xl border border-slate-200 ${disabledClass} transition-all flex items-center justify-between gap-2.5 text-left w-full group">
                <div class="flex items-center gap-2.5 min-w-0">
                    <img src="${getPokemonImageUrl(p)}" class="w-11 h-11 object-contain drop-shadow-xs flex-shrink-0" onerror="handlePokemonImageError(this, ${p.id}, ${p.baseId || p.id})">
                    <div class="min-w-0 flex flex-col gap-1">
                        <div class="flex items-center gap-1.5 flex-wrap">
                            <span class="text-xs sm:text-sm font-black text-slate-900 group-hover:text-rose-600 truncate">${p.name}</span>
                            ${badge}
                        </div>
                        <div class="flex items-center gap-1.5 flex-wrap">
                            <span class="text-[10px] font-bold text-slate-400">#${displayId}</span>
                            ${typesHtml}
                        </div>
                    </div>
                </div>
                <div class="flex-shrink-0 text-slate-400 group-hover:text-rose-500 transition-colors">
                    ${isGuessed ? '<span class="text-[10px] text-slate-400 font-bold">回答済</span>' : '<i class="fa-solid fa-chevron-right text-xs"></i>'}
                </div>
            </button>
        `;
    }

    let formsHtml = '';
    if (forms.length > 0) {
        formsHtml = `
            <div class="flex flex-col gap-2">
                <div class="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5 px-1">
                    <i class="fa-solid fa-shapes text-rose-500"></i>
                    <span>別の姿・関連フォルム一覧 (タップして回答)</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    ${forms.map(p => renderPokemonCard(p)).join('')}
                </div>
            </div>
        `;
    }

    panel.innerHTML = `
        <div class="flex flex-col gap-3 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80">
            <div class="flex items-center justify-between text-xs font-bold text-slate-700 px-1">
                <span class="flex items-center gap-1.5 text-slate-900 font-black">
                    <i class="fa-solid fa-lightbulb text-amber-500"></i>
                    <span>「${titleBaseName}」のフォルム選択：</span>
                </span>
                <button type="button" onclick="closeQuizFormSelectionPanel()" class="text-slate-400 hover:text-slate-600 text-xs px-1 cursor-pointer">
                    <i class="fa-solid fa-xmark"></i> 閉じる
                </button>
            </div>
            ${formsHtml}
        </div>
    `;
}

function selectQuizPokemonToSubmit(pokemonId) {
    unlockAudioPlayback();
    const found = pokemonList.find(p => p.id === pokemonId);
    if (!found) return;
    closeQuizFormSelectionPanel();
    const input = document.getElementById('quiz-guess-input');
    if (input) input.value = '';
    processQuizAnswer(found);
}

function processQuizAnswer(found) {
    const errBox = document.getElementById('quiz-input-error');
    const errText = document.getElementById('quiz-input-error-text');
    if (errBox) errBox.classList.add('hidden');

    const target = _secretQuizTarget || _revealedQuizTarget;
    if (!target) return;

    if (quizGuessedList.some(g => g.id === found.id)) {
        if (errText) errText.textContent = `「${found.name}」はすでに回答済みです。`;
        if (errBox) errBox.classList.remove('hidden');
        return;
    }

    // 1. 完全一致（同ポケモン・フォルム、またはオドリドリ等の同種族値統一種）
    const isExactMatch = (found.id === target.id) ||
        (found.baseId === target.baseId && found.name === target.name) ||
        (isUnifiedSameStatsSpecies(found) && isUnifiedSameStatsSpecies(target));

    // 2. 種族値完全一致判定（6ステータスが全て同値）
    // リザードンとバクフーン、コラッタとアローラコラッタ、ロコンとアローラロコンなど、
    // 種族値（メロディ）が完全に同一のポケモンであればどちらを答えても正解
    // ※ メガシンカと通常は種族値が異なるため明確に区別されます
    const isSameStats = (
        found.hp === target.hp &&
        found.atk === target.atk &&
        found.def === target.def &&
        found.spa === target.spa &&
        found.spd === target.spd &&
        found.spe === target.spe
    );

    if (isExactMatch || isSameStats) {
        finishQuiz(true, found, isSameStats && !isExactMatch);
        return;
    }

    quizRemainingAttempts--;
    quizGuessedList.unshift(found);

    if (quizRemainingAttempts <= 0) {
        playQuizDecisionSound();
        renderQuizHearts();
        prependQuizHistoryItem(found);
        updateQuizCryHintState();
        finishQuiz(false);
        return;
    }

    // 音の遅延とズレをゼロにするため、DOM更新より先に同一WebAudioクロックで両音をスケジュール
    resetStatMelodyState();
    const ctx = getSharedAudioContext();
    const decisionState = _soundEffectStates.decision;
    const syncStartTime = (ctx && ctx.state === 'running' && decisionState && decisionState.buffer)
        ? (ctx.currentTime + 0.012)
        : null;
    playQuizDecisionSound(null, syncStartTime);
    playStatMelody(found, syncStartTime);

    const updateWrongUi = () => {
        renderQuizHearts();
        prependQuizHistoryItem(found);
        updateQuizCryHintState();
        triggerQuizWave(2.4);
        if (isChampionsQuizActive()) {
            if (quizGuessedList.length === QUIZ_CHAMPIONS_ITEM_HINT_WRONG) {
                showSecurityToast('🎒 5問ミスにより「今シーズン使用率1位の持ち物ヒント」が解放されました！');
            } else if (quizGuessedList.length === QUIZ_CHAMPIONS_CRY_HINT_WRONG) {
                showSecurityToast('🔊 9問ミスにより「正解の鳴き声ヒント」が解放されました！');
            }
        } else if (quizGuessedList.length === QUIZ_DEFAULT_CRY_HINT_WRONG) {
            showSecurityToast('💡 5問ミスにより「正解の鳴き声ヒント」が解放されました！');
        }
    };
    if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(updateWrongUi);
    } else {
        updateWrongUi();
    }
}

function handleQuizSubmit(e) {
    e.preventDefault();
    unlockAudioPlayback();
    const input = document.getElementById('quiz-guess-input');
    const errBox = document.getElementById('quiz-input-error');
    const errText = document.getElementById('quiz-input-error-text');
    const rawVal = (input.value || '').trim();
    if (!rawVal) return;

    const resolved = resolveQuizSubmission(rawVal);

    if (resolved.mode === 'not_found') {
        if (errText) errText.textContent = `「${rawVal}」というポケモンは見つかりませんでした。正式名を入力してください。`;
        if (errBox) errBox.classList.remove('hidden');
        return;
    }

    const panel = document.getElementById('quiz-form-selection-panel');

    // メガリザードン（XとYのどちらか未指定）等の複数メガ候補に一致する曖昧入力は絶対に1つに自動確定しない
    if (resolved.mode === 'ambiguous_form') {
        renderQuizFormSelectionPanel(resolved.pokemon, resolved.forms, 'submit', resolved.norm);
        if (errText) errText.textContent = `「${rawVal}」には複数の姿（X・Yなど）があります。下のパネルから選ぶか、X・Y等を付けて入力してください。`;
        if (errBox) errBox.classList.remove('hidden');
        return;
    }

    // 通常種名（例: リザードン）で送信した場合：自動サジェスト表示中または未表示の1回目はフォルムパネル案内
    if (resolved.mode === 'ambiguous_normal') {
        const isConfirmedSubmit = panel && !panel.classList.contains('hidden')
            && panel.dataset.openReason === 'submit'
            && panel.dataset.submitQuery === resolved.norm;
        if (!isConfirmedSubmit) {
            renderQuizFormSelectionPanel(resolved.pokemon, resolved.forms, 'submit', resolved.norm);
            if (errText) errText.textContent = `「${resolved.pokemon.name}」には別の姿があります。下のパネルから選ぶか、通常の「${resolved.pokemon.name}」ならもう一度回答を押してください。`;
            if (errBox) errBox.classList.remove('hidden');
            return;
        }
    }

    closeQuizFormSelectionPanel();
    input.value = '';
    processQuizAnswer(resolved.pokemon);
}

const QUIZ_SHOW_TOTAL_DIFF_KEY = 'poketone_quiz_show_total_diff_v1';
let quizShowTotalDiff = true;

function initQuizTotalDiffSetting() {
    try {
        const stored = localStorage.getItem(QUIZ_SHOW_TOTAL_DIFF_KEY);
        if (stored === 'false') {
            quizShowTotalDiff = false;
        } else if (stored === 'true') {
            quizShowTotalDiff = true;
        }
    } catch (e) { }
    syncQuizTotalDiffToggleUi();
}

function toggleQuizTotalDiff() {
    if (quizIsPlaying) {
        return;
    }
    quizShowTotalDiff = !quizShowTotalDiff;
    try {
        localStorage.setItem(QUIZ_SHOW_TOTAL_DIFF_KEY, quizShowTotalDiff ? 'true' : 'false');
    } catch (e) { }
    syncQuizTotalDiffToggleUi();
    if (typeof renderQuizHistory === 'function') {
        renderQuizHistory();
    }
}

function syncQuizTotalDiffToggleUi() {
    const isOn = Boolean(quizShowTotalDiff);
    const setupBtn = document.getElementById('quiz-setting-total-diff-btn');
    const setupIcon = document.getElementById('quiz-setting-total-diff-icon');
    const setupLabel = document.getElementById('quiz-setting-total-diff-label');
    if (setupBtn) {
        setupBtn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
        setupBtn.className = isOn
            ? 'px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer flex-shrink-0 bg-emerald-50 text-emerald-700 border border-emerald-200'
            : 'px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer flex-shrink-0 bg-slate-100 text-slate-600 border border-slate-300';
    }
    if (setupIcon) {
        setupIcon.className = isOn ? 'fa-solid fa-toggle-on text-sm' : 'fa-solid fa-toggle-off text-sm';
    }
    if (setupLabel) {
        setupLabel.textContent = isOn ? 'ON' : 'OFF';
    }

    const playBadge = document.getElementById('quiz-playing-total-diff-badge');
    const playIcon = document.getElementById('quiz-playing-total-diff-icon');
    const playLabel = document.getElementById('quiz-playing-total-diff-label');
    if (playBadge) {
        playBadge.className = isOn
            ? 'px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 select-none'
            : 'px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 bg-slate-100 text-slate-600 border border-slate-300 select-none';
    }
    if (playIcon) {
        playIcon.className = isOn ? 'fa-solid fa-eye text-[10px]' : 'fa-solid fa-eye-slash text-[10px]';
    }
    if (playLabel) {
        playLabel.textContent = isOn ? '合計差分: ON' : '合計差分: OFF';
    }
}

function buildQuizHistoryCardHtml(p, attemptNumber, targetTotal) {
    const displayId = (p.baseId || p.id).toString().padStart(4, '0');
    const badge = getFormBadgeHtml(p);
    let diffBadge = '';
    if (!quizShowTotalDiff) {
        diffBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">合計 ${p.total}</span>`;
    } else {
        const diffTotal = p.total - targetTotal;
        if (diffTotal > 0) {
            diffBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">合計 ${p.total} (正解より +${diffTotal})</span>`;
        } else if (diffTotal < 0) {
            diffBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200">合計 ${p.total} (正解より ${diffTotal})</span>`;
        } else {
            diffBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">合計 ${p.total} (正解と同値!)</span>`;
        }
    }

    return `
        <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col gap-3 hover:border-slate-300">
            <div class="flex justify-between items-center flex-wrap gap-2">
                <div class="flex items-center gap-3">
                    <span class="text-[10px] font-black tracking-wider text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                        #${attemptNumber} 不正解
                    </span>
                    <img src="${getPokemonImageUrl(p)}" width="40" height="40" loading="lazy" decoding="async" class="w-10 h-10 object-contain drop-shadow-sm" onerror="handlePokemonImageError(this, ${p.id}, ${p.baseId || p.id})">
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="text-xs text-slate-400 font-bold">#${displayId}</span>
                        <span class="text-sm font-black text-slate-900">${p.name}</span>
                        ${badge}
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    ${diffBadge}
                    <button type="button" onclick="playGuessedSound(${p.id})"
                        class="px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold shadow-xs border border-slate-200 flex items-center gap-1.5 cursor-pointer active:scale-98">
                        <i class="fa-solid fa-volume-high text-rose-500"></i>
                        <span>この音を聴く</span>
                    </button>
                </div>
            </div>

            <!-- Stat Comparison Grid -->
            <div class="grid grid-cols-6 gap-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center text-[10px]">
                <div>
                    <div class="text-slate-400 font-bold">HP</div>
                    <div class="text-slate-800 font-black text-xs">${p.hp}</div>
                </div>
                <div>
                    <div class="text-slate-400 font-bold">こうげき</div>
                    <div class="text-slate-800 font-black text-xs">${p.atk}</div>
                </div>
                <div>
                    <div class="text-slate-400 font-bold">ぼうぎょ</div>
                    <div class="text-slate-800 font-black text-xs">${p.def}</div>
                </div>
                <div>
                    <div class="text-slate-400 font-bold">とくこう</div>
                    <div class="text-slate-800 font-black text-xs">${p.spa}</div>
                </div>
                <div>
                    <div class="text-slate-400 font-bold">とくぼう</div>
                    <div class="text-slate-800 font-black text-xs">${p.spd}</div>
                </div>
                <div>
                    <div class="text-slate-400 font-bold">すばやさ</div>
                    <div class="text-slate-800 font-black text-xs">${p.spe}</div>
                </div>
            </div>
        </div>
    `;
}

function prependQuizHistoryItem(p) {
    const list = document.getElementById('quiz-history-list');
    const countEl = document.getElementById('quiz-history-count');
    if (countEl) countEl.textContent = `${quizGuessedList.length} / ${QUIZ_MAX_ATTEMPTS} 試行`;
    if (!list || !p) return;

    const emptyEl = document.getElementById('quiz-history-empty');
    if (emptyEl) emptyEl.remove();

    const target = _secretQuizTarget || _revealedQuizTarget;
    const targetTotal = target ? target.total : 0;
    list.insertAdjacentHTML('afterbegin', buildQuizHistoryCardHtml(p, quizGuessedList.length, targetTotal));
}

function renderQuizHistory() {
    const list = document.getElementById('quiz-history-list');
    const countEl = document.getElementById('quiz-history-count');
    if (countEl) countEl.textContent = `${quizGuessedList.length} / ${QUIZ_MAX_ATTEMPTS} 試行`;

    if (!list) return;

    if (quizGuessedList.length === 0) {
        list.innerHTML = `
            <div id="quiz-history-empty" class="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs shadow-xs">
                回答すると、そのポケモンの音とステータス値が表示され、正解との違いを聴き比べることができます。
            </div>
        `;
        return;
    }

    const target = _secretQuizTarget || _revealedQuizTarget;
    const targetTotal = target ? target.total : 0;

    list.innerHTML = quizGuessedList
        .map((p, idx) => buildQuizHistoryCardHtml(p, quizGuessedList.length - idx, targetTotal))
        .join('');
}

function playGuessedSound(id) {
    const p = pokemonList.find(item => item.id === id);
    if (p) {
        triggerQuizWave(2.4);
        playStatMelody(p);
    }
}

function confirmGiveUpQuiz() {
    const target = _secretQuizTarget || _revealedQuizTarget;
    if (!target) return;
    if (confirm('降参して正解のポケモンを確認しますか？')) {
        giveUpQuiz();
    }
}

function giveUpQuiz() {
    closeQuizFormSelectionPanel();
    finishQuiz(false, null, false, true);
}

function finishQuiz(isWin, answeredPokemon = null, isSameStatsVariant = false, isGaveUp = false) {
    quizIsPlaying = false; // クイズ終了
    _revealedQuizTarget = _secretQuizTarget;
    resetStatMelodyState();

    document.getElementById('quiz-playing-screen').classList.add('hidden');
    const resultScreen = document.getElementById('quiz-result-screen');
    resultScreen.classList.remove('hidden');

    const iconWrap = document.getElementById('quiz-result-icon-wrap');
    const title = document.getElementById('quiz-result-title');
    const desc = document.getElementById('quiz-result-desc');
    const card = document.getElementById('quiz-result-pokemon-card');

    const p = _revealedQuizTarget || _secretQuizTarget;
    if (!p) return;

    const badge = getFormBadgeHtml(p);
    const displayId = (p.baseId || p.id).toString().padStart(4, '0');

    let attemptsUsed = 0;

    if (isWin) {
        iconWrap.className = 'w-24 h-24 rounded-3xl mx-auto flex items-center justify-center text-4xl shadow-md bg-emerald-50 text-emerald-600 border border-emerald-200 animate-bounce';
        iconWrap.innerHTML = '<i class="fa-solid fa-crown text-amber-500"></i>';
        title.className = 'text-2xl sm:text-3xl font-black text-slate-900';
        title.textContent = '正解！';
        attemptsUsed = QUIZ_MAX_ATTEMPTS - quizRemainingAttempts + 1;

        if (isSameStatsVariant && answeredPokemon && answeredPokemon.name !== p.name) {
            desc.textContent = `${attemptsUsed}回目の回答で見事正解しました！（「${answeredPokemon.name}」と「${p.name}」は種族値が同じです）`;
        } else {
            desc.textContent = `${attemptsUsed}回目の回答で見事正解しました！`;
        }
    } else if (isGaveUp) {
        iconWrap.className = 'w-24 h-24 rounded-3xl mx-auto flex items-center justify-center text-4xl shadow-md bg-slate-100 text-slate-600 border border-slate-300';
        iconWrap.innerHTML = '<i class="fa-solid fa-flag text-slate-500"></i>';
        title.className = 'text-2xl sm:text-3xl font-black text-slate-900';
        title.textContent = '降参しました';
        desc.textContent = '正解はこちらのポケモンでした：';
    } else {
        iconWrap.className = 'w-24 h-24 rounded-3xl mx-auto flex items-center justify-center text-4xl shadow-md bg-rose-50 text-rose-600 border border-rose-200';
        iconWrap.innerHTML = '<i class="fa-solid fa-skull"></i>';
        title.className = 'text-2xl sm:text-3xl font-black text-slate-900';
        title.textContent = 'GAME OVER...';
        desc.textContent = '10回以内に正解できませんでした。正解はこちらのポケモンでした：';
    }

    card.innerHTML = `
        <div class="relative mx-auto sm:mx-0 flex-shrink-0">
            <div class="w-32 h-32 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200/90 flex items-center justify-center border border-slate-300/80 p-2 shadow-inner">
                <img src="${getPokemonImageUrl(p)}" alt="${p.name}" class="w-28 h-28 object-contain drop-shadow" onerror="handlePokemonImageError(this, ${p.id}, ${p.baseId || p.id})">
            </div>
        </div>
        <div class="flex flex-col gap-2 flex-grow w-full">
            <div class="flex items-center gap-2">
                <span class="text-xs font-black text-slate-400">#${displayId}</span>
                ${badge}
            </div>
            <h4 class="text-xl sm:text-2xl font-black text-slate-900">${p.name}</h4>
            <div class="flex gap-1.5 flex-wrap">
                ${p.types.map(t => {
        const col = typeColors[t] || { bg: 'bg-slate-500', text: 'text-white' };
        return `<span class="px-2.5 py-0.5 rounded-md text-xs font-bold ${col.bg} ${col.text}">${t}</span>`;
    }).join('')}
            </div>
            <div class="bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs mt-1">
                <div class="flex justify-between items-center pb-1 border-b border-slate-200 text-slate-500">
                    <span>種族値総合計</span>
                    <strong class="text-rose-600 font-black text-base">${p.total}</strong>
                </div>
                <div class="grid grid-cols-6 gap-1 pt-2 text-center text-[10px]">
                    <div><span class="text-slate-400 block">H</span><strong class="text-slate-800 font-bold">${p.hp}</strong></div>
                    <div><span class="text-slate-400 block">A</span><strong class="text-slate-800 font-bold">${p.atk}</strong></div>
                    <div><span class="text-slate-400 block">B</span><strong class="text-slate-800 font-bold">${p.def}</strong></div>
                    <div><span class="text-slate-400 block">C</span><strong class="text-slate-800 font-bold">${p.spa}</strong></div>
                    <div><span class="text-slate-400 block">D</span><strong class="text-slate-800 font-bold">${p.spd}</strong></div>
                    <div><span class="text-slate-400 block">S</span><strong class="text-slate-800 font-bold">${p.spe}</strong></div>
                </div>
            </div>
            <div class="flex flex-wrap gap-2.5 mt-2">
                <button type="button" onclick="playStatMelody(_revealedQuizTarget || _secretQuizTarget)"
                    class="px-4 py-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 cursor-pointer">
                    <i class="fa-solid fa-music"></i>
                    <span>メロディをもう一度聴く</span>
                </button>
                <button type="button" onclick="playPokemonCrySafe(_revealedQuizTarget || _secretQuizTarget, true)"
                    class="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 cursor-pointer">
                    <i class="fa-solid fa-volume-high"></i>
                    <span>鳴き声を聴く</span>
                </button>
            </div>
        </div>
    `;

    if (isWin) {
        renderQuizShareSection(p, attemptsUsed);
        // 正解時は answer.mp3 のみ再生し、正解ポケモンの種族値メロディは自動再生しない
        playQuizAnswerSound();
    } else {
        hideQuizShareSection();
        setTimeout(() => {
            if (!quizIsPlaying && !resultScreen.classList.contains('hidden')) {
                resetStatMelodyState();
                triggerQuizWave(2.6);
                playStatMelody(p);
            }
        }, 400);
    }
}

// ================= SNSシェア機能 (正解時のみ・ネタバレなし画像生成＆シェア) =================
let _latestQuizShareBlob = null;
let _latestQuizShareFile = null;
let _latestQuizSharePayload = null;
let _latestQuizShareDataUrl = '';
let _latestQuizShareCaption = '';
let _quizShareCopyTimer = null;

function getQuizShareModeLabel(difficulty, genSet) {
    const allGens = getAvailableGenerations();
    let genLabel = '全世代';
    if (genSet && genSet.size > 0 && !(allGens.length > 0 && allGens.every(g => genSet.has(g)))) {
        if (genSet.size === 1) {
            const g = Array.from(genSet)[0];
            const info = GENERATION_CONFIG[g];
            genLabel = info ? `${info.name}(${info.region})` : `第${g}世代`;
        } else if (genSet.size <= 3) {
            const sorted = Array.from(genSet).sort((a, b) => a - b);
            genLabel = `第${sorted.join('・')}世代`;
        } else {
            genLabel = `${genSet.size}世代ミックス`;
        }
    }
    const diffLabel = (difficulty === 'normal') ? '★ノーマル' : '🔥ハード';
    return `${genLabel} ${diffLabel}`;
}

const POKETONE_PUBLIC_URL = 'https://sakumasikigod.github.io/Poketone/';

function getPublicShareUrl() {
    try {
        const { protocol, hostname, origin, pathname } = window.location;
        const isHttp = (protocol === 'http:' || protocol === 'https:');
        const isLocal = !hostname || hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
        if (isHttp && !isLocal && hostname !== 'sakumasikigod.github.io') {
            return `${origin}${pathname}`;
        }
    } catch (e) { /* ignore */ }
    return POKETONE_PUBLIC_URL;
}

function buildQuizShareRows(targetPokemon) {
    const statKeys = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
    const historyInOrder = [...quizGuessedList].reverse();
    const rows = historyInOrder.map(guess => {
        const statuses = statKeys.map(key => {
            const diff = Math.abs((guess[key] || 0) - (targetPokemon[key] || 0));
            if (diff === 0) return 'exact';
            if (diff <= 15) return 'close';
            return 'miss';
        });
        const totalHint = guess.total < targetPokemon.total
            ? 'higher'
            : (guess.total > targetPokemon.total ? 'lower' : 'same');
        return { statuses, totalHint, isWinRow: false };
    });
    rows.push({
        statuses: ['exact', 'exact', 'exact', 'exact', 'exact', 'exact'],
        totalHint: 'win',
        isWinRow: true
    });
    return rows;
}

function buildQuizShareCaption(attemptsUsed) {
    const modeLabel = getQuizShareModeLabel(quizSelectedDifficulty, quizSelectedGens);
    const attemptText = attemptsUsed === 1
        ? `1/${QUIZ_MAX_ATTEMPTS}回で一発正解しました！`
        : `${attemptsUsed}/${QUIZ_MAX_ATTEMPTS}回で正解しました！`;
    return [
        `Pokétoneで「${modeLabel}」を${attemptText} 🎵`,
        '#Pokétone #ポケモン種族値音あてクイズ',
        getPublicShareUrl()
    ].join('\n');
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

function fillRoundedRect(ctx, x, y, w, h, r, fillStyle, strokeStyle = null, lineWidth = 1) {
    drawRoundedRectPath(ctx, x, y, w, h, r);
    if (fillStyle) {
        ctx.fillStyle = fillStyle;
        ctx.fill();
    }
    if (strokeStyle) {
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }
}

function drawPokeballLogo(ctx, cx, cy, radius) {
    // 上半分 (赤)
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI, 0, false);
    ctx.closePath();
    ctx.fillStyle = '#ef4444';
    ctx.fill();

    // 下半分 (白)
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI, false);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // 外枠と中央線
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - radius, cy);
    ctx.lineTo(cx + radius, cy);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // 中央ボタン
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.stroke();
}

function generateQuizResultCanvas(targetPokemon, attemptsUsed) {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');
    const fontFamily = "'Inter', 'Noto Sans JP', 'Hiragino Sans', 'Yu Gothic UI', 'Meiryo', sans-serif";

    // 背景グラデーション
    const bgGrad = ctx.createLinearGradient(0, 0, 1200, 675);
    bgGrad.addColorStop(0, '#f1f5f9');
    bgGrad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1200, 675);

    // 淡い背景アクセント円
    ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
    ctx.beginPath();
    ctx.arc(140, 120, 220, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(239, 68, 68, 0.06)';
    ctx.beginPath();
    ctx.arc(1080, 580, 240, 0, Math.PI * 2);
    ctx.fill();

    // メイン白カード
    fillRoundedRect(ctx, 28, 28, 1144, 619, 32, '#ffffff', '#cbd5e1', 1.5);

    // ヘッダー: ロゴ + タイトル
    drawPokeballLogo(ctx, 88, 84, 24);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = `900 32px ${fontFamily}`;
    ctx.fillText('Pokétone', 126, 84);

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(292, 68, 2, 32);

    ctx.fillStyle = '#64748b';
    ctx.font = `700 18px ${fontFamily}`;
    ctx.fillText('ポケモン種族値音あてクイズ', 310, 85);

    // ヘッダー右上: モードバッジ
    const modeLabel = getQuizShareModeLabel(quizSelectedDifficulty, quizSelectedGens);
    ctx.font = `800 18px ${fontFamily}`;
    const modeWidth = Math.ceil(ctx.measureText(modeLabel).width) + 38;
    const modeX = 1136 - modeWidth;
    fillRoundedRect(ctx, modeX, 62, modeWidth, 44, 22, '#f8fafc', '#cbd5e1', 1.5);
    ctx.fillStyle = '#334155';
    ctx.textAlign = 'center';
    ctx.fillText(modeLabel, modeX + modeWidth / 2, 85);

    // ヘッダー区切り線
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(64, 134, 1072, 1.5);

    // === 左カラム: クリア結果 + 波形アート + 凡例 ===
    const clearBadgeText = attemptsUsed === 1 ? '★ ONE SHOT CLEAR!' : '✓ QUIZ CLEAR!';
    ctx.font = `900 16px ${fontFamily}`;
    const clearBadgeW = Math.ceil(ctx.measureText(clearBadgeText).width) + 34;
    fillRoundedRect(ctx, 64, 162, clearBadgeW, 38, 19, '#ecfdf5', '#a7f3d0', 1.5);
    ctx.fillStyle = '#047857';
    ctx.textAlign = 'center';
    ctx.fillText(clearBadgeText, 64 + clearBadgeW / 2, 182);

    // 回数ビッグ数字
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = `900 94px ${fontFamily}`;
    const numStr = String(attemptsUsed);
    ctx.fillText(numStr, 62, 266);
    const numW = ctx.measureText(numStr).width;

    ctx.fillStyle = '#64748b';
    ctx.font = `800 34px ${fontFamily}`;
    ctx.fillText(`/ ${QUIZ_MAX_ATTEMPTS}`, 62 + numW + 10, 282);

    ctx.fillStyle = '#059669';
    ctx.font = `900 24px ${fontFamily}`;
    ctx.fillText(attemptsUsed === 1 ? '1回目で見事一発正解！' : '回目の回答で見事正解！', 64, 326);

    // 音楽波形ビジュアライザボックス
    fillRoundedRect(ctx, 64, 356, 434, 102, 20, '#0f172a', '#1e293b', 1.5);
    ctx.fillStyle = '#94a3b8';
    ctx.font = `800 13px ${fontFamily}`;
    ctx.fillText('♪  BASE STAT MELODY', 84, 380);

    const waveHeights = [22, 42, 30, 56, 48, 26, 52, 38, 60, 34, 46, 24, 54, 40, 28, 50, 36, 44, 22, 32];
    const waveColors = ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#06b6d4', '#3b82f6'];
    waveHeights.forEach((h, i) => {
        const barX = 84 + i * 20;
        const barY = 444 - h;
        const col = waveColors[Math.floor((i / waveHeights.length) * waveColors.length)];
        fillRoundedRect(ctx, barX, barY, 11, h, 5, col);
    });

    // 凡例カード
    fillRoundedRect(ctx, 64, 474, 434, 92, 18, '#f8fafc', '#e2e8f0', 1.5);
    const legendItems = [
        { color: '#10b981', label: '完全一致', x: 84, y: 500 },
        { color: '#f59e0b', label: '±15以内', x: 214, y: 500 },
        { color: '#cbd5e1', label: 'それ以外', x: 344, y: 500 }
    ];
    legendItems.forEach(item => {
        fillRoundedRect(ctx, item.x, item.y - 9, 18, 18, 5, item.color);
        ctx.fillStyle = '#475569';
        ctx.font = `700 14px ${fontFamily}`;
        ctx.fillText(item.label, item.x + 26, item.y + 1);
    });

    ctx.font = `700 13px ${fontFamily}`;
    ctx.fillStyle = '#0369a1';
    ctx.fillText('▲ 正解の合計はもっと高い', 84, 540);
    ctx.fillStyle = '#be123c';
    ctx.fillText('▼ 正解の合計はもっと低い', 274, 540);

    // === 右カラム: 推測ステップ・カラーブロックグリッド ===
    const panelX = 532;
    const panelY = 158;
    const panelW = 604;
    const panelH = 408;
    fillRoundedRect(ctx, panelX, panelY, panelW, panelH, 24, '#f8fafc', '#e2e8f0', 1.5);

    ctx.fillStyle = '#475569';
    ctx.font = `800 15px ${fontFamily}`;
    ctx.textAlign = 'left';
    ctx.fillText('推測ステップ', panelX + 20, panelY + 28);

    const tileW = 54;
    const tileGap = 10;
    const gridStartX = panelX + 72;
    const statLabels = ['H', 'A', 'B', 'C', 'D', 'S'];
    ctx.fillStyle = '#64748b';
    ctx.font = `900 14px ${fontFamily}`;
    ctx.textAlign = 'center';
    statLabels.forEach((lbl, colIdx) => {
        const cx = gridStartX + colIdx * (tileW + tileGap) + tileW / 2;
        ctx.fillText(lbl, cx, panelY + 28);
    });

    const rows = buildQuizShareRows(targetPokemon);
    const n = rows.length;
    const availH = 336;
    const rowGap = n <= 6 ? 10 : 6;
    const rowH = Math.min(44, Math.floor((availH - rowGap * (n - 1)) / n));
    const totalRowsH = rowH * n + rowGap * (n - 1);
    const startY = panelY + 54 + Math.floor((availH - totalRowsH) / 2);
    const tileH = Math.min(rowH - 4, 38);

    rows.forEach((row, idx) => {
        const ry = startY + idx * (rowH + rowGap);
        if (row.isWinRow) {
            fillRoundedRect(ctx, panelX + 12, ry - 2, panelW - 24, rowH + 4, 12, '#ecfdf5', '#6ee7b7', 1.5);
        }

        // 行番号
        ctx.textAlign = 'center';
        ctx.fillStyle = row.isWinRow ? '#047857' : '#64748b';
        ctx.font = `900 ${rowH >= 36 ? 15 : 13}px ${fontFamily}`;
        ctx.fillText(`#${idx + 1}`, panelX + 42, ry + rowH / 2 + 1);

        // 6タイルの色
        const tileY = ry + Math.floor((rowH - tileH) / 2);
        row.statuses.forEach((st, colIdx) => {
            const tx = gridStartX + colIdx * (tileW + tileGap);
            const fill = st === 'exact' ? '#10b981' : (st === 'close' ? '#f59e0b' : '#cbd5e1');
            fillRoundedRect(ctx, tx, tileY, tileW, tileH, 9, fill);
        });

        // 合計種族値ヒント / 正解バッジ
        const badgeX = gridStartX + 6 * tileW + 5 * tileGap + 14;
        const badgeW = 124;
        const badgeH = Math.min(tileH, 32);
        const badgeY = ry + Math.floor((rowH - badgeH) / 2);

        let bBg = '#e0f2fe';
        let bTxt = '#0369a1';
        let bLabel = '▲ もっと高';
        if (row.totalHint === 'win') {
            bBg = '#10b981';
            bTxt = '#ffffff';
            bLabel = '★ 正解!';
        } else if (row.totalHint === 'lower') {
            bBg = '#ffe4e6';
            bTxt = '#be123c';
            bLabel = '▼ もっと低';
        } else if (row.totalHint === 'same') {
            bBg = '#d1fae5';
            bTxt = '#047857';
            bLabel = '● 合計一致';
        }
        fillRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, Math.floor(badgeH / 2), bBg);
        ctx.fillStyle = bTxt;
        ctx.font = `900 ${rowH >= 36 ? 13 : 11}px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.fillText(bLabel, badgeX + badgeW / 2, badgeY + badgeH / 2 + 1);
    });

    // フッター帯
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(64, 584, 1072, 1.5);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#475569';
    ctx.font = `800 17px ${fontFamily}`;
    ctx.fillText('#Pokétone   #ポケモン種族値音あてクイズ', 64, 616);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#64748b';
    ctx.font = `700 16px ${fontFamily}`;
    ctx.fillText(getPublicShareUrl(), 1136, 616);

    return canvas;
}

function setQuizShareStatus(message) {
    const statusEl = document.getElementById('quiz-share-status');
    if (!statusEl) return;
    if (!message) {
        statusEl.textContent = '';
        statusEl.classList.add('hidden');
        return;
    }
    statusEl.textContent = message;
    statusEl.classList.remove('hidden');
}

function resetQuizCopyButtonState() {
    if (_quizShareCopyTimer) {
        clearTimeout(_quizShareCopyTimer);
        _quizShareCopyTimer = null;
    }
    const btn = document.getElementById('quiz-share-copy-btn');
    const icon = document.getElementById('quiz-share-copy-icon');
    const label = document.getElementById('quiz-share-copy-label');
    if (btn) {
        btn.className = 'px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl text-xs font-black transition-all border border-slate-200 shadow-xs flex items-center justify-center gap-2 cursor-pointer hover:scale-102 active:scale-98';
    }
    if (icon) {
        icon.className = 'fa-regular fa-copy';
    }
    if (label) {
        label.textContent = '画像をコピー';
    }
}

function isMobileShareDevice() {
    if (navigator.userAgentData && typeof navigator.userAgentData.mobile === 'boolean') {
        if (navigator.userAgentData.mobile) return true;
    }
    const ua = navigator.userAgent || '';
    if (/Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return true;
    if (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return true;
    return false;
}

function buildNativeSharePayload(file) {
    const publicUrl = getPublicShareUrl();
    const textWithUrl = _latestQuizShareCaption || publicUrl;
    const withUrlPayload = {
        files: [file],
        title: 'Pokétone クイズ結果',
        text: textWithUrl,
        url: publicUrl
    };
    const textOnlyPayload = {
        files: [file],
        title: 'Pokétone クイズ結果',
        text: textWithUrl
    };
    if (typeof navigator.canShare === 'function') {
        try {
            if (navigator.canShare(withUrlPayload)) return withUrlPayload;
        } catch (e) { /* fallback below */ }
        try {
            if (navigator.canShare(textOnlyPayload)) return textOnlyPayload;
        } catch (e) { /* fallback below */ }
    }
    return textOnlyPayload;
}

function updateNativeShareButtonVisibility(visible) {
    const nativeBtn = document.getElementById('quiz-share-native-btn');
    if (!nativeBtn) return;
    if (visible) {
        nativeBtn.classList.remove('hidden');
        nativeBtn.classList.add('flex');
    } else {
        nativeBtn.classList.add('hidden');
        nativeBtn.classList.remove('flex');
    }
}

async function renderQuizShareSection(targetPokemon, attemptsUsed) {
    const section = document.getElementById('quiz-share-section');
    const previewImg = document.getElementById('quiz-share-image-preview');
    if (!section || !previewImg || !targetPokemon) return;

    _latestQuizShareCaption = buildQuizShareCaption(attemptsUsed);
    _latestQuizShareBlob = null;
    _latestQuizShareFile = null;
    _latestQuizSharePayload = null;
    _latestQuizShareDataUrl = '';
    resetQuizCopyButtonState();
    setQuizShareStatus('');

    if (document.fonts && document.fonts.ready) {
        await Promise.race([
            document.fonts.ready,
            new Promise(resolve => setTimeout(resolve, 300))
        ]);
    }

    const canvas = generateQuizResultCanvas(targetPokemon, attemptsUsed);
    _latestQuizShareDataUrl = canvas.toDataURL('image/png');
    previewImg.src = _latestQuizShareDataUrl;

    _latestQuizShareBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (_latestQuizShareBlob) {
        try {
            _latestQuizShareFile = new File([_latestQuizShareBlob], 'poketone-result.png', { type: 'image/png' });
            _latestQuizSharePayload = buildNativeSharePayload(_latestQuizShareFile);
        } catch (e) {
            _latestQuizShareFile = null;
            _latestQuizSharePayload = null;
        }
    }

    const canShowNativeBtn = Boolean(_latestQuizShareBlob && typeof navigator.share === 'function');
    updateNativeShareButtonVisibility(canShowNativeBtn);

    section.classList.remove('hidden');
}

function hideQuizShareSection() {
    _latestQuizShareBlob = null;
    _latestQuizShareFile = null;
    _latestQuizSharePayload = null;
    _latestQuizShareDataUrl = '';
    _latestQuizShareCaption = '';
    resetQuizCopyButtonState();
    setQuizShareStatus('');
    updateNativeShareButtonVisibility(false);
    const section = document.getElementById('quiz-share-section');
    if (section) section.classList.add('hidden');
}

async function writeShareImageToClipboard() {
    if (!_latestQuizShareBlob) return false;
    if (navigator.clipboard && typeof navigator.clipboard.write === 'function' && typeof ClipboardItem !== 'undefined') {
        try {
            await navigator.clipboard.write([
                new ClipboardItem({ 'image/png': _latestQuizShareBlob })
            ]);
            return true;
        } catch (err) {
            return false;
        }
    }
    return false;
}

async function openFallbackShareWindow(platform, shareUrl) {
    const label = platform === 'x' ? 'X' : 'LINE';
    const screenName = platform === 'x' ? '投稿画面' : '共有画面';
    const copied = await writeShareImageToClipboard();
    const win = window.open(shareUrl, '_blank', 'noopener,noreferrer');

    if (!win) {
        setQuizShareStatus(
            copied
                ? `リザルト画像をコピーしました。ポップアップがブロックされたため、ブラウザでポップアップを許可して再度お試しください。`
                : `ポップアップがブロックされました。ブラウザでポップアップを許可するか、「画像を保存」して${label}から共有してください。`
        );
        return;
    }

    if (copied) {
        setQuizShareStatus(`リザルト画像をコピーしてから${label}の${screenName}を開きました！（この環境では自動添付できないため、${screenName}で貼り付けしてください）`);
    } else {
        setQuizShareStatus(`${label}の${screenName}を開きました！画像を添付する場合は「画像を保存」したリザルト画像をお選びください。`);
    }
}

async function shareQuizImageNative(fallbackPlatform = '') {
    if (!navigator.share) {
        if (fallbackPlatform === 'x') {
            return openFallbackShareWindow('x', `https://twitter.com/intent/tweet?text=${encodeURIComponent(_latestQuizShareCaption)}`);
        }
        if (fallbackPlatform === 'line') {
            return openFallbackShareWindow('line', `https://line.me/R/share?text=${encodeURIComponent(_latestQuizShareCaption)}`);
        }
        setQuizShareStatus('お使いのブラウザは Web Share API に非対応のため、「画像をコピー」または「画像を保存」をご利用ください。');
        return;
    }

    const payload = _latestQuizSharePayload || (
        _latestQuizShareFile ? buildNativeSharePayload(_latestQuizShareFile) : {
            title: 'Pokétone クイズ結果',
            text: _latestQuizShareCaption,
            url: getPublicShareUrl()
        }
    );

    try {
        await navigator.share(payload);
        setQuizShareStatus('共有メニューから画像とURL付き紹介文を共有しました！');
    } catch (err) {
        if (err && err.name === 'AbortError') return;

        // files付き共有が拒否された場合（アプリ内ブラウザや一部端末等）
        if (fallbackPlatform === 'x') {
            await openFallbackShareWindow('x', `https://twitter.com/intent/tweet?text=${encodeURIComponent(_latestQuizShareCaption)}`);
            return;
        }
        if (fallbackPlatform === 'line') {
            await openFallbackShareWindow('line', `https://line.me/R/share?text=${encodeURIComponent(_latestQuizShareCaption)}`);
            return;
        }
        setQuizShareStatus('このブラウザ環境では画像の直接共有に対応していないため、「画像をコピー」または「画像を保存」をお使いください。（LINEやX内の簡易ブラウザでは制限される場合があります）');
    }
}

function shareQuizToX() {
    if (!_latestQuizShareCaption) return;
    // スマホ等（Web Share API画像共有対応環境）では即時 navigator.share を起動（awaitを挟まない）
    if (isMobileShareDevice() && _latestQuizShareFile && typeof navigator.share === 'function') {
        shareQuizImageNative('x');
        return;
    }
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(_latestQuizShareCaption)}`;
    openFallbackShareWindow('x', url);
}

function shareQuizToLine() {
    if (!_latestQuizShareCaption) return;
    // スマホ等（Web Share API画像共有対応環境）では即時 navigator.share を起動（awaitを挟まない）
    if (isMobileShareDevice() && _latestQuizShareFile && typeof navigator.share === 'function') {
        shareQuizImageNative('line');
        return;
    }
    const url = `https://line.me/R/share?text=${encodeURIComponent(_latestQuizShareCaption)}`;
    openFallbackShareWindow('line', url);
}

async function copyQuizShareImage() {
    if (!_latestQuizShareBlob) return;
    const copied = await writeShareImageToClipboard();
    if (!copied) {
        setQuizShareStatus('このブラウザ環境では画像のクリップボードコピーに対応していないため、「画像を保存」をご利用ください。');
        return;
    }

    if (_quizShareCopyTimer) {
        clearTimeout(_quizShareCopyTimer);
    }
    const btn = document.getElementById('quiz-share-copy-btn');
    const icon = document.getElementById('quiz-share-copy-icon');
    const label = document.getElementById('quiz-share-copy-label');
    if (btn) {
        btn.className = 'px-4 py-2.5 bg-emerald-600 text-white rounded-2xl text-xs font-black transition-all border border-emerald-600 shadow-xs flex items-center justify-center gap-2 cursor-pointer';
    }
    if (icon) {
        icon.className = 'fa-solid fa-check';
    }
    if (label) {
        label.textContent = '画像をコピーしました！';
    }
    setQuizShareStatus('リザルト画像をクリップボードにコピーしました！XやLINE等の投稿欄にそのまま貼り付けできます。');

    _quizShareCopyTimer = setTimeout(() => {
        resetQuizCopyButtonState();
    }, 2200);
}

function downloadQuizShareImage() {
    if (!_latestQuizShareDataUrl) return;
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const link = document.createElement('a');
    link.href = _latestQuizShareDataUrl;
    link.download = `poketone-result-${stamp}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setQuizShareStatus('リザルト画像を保存しました！XやLINEで画像ファイルを選択してそのままシェアできます。');
}

// ==========================================
// Pokémon Champions 使用率ランキング連携 (API)
// ==========================================
const CHAMPIONS_API_BASE = 'https://championsbattledata.com/api';
const CHAMPIONS_CACHE_PREFIX = 'poketone_champions_v1_';
const CHAMPIONS_CACHE_TTL_MS = 15 * 60 * 1000; // 15分キャッシュ
const CHAMPIONS_GRID_BATCH_SIZE = 60;

let currentChampionsFormat = 'Doubles'; // 'Singles' | 'Doubles'
let currentChampionsSeason = 'Current';
let championsDisplayLimit = CHAMPIONS_GRID_BATCH_SIZE;
let _activeChampionsModalToken = 0;

const championsRankingsCache = new Map(); // cacheKey -> { data, fetchedAt }
const championsBattleCache = new Map();   // cacheKey -> { data, fetchedAt }
const championsInflightPromises = new Map();

let _championsLookupIndex = null;
let _championsLookupListLen = -1;
const _championsResolveCache = new Map();

// Showdown ID -> Pokétone rawName / フォルム補完マップ
const CHAMPIONS_SHOWDOWN_ALIASES = {
    aegislash: { rawName: 'aegislash-shield' },
    basculegion: { rawName: 'basculegion-male' },
    basculegionf: { rawName: 'basculegion-female' },
    darmanitan: { rawName: 'darmanitan-standard' },
    darmanitangalar: { rawName: 'darmanitan-galar-standard' },
    deoxys: { rawName: 'deoxys-normal' },
    dudunsparce: { rawName: 'dudunsparce-two-segment' },
    eiscue: { rawName: 'eiscue-ice' },
    enamorus: { rawName: 'enamorus-incarnate' },
    giratina: { rawName: 'giratina-altered' },
    gourgeist: { rawName: 'gourgeist-average' },
    greninjabond: { rawName: 'greninja', formLabel: 'サトシゲッコウガ仕様' },
    indeedee: { rawName: 'indeedee-male' },
    indeedeef: { rawName: 'indeedee-female' },
    keldeo: { rawName: 'keldeo-ordinary' },
    landorus: { rawName: 'landorus-incarnate' },
    lycanroc: { rawName: 'lycanroc-midday' },
    maushold: { rawName: 'maushold-family-of-four' },
    mausholdfour: { rawName: 'maushold-family-of-four', formLabel: '4ひきかぞく' },
    meloetta: { rawName: 'meloetta-aria' },
    meowstic: { rawName: 'meowstic-male' },
    meowsticf: { rawName: 'meowstic-male', formLabel: 'メスのすがた', imageId: 10025 },
    mimikyu: { rawName: 'mimikyu-disguised' },
    minior: { rawName: 'minior-red-meteor' },
    morpeko: { rawName: 'morpeko-full-belly' },
    oinkologne: { rawName: 'oinkologne-male' },
    oinkolognef: { rawName: 'oinkologne-female' },
    oricorio: { rawName: 'oricorio-baile' },
    palafin: { rawName: 'palafin-zero' },
    pumpkaboo: { rawName: 'pumpkaboo-average' },
    pyroar: { rawName: 'pyroar-male' },
    shaymin: { rawName: 'shaymin-land' },
    squawkabilly: { rawName: 'squawkabilly-green-plumage' },
    squawkabillyyellow: { rawName: 'squawkabilly-green-plumage', formLabel: 'イエローフェザー' },
    tatsugiri: { rawName: 'tatsugiri-curly' },
    tatsugiridroopy: { rawName: 'tatsugiri-curly', formLabel: 'たれたすがた' },
    tatsugiristretchy: { rawName: 'tatsugiri-curly', formLabel: 'のびたすがた' },
    taurospaldeaaqua: { rawName: 'tauros-paldea-aqua-breed' },
    taurospaldeablaze: { rawName: 'tauros-paldea-blaze-breed' },
    taurospaldeacombat: { rawName: 'tauros-paldea-combat-breed' },
    thundurus: { rawName: 'thundurus-incarnate' },
    tornadus: { rawName: 'tornadus-incarnate' },
    toxtricity: { rawName: 'toxtricity-amped' },
    toxtricitylowkey: { rawName: 'toxtricity-amped', formLabel: 'ローなすがた' },
    urshifu: { rawName: 'urshifu-single-strike' },
    urshifurapidstrike: { rawName: 'urshifu-rapid-strike' },
    vivillonfancy: { rawName: 'vivillon', formLabel: 'ファンシーなもよう' },
    wishiwashi: { rawName: 'wishiwashi-solo' },
    zygarde: { rawName: 'zygarde-50' }
};

const CHAMPIONS_STAT_JP = {
    hp: 'HP',
    attack: 'こうげき', atk: 'こうげき',
    defense: 'ぼうぎょ', def: 'ぼうぎょ',
    'special attack': 'とくこう', 'sp. atk': 'とくこう', spatk: 'とくこう', spa: 'とくこう',
    'special defense': 'とくぼう', 'sp. def': 'とくぼう', spdef: 'とくぼう', spd: 'とくぼう',
    speed: 'すばやさ', spe: 'すばやさ'
};

const CHAMPIONS_NATURE_JP = {
    hardy: 'がんばりや', lonely: 'さみしがり', brave: 'ゆうかん', adamant: 'いじっぱり', naughty: 'やんちゃ',
    bold: 'ずぶとい', docile: 'すなお', relaxed: 'のんき', impish: 'わんぱく', lax: 'のうてんき',
    timid: 'おくびょう', hasty: 'せっかち', serious: 'まじめ', jolly: 'ようき', naive: 'むじゃき',
    modest: 'ひかえめ', mild: 'おっとり', quiet: 'れいせい', bashful: 'てれや', rash: 'うっかりや',
    calm: 'おだやか', gentle: 'おとなしい', sassy: 'なまいき', careful: 'しんちょう', quirky: 'きまぐれ'
};

const CHAMPIONS_CATEGORY_CONFIG = [
    { key: 'move', title: 'よく使われる技', icon: 'fa-burst', accent: 'rose' },
    { key: 'held_item', title: 'もちもの', icon: 'fa-suitcase', accent: 'amber' },
    { key: 'ability', title: 'とくせい', icon: 'fa-wand-magic-sparkles', accent: 'violet' },
    { key: 'stat_alignment', title: 'せいかく・能力補正', icon: 'fa-sliders', accent: 'emerald' },
    { key: 'stat_points', title: '能力ポイント配分', icon: 'fa-chart-bar', accent: 'indigo' },
    { key: 'teammate', title: '相性の良い味方', icon: 'fa-people-group', accent: 'sky' }
];

function escapeChampionsHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function normalizeChampionsKey(str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function getChampionsFormatLabel(format) {
    return format === 'Singles' ? 'シングル' : 'ダブルス';
}

function getChampionsSeasonLabel(season) {
    if (!season || season === 'Current') return '最新シーズン';
    return `シーズン ${season}`;
}

function invalidateChampionsResolveCache() {
    _championsLookupIndex = null;
    _championsLookupListLen = -1;
    _championsResolveCache.clear();
}

function ensureChampionsLookupIndex() {
    const listLen = Array.isArray(pokemonList) ? pokemonList.length : 0;
    if (_championsLookupIndex && _championsLookupListLen === listLen) {
        return _championsLookupIndex;
    }

    const byRaw = new Map();
    const byNorm = new Map();
    if (Array.isArray(pokemonList)) {
        for (const p of pokemonList) {
            if (!p || !p.rawName) continue;
            const rawLower = String(p.rawName).toLowerCase();
            if (!byRaw.has(rawLower)) byRaw.set(rawLower, p);
            const normKey = normalizeChampionsKey(p.rawName);
            if (normKey && !byNorm.has(normKey)) byNorm.set(normKey, p);
        }
    }

    _championsLookupIndex = { byRaw, byNorm };
    _championsLookupListLen = listLen;
    _championsResolveCache.clear();
    return _championsLookupIndex;
}

/**
 * Showdown形式のポケモン識別子をPokétoneのポケモンデータへ解決する
 */
function resolveChampionsPokemon(entryOrId) {
    const rawCandidate = typeof entryOrId === 'string'
        ? entryOrId
        : (entryOrId?.showdownId || entryOrId?.slug || entryOrId?.name || '');
    const normKey = normalizeChampionsKey(rawCandidate);
    const listLen = Array.isArray(pokemonList) ? pokemonList.length : 0;
    const cacheKey = `${normKey}:${listLen}`;
    if (_championsResolveCache.has(cacheKey)) {
        return _championsResolveCache.get(cacheKey);
    }

    const { byRaw, byNorm } = ensureChampionsLookupIndex();
    const aliasInfo = CHAMPIONS_SHOWDOWN_ALIASES[normKey] || null;
    let matchedPokemon = null;

    if (aliasInfo) {
        matchedPokemon = byRaw.get(aliasInfo.rawName) || byNorm.get(normalizeChampionsKey(aliasInfo.rawName)) || null;
    }
    if (!matchedPokemon && normKey) {
        matchedPokemon = byNorm.get(normKey) || null;
    }

    const fallbackName = typeof entryOrId === 'string'
        ? entryOrId
        : (entryOrId?.name || entryOrId?.battleName || entryOrId?.showdownId || 'Unknown');

    const resolved = {
        pokemon: matchedPokemon,
        displayName: matchedPokemon ? matchedPokemon.name : fallbackName,
        englishName: typeof entryOrId === 'object' && entryOrId?.name ? entryOrId.name : fallbackName,
        formLabel: aliasInfo?.formLabel || '',
        imageUrl: aliasInfo?.imageId
            ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${aliasInfo.imageId}.png`
            : (matchedPokemon ? getPokemonImageUrl(matchedPokemon) : POKEBALL_FALLBACK_SVG),
        imageId: aliasInfo?.imageId || (matchedPokemon ? matchedPokemon.id : 0),
        baseId: matchedPokemon ? (matchedPokemon.baseId || matchedPokemon.id) : 0
    };

    _championsResolveCache.set(cacheKey, resolved);
    return resolved;
}

function getChampionsRankingsCacheKey(format, season) {
    return `${CHAMPIONS_CACHE_PREFIX}rankings_${format}_${season || 'Current'}`;
}

function getChampionsBattleCacheKey(format, showdownId, season) {
    return `${CHAMPIONS_CACHE_PREFIX}battle_${format}_${showdownId}_${season || 'Current'}`;
}

function isValidChampionsCacheRecord(record, expectedType) {
    if (!record || typeof record !== 'object' || !record.data || typeof record.data !== 'object') {
        return false;
    }
    if (!Number.isFinite(record.fetchedAt) || record.fetchedAt <= 0) {
        return false;
    }
    if (expectedType === 'rankings') {
        const list = record.data.rankings;
        if (!Array.isArray(list) || list.length === 0) return false;
        const first = list[0];
        return Boolean(first && typeof first === 'object' && typeof first.showdownId === 'string' && Number.isFinite(first.position));
    }
    if (expectedType === 'battle') {
        const rows = record.data.rows;
        if (!Array.isArray(rows) || rows.length === 0) return false;
        const first = rows[0];
        return Boolean(first && typeof first === 'object' && typeof first.category === 'string');
    }
    return true;
}

function readChampionsCache(memMap, storageKey) {
    const expectedType = (memMap === championsRankingsCache)
        ? 'rankings'
        : (memMap === championsBattleCache ? 'battle' : null);

    let record = memMap.get(storageKey);
    if (!record) {
        const stored = loadJsonStorage(
            storageKey,
            null,
            val => isValidChampionsCacheRecord(val, expectedType)
        );
        if (stored) {
            record = stored;
            memMap.set(storageKey, record);
        }
    } else if (!isValidChampionsCacheRecord(record, expectedType)) {
        memMap.delete(storageKey);
        try { localStorage.removeItem(storageKey); } catch (e) { }
        return null;
    }

    if (!record || !record.data) return null;
    const isExpired = !record.fetchedAt || (Date.now() - record.fetchedAt) > CHAMPIONS_CACHE_TTL_MS;
    return { ...record, isExpired };
}

function writeChampionsCache(memMap, storageKey, data) {
    const record = { data, fetchedAt: Date.now() };
    memMap.set(storageKey, record);
    saveJsonStorage(storageKey, record);
    return record;
}

function updateChampionsControlsUi() {
    const singlesBtn = document.getElementById('champions-btn-singles');
    const doublesBtn = document.getElementById('champions-btn-doubles');
    const seasonSelect = document.getElementById('champions-season-select');

    const activeCls = 'flex-1 lg:flex-initial px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md cursor-pointer';
    const inactiveCls = 'flex-1 lg:flex-initial px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 text-slate-600 hover:text-slate-900 cursor-pointer';

    if (singlesBtn) singlesBtn.className = currentChampionsFormat === 'Singles' ? activeCls : inactiveCls;
    if (doublesBtn) doublesBtn.className = currentChampionsFormat === 'Doubles' ? activeCls : inactiveCls;
    if (seasonSelect && seasonSelect.value !== currentChampionsSeason) {
        seasonSelect.value = currentChampionsSeason;
    }
}

function syncChampionsSeasonOptions(seasons) {
    const select = document.getElementById('champions-season-select');
    if (!select || !Array.isArray(seasons) || seasons.length === 0) return;

    const currentVal = currentChampionsSeason || 'Current';
    const optionsHtml = seasons.map(season => {
        const s = String(season);
        const label = getChampionsSeasonLabel(s);
        return `<option value="${escapeChampionsHtml(s)}">${escapeChampionsHtml(label)}</option>`;
    }).join('');
    select.innerHTML = optionsHtml;
    select.value = seasons.includes(currentVal) ? currentVal : String(seasons[0]);
    currentChampionsSeason = select.value;
}

function setChampionsLoadingState(isLoading, message = '') {
    const banner = document.getElementById('champions-loading-banner');
    const textEl = document.getElementById('champions-loading-text');
    const refreshIcon = document.getElementById('champions-refresh-icon');
    if (banner) banner.classList.toggle('hidden', !isLoading);
    if (textEl && message) textEl.textContent = message;
    if (refreshIcon) refreshIcon.classList.toggle('fa-spin', isLoading);
}

function setChampionsErrorState(message = '') {
    const banner = document.getElementById('champions-error-banner');
    const textEl = document.getElementById('champions-error-text');
    if (banner) banner.classList.toggle('hidden', !message);
    if (textEl && message) textEl.textContent = message;
}

function initOrLoadChampionsUsage() {
    fetchChampionsRankings(currentChampionsFormat, currentChampionsSeason, false);
}

function openChampionsUsage(format = 'Doubles') {
    const normalizedFormat = format === 'Singles' ? 'Singles' : 'Doubles';
    currentChampionsFormat = normalizedFormat;
    championsDisplayLimit = CHAMPIONS_GRID_BATCH_SIZE;
    if (currentAppMode !== 'champions') {
        switchAppMode('champions');
        return;
    }
    fetchChampionsRankings(currentChampionsFormat, currentChampionsSeason, false);
}

function onChampionsSeasonChange(season) {
    currentChampionsSeason = season || 'Current';
    championsDisplayLimit = CHAMPIONS_GRID_BATCH_SIZE;
    fetchChampionsRankings(currentChampionsFormat, currentChampionsSeason, false);
}

function refreshChampionsUsage() {
    fetchChampionsRankings(currentChampionsFormat, currentChampionsSeason, true);
}

function formatChampionsTimestamp(isoOrMs) {
    if (!isoOrMs) return '';
    const d = new Date(isoOrMs);
    if (Number.isNaN(d.getTime())) return String(isoOrMs);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

async function fetchChampionsRankings(format = currentChampionsFormat, season = currentChampionsSeason, forceRefresh = false) {
    currentChampionsFormat = format === 'Singles' ? 'Singles' : 'Doubles';
    currentChampionsSeason = season || 'Current';
    updateChampionsControlsUi();
    setChampionsErrorState('');

    const cacheKey = getChampionsRankingsCacheKey(currentChampionsFormat, currentChampionsSeason);
    const cached = readChampionsCache(championsRankingsCache, cacheKey);

    if (cached && cached.data && Array.isArray(cached.data.rankings)) {
        syncChampionsSeasonOptions(cached.data.seasons);
        renderChampionsGrid();
        if (!forceRefresh && !cached.isExpired) {
            setChampionsLoadingState(false);
            return cached.data;
        }
    } else {
        setChampionsLoadingState(true, `Pokémon Champions ${getChampionsFormatLabel(currentChampionsFormat)}使用率データを読み込み中...`);
    }

    const seasonQuery = currentChampionsSeason && currentChampionsSeason !== 'Current'
        ? `&season=${encodeURIComponent(currentChampionsSeason)}`
        : '';
    const url = `${CHAMPIONS_API_BASE}/rankings?format=${encodeURIComponent(currentChampionsFormat)}${seasonQuery}`;

    try {
        let inflight = championsInflightPromises.get(cacheKey);
        if (!inflight || forceRefresh) {
            inflight = fetchJsonWithTimeout(url, 12000).finally(() => {
                championsInflightPromises.delete(cacheKey);
            });
            championsInflightPromises.set(cacheKey, inflight);
        }

        const data = await inflight;
        if (!data || !Array.isArray(data.rankings)) {
            throw new Error('APIレスポンス形式が不正です');
        }

        writeChampionsCache(championsRankingsCache, cacheKey, data);
        syncChampionsSeasonOptions(data.seasons);
        setChampionsErrorState('');
        renderChampionsGrid();
        return data;
    } catch (err) {
        console.error('Champions rankings fetch error:', err);
        if (cached && cached.data && Array.isArray(cached.data.rankings)) {
            setChampionsErrorState(`最新データの取得に失敗したため、保存済みキャッシュを表示しています (${err.message || '通信エラー'})`);
            renderChampionsGrid();
        } else {
            setChampionsErrorState(`使用率データの取得に失敗しました (${err.message || '通信エラー'})。通信環境をご確認のうえ再試行してください。`);
            renderChampionsGrid();
        }
        return null;
    } finally {
        setChampionsLoadingState(false);
    }
}

function getCrossFormatRank(showdownId, season = currentChampionsSeason) {
    const otherFormat = currentChampionsFormat === 'Doubles' ? 'Singles' : 'Doubles';
    const otherCache = readChampionsCache(championsRankingsCache, getChampionsRankingsCacheKey(otherFormat, season));
    const list = otherCache?.data?.rankings;
    if (!Array.isArray(list)) return null;
    const found = list.find(item => item.showdownId === showdownId);
    return found ? { format: otherFormat, label: getChampionsFormatLabel(otherFormat), position: found.position } : null;
}

function getChampionsRankBadgeStyle(position) {
    if (position === 1) return { badge: 'bg-amber-400 text-amber-950 border-amber-500', bar: 'from-amber-400 to-yellow-500', ring: 'border-amber-300/90' };
    if (position === 2) return { badge: 'bg-slate-200 text-slate-800 border-slate-300', bar: 'from-slate-400 to-slate-500', ring: 'border-slate-300' };
    if (position === 3) return { badge: 'bg-orange-200 text-orange-950 border-orange-300', bar: 'from-orange-400 to-amber-600', ring: 'border-orange-200' };
    if (position <= 10) return { badge: 'bg-indigo-600 text-white border-indigo-700', bar: 'from-indigo-500 to-blue-600', ring: 'border-indigo-200/80' };
    if (position <= 30) return { badge: 'bg-emerald-600 text-white border-emerald-700', bar: 'from-emerald-500 to-teal-500', ring: 'border-slate-200' };
    return { badge: 'bg-slate-700 text-white border-slate-800', bar: 'from-slate-400 to-slate-600', ring: 'border-slate-200' };
}

function showMoreChampionsCards() {
    championsDisplayLimit += CHAMPIONS_GRID_BATCH_SIZE;
    renderChampionsGrid();
}

function renderChampionsGrid() {
    const grid = document.getElementById('champions-grid');
    const emptyState = document.getElementById('champions-empty-state');
    const statusText = document.getElementById('champions-status-text');
    const countText = document.getElementById('champions-count-text');
    const searchInput = document.getElementById('champions-search-input');
    if (!grid) return;

    const cacheKey = getChampionsRankingsCacheKey(currentChampionsFormat, currentChampionsSeason);
    const cached = readChampionsCache(championsRankingsCache, cacheKey);
    const rankingsData = cached?.data;
    const rawList = Array.isArray(rankingsData?.rankings) ? rankingsData.rankings : [];

    const formatLabel = getChampionsFormatLabel(currentChampionsFormat);
    const seasonLabel = getChampionsSeasonLabel(currentChampionsSeason);

    if (statusText) {
        if (rankingsData) {
            const updatedStr = formatChampionsTimestamp(rankingsData.generatedAt || cached.fetchedAt);
            statusText.innerHTML = `
                <span class="inline-flex items-center gap-1.5 font-black text-indigo-700">
                    <i class="fa-solid fa-circle-check text-emerald-500"></i>
                    ${escapeChampionsHtml(formatLabel)} / ${escapeChampionsHtml(seasonLabel)}
                </span>
                ${updatedStr ? `<span class="text-slate-400">最終更新: ${escapeChampionsHtml(updatedStr)}</span>` : ''}
            `;
        } else {
            statusText.textContent = `${formatLabel} / ${seasonLabel} を読み込み中...`;
        }
    }

    if (rawList.length === 0) {
        grid.innerHTML = '';
        if (countText) countText.textContent = '0件表示';
        if (emptyState) emptyState.classList.add('hidden');
        return;
    }

    const queryRaw = (searchInput?.value || '').trim();
    const queryLower = queryRaw.toLowerCase();
    const queryKata = toKatakana(queryLower);
    const queryHira = toHiragana(queryLower);
    const queryNorm = normalizeChampionsKey(queryRaw);
    const rankMatch = queryRaw.replace(/^[#＃]|位$/g, '');
    const isRankNumericSearch = /^\d+$/.test(rankMatch);

    const resolvedItems = rawList.map(entry => ({
        entry,
        resolved: resolveChampionsPokemon(entry)
    }));

    const filtered = !queryRaw ? resolvedItems : resolvedItems.filter(({ entry, resolved }) => {
        if (isRankNumericSearch && String(entry.position) === rankMatch) return true;
        if (entry.name.toLowerCase().includes(queryLower)) return true;
        if (entry.battleName && entry.battleName.toLowerCase().includes(queryLower)) return true;
        if (entry.showdownId && entry.showdownId.toLowerCase().includes(queryLower)) return true;
        if (queryNorm && normalizeChampionsKey(entry.name).includes(queryNorm)) return true;
        if (resolved.formLabel && toHiragana(resolved.formLabel.toLowerCase()).includes(queryHira)) return true;

        const p = resolved.pokemon;
        if (p) {
            const sc = ensureSearchCache(p);
            if (sc) {
                if (
                    sc.name.includes(queryLower) ||
                    sc.nameHira.includes(queryHira) ||
                    sc.form.includes(queryLower) ||
                    sc.formHira.includes(queryHira) ||
                    sc.rawName.includes(queryLower) ||
                    sc.aliasesKata.some(a => a.includes(queryKata)) ||
                    sc.aliasesHira.some(a => a.includes(queryHira))
                ) {
                    return true;
                }
            }
        }
        return false;
    });

    if (filtered.length === 0) {
        grid.innerHTML = '';
        if (emptyState) emptyState.classList.remove('hidden');
        if (countText) countText.textContent = `0 / ${rawList.length}体`;
        return;
    }

    if (emptyState) emptyState.classList.add('hidden');

    const visibleItems = queryRaw ? filtered : filtered.slice(0, championsDisplayLimit);
    const totalRankCount = rankingsData.total || rawList.length;

    if (countText) {
        countText.textContent = queryRaw
            ? `検索結果: ${filtered.length}体 (全${rawList.length}体中)`
            : `${visibleItems.length} / ${rawList.length}体を表示中`;
    }

    const cardsHtml = visibleItems.map(({ entry, resolved }) => {
        const p = resolved.pokemon;
        const style = getChampionsRankBadgeStyle(entry.position);
        const popularityRatio = Math.max(6, Math.round(((totalRankCount - entry.position + 1) / totalRankCount) * 100));
        const crossRank = getCrossFormatRank(entry.showdownId, currentChampionsSeason);

        const typeHtml = p && Array.isArray(p.types)
            ? p.types.map(t => {
                const tc = typeColors[t] || { bg: 'bg-slate-400', text: 'text-white' };
                return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${tc.bg} ${tc.text}">${escapeChampionsHtml(t)}</span>`;
            }).join('')
            : '';

        const formTagHtml = resolved.formLabel
            ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">${escapeChampionsHtml(resolved.formLabel)}</span>`
            : (p ? getFormBadgeHtml(p) : '');

        const safeShowdownId = escapeChampionsHtml(entry.showdownId);
        const melodyBtnHtml = p
            ? `<button type="button" onclick="event.stopPropagation(); playChampionsPokemonMelody('${safeShowdownId}')" title="種族値メロディを聴く"
                    class="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-bold border border-rose-200/80 transition-all flex items-center gap-1 cursor-pointer">
                    <i class="fa-solid fa-music"></i>
                    <span>音</span>
               </button>`
            : '';

        return `
            <div onclick="openChampionsPokemonDetail('${safeShowdownId}')"
                class="bg-white rounded-3xl p-4 border ${style.ring} shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col gap-3 group">
                <div class="flex items-start justify-between gap-2">
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="px-2.5 py-1 rounded-xl text-xs font-black border ${style.badge} shadow-xs">
                            #${entry.position}位
                        </span>
                        ${crossRank ? `<span class="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">${escapeChampionsHtml(crossRank.label)} #${crossRank.position}位</span>` : ''}
                    </div>
                    ${p ? `<span class="text-[11px] font-extrabold text-slate-400">合計 ${p.total}</span>` : ''}
                </div>

                <div class="flex items-center gap-3">
                    <div class="w-20 h-20 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0 p-1.5 group-hover:scale-105 transition-transform">
                        <img src="${escapeChampionsHtml(resolved.imageUrl)}"
                             alt="${escapeChampionsHtml(resolved.displayName)}"
                             loading="lazy"
                             onerror="handlePokemonImageError(this, ${resolved.imageId || 0}, ${resolved.baseId || 0})"
                             class="w-full h-full object-contain">
                    </div>
                    <div class="min-w-0 flex-grow">
                        <h3 class="font-black text-base text-slate-800 truncate">${escapeChampionsHtml(resolved.displayName)}</h3>
                        <p class="text-[11px] font-semibold text-slate-400 truncate">${escapeChampionsHtml(resolved.englishName)}</p>
                        <div class="flex items-center gap-1 flex-wrap mt-1.5">
                            ${typeHtml}
                            ${formTagHtml}
                        </div>
                    </div>
                </div>

                <div class="flex flex-col gap-1">
                    <div class="flex justify-between items-center text-[10px] font-bold text-slate-500">
                        <span>採用ランキング指標</span>
                        <span>${entry.position} / ${totalRankCount}</span>
                    </div>
                    <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div class="h-full rounded-full bg-gradient-to-r ${style.bar}" style="width: ${popularityRatio}%"></div>
                    </div>
                </div>

                <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    ${melodyBtnHtml || '<span></span>'}
                    <span class="text-[11px] font-bold text-indigo-600 group-hover:text-indigo-700 flex items-center gap-1 ml-auto">
                        <span>技・持ち物・配分</span>
                        <i class="fa-solid fa-chevron-right text-[10px]"></i>
                    </span>
                </div>
            </div>
        `;
    }).join('');

    const remaining = !queryRaw ? (filtered.length - visibleItems.length) : 0;
    const loadMoreHtml = remaining > 0
        ? `<div class="col-span-full flex justify-center pt-3">
               <button type="button" onclick="showMoreChampionsCards()"
                   class="px-6 py-3 bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-2xl text-xs sm:text-sm font-black shadow-xs transition-all flex items-center gap-2 cursor-pointer">
                   <i class="fa-solid fa-angles-down"></i>
                   <span>さらに表示する（残り ${remaining}体）</span>
               </button>
           </div>`
        : '';

    grid.innerHTML = cardsHtml + loadMoreHtml;
}

function playChampionsPokemonMelody(showdownId) {
    const cacheKey = getChampionsRankingsCacheKey(currentChampionsFormat, currentChampionsSeason);
    const cached = readChampionsCache(championsRankingsCache, cacheKey);
    const entry = cached?.data?.rankings?.find(item => item.showdownId === showdownId) || { showdownId };
    const resolved = resolveChampionsPokemon(entry);
    if (resolved.pokemon) {
        playStatMelody(resolved.pokemon);
    }
}

async function fetchChampionsBattleData(format, showdownId, season = currentChampionsSeason) {
    const cacheKey = getChampionsBattleCacheKey(format, showdownId, season);
    const cached = readChampionsCache(championsBattleCache, cacheKey);
    if (cached && cached.data && !cached.isExpired) {
        return cached.data;
    }

    const seasonQuery = season && season !== 'Current' ? `?season=${encodeURIComponent(season)}` : '';
    const url = `${CHAMPIONS_API_BASE}/battle/${encodeURIComponent(format)}/${encodeURIComponent(showdownId)}${seasonQuery}`;

    try {
        const data = await fetchJsonWithTimeout(url, 10000);
        if (data && Array.isArray(data.rows)) {
            writeChampionsCache(championsBattleCache, cacheKey, data);
        }
        return data;
    } catch (err) {
        if (cached && cached.data) return cached.data;
        throw err;
    }
}

const CHAMPIONS_DYNAMIC_I18N_KEY = 'poketone_champions_i18n_v1';
let _championsDynamicI18n = null;
const _championsI18nFailedSet = new Set();

function getChampionsDynamicI18nStore() {
    if (_championsDynamicI18n) return _championsDynamicI18n;
    const isValidDictMap = (obj) => obj && typeof obj === 'object' && !Array.isArray(obj)
        && Object.values(obj).every(v => typeof v === 'string');
    const loaded = loadJsonStorage(
        CHAMPIONS_DYNAMIC_I18N_KEY,
        null,
        val => val && typeof val === 'object' && !Array.isArray(val)
            && (!val.move || isValidDictMap(val.move))
            && (!val.held_item || isValidDictMap(val.held_item))
            && (!val.ability || isValidDictMap(val.ability))
    );
    _championsDynamicI18n = loaded
        ? {
            move: loaded.move || {},
            held_item: loaded.held_item || {},
            ability: loaded.ability || {}
        }
        : { move: {}, held_item: {}, ability: {} };
    return _championsDynamicI18n;
}

function saveChampionsDynamicI18nStore() {
    if (_championsDynamicI18n) {
        saveJsonStorage(CHAMPIONS_DYNAMIC_I18N_KEY, _championsDynamicI18n);
    }
}

function toChampionsPokeApiSlug(name) {
    return String(name || '')
        .trim()
        .toLowerCase()
        .replace(/['’]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/**
 * 技・持ち物・特性の英語名を公式日本語名に変換する
 */
function translateChampionsTerm(category, rawName) {
    const key = String(rawName || '').trim();
    if (!key) return '';
    const staticDict = (typeof window !== 'undefined' && window.CHAMPIONS_I18N_DATA)
        ? window.CHAMPIONS_I18N_DATA[category]
        : null;
    if (staticDict && staticDict[key]) return staticDict[key];

    const dynStore = getChampionsDynamicI18nStore();
    if (dynStore[category] && dynStore[category][key]) return dynStore[category][key];
    return key;
}

/**
 * 辞書未登録の新規技・持ち物・特性をPokéAPIからオンデマンド補完する
 */
async function resolveMissingChampionsTermsInBackground(rows, token, grouped) {
    if (!Array.isArray(rows) || rows.length === 0) return;

    const endpointMap = { move: 'move', held_item: 'item', ability: 'ability' };
    const slugOverrideMap = { held_item: { Leek: 'stick' } };
    const missing = [];
    const seen = new Set();

    for (const row of rows) {
        const cat = row.category;
        const endpoint = endpointMap[cat];
        const rawName = String(row.name || '').trim();
        if (!endpoint || !rawName) continue;

        const cacheId = `${cat}:${rawName}`;
        if (seen.has(cacheId) || _championsI18nFailedSet.has(cacheId)) continue;
        seen.add(cacheId);

        if (translateChampionsTerm(cat, rawName) === rawName) {
            const slug = slugOverrideMap[cat]?.[rawName] || toChampionsPokeApiSlug(rawName);
            if (slug) missing.push({ cat, endpoint, rawName, slug, cacheId });
        }
    }

    if (missing.length === 0) return;

    const dynStore = getChampionsDynamicI18nStore();
    let updatedCount = 0;
    const targets = missing.slice(0, 12);

    await Promise.all(targets.map(async item => {
        try {
            const data = await fetchJsonWithTimeout(`https://pokeapi.co/api/v2/${item.endpoint}/${item.slug}`, 6000);
            const ja = data?.names?.find(n => n.language?.name === 'ja')?.name
                || data?.names?.find(n => n.language?.name === 'ja-Hrkt')?.name;
            if (ja) {
                dynStore[item.cat][item.rawName] = ja;
                updatedCount++;
            } else {
                _championsI18nFailedSet.add(item.cacheId);
            }
        } catch (e) {
            _championsI18nFailedSet.add(item.cacheId);
        }
    }));

    if (updatedCount > 0) {
        saveChampionsDynamicI18nStore();
        if (token === _activeChampionsModalToken) {
            const bodyEl = document.getElementById('champions-battle-detail-body');
            if (bodyEl) {
                const sectionsHtml = CHAMPIONS_CATEGORY_CONFIG
                    .map(cfg => renderChampionsBattleCategorySection(cfg, grouped[cfg.key] || []))
                    .join('');
                bodyEl.innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${sectionsHtml}</div>`;
            }
        }
    }
}

function formatChampionsAlignmentLabel(row) {
    const rawNature = String(row.name || '').trim();
    const natureJp = CHAMPIONS_NATURE_JP[rawNature.toLowerCase()];
    const title = natureJp || rawNature;
    const up = row.stat_up ? (CHAMPIONS_STAT_JP[String(row.stat_up).toLowerCase()] || row.stat_up) : '';
    const down = row.stat_down ? (CHAMPIONS_STAT_JP[String(row.stat_down).toLowerCase()] || row.stat_down) : '';
    const mod = (up && down) ? `${up}↑ ${down}↓` : (up || down ? `${up || down}` : '補正なし');
    return `${title} [${mod}]`;
}

function formatChampionsStatPointsLabel(row) {
    const parts = [
        ['H', row.hp_points],
        ['A', row.attack_points],
        ['B', row.defense_points],
        ['C', row.sp_atk_points],
        ['D', row.sp_def_points],
        ['S', row.speed_points]
    ]
        .filter(([, val]) => Number(val) > 0)
        .map(([label, val]) => `${label}${val}`);
    return parts.length > 0 ? parts.join(' / ') : (row.name || '均等配分');
}

function renderChampionsBattleCategorySection(cfg, rows) {
    const accentBadgeMap = {
        rose: 'bg-rose-50 text-rose-700 border-rose-200',
        amber: 'bg-amber-50 text-amber-800 border-amber-200',
        violet: 'bg-violet-50 text-violet-700 border-violet-200',
        emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        sky: 'bg-sky-50 text-sky-700 border-sky-200'
    };
    const barColorMap = {
        rose: 'bg-rose-500',
        amber: 'bg-amber-500',
        violet: 'bg-violet-500',
        emerald: 'bg-emerald-500',
        indigo: 'bg-indigo-500',
        sky: 'bg-sky-500'
    };

    const items = Array.isArray(rows) ? rows.slice(0, 10) : [];
    const headerCls = accentBadgeMap[cfg.accent] || 'bg-slate-100 text-slate-700 border-slate-200';
    const barCls = barColorMap[cfg.accent] || 'bg-slate-500';

    if (items.length === 0) {
        return `
            <div class="bg-slate-50 rounded-2xl p-4 border border-slate-200/80">
                <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black border ${headerCls}">
                    <i class="fa-solid ${cfg.icon}"></i>
                    <span>${escapeChampionsHtml(cfg.title)}</span>
                </div>
                <p class="text-xs text-slate-400 mt-3">集計データがありません</p>
            </div>
        `;
    }

    const rowsHtml = items.map((row, idx) => {
        const hasPct = typeof row.percentage_value === 'number' || Boolean(row.percentage);
        const pct = typeof row.percentage_value === 'number'
            ? row.percentage_value
            : parseFloat(String(row.percentage || '0').replace('%', '')) || 0;
        const pctLabel = row.percentage || `${pct.toFixed(1)}%`;

        if (cfg.key === 'teammate') {
            const tmResolved = resolveChampionsPokemon({ name: row.name, showdownId: row.name });
            const tmRankLabel = hasPct ? pctLabel : `#${row.rank || (idx + 1)}位`;
            const barWidth = hasPct ? Math.min(100, pct) : Math.max(15, 100 - ((row.rank || (idx + 1)) - 1) * 9);
            return `
                <button type="button" onclick="openChampionsPokemonByName('${escapeChampionsHtml(row.name)}')"
                    class="w-full text-left flex items-center gap-2.5 p-2 rounded-xl bg-white hover:bg-sky-50/70 border border-slate-200/80 transition-all cursor-pointer">
                    <img src="${escapeChampionsHtml(tmResolved.imageUrl)}"
                         alt="${escapeChampionsHtml(tmResolved.displayName)}"
                         onerror="handlePokemonImageError(this, ${tmResolved.imageId || 0}, ${tmResolved.baseId || 0})"
                         class="w-8 h-8 object-contain flex-shrink-0">
                    <div class="min-w-0 flex-grow">
                        <div class="flex justify-between items-center gap-2 text-xs">
                            <span class="font-bold text-slate-800 truncate">${escapeChampionsHtml(tmResolved.displayName)}</span>
                            <span class="font-black text-sky-700 whitespace-nowrap">${escapeChampionsHtml(tmRankLabel)}</span>
                        </div>
                        <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                            <div class="h-full ${barCls} rounded-full" style="width: ${barWidth}%"></div>
                        </div>
                    </div>
                </button>
            `;
        }

        let displayLabel = row.name || '';
        if (cfg.key === 'move' || cfg.key === 'held_item' || cfg.key === 'ability') {
            displayLabel = translateChampionsTerm(cfg.key, displayLabel);
        } else if (cfg.key === 'stat_alignment') {
            displayLabel = formatChampionsAlignmentLabel(row);
        } else if (cfg.key === 'stat_points') {
            displayLabel = formatChampionsStatPointsLabel(row);
        }

        return `
            <div class="flex flex-col gap-1">
                <div class="flex justify-between items-center gap-2 text-xs">
                    <span class="font-bold text-slate-700 truncate">${escapeChampionsHtml(displayLabel)}</span>
                    <span class="font-black text-slate-800 whitespace-nowrap">${escapeChampionsHtml(pctLabel)}</span>
                </div>
                <div class="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                    <div class="h-full ${barCls} rounded-full" style="width: ${Math.min(100, pct)}%"></div>
                </div>
            </div>
        `;
    }).join('');

    return `
        <div class="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black border ${headerCls}">
                    <i class="fa-solid ${cfg.icon}"></i>
                    <span>${escapeChampionsHtml(cfg.title)}</span>
                </span>
                <span class="text-[10px] font-bold text-slate-400">TOP ${items.length}</span>
            </div>
            <div class="flex flex-col gap-2">
                ${rowsHtml}
            </div>
        </div>
    `;
}

async function openChampionsPokemonByName(nameOrId) {
    const norm = normalizeChampionsKey(nameOrId);
    const cacheKey = getChampionsRankingsCacheKey(currentChampionsFormat, currentChampionsSeason);
    const cached = readChampionsCache(championsRankingsCache, cacheKey);
    const list = cached?.data?.rankings || [];
    const match = list.find(item =>
        normalizeChampionsKey(item.showdownId) === norm ||
        normalizeChampionsKey(item.name) === norm
    );
    await openChampionsPokemonDetail(match ? match.showdownId : norm, match || { name: nameOrId, showdownId: norm });
}

async function switchChampionsModalFormat(showdownId, nextFormat) {
    const normalizedFormat = nextFormat === 'Singles' ? 'Singles' : 'Doubles';
    await openChampionsPokemonDetail(showdownId, null, normalizedFormat);
}

async function openChampionsPokemonDetail(showdownId, fallbackEntry = null, formatOverride = null) {
    const modal = document.getElementById('detail-modal');
    const content = document.getElementById('modal-content');
    if (!modal || !content) return;

    const modalFormat = formatOverride || currentChampionsFormat;
    const modalSeason = currentChampionsSeason || 'Current';
    const token = ++_activeChampionsModalToken;

    const rankingsCache = readChampionsCache(
        championsRankingsCache,
        getChampionsRankingsCacheKey(modalFormat, modalSeason)
    );
    const entry = rankingsCache?.data?.rankings?.find(item => item.showdownId === showdownId)
        || fallbackEntry
        || { showdownId, name: showdownId, position: null };

    const resolved = resolveChampionsPokemon(entry);
    const p = resolved.pokemon;
    currentModalPokemon = p || null;

    const formatLabel = getChampionsFormatLabel(modalFormat);
    const seasonLabel = getChampionsSeasonLabel(modalSeason);
    const safeShowdownId = escapeChampionsHtml(showdownId);

    const typeBadgesHtml = p && Array.isArray(p.types)
        ? p.types.map(t => {
            const tc = typeColors[t] || { bg: 'bg-slate-400', text: 'text-white' };
            return `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${tc.bg} ${tc.text}">${escapeChampionsHtml(t)}</span>`;
        }).join('')
        : '';

    const audioControlsHtml = p
        ? `<div class="grid grid-cols-2 gap-2 mt-3">
               <button type="button" onclick="playStatMelodyCurrent()" id="play-melody-btn"
                   class="py-2 px-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                   <i class="fa-solid fa-music"></i>
                   <span>種族値メロディ</span>
               </button>
               <button type="button" onclick="playPokemonCrySafeCurrent()" id="play-cry-btn"
                   class="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                   <i class="fa-solid fa-volume-high"></i>
                   <span>鳴き声を聴く</span>
               </button>
           </div>`
        : '';

    content.innerHTML = `
        <div class="p-5 sm:p-6 flex flex-col gap-5">
            <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-2 flex-wrap">
                    <span class="px-2.5 py-1 rounded-xl text-xs font-black bg-indigo-600 text-white">
                        ${escapeChampionsHtml(formatLabel)} ${entry.position ? `#${entry.position}位` : '詳細'}
                    </span>
                    <span class="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-600">
                        ${escapeChampionsHtml(seasonLabel)}
                    </span>
                </div>
                <button type="button" onclick="closeDetailModal()" aria-label="閉じる"
                    class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer transition-colors">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>

            <div class="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 rounded-2xl p-4 border border-slate-200/80">
                <div class="w-24 h-24 rounded-2xl bg-white border border-slate-200 flex items-center justify-center p-2 flex-shrink-0">
                    <img src="${escapeChampionsHtml(resolved.imageUrl)}"
                         alt="${escapeChampionsHtml(resolved.displayName)}"
                         onerror="handlePokemonImageError(this, ${resolved.imageId || 0}, ${resolved.baseId || 0})"
                         class="w-full h-full object-contain">
                </div>
                <div class="flex-grow text-center sm:text-left min-w-0 w-full">
                    <h3 class="text-xl font-black text-slate-800">${escapeChampionsHtml(resolved.displayName)}</h3>
                    <p class="text-xs font-semibold text-slate-400">${escapeChampionsHtml(resolved.englishName)}</p>
                    <div class="flex items-center justify-center sm:justify-start gap-1.5 flex-wrap mt-2">
                        ${typeBadgesHtml}
                        ${resolved.formLabel ? `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-700">${escapeChampionsHtml(resolved.formLabel)}</span>` : ''}
                        ${p ? `<span class="px-2 py-0.5 rounded text-[10px] font-black bg-red-50 text-red-600 border border-red-200">種族値合計 ${p.total}</span>` : ''}
                    </div>
                    ${audioControlsHtml}
                </div>
            </div>

            <!-- モーダル内 シングル / ダブルス切替 -->
            <div class="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button type="button" onclick="switchChampionsModalFormat('${safeShowdownId}', 'Singles')"
                    class="flex-1 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${modalFormat === 'Singles' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
                    シングルデータ
                </button>
                <button type="button" onclick="switchChampionsModalFormat('${safeShowdownId}', 'Doubles')"
                    class="flex-1 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${modalFormat === 'Doubles' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
                    ダブルスデータ
                </button>
            </div>

            <div id="champions-battle-detail-body" class="flex flex-col gap-3">
                <div class="py-8 text-center text-indigo-600 text-xs font-bold flex items-center justify-center gap-2">
                    <i class="fa-solid fa-circle-notch fa-spin text-base"></i>
                    <span>採用技・持ち物・特性・配分データを取得中...</span>
                </div>
            </div>

            <div class="pt-3 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] text-slate-400">
                <span id="champions-modal-meta-date"></span>
                <span>
                    Battle data provided by
                    <a href="https://championsbattledata.com/" target="_blank" rel="noopener noreferrer"
                        class="underline font-bold text-indigo-600 hover:text-indigo-800">Pokémon Champions Battle Data</a>
                </span>
            </div>
        </div>
    `;

    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modal.querySelector('#modal-content').classList.remove('scale-95');
    }, 10);

    try {
        const battleData = await fetchChampionsBattleData(modalFormat, showdownId, modalSeason);
        if (token !== _activeChampionsModalToken) return;

        const bodyEl = document.getElementById('champions-battle-detail-body');
        const dateEl = document.getElementById('champions-modal-meta-date');
        if (!bodyEl) return;

        if (dateEl) {
            if (battleData?.date) {
                dateEl.textContent = `集計日: ${battleData.date}`;
            } else if (rankingsCache?.data?.generatedAt) {
                dateEl.textContent = `最終更新: ${formatChampionsTimestamp(rankingsCache.data.generatedAt)}`;
            }
        }

        const grouped = {};
        for (const row of (battleData?.rows || [])) {
            const cat = row.category || 'other';
            if (!grouped[cat]) grouped[cat] = [];
            grouped[cat].push(row);
        }

        const sectionsHtml = CHAMPIONS_CATEGORY_CONFIG
            .map(cfg => renderChampionsBattleCategorySection(cfg, grouped[cfg.key] || []))
            .join('');

        bodyEl.innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${sectionsHtml}</div>`;
        resolveMissingChampionsTermsInBackground(battleData?.rows || [], token, grouped);
    } catch (err) {
        if (token !== _activeChampionsModalToken) return;
        const bodyEl = document.getElementById('champions-battle-detail-body');
        if (bodyEl) {
            bodyEl.innerHTML = `
                <div class="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-center text-rose-700 text-xs font-medium">
                    バトル詳細データの取得に失敗しました (${escapeChampionsHtml(err.message || '通信エラー')})。
                </div>
            `;
        }
    }
}

// ==========================================
// 姉妹サイト (Pokédamage) との共有キャッシュ同期
// ==========================================
let _sisterSiteStorageListenerBound = false;

function initSisterSiteCacheSync() {
    if (_sisterSiteStorageListenerBound || typeof window === 'undefined' || !window.addEventListener) return;
    _sisterSiteStorageListenerBound = true;

    window.addEventListener('storage', (e) => {
        if (!e || !e.key || !e.newValue) return;

        // 1. ポケモン図鑑キャッシュ (Pokédamage側でのPokeAPI同期結果を即座に併用)
        if (e.key === POKETONE_CACHE_KEY) {
            try {
                const rawList = JSON.parse(e.newValue);
                const migrated = cleanAndMigrateCachedPokemon(Array.isArray(rawList) ? rawList : []);
                const integrity = validatePokemonListIntegrity(migrated);
                if (!integrity.corrupted && integrity.cleanItems.length >= pokemonList.length) {
                    pokemonList = integrity.cleanItems;
                    rebuildDerivedPokemonMeta();
                    refreshSyncUi(currentAppMode === 'pokedex');
                }
            } catch (err) { }
            return;
        }

        // 2. Champions ランキング / 詳細キャッシュの共有同期
        if (e.key.startsWith(CHAMPIONS_CACHE_PREFIX)) {
            try {
                const parsed = JSON.parse(e.newValue);
                if (e.key.includes('rankings_') && isValidChampionsCacheRecord(parsed, 'rankings')) {
                    championsRankingsCache.set(e.key, parsed);
                    if (currentAppMode === 'champions') renderChampionsGrid();
                } else if (e.key.includes('battle_') && isValidChampionsCacheRecord(parsed, 'battle')) {
                    championsBattleCache.set(e.key, parsed);
                }
            } catch (err) { }
            return;
        }

        // 3. Champions 動的日本語辞書キャッシュの同期
        if (e.key === CHAMPIONS_DYNAMIC_I18N_KEY) {
            _championsDynamicI18n = null;
        }
    });
}
