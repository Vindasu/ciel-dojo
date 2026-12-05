// Hiragana / katakana tables for the kana dojo. [hiragana, katakana, romaji]
export type Kana = [string, string, string]

export interface KanaRow {
  id: string
  label: string
  set: 'basic' | 'dakuten' | 'combo'
  kana: Kana[]
}

const row = (id: string, label: string, set: KanaRow['set'], s: string): KanaRow => ({
  id,
  label,
  set,
  kana: s.split(' ').map((t) => t.split(',') as Kana),
})

export const KANA_ROWS: KanaRow[] = [
  row('a', 'あ', 'basic', 'あ,ア,a い,イ,i う,ウ,u え,エ,e お,オ,o'),
  row('k', 'か', 'basic', 'か,カ,ka き,キ,ki く,ク,ku け,ケ,ke こ,コ,ko'),
  row('s', 'さ', 'basic', 'さ,サ,sa し,シ,shi す,ス,su せ,セ,se そ,ソ,so'),
  row('t', 'た', 'basic', 'た,タ,ta ち,チ,chi つ,ツ,tsu て,テ,te と,ト,to'),
  row('n', 'な', 'basic', 'な,ナ,na に,ニ,ni ぬ,ヌ,nu ね,ネ,ne の,ノ,no'),
  row('h', 'は', 'basic', 'は,ハ,ha ひ,ヒ,hi ふ,フ,fu へ,ヘ,he ほ,ホ,ho'),
  row('m', 'ま', 'basic', 'ま,マ,ma み,ミ,mi む,ム,mu め,メ,me も,モ,mo'),
  row('y', 'や', 'basic', 'や,ヤ,ya ゆ,ユ,yu よ,ヨ,yo'),
  row('r', 'ら', 'basic', 'ら,ラ,ra り,リ,ri る,ル,ru れ,レ,re ろ,ロ,ro'),
  row('w', 'わ', 'basic', 'わ,ワ,wa を,ヲ,wo ん,ン,n'),
  row('g', 'が', 'dakuten', 'が,ガ,ga ぎ,ギ,gi ぐ,グ,gu げ,ゲ,ge ご,ゴ,go'),
  row('z', 'ざ', 'dakuten', 'ざ,ザ,za じ,ジ,ji ず,ズ,zu ぜ,ゼ,ze ぞ,ゾ,zo'),
  row('d', 'だ', 'dakuten', 'だ,ダ,da ぢ,ヂ,ji づ,ヅ,zu で,デ,de ど,ド,do'),
  row('b', 'ば', 'dakuten', 'ば,バ,ba び,ビ,bi ぶ,ブ,bu べ,ベ,be ぼ,ボ,bo'),
  row('p', 'ぱ', 'dakuten', 'ぱ,パ,pa ぴ,ピ,pi ぷ,プ,pu ぺ,ペ,pe ぽ,ポ,po'),
  row('ky', 'きゃ', 'combo', 'きゃ,キャ,kya きゅ,キュ,kyu きょ,キョ,kyo ぎゃ,ギャ,gya ぎゅ,ギュ,gyu ぎょ,ギョ,gyo'),
  row('sy', 'しゃ', 'combo', 'しゃ,シャ,sha しゅ,シュ,shu しょ,ショ,sho じゃ,ジャ,ja じゅ,ジュ,ju じょ,ジョ,jo'),
  row('ty', 'ちゃ', 'combo', 'ちゃ,チャ,cha ちゅ,チュ,chu ちょ,チョ,cho にゃ,ニャ,nya にゅ,ニュ,nyu にょ,ニョ,nyo'),
  row('hy', 'ひゃ', 'combo', 'ひゃ,ヒャ,hya ひゅ,ヒュ,hyu ひょ,ヒョ,hyo びゃ,ビャ,bya びゅ,ビュ,byu びょ,ビョ,byo ぴゃ,ピャ,pya ぴゅ,ピュ,pyu ぴょ,ピョ,pyo'),
  row('my', 'みゃ', 'combo', 'みゃ,ミャ,mya みゅ,ミュ,myu みょ,ミョ,myo りゃ,リャ,rya りゅ,リュ,ryu りょ,リョ,ryo'),
]

/** Pairs people mix up — used as wrong answers first. */
export const LOOKALIKE: string[][] = [
  ['ぬ', 'め', 'ね'], ['わ', 'れ', 'ね'], ['る', 'ろ'], ['は', 'ほ', 'け'], ['さ', 'ち', 'き'], ['い', 'り', 'こ'], ['あ', 'お', 'め'],
  ['く', 'へ'], ['う', 'ら', 'つ'], ['ま', 'も', 'よ'], ['た', 'な'], ['し', 'つ', 'も'], ['そ', 'ろ'],
  ['シ', 'ツ'], ['ソ', 'ン'], ['ク', 'タ', 'ケ'], ['ユ', 'コ', 'ヨ'], ['ウ', 'ワ', 'フ', 'ラ'], ['ノ', 'メ', 'ヌ'], ['チ', 'テ'],
  ['ア', 'マ'], ['ル', 'レ'], ['セ', 'ヤ'], ['ロ', 'コ'], ['ホ', 'オ'], ['ナ', 'メ'], ['エ', 'ニ', 'ユ'], ['カ', 'ヤ', '力'],
]

/** Short everyday words for word-reading drills: [word in kana, meaning] */
export const KANA_WORDS: [string, string][] = [
  ['ねこ', 'cat'], ['いぬ', 'dog'], ['さかな', 'fish'], ['とり', 'bird'], ['みず', 'water'], ['おちゃ', 'tea'], ['ごはん', 'rice; meal'],
  ['くるま', 'car'], ['でんしゃ', 'train'], ['きっぷ', 'ticket'], ['えき', 'station'], ['みせ', 'shop'], ['がっこう', 'school'], ['せんせい', 'teacher'],
  ['ともだち', 'friend'], ['かぞく', 'family'], ['あさ', 'morning'], ['よる', 'night'], ['きょう', 'today'], ['あした', 'tomorrow'], ['きのう', 'yesterday'],
  ['やま', 'mountain'], ['うみ', 'sea'], ['かわ', 'river'], ['そら', 'sky'], ['あめ', 'rain'], ['ゆき', 'snow'], ['はな', 'flower'], ['しゃしん', 'photo'],
  ['りょこう', 'trip'], ['びょういん', 'hospital'], ['ぎゅうにゅう', 'milk'], ['じてんしゃ', 'bicycle'], ['ちょっと', 'a little'], ['おいしい', 'tasty'],
  ['たのしい', 'fun'], ['さむい', 'cold'], ['あつい', 'hot'], ['おおきい', 'big'], ['ちいさい', 'small'], ['たべる', 'eat'], ['のむ', 'drink'], ['みる', 'see'],
  ['テレビ', 'TV'], ['コーヒー', 'coffee'], ['パン', 'bread'], ['ホテル', 'hotel'], ['カメラ', 'camera'], ['ノート', 'notebook'], ['スキー', 'skiing'],
  ['スノーボード', 'snowboard'], ['レストラン', 'restaurant'], ['コンビニ', 'convenience store'], ['タクシー', 'taxi'], ['バス', 'bus'], ['チケット', 'ticket'],
  ['ゲーム', 'game'], ['ジュース', 'juice'], ['ケーキ', 'cake'], ['シャツ', 'shirt'], ['メール', 'email'], ['アメリカ', 'America'], ['ピザ', 'pizza'],
]
