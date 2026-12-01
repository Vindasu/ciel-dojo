import type { DictWord } from '../lib/dict'

/** Words that appear in passages but aren't in the vocab list. Format: written|reading|meaning (level is worked out from the kanji lists) */
const RAW = `
人|ひと|person
日|ひ|day; sun
家|いえ|house; home
木|き|tree
窓|まど|window
背|せ|height (of a person); back
雲|くも|cloud
魚|さかな|fish
体|からだ|body
次|つぎ|next
晩|ばん|evening; night
円|えん|yen; circle
時|とき|time; when
半|はん|half; half past (:30)
十|じゅう|ten
気|き|spirit; mind (気がつく = to notice)
葉|は|leaf
屋|や|shop; store (パン屋 = bakery)
客|きゃく|guest; customer (お客さん)
飯|はん|meal; rice (ご飯 = ごはん)
田中|たなか|Tanaka (family name)
山田|やまだ|Yamada (family name)
山本|やまもと|Yamamoto (family name)
明日|あした|tomorrow
会議|かいぎ|meeting
会議室|かいぎしつ|meeting room
資料|しりょう|materials; handouts
電話|でんわ|telephone; phone call
予定|よてい|plan; schedule
先月|せんげつ|last month
来月|らいげつ|next month
毎月|まいつき|every month
毎晩|まいばん|every night
週末|しゅうまつ|weekend
三日間|みっかかん|three days
最後|さいご|last; the end
最近|さいきん|recently; lately
初め|はじめ|the beginning; at first
初めて|はじめて|for the first time
失敗|しっぱい|failure; mistake
大変|たいへん|hard; tough; very
変わる|かわる|to change
好き|すき|to like; fond of
大好き|だいすき|to love; really like
呼ぶ|よぶ|to call; to invite
宿題|しゅくだい|homework
授業|じゅぎょう|class; lesson
研究室|けんきゅうしつ|professor's office; lab
富士山|ふじさん|Mt. Fuji
登る|のぼる|to climb
一度|いちど|once; one time
心配|しんぱい|worry; to be worried
空気|くうき|air
途中|とちゅう|on the way; halfway
続ける|つづける|to continue; keep doing
小屋|こや|hut; cabin
泊まる|とまる|to stay overnight
日の出|ひので|sunrise
太陽|たいよう|the sun
感動|かんどう|being deeply moved
疲れる|つかれる|to get tired
全部|ぜんぶ|all; everything
忘れる|わすれる|to forget
絶対|ぜったい|definitely; absolutely
寝る|ねる|to sleep; to go to bed
寝室|しんしつ|bedroom
画面|がめん|screen
眠る|ねむる|to sleep; fall asleep
眠れる|ねむれる|to be able to sleep
慣れる|なれる|to get used to
気持ち|きもち|feeling; mood
水泳|すいえい|swimming
料金|りょうきん|fee; charge
申し込み|もうしこみ|application; sign-up
申し込む|もうしこむ|to apply; to sign up
受付|うけつけ|reception (desk)
小学生|しょうがくせい|elementary school student
大学生|だいがくせい|university student
女性|じょせい|woman
注文|ちゅうもん|order (food, goods)
引き|びき|discount (100円引き = 100 yen off)
過ごす|すごす|to spend (time)
黄色|きいろ|yellow
紅葉|こうよう|autumn leaves
覚える|おぼえる|to memorize; to learn
公園|こうえん|park
通う|かよう|to commute; attend regularly
降り|ふり|falling (rain/snow) — from 降る
降る|ふる|to fall (rain, snow)
降りる|おりる|to get off (a bus, train)
難しい|むずかしい|difficult
返す|かえす|to give back; return
社員|しゃいん|employee; staff
花火|はなび|fireworks
花火大会|はなびたいかい|fireworks festival
冷たい|つめたい|cold (to the touch)
部屋|へや|room
遅れる|おくれる|to be late
痛い|いたい|painful; sore
趣味|しゅみ|hobby
今日中|きょうじゅう|by the end of today
知らせる|しらせる|to let someone know
使う|つかう|to use
借りる|かりる|to borrow
図書館|としょかん|library
夜|よる|night
夕方|ゆうがた|evening
大人|おとな|adult
子ども|こども|child
病院|びょういん|hospital
朝|あさ|morning
雨|あめ|rain
早く|はやく|early; quickly
近く|ちかく|nearby
始める|はじめる|to start
始め|はじめ|start (降り始める = start to rain)
道|みち|road; way
多い|おおい|many; a lot
会社|かいしゃ|company
外|そと|outside
午後|ごご|afternoon; p.m.
午前|ごぜん|morning; a.m.
走る|はしる|to run
冬|ふゆ|winter
夏|なつ|summer
秋|あき|autumn
春|はる|spring
季節|きせつ|season
国|くに|country
色|いろ|color
写真|しゃしん|photo
店長|てんちょう|store manager
店|みせ|shop
家族|かぞく|family
父|ちち|(my) father
母|はは|(my) mother
兄|あに|(my) older brother
姉|あね|(my) older sister
弟|おとうと|(my) younger brother
妹|いもうと|(my) younger sister
会社員|かいしゃいん|office worker
料理|りょうり|cooking; dish
上手|じょうず|good at; skilled
大学|だいがく|university
今年|ことし|this year
友だち|ともだち|friend
引っこし|ひっこし|moving house
`

export const GLOSSARY: DictWord[] = RAW.trim()
  .split('\n')
  .filter(Boolean)
  .map((line) => {
    const [w, r, m] = line.split('|')
    return { w, r, m, l: 4 as const }
  })
