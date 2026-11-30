import type { KanjiEntry, Level } from './types'

// Format: kanji | on'yomi (katakana) | kun'yomi (hiragana, okurigana after ".") | meaning
// Lists follow the widely used post-2010 N5/N4 kanji lists (JLPT stopped publishing
// official lists in 2010; these match JLPT Sensei / Tanos / JLPT practice workbooks).

const N5 = `
一|イチ、イツ|ひと、ひと.つ|one
二|ニ|ふた、ふた.つ|two
三|サン|み、み.つ、みっ.つ|three
四|シ|よ、よ.つ、よっ.つ、よん|four
五|ゴ|いつ、いつ.つ|five
六|ロク|む、む.つ、むっ.つ|six
七|シチ|なな、なな.つ、なの|seven
八|ハチ|や、や.つ、やっ.つ、よう|eight
九|キュウ、ク|ここの、ここの.つ|nine
十|ジュウ、ジッ|とお、と|ten
百|ヒャク|—|hundred
千|セン|ち|thousand
万|マン、バン|—|ten thousand
円|エン|まる.い|yen; circle
日|ニチ、ジツ|ひ、か|day; sun
月|ゲツ、ガツ|つき|month; moon
火|カ|ひ|fire
水|スイ|みず|water
木|モク、ボク|き|tree; wood
金|キン、コン|かね|gold; money
土|ド、ト|つち|earth; soil
曜|ヨウ|—|weekday
年|ネン|とし|year
時|ジ|とき|time; hour
分|ブン、フン、ブ|わ.かる、わ.ける|minute; part; understand
半|ハン|なか.ば|half
今|コン、キン|いま|now
週|シュウ|—|week
毎|マイ|ごと|every
何|カ|なに、なん|what
前|ゼン|まえ|before; front
後|ゴ、コウ|あと、うし.ろ、のち|after; behind
午|ゴ|—|noon
上|ジョウ|うえ、あ.げる、あ.がる、のぼ.る|up; above
下|カ、ゲ|した、さ.げる、くだ.さる、お.りる|down; below
左|サ|ひだり|left
右|ウ、ユウ|みぎ|right
中|チュウ|なか|middle; inside
外|ガイ、ゲ|そと、ほか|outside
東|トウ|ひがし|east
西|セイ、サイ|にし|west
南|ナン|みなみ|south
北|ホク|きた|north
名|メイ、ミョウ|な|name
大|ダイ、タイ|おお.きい|big
小|ショウ|ちい.さい、こ|small
高|コウ|たか.い|tall; expensive
安|アン|やす.い|cheap; peaceful
長|チョウ|なが.い|long; chief
新|シン|あたら.しい|new
古|コ|ふる.い|old
白|ハク|しろ、しろ.い|white
多|タ|おお.い|many
少|ショウ|すく.ない、すこ.し|few; a little
山|サン|やま|mountain
川|セン|かわ|river
田|デン|た|rice field
天|テン|あめ|heaven; sky
気|キ、ケ|—|spirit; air
雨|ウ|あめ|rain
電|デン|—|electricity
車|シャ|くるま|car; vehicle
駅|エキ|—|station
道|ドウ|みち|road; way
店|テン|みせ|shop
社|シャ|やしろ|company; shrine
校|コウ|—|school
学|ガク|まな.ぶ|study; learning
生|セイ、ショウ|い.きる、う.まれる、なま|life; birth; raw
先|セン|さき|previous; ahead
会|カイ|あ.う|meet
話|ワ|はな.す、はなし|talk; story
語|ゴ|かた.る|language; word
読|ドク|よ.む|read
書|ショ|か.く|write
聞|ブン|き.く、き.こえる|hear; ask
見|ケン|み.る、み.える、み.せる|see
言|ゲン、ゴン|い.う、こと|say
食|ショク|た.べる、く.う|eat
飲|イン|の.む|drink
買|バイ|か.う|buy
行|コウ、ギョウ|い.く、おこな.う|go
来|ライ|く.る、き.ます、こ.ない|come
出|シュツ|で.る、だ.す|exit; put out
入|ニュウ|はい.る、い.れる|enter; put in
休|キュウ|やす.む|rest
立|リツ|た.つ、た.てる|stand
父|フ|ちち|father
母|ボ|はは|mother
子|シ、ス|こ|child
女|ジョ、ニョ|おんな|woman
男|ダン、ナン|おとこ|man
人|ジン、ニン|ひと|person
友|ユウ|とも|friend
目|モク|め|eye
耳|ジ|みみ|ear
口|コウ、ク|くち|mouth
手|シュ|て|hand
足|ソク|あし、た.りる|foot; leg; enough
力|リョク、リキ|ちから|power
本|ホン|もと|book; origin
国|コク|くに|country
花|カ|はな|flower
空|クウ|そら、あ.く、から|sky; empty
赤|セキ|あか、あか.い|red
青|セイ|あお、あお.い|blue
`

const N4 = `
悪|アク|わる.い|bad
暗|アン|くら.い|dark
医|イ|—|medicine; doctor
意|イ|—|meaning; mind
以|イ|—|by means of; (以上/以下)
引|イン|ひ.く|pull
院|イン|—|institution (病院, 大学院)
員|イン|—|member (会社員, 店員)
運|ウン|はこ.ぶ|carry; luck
英|エイ|—|England; English
映|エイ|うつ.る、うつ.す|reflect; project (映画)
遠|エン|とお.い|far
屋|オク|や|roof; shop (本屋)
音|オン|おと、ね|sound
歌|カ|うた、うた.う|song; sing
夏|カ|なつ|summer
家|カ、ケ|いえ、や|house; family
画|ガ、カク|—|picture; stroke
海|カイ|うみ|sea
回|カイ|まわ.る、まわ.す|times; turn around
開|カイ|あ.く、あ.ける、ひら.く|open
界|カイ|—|world (世界)
楽|ガク、ラク|たの.しい|music; fun; comfort
館|カン|—|large building (図書館)
漢|カン|—|China (漢字)
寒|カン|さむ.い|cold (weather)
顔|ガン|かお|face
帰|キ|かえ.る|return home
起|キ|お.きる、お.こす|get up; wake
究|キュウ|—|research (研究)
急|キュウ|いそ.ぐ|hurry; sudden
牛|ギュウ|うし|cow
去|キョ|さ.る|leave; past (去年)
強|キョウ|つよ.い|strong
教|キョウ|おし.える|teach
京|キョウ|—|capital (東京)
業|ギョウ|—|business; industry (授業)
近|キン|ちか.い|near
銀|ギン|—|silver (銀行)
区|ク|—|ward; district
計|ケイ|はか.る|measure (時計)
兄|ケイ、キョウ|あに|older brother
軽|ケイ|かる.い|light (weight)
犬|ケン|いぬ|dog
研|ケン|と.ぐ|polish; research (研究)
県|ケン|—|prefecture
建|ケン|た.てる、た.つ|build
験|ケン|—|test (試験, 経験)
元|ゲン、ガン|もと|origin (元気)
工|コウ|—|craft; construction
広|コウ|ひろ.い|wide
考|コウ|かんが.える|think
光|コウ|ひか.る、ひかり|light; shine
好|コウ|す.き|like
合|ゴウ|あ.う|fit; match
黒|コク|くろ、くろ.い|black
菜|サイ|な|vegetable (野菜)
作|サク、サ|つく.る|make
産|サン|う.む|produce; give birth
紙|シ|かみ|paper
思|シ|おも.う|think
姉|シ|あね|older sister
止|シ|と.まる、と.める|stop
市|シ|いち|city; market
仕|シ|つか.える|serve (仕事)
死|シ|し.ぬ|die
使|シ|つか.う|use
始|シ|はじ.まる、はじ.める|begin
試|シ|ため.す|try; test
私|シ|わたし|I; private
字|ジ|—|character; letter
自|ジ|みずか.ら|oneself (自分)
事|ジ|こと|thing; matter
持|ジ|も.つ|hold; have
室|シツ|—|room
質|シツ|—|quality; question (質問)
写|シャ|うつ.す|copy; photograph (写真)
者|シャ|もの|person (医者)
借|シャク|か.りる|borrow
弱|ジャク|よわ.い|weak
首|シュ|くび|neck
主|シュ|ぬし、おも|master; main
秋|シュウ|あき|autumn
集|シュウ|あつ.まる、あつ.める|gather
習|シュウ|なら.う|learn
終|シュウ|お.わる、お.える|end
住|ジュウ|す.む|live; reside
重|ジュウ|おも.い|heavy
春|シュン|はる|spring
所|ショ|ところ|place
暑|ショ|あつ.い|hot (weather)
場|ジョウ|ば|place; location
乗|ジョウ|の.る|ride
色|ショク|いろ|color
森|シン|もり|forest
心|シン|こころ|heart; mind
親|シン|おや、した.しい|parent; intimate
真|シン|ま|true (写真, 真ん中)
進|シン|すす.む|advance
図|ズ、ト|はか.る|map; drawing (図書館)
正|セイ、ショウ|ただ.しい|correct
声|セイ|こえ|voice
世|セ、セイ|よ|world; generation
夕|セキ|ゆう|evening
切|セツ|き.る|cut
説|セツ|と.く|explain (小説, 説明)
洗|セン|あら.う|wash
早|ソウ|はや.い|early
走|ソウ|はし.る|run
送|ソウ|おく.る|send
族|ゾク|—|tribe; family (家族)
村|ソン|むら|village
待|タイ|ま.つ|wait
貸|タイ|か.す|lend
台|ダイ、タイ|—|stand; counter for machines
代|ダイ|か.わる|substitute; fee; generation
題|ダイ|—|topic (問題, 宿題)
短|タン|みじか.い|short
知|チ|し.る|know
地|チ、ジ|—|ground (地図, 地下鉄)
池|チ|いけ|pond
茶|チャ、サ|—|tea
着|チャク|き.る、つ.く|wear; arrive
昼|チュウ|ひる|noon; daytime
注|チュウ|そそ.ぐ|pour; attention (注意)
町|チョウ|まち|town
鳥|チョウ|とり|bird
朝|チョウ|あさ|morning
通|ツウ|とお.る、かよ.う|pass through; commute
弟|ダイ、テイ|おとうと|younger brother
低|テイ|ひく.い|low
転|テン|ころ.ぶ|turn; roll (自転車)
都|ト、ツ|みやこ|capital; metropolis
度|ド|たび|degree; times
答|トウ|こた.える、こた.え|answer
冬|トウ|ふゆ|winter
頭|トウ、ズ|あたま|head
同|ドウ|おな.じ|same
動|ドウ|うご.く|move
堂|ドウ|—|hall (食堂)
働|ドウ|はたら.く|work
特|トク|—|special
肉|ニク|—|meat
売|バイ|う.る|sell
発|ハツ|—|depart; emit (出発)
飯|ハン|めし|cooked rice; meal
病|ビョウ|やまい|illness
品|ヒン|しな|goods; article
不|フ、ブ|—|un-; not
風|フウ|かぜ|wind; style
服|フク|—|clothes
物|ブツ、モツ|もの|thing
文|ブン、モン|ふみ|sentence; writing
別|ベツ|わか.れる|separate; different
勉|ベン|—|exertion (勉強)
便|ベン、ビン|たよ.り|convenience; mail
歩|ホ|ある.く|walk
方|ホウ|かた|direction; person (polite)
妹|マイ|いもうと|younger sister
味|ミ|あじ|taste
民|ミン|たみ|people
明|メイ|あか.るい、あ.ける|bright
門|モン|かど|gate
問|モン|と.う|question
夜|ヤ|よる、よ|night
野|ヤ|の|field (野菜)
薬|ヤク|くすり|medicine
有|ユウ|あ.る|exist; have (有名)
用|ヨウ|もち.いる|use; business (用事)
洋|ヨウ|—|ocean; Western (洋服)
理|リ|—|reason; logic (料理)
旅|リョ|たび|travel
料|リョウ|—|fee; materials (料理)
林|リン|はやし|grove
`

function parse(src: string, l: Level): KanjiEntry[] {
  return src
    .trim()
    .split('\n')
    .map((line) => {
      const [k, on, kun, m] = line.split('|')
      return { k, on, kun, m, l }
    })
}

export const KANJI: KanjiEntry[] = [...parse(N5, 5), ...parse(N4, 4)]

/** "き.る、つ.く" → "き(る)、つ(く)" — the part in parentheses is the okurigana (hiragana written after the kanji). */
export const kunText = (kun: string) => kun.replace(/([^、.]+)\.([^、]+)/g, '$1($2)')

/** Split one kun reading into the kanji's own reading and the okurigana: "き.る" → { stem: "き", oku: "る" }. */
export const kunParts = (kun: string) =>
  kun === '—'
    ? []
    : kun.split('、').map((r) => {
        const [stem, oku = ''] = r.split('.')
        return { stem, oku }
      })
