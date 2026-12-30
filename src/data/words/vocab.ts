import type { Level, VocabEntry } from '../types'
import { N3_VOCAB_SRC } from './vocabN3'

// Kanji vocabulary used for 漢字読み (kanji reading) and 表記 (orthography) questions.
// Every word only uses kanji from the N5 / N4 lists, as on the real test.
// Format: written | reading | meaning

const N5 = `
学校|がっこう|school
学生|がくせい|student
先生|せんせい|teacher
先週|せんしゅう|last week
来週|らいしゅう|next week
今週|こんしゅう|this week
毎日|まいにち|every day
毎朝|まいあさ|every morning
毎週|まいしゅう|every week
今年|ことし|this year
今月|こんげつ|this month
今日|きょう|today
今|いま|now
午前|ごぜん|a.m.
午後|ごご|p.m.
半分|はんぶん|half
時間|じかん|time; hours
日本|にほん|Japan
日本語|にほんご|Japanese language
外国|がいこく|foreign country
外国人|がいこくじん|foreigner
会社|かいしゃ|company
電車|でんしゃ|train
電気|でんき|electricity; lights
天気|てんき|weather
元気|げんき|healthy; energetic
雨|あめ|rain
大雨|おおあめ|heavy rain
空|そら|sky
花|はな|flower
山|やま|mountain
川|かわ|river
名前|なまえ|name
友だち|ともだち|friend
男の子|おとこのこ|boy
女の子|おんなのこ|girl
男の人|おとこのひと|man
女の人|おんなのひと|woman
子ども|こども|child
父|ちち|(my) father
母|はは|(my) mother
目|め|eye
耳|みみ|ear
口|くち|mouth
手|て|hand
足|あし|foot; leg
右|みぎ|right
左|ひだり|left
上|うえ|above; top
下|した|below; under
中|なか|inside; middle
外|そと|outside
前|まえ|front; before
後ろ|うしろ|behind
東|ひがし|east
西|にし|west
南|みなみ|south
北|きた|north
北口|きたぐち|north exit
入口|いりぐち|entrance
出口|でぐち|exit
駅|えき|station
道|みち|road
店|みせ|shop
本|ほん|book
大きい|おおきい|big
小さい|ちいさい|small
高い|たかい|tall; expensive
安い|やすい|cheap
長い|ながい|long
新しい|あたらしい|new
古い|ふるい|old (things)
白い|しろい|white
赤い|あかい|red
青い|あおい|blue
多い|おおい|many
少ない|すくない|few
少し|すこし|a little
行く|いく|to go
来る|くる|to come
来ます|きます|come (polite)
出る|でる|to leave; go out
出す|だす|to take out; submit
入る|はいる|to enter
休む|やすむ|to rest; be absent
休み|やすみ|holiday; break
立つ|たつ|to stand
見る|みる|to see
見せる|みせる|to show
聞く|きく|to listen; ask
言う|いう|to say
話す|はなす|to speak
読む|よむ|to read
書く|かく|to write
食べる|たべる|to eat
飲む|のむ|to drink
買う|かう|to buy
会う|あう|to meet
分かる|わかる|to understand
生まれる|うまれる|to be born
一つ|ひとつ|one (thing)
二つ|ふたつ|two (things)
三つ|みっつ|three (things)
四つ|よっつ|four (things)
五つ|いつつ|five (things)
六つ|むっつ|six (things)
七つ|ななつ|seven (things)
八つ|やっつ|eight (things)
九つ|ここのつ|nine (things)
一人|ひとり|one person
二人|ふたり|two people
一日|ついたち|1st of the month
二日|ふつか|2nd of the month; two days
三日|みっか|3rd; three days
四日|よっか|4th; four days
五日|いつか|5th; five days
六日|むいか|6th; six days
七日|なのか|7th; seven days
八日|ようか|8th; eight days
九日|ここのか|9th; nine days
十日|とおか|10th; ten days
二十日|はつか|20th; twenty days
四月|しがつ|April
七月|しちがつ|July
九月|くがつ|September
四時|よじ|four o'clock
九時|くじ|nine o'clock
六百|ろっぴゃく|six hundred
八百|はっぴゃく|eight hundred
三百|さんびゃく|three hundred
三千|さんぜん|three thousand
一万円|いちまんえん|10,000 yen
十分|じゅっぷん|ten minutes
一分|いっぷん|one minute
六分|ろっぷん|six minutes
火曜日|かようび|Tuesday
水曜日|すいようび|Wednesday
木曜日|もくようび|Thursday
金曜日|きんようび|Friday
土曜日|どようび|Saturday
日曜日|にちようび|Sunday
月曜日|げつようび|Monday
大学|だいがく|university
中学校|ちゅうがっこう|junior high school
水|みず|water
お金|おかね|money
車|くるま|car
何人|なんにん|how many people
何|なに|what
国|くに|country
大人|おとな|adult
`

const N4 = `
家族|かぞく|family
兄|あに|(my) older brother
姉|あね|(my) older sister
弟|おとうと|younger brother
妹|いもうと|younger sister
親|おや|parent
医者|いしゃ|doctor
病院|びょういん|hospital
病気|びょうき|illness
薬|くすり|medicine
会社員|かいしゃいん|office worker
店員|てんいん|shop clerk
研究|けんきゅう|research
試験|しけん|exam
質問|しつもん|question
問題|もんだい|problem; question
答え|こたえ|answer
答える|こたえる|to answer
意味|いみ|meaning
説明|せつめい|explanation
注意|ちゅうい|caution; attention
用意|ようい|preparation
用事|ようじ|errand; things to do
特に|とくに|especially
特別|とくべつ|special
別|べつ|different; separate
世界|せかい|world
地図|ちず|map
図書館|としょかん|library
映画|えいが|movie
映画館|えいがかん|movie theater
写真|しゃしん|photograph
音楽|おんがく|music
歌|うた|song
歌う|うたう|to sing
楽しい|たのしい|fun; enjoyable
英語|えいご|English
漢字|かんじ|kanji
文字|もじ|letter; character
作文|さくぶん|composition; essay
小説|しょうせつ|novel
料理|りょうり|cooking; cuisine
野菜|やさい|vegetables
牛肉|ぎゅうにく|beef
肉|にく|meat
朝ご飯|あさごはん|breakfast
昼ご飯|ひるごはん|lunch
夕方|ゆうがた|evening
夕飯|ゆうはん|dinner
食堂|しょくどう|cafeteria
お茶|おちゃ|green tea
味|あじ|taste
品物|しなもの|goods
物|もの|thing
建物|たてもの|building
着物|きもの|kimono
洋服|ようふく|Western clothes
服|ふく|clothes
着る|きる|to wear (upper body)
着く|つく|to arrive
春|はる|spring
夏|なつ|summer
秋|あき|autumn
冬|ふゆ|winter
暑い|あつい|hot (weather)
寒い|さむい|cold (weather)
暗い|くらい|dark
明るい|あかるい|bright
重い|おもい|heavy
軽い|かるい|light (weight)
強い|つよい|strong
弱い|よわい|weak
近い|ちかい|near
遠い|とおい|far
広い|ひろい|wide; spacious
早い|はやい|early
短い|みじかい|short
低い|ひくい|low; short (height)
悪い|わるい|bad
正しい|ただしい|correct
同じ|おなじ|same
有名|ゆうめい|famous
不便|ふべん|inconvenient
親切|しんせつ|kind
大切|たいせつ|important; precious
急に|きゅうに|suddenly
急ぐ|いそぐ|to hurry
急行|きゅうこう|express train
特急|とっきゅう|limited express
運動|うんどう|exercise
運転|うんてん|driving
運ぶ|はこぶ|to carry
自転車|じてんしゃ|bicycle
自動車|じどうしゃ|automobile
自分|じぶん|oneself
乗る|のる|to ride; get on
動く|うごく|to move
働く|はたらく|to work
走る|はしる|to run
歩く|あるく|to walk
止まる|とまる|to stop
止める|とめる|to stop (something)
送る|おくる|to send
借りる|かりる|to borrow
貸す|かす|to lend
売る|うる|to sell
売り場|うりば|sales counter
持つ|もつ|to hold; have
待つ|まつ|to wait
使う|つかう|to use
作る|つくる|to make
切る|きる|to cut
切手|きって|stamp
洗う|あらう|to wash
始まる|はじまる|to begin
始める|はじめる|to start (something)
終わる|おわる|to end
集まる|あつまる|to gather
集める|あつめる|to collect
習う|ならう|to learn
教える|おしえる|to teach
考える|かんがえる|to think
思う|おもう|to think; feel
知る|しる|to know
住む|すむ|to live
帰る|かえる|to return home
起きる|おきる|to get up
開く|あく|to open (intr.)
開ける|あける|to open (tr.)
引く|ひく|to pull
建てる|たてる|to build
進む|すすむ|to advance
死ぬ|しぬ|to die
光る|ひかる|to shine
回る|まわる|to turn around
通る|とおる|to pass through
通う|かよう|to commute
発音|はつおん|pronunciation
出発|しゅっぱつ|departure
旅行|りょこう|travel
世話|せわ|care; looking after
仕事|しごと|work; job
工場|こうじょう|factory
場所|ばしょ|place
所|ところ|place
住所|じゅうしょ|address
台所|だいどころ|kitchen
教室|きょうしつ|classroom
会場|かいじょう|venue
音|おと|sound
声|こえ|voice
顔|かお|face
頭|あたま|head
首|くび|neck
心|こころ|heart
気分|きぶん|feeling; mood
色|いろ|color
黒い|くろい|black
海|うみ|sea
池|いけ|pond
森|もり|forest
林|はやし|grove
村|むら|village
町|まち|town
市|し|city
県|けん|prefecture
区|く|ward
京都|きょうと|Kyoto
東京|とうきょう|Tokyo
都合|つごう|convenience; circumstances
試合|しあい|match; game
一度|いちど|once
今度|こんど|next time
去年|きょねん|last year
来年|らいねん|next year
昼|ひる|noon; daytime
夜|よる|night
朝|あさ|morning
犬|いぬ|dog
鳥|とり|bird
牛|うし|cow
紙|かみ|paper
手紙|てがみ|letter
主人|しゅじん|husband
銀行|ぎんこう|bank
売店|ばいてん|kiosk
屋上|おくじょう|rooftop
本屋|ほんや|bookstore
時計|とけい|clock; watch
計画|けいかく|plan
以上|いじょう|or more; above
以下|いか|or less; below
真ん中|まんなか|the very middle
`

function parse(src: string, l: Level): VocabEntry[] {
  return src
    .trim()
    .split('\n')
    .map((line) => {
      const [w, r, m] = line.split('|')
      return { w, r, m, l }
    })
}

const N54 = [...parse(N5, 5), ...parse(N4, 4)]
const have = new Set(N54.map((v) => v.w))
/** N3 words (skipping any already on the N5/N4 lists, and repeats) */
export const VOCAB: VocabEntry[] = [...N54, ...parse(N3_VOCAB_SRC, 3).filter((v) => !have.has(v.w) && have.add(v.w))]
