import type { DictWord } from '../../lib/japanese/dict'

/** Words that appear in passages but aren't in the vocab list. Format: written|reading|meaning (level is worked out from the kanji lists) */
const RAW = `
鳴く|なく|(animal) cry; sing
歴史|れきし|history
気温|きおん|temperature (air)
予報|よほう|forecast
打ち合わせ|うちあわせ|meeting (to arrange things)
予約|よやく|reservation
燃える|もえる|burn
燃えるごみ|もえるごみ|burnable garbage
第|だい|No. (ordinal prefix)
雑誌|ざっし|magazine
管理人|かんりにん|building manager
形|かたち|shape
日記|にっき|diary
温める|あたためる|warm up; heat
宅配便|たくはいびん|home delivery (parcel)
受け取る|うけとる|receive
玄関|げんかん|entrance (of a house)
静か|しずか|quiet
参加|さんか|participation
参加する|さんかする|take part
材料|ざいりょう|ingredients; materials
材料代|ざいりょうだい|cost of materials
当日|とうじつ|on the day
美術館|びじゅつかん|art museum
学生証|がくせいしょう|student ID card
全員|ぜんいん|everyone
過ぎる|すぎる|pass; go past
驚く|おどろく|be surprised
文章|ぶんしょう|text; writing
桜|さくら|cherry blossom
部長|ぶちょう|department manager
文化|ぶんか|culture
出張|しゅっちょう|business trip
鈴木|すずき|Suzuki (name)
迷惑|めいわく|trouble; inconvenience
看護師|かんごし|nurse
選手|せんしゅ|player; athlete
当たる|あたる|hit; win (a prize)
菓子|かし|sweets; snacks
覧|らん|(ご覧になる) see — honorific
事務所|じむしょ|office
何番|なんばん|what number
約束|やくそく|promise; appointment
怒る|おこる|get angry
財布|さいふ|wallet
塩|しお|salt
卒業|そつぎょう|graduation
卒業する|そつぎょうする|graduate
修理|しゅうり|repair
届く|とどく|arrive; be delivered
届ける|とどける|deliver
吸う|すう|smoke; breathe in
辞書|じしょ|dictionary
皿|さら|plate
お皿|おさら|plate
落とす|おとす|drop; lose
落ちる|おちる|fall; fail (a test)
点|てん|point; score
取る|とる|take; get
郵便局|ゆうびんきょく|post office
遅い|おそい|late; slow
寺|てら|temple
お寺|おてら|temple
本当|ほんとう|truth; really
口紅|くちべに|lipstick
最も|もっとも|most
昨日|きのう|yesterday
練習|れんしゅう|practice
座る|すわる|sit
荷物|にもつ|luggage; parcel
遊ぶ|あそぶ|play; hang out
熱|ねつ|fever; heat
留学|りゅうがく|studying abroad
大阪|おおさか|Osaka
支店|してん|branch office
天気予報|てんきよほう|weather forecast
並ぶ|ならぶ|line up
雪|ゆき|snow
押す|おす|push; press
宝くじ|たからくじ|lottery ticket
新幹線|しんかんせん|bullet train
掃除|そうじ|cleaning
洗濯|せんたく|laundry
辛い|からい|spicy
機械|きかい|machine
誕生日|たんじょうび|birthday
お菓子|おかし|sweets; snacks
喜ぶ|よろこぶ|be glad
申す|もうす|(humble) say; be called
参る|まいる|(humble) go; come
拝見|はいけん|(humble) seeing
拝見する|はいけんする|(humble) see; look at
ご覧になる|ごらんになる|(honorific) see; look at
留守|るす|being out; not at home
隣|となり|next door; next to
変|へん|strange
合格|ごうかく|passing (an exam)
危ない|あぶない|dangerous
甘い|あまい|sweet
置く|おく|put; place
閉める|しめる|close (something)
閉まる|しまる|(something) closes
歯|は|tooth
散歩|さんぽ|walk; stroll
机|つくえ|desk
果物|くだもの|fruit
傘|かさ|umbrella
泳ぐ|およぐ|swim
探す|さがす|look for
手伝う|てつだう|help
晴れる|はれる|clear up; be sunny
祖父|そふ|(my) grandfather
祖母|そぼ|(my) grandmother
お酒|おさけ|alcohol; sake
酒|さけ|alcohol; sake
絵|え|picture; painting
消す|けす|turn off; erase
消える|きえる|go out; disappear
頼む|たのむ|ask (a favor)
願う|ねがう|wish; request
一緒|いっしょ|together
一緒に|いっしょに|together
平日|へいじつ|weekday
案内|あんない|guidance; information
事務室|じむしつ|office
直す|なおす|fix; correct
番号|ばんごう|number
氷|こおり|ice
冷蔵庫|れいぞうこ|refrigerator
大丈夫|だいじょうぶ|all right; OK
市民|しみん|citizen
市民病院|しみんびょういん|city hospital
弁当|べんとう|boxed lunch
お弁当|おべんとう|boxed lunch
連絡|れんらく|contact; getting in touch
準備|じゅんび|preparation
時給|じきゅう|hourly wage
家賃|やちん|rent
祭り|まつり|festival
雪祭り|ゆきまつり|snow festival
温泉|おんせん|hot spring
迎える|むかえる|meet; pick up (a person)
飛行機|ひこうき|airplane
実は|じつは|actually; to tell the truth
狭い|せまい|narrow; small (room)
残念|ざんねん|too bad; a shame
生活|せいかつ|life; daily living
違う|ちがう|be different; be wrong
失礼|しつれい|rude; excuse me
困る|こまる|be in trouble
席|せき|seat
運動|うんどう|exercise
夢|ゆめ|dream
曲がる|まがる|turn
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
三千|さんぜん|three thousand
一万円|いちまんえん|ten thousand yen
百円|ひゃくえん|100 yen
木曜日|もくようび|Thursday
土曜日|どようび|Saturday
半分|はんぶん|half
何時|なんじ|what time
何人|なんにん|how many people
地下|ちか|underground; basement
下手|へた|bad at; unskilled
左|ひだり|left
左手|ひだりて|left hand
右|みぎ|right
右手|みぎて|right hand
東京|とうきょう|Tokyo
東口|ひがしぐち|east exit
西|にし|west
西口|にしぐち|west exit
南|みなみ|south
南口|みなみぐち|south exit
北|きた|north
北口|きたぐち|north exit
高校|こうこう|high school
安心|あんしん|relief; peace of mind
新聞|しんぶん|newspaper
古い|ふるい|old (things)
白い|しろい|white
多分|たぶん|probably
川|かわ|river
天気|てんき|weather
大雨|おおあめ|heavy rain
駅|えき|station
駅員|えきいん|station staff
読書|どくしょ|reading (books)
新聞|しんぶん|newspaper
言葉|ことば|word; language
飲み物|のみもの|drink
買い物|かいもの|shopping
立つ|たつ|to stand
お父さん|おとうさん|father
お母さん|おかあさん|mother
友人|ゆうじん|friend
目|め|eye
耳|みみ|ear
足|あし|foot; leg
足りる|たりる|to be enough
力|ちから|power; strength
空|そら|sky
空港|くうこう|airport
赤い|あかい|red
青い|あおい|blue
悪い|わるい|bad
暗い|くらい|dark
医者|いしゃ|doctor
大学院|だいがくいん|graduate school
英語|えいご|English (language)
遠い|とおい|far
歌|うた|song
歌う|うたう|to sing
夏休み|なつやすみ|summer vacation
海|うみ|sea
海外|かいがい|overseas
何回|なんかい|how many times
世界|せかい|world
漢字|かんじ|kanji
寒い|さむい|cold (weather)
顔|かお|face
帰る|かえる|to go home
起きる|おきる|to get up
牛肉|ぎゅうにく|beef
牛乳|ぎゅうにゅう|milk
去年|きょねん|last year
強い|つよい|strong
勉強|べんきょう|study
銀行|ぎんこう|bank
区|く|ward (of a city)
区役所|くやくしょ|ward office
お兄さん|おにいさん|older brother
軽い|かるい|light (weight)
犬|いぬ|dog
県|けん|prefecture
試験|しけん|exam
元気|げんき|healthy; energetic
工場|こうじょう|factory
広い|ひろい|wide; spacious
考える|かんがえる|to think
光|ひかり|light
黒い|くろい|black
野菜|やさい|vegetables
紙|かみ|paper
思う|おもう|to think
お姉さん|おねえさん|older sister
市|し|city
市場|いちば|market
仕事|しごと|work; job
死ぬ|しぬ|to die
私|わたし|I; me
質問|しつもん|question
弱い|よわい|weak
首|くび|neck
主人|しゅじん|husband; owner
習う|ならう|to learn
終わる|おわる|to end
重い|おもい|heavy
暑い|あつい|hot (weather)
乗る|のる|to ride; get on
森|もり|forest
心|こころ|heart; mind
両親|りょうしん|parents
親切|しんせつ|kind
進む|すすむ|to advance
正しい|ただしい|correct
声|こえ|voice
洗う|あらう|to wash
送る|おくる|to send
村|むら|village
待つ|まつ|to wait
貸す|かす|to lend
台所|だいどころ|kitchen
時代|じだい|era; period
電気代|でんきだい|electricity bill
短い|みじかい|short
地図|ちず|map
池|いけ|pond
お茶|おちゃ|tea
昼ご飯|ひるごはん|lunch
町|まち|town
鳥|とり|bird
低い|ひくい|low; short (height)
頭|あたま|head
同じ|おなじ|same
食堂|しょくどう|cafeteria
働く|はたらく|to work
肉|にく|meat
品物|しなもの|goods
不便|ふべん|inconvenient
風|かぜ|wind
洋服|ようふく|(Western) clothes
特別|とくべつ|special
便利|べんり|convenient
歩く|あるく|to walk
方|かた|person (polite)
国民|こくみん|citizens; nation
門|もん|gate
有名|ゆうめい|famous
薬|くすり|medicine
旅行|りょこう|travel; trip
林|はやし|grove; woods
勉強する|べんきょうする|to study
産業|さんぎょう|industry
文法|ぶんぽう|grammar
語彙|ごい|vocabulary
文字|もじ|letters; characters (script)
読解|どっかい|reading comprehension
聴解|ちょうかい|listening comprehension
言語知識|げんごちしき|language knowledge (JLPT paper name)
文法形式|ぶんぽうけいしき|grammar form
文脈規定|ぶんみゃくきてい|word in context (JLPT question type)
課題理解|かだいりかい|task-based comprehension (listening 問題1)
内容理解|ないようりかい|comprehension (of content)
情報検索|じょうほうけんさく|information search
発話表現|はつわひょうげん|verbal expressions (what do you say?)
即時応答|そくじおうとう|quick response
理解|りかい|understanding
判断|はんだん|judgment; deciding
表記|ひょうき|writing; spelling (orthography)
類義|るいぎ|similar meaning (synonym)
用法|ようほう|usage
公式問題集|こうしきもんだいしゅう|official practice workbook
問題集|もんだいしゅう|workbook; collection of problems
受験票|じゅけんひょう|exam admission ticket
模擬試験|もぎしけん|mock exam
速読|そくどく|speed reading
瞬間認識|しゅんかんにんしき|instant recognition
道場|どうじょう|dojo; training hall
音訓|おんくん|on and kun readings
短文|たんぶん|short passage
中文|ちゅうぶん|mid-length passage
自動詞|じどうし|intransitive verb
命令形|めいれいけい|command form
尊敬語|そんけいご|honorific language (raising the other person)
謙譲語|けんじょうご|humble language
曜日|ようび|day of the week
無料|むりょう|free (of charge)
経験|けいけん|experience
広場|ひろば|plaza; open square
禁煙|きんえん|no smoking
喫煙|きつえん|smoking
故障|こしょう|breakdown; out of order
大事|だいじ|important; precious
地下鉄|ちかてつ|subway
社長|しゃちょう|company president
入院|にゅういん|being hospitalized
退院|たいいん|leaving hospital
化粧品|けしょうひん|cosmetics
作品|さくひん|work (of art)
中止|ちゅうし|cancellation; calling off
大会|たいかい|tournament; big meeting
入館|にゅうかん|entering (a museum, library)
入館料|にゅうかんりょう|admission fee
開館時間|かいかんじかん|opening hours
休館日|きゅうかんび|closing day (museum, library)
就職|しゅうしょく|getting a job
小包|こづつみ|parcel
丈夫|じょうぶ|sturdy; healthy
大丈夫|だいじょうぶ|all right; OK
田舎|いなか|countryside; hometown
土産|みやげ|souvenir
お土産|おみやげ|souvenir (gift from a trip)
相談|そうだん|consultation; talking something over
危険|きけん|danger; dangerous
真面目|まじめ|serious; diligent
返事|へんじ|reply
電子|でんし|electronic
先着|せんちゃく|first come (first served)
高校生|こうこうせい|high school student
成績|せいせき|grades; results
明朝|みんちょう|Mincho (printed typeface)
見舞い|みまい|visit to a sick person
お見舞い|おみまい|visit to a sick person
変更|へんこう|change (of plan)
遅刻|ちこく|being late
寝坊|ねぼう|oversleeping
留守番|るすばん|looking after the house while others are out
見学|けんがく|study visit; tour
間違う|まちがう|be wrong; make a mistake
間違える|まちがえる|get wrong; mistake
茶色|ちゃいろ|brown
何度|なんど|how many times; how many degrees
文学|ぶんがく|literature
入り口|いりぐち|entrance
出口|でぐち|exit
する|する|to do; to make
くる|くる|to come (来る written in kana)
`

export const GLOSSARY: DictWord[] = RAW.trim()
  .split('\n')
  .filter(Boolean)
  .map((line) => {
    const [w, r, m] = line.split('|')
    return { w, r, m, l: 4 as const }
  })
